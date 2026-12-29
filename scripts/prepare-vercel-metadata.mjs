import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { URLSearchParams } from 'node:url';

const {
  VERCEL_TOKEN,
  VERCEL_ORG_ID,
  VERCEL_PROJECT_ID,
  VERCEL_ENVIRONMENT,
  VERCEL_GIT_BRANCH,
} = process.env;
const SUPPORTED_ENVIRONMENTS = new Set(['production', 'preview', 'development']);

for (const key of ['VERCEL_TOKEN', 'VERCEL_ORG_ID', 'VERCEL_PROJECT_ID', 'VERCEL_ENVIRONMENT']) {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}

if (!SUPPORTED_ENVIRONMENTS.has(VERCEL_ENVIRONMENT)) {
  throw new Error(`Unsupported Vercel environment: ${VERCEL_ENVIRONMENT}`);
}

const apiBase = 'https://api.vercel.com';
const headers = {
  Authorization: 'Bearer ' + VERCEL_TOKEN,
};
const search = new URLSearchParams({
  source: 'github-actions-deploy',
  teamId: VERCEL_ORG_ID,
});

if (VERCEL_ENVIRONMENT === 'preview' && VERCEL_GIT_BRANCH) {
  search.set('gitBranch', VERCEL_GIT_BRANCH);
}

async function fetchText(path) {
  const response = await fetch(`${apiBase}${path}?${search.toString()}`, { headers });
  const text = await response.text();

  if (!response.ok) {
    throw new Error(`${response.status} ${response.statusText}: ${text}`);
  }

  return text;
}

async function fetchJson(path) {
  return JSON.parse(await fetchText(path));
}

const ENV_KEY_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/;
const VERCEL_DIR = path.resolve('.vercel');

function resolveSafeVercelPath(filename) {
  const resolved = path.resolve(VERCEL_DIR, filename);
  if (!resolved.startsWith(`${VERCEL_DIR}${path.sep}`)) {
    throw new Error(`Unsafe Vercel output path: ${filename}`);
  }
  return resolved;
}

function asOptionalString(value) {
  return typeof value === 'string' ? value : undefined;
}

function asOptionalNullableString(value) {
  return typeof value === 'string' || value === null ? value : undefined;
}

function asOptionalNumber(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
}

function asOptionalBoolean(value) {
  return typeof value === 'boolean' ? value : undefined;
}

function escapeValue(value) {
  return String(value ?? '')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r');
}

function getEnvEntryValue(entry) {
  if (entry && typeof entry === 'object' && 'value' in entry) {
    return entry.value;
  }

  return entry;
}

function isDotenvText(rawText) {
  const lines = rawText.split(/\r?\n/);
  return lines.every((line) => {
    const trimmed = line.trim();
    return !trimmed || trimmed.startsWith('#') || /^[A-Za-z_][A-Za-z0-9_]*=/.test(trimmed);
  });
}

function toDotenvContents(rawText) {
  try {
    const parsed = JSON.parse(rawText);
    if (parsed && typeof parsed === 'object' && parsed.env && typeof parsed.env === 'object' && !Array.isArray(parsed.env)) {
      const validKeys = Object.keys(parsed.env)
        .filter((key) => ENV_KEY_PATTERN.test(key))
        .sort();
      return `# Created by Vercel CLI\n${validKeys
        .map((key) => `${key}="${escapeValue(getEnvEntryValue(parsed.env[key]))}"`)
        .join('\n')}\n`;
    }

    throw new Error('Unexpected JSON env payload shape.');
  } catch (error) {
    if (!(error instanceof SyntaxError)) {
      throw error;
    }
  }

  if (isDotenvText(rawText)) {
    const sanitizedLines = rawText.split(/\r?\n/).map((line) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) {
        return line;
      }
      const eqIdx = line.indexOf('=');
      const key = line.slice(0, eqIdx).trim();
      const val = line.slice(eqIdx + 1);
      if (!ENV_KEY_PATTERN.test(key)) {
        throw new Error(`Invalid environment variable key in dotenv payload: ${key}`);
      }
      return `${key}=${val}`;
    });
    const joined = sanitizedLines.join('\n');
    return joined.endsWith('\n') ? joined : `${joined}\n`;
  }

  throw new Error('Unexpected env pull payload format.');
}

function getAnalyticsId(project) {
  const enabledAt = project.analytics?.enabledAt ? new Date(project.analytics.enabledAt).getTime() : Number.NaN;
  const disabledAt = project.analytics?.disabledAt ? new Date(project.analytics.disabledAt).getTime() : Number.NaN;

  return project.analytics?.id &&
    (!project.analytics.disabledAt ||
      (!Number.isNaN(enabledAt) && !Number.isNaN(disabledAt) && enabledAt >= disabledAt))
    ? project.analytics.id
    : undefined;
}

const [project, envPull] = await Promise.all([
  fetchJson(`/v9/projects/${encodeURIComponent(VERCEL_PROJECT_ID)}`),
  fetchText(`/v3/env/pull/${encodeURIComponent(VERCEL_PROJECT_ID)}/${encodeURIComponent(VERCEL_ENVIRONMENT)}`),
]);

await mkdir(VERCEL_DIR, { recursive: true });
const projectMetadata = {
  projectId: VERCEL_PROJECT_ID,
  orgId: VERCEL_ORG_ID,
  projectName: asOptionalString(project?.name),
  settings: {
    createdAt: asOptionalNumber(project?.createdAt),
    framework: asOptionalNullableString(project?.framework),
    devCommand: asOptionalNullableString(project?.devCommand),
    installCommand: asOptionalNullableString(project?.installCommand),
    buildCommand: asOptionalNullableString(project?.buildCommand),
    outputDirectory: asOptionalNullableString(project?.outputDirectory),
    rootDirectory: asOptionalNullableString(project?.rootDirectory),
    directoryListing: asOptionalBoolean(project?.directoryListing),
    nodeVersion: asOptionalString(project?.nodeVersion),
    analyticsId: asOptionalString(getAnalyticsId(project)),
  },
};

await writeFile(
  resolveSafeVercelPath('project.json'),
  `${JSON.stringify(projectMetadata, null, 2)}\n`,
  'utf8',
);
await writeFile(
  resolveSafeVercelPath(`.env.${VERCEL_ENVIRONMENT}.local`),
  toDotenvContents(envPull),
  'utf8',
);
