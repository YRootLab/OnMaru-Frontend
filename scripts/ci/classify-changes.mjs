import { appendFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const DOCS_ONLY_PATTERNS = [
  /^(?:(?:docs|\.agents)\/.*|[^/]+)\.md$/i,
  /^(LICENSE|NOTICE)(\.txt)?$/i,
];

const CI_CONFIG_PATTERNS = [
  /^\.github\//,
  /^scripts\/ci\//,
];

export function normalizePath(filePath) {
  return String(filePath || '')
    .trim()
    .replace(/\\/g, '/')
    .replace(/^\.\//, '');
}

export function isCiConfigPath(filePath) {
  const normalized = normalizePath(filePath);
  if (!normalized) return false;
  return CI_CONFIG_PATTERNS.some((pattern) => pattern.test(normalized));
}

export function isDocsOnlyPath(filePath) {
  const normalized = normalizePath(filePath);
  if (!normalized) return false;
  if (isCiConfigPath(normalized)) return false;
  return DOCS_ONLY_PATTERNS.some((pattern) => pattern.test(normalized));
}

export function isFullVerificationBranch(branchName) {
  const normalized = String(branchName || '')
    .trim()
    .replace(/^refs\/heads\//, '');
  if (!normalized) return false;
  return normalized === 'master' || normalized === 'main' || normalized.startsWith('release/');
}

export function classifyChangedFiles(files) {
  if (!Array.isArray(files) || files.length === 0) {
    return { runFull: true, docsOnly: false, reason: 'empty-file-list' };
  }

  const normalizedFiles = files.map(normalizePath).filter(Boolean);
  if (normalizedFiles.length === 0) {
    return { runFull: true, docsOnly: false, reason: 'empty-file-list' };
  }

  if (normalizedFiles.some(isCiConfigPath)) {
    return { runFull: true, docsOnly: false, reason: 'ci-config-changed' };
  }

  const allDocsOnly = normalizedFiles.every(isDocsOnlyPath);
  if (allDocsOnly) {
    return { runFull: false, docsOnly: true, reason: 'docs-only-pr' };
  }

  return { runFull: true, docsOnly: false, reason: 'app-or-config-changed' };
}

export function classifyEvent({
  eventName,
  baseRef = '',
  headRef = '',
  ref = '',
  files = null,
}) {
  if (eventName !== 'pull_request') {
    return { runFull: true, docsOnly: false, reason: `event-${eventName || 'unknown'}` };
  }

  if (
    isFullVerificationBranch(baseRef) ||
    isFullVerificationBranch(headRef) ||
    isFullVerificationBranch(ref)
  ) {
    return { runFull: true, docsOnly: false, reason: 'release-or-master-branch' };
  }

  return classifyChangedFiles(files);
}

export function getChangedFilesFromGit({ baseSha, headSha, cwd = process.cwd() }) {
  if (!baseSha || !headSha) {
    throw new Error('Missing baseSha or headSha');
  }

  return execFileSync('git', ['diff', '--no-renames', '--name-only', '-z', baseSha + '...' + headSha, '--'], {
    cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
  }).split('\0').filter(Boolean);
}

export function writeGitHubOutputs(result, outputPath = process.env.GITHUB_OUTPUT) {
  const lines = [
    `run_full=${result.runFull ? 'true' : 'false'}`,
    `docs_only=${result.docsOnly ? 'true' : 'false'}`,
    `reason=${result.reason}`,
  ];

  if (outputPath) {
    appendFileSync(outputPath, `${lines.join('\n')}\n`, 'utf8');
  }

  return lines;
}

export function runCli(env = process.env) {
  const eventName = env.GITHUB_EVENT_NAME || '';
  const baseRef = env.GITHUB_BASE_REF || '';
  const headRef = env.GITHUB_HEAD_REF || '';
  const ref = env.GITHUB_REF || '';

  let result;
  try {
    if (eventName !== 'pull_request') {
      result = classifyEvent({ eventName, baseRef, headRef, ref });
    } else if (
      isFullVerificationBranch(baseRef) ||
      isFullVerificationBranch(headRef) ||
      isFullVerificationBranch(ref)
    ) {
      result = classifyEvent({ eventName, baseRef, headRef, ref });
    } else {
      const baseSha = env.PR_BASE_SHA || '';
      const headSha = env.PR_HEAD_SHA || '';
      const files = getChangedFilesFromGit({ baseSha, headSha });
      result = classifyEvent({ eventName, baseRef, headRef, ref, files });
    }
  } catch (error) {
    console.warn(
      `[classify-changes] Falling back to full verification: ${error instanceof Error ? error.message : String(error)}`,
    );
    result = { runFull: true, docsOnly: false, reason: 'git-diff-failed' };
  }

  writeGitHubOutputs(result, env.GITHUB_OUTPUT);
  console.log(
    `[classify-changes] run_full=${result.runFull} docs_only=${result.docsOnly} reason=${result.reason}`,
  );
  return result;
}

const isDirectExecution =
  process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];

if (isDirectExecution) {
  runCli();
}
