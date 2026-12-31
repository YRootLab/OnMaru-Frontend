import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import YAML from 'yaml';
import {
  classifyChangedFiles,
  classifyEvent,
  isCiConfigPath,
  isDocsOnlyPath,
  isFullVerificationBranch,
  runCli,
} from './classify-changes.mjs';

describe('CI change classification', () => {
  it('treats documentation and markdown-only PRs to develop as docs-only', () => {
    const result = classifyEvent({
      eventName: 'pull_request',
      baseRef: 'develop',
      headRef: 'docs/update-readme',
      files: ['README.md', 'docs/architecture/overview.md', 'handoff.md', '.agents/AGENTS.md'],
    });

    expect(result).toEqual({
      runFull: false,
      docsOnly: true,
      reason: 'docs-only-pr',
    });
  });

  it('runs full verification when any app or config file changes', () => {
    const result = classifyEvent({
      eventName: 'pull_request',
      baseRef: 'develop',
      headRef: 'feat/map-fix',
      files: ['README.md', 'src/app/page.tsx'],
    });

    expect(result).toEqual({
      runFull: true,
      docsOnly: false,
      reason: 'app-or-config-changed',
    });
  });

  it('runs full verification when CI workflows or CI scripts change', () => {
    expect(isCiConfigPath('.github/workflows/playwright.yml')).toBe(true);
    expect(isCiConfigPath('scripts/ci/classify-changes.mjs')).toBe(true);
    expect(isDocsOnlyPath('.github/README.md')).toBe(false);

    const workflowChange = classifyEvent({
      eventName: 'pull_request',
      baseRef: 'develop',
      headRef: 'fix/778-ci-paths',
      files: ['README.md', '.github/workflows/lighthouse.yml'],
    });
    expect(workflowChange).toEqual({
      runFull: true,
      docsOnly: false,
      reason: 'ci-config-changed',
    });

    const scriptChange = classifyEvent({
      eventName: 'pull_request',
      baseRef: 'develop',
      headRef: 'fix/778-ci-paths',
      files: ['scripts/ci/classify-changes.mjs'],
    });
    expect(scriptChange).toEqual({
      runFull: true,
      docsOnly: false,
      reason: 'ci-config-changed',
    });
  });

  it('always runs full verification for release/* and master branches', () => {
    expect(isFullVerificationBranch('master')).toBe(true);
    expect(isFullVerificationBranch('refs/heads/master')).toBe(true);
    expect(isFullVerificationBranch('release/v0.1.28')).toBe(true);
    expect(isFullVerificationBranch('refs/heads/release/v0.1.28')).toBe(true);
    expect(isFullVerificationBranch('develop')).toBe(false);

    expect(
      classifyEvent({
        eventName: 'pull_request',
        baseRef: 'master',
        headRef: 'docs/typo',
        files: ['README.md'],
      }),
    ).toEqual({
      runFull: true,
      docsOnly: false,
      reason: 'release-or-master-branch',
    });

    expect(
      classifyEvent({
        eventName: 'pull_request',
        baseRef: 'develop',
        headRef: 'release/v0.1.28',
        files: ['README.md'],
      }),
    ).toEqual({
      runFull: true,
      docsOnly: false,
      reason: 'release-or-master-branch',
    });
  });

  it('always runs full verification for non-pull_request events', () => {
    expect(
      classifyEvent({
        eventName: 'push',
        ref: 'refs/heads/develop',
        files: ['README.md'],
      }),
    ).toEqual({
      runFull: true,
      docsOnly: false,
      reason: 'event-push',
    });

    expect(
      classifyEvent({
        eventName: 'schedule',
      }),
    ).toEqual({
      runFull: true,
      docsOnly: false,
      reason: 'event-schedule',
    });
  });

  it('fails safe to full verification on empty file lists or git diff failures', () => {
    expect(classifyChangedFiles([])).toEqual({
      runFull: true,
      docsOnly: false,
      reason: 'empty-file-list',
    });

    const tempDir = mkdtempSync(join(tmpdir(), 'ci-classify-'));
    const outputFile = join(tempDir, 'github-output.txt');
    try {
      const result = runCli({
        GITHUB_EVENT_NAME: 'pull_request',
        GITHUB_BASE_REF: 'develop',
        GITHUB_HEAD_REF: 'docs/test',
        PR_BASE_SHA: '0000000000000000000000000000000000000000',
        PR_HEAD_SHA: '1111111111111111111111111111111111111111',
        GITHUB_OUTPUT: outputFile,
      });

      expect(result).toEqual({
        runFull: true,
        docsOnly: false,
        reason: 'git-diff-failed',
      });

      const output = readFileSync(outputFile, 'utf8');
      expect(output).toContain('run_full=true');
      expect(output).toContain('docs_only=false');
      expect(output).toContain('reason=git-diff-failed');
    } finally {
      rmSync(tempDir, { recursive: true, force: true });
    }
  });
});

describe('GitHub Actions workflow contracts', () => {
  const workflowsDir = '.github/workflows';
  const gatedWorkflows = [
    'accessibility.yml',
    'bundle-size.yml',
    'coverage.yml',
    'deploy.yml',
    'lighthouse.yml',
    'performance-regression.yml',
    'playwright.yml',
    'test.yml',
  ];

  it('parses all workflow YAML files without syntax errors', () => {
    const files = readdirSync(workflowsDir).filter((f) => f.endsWith('.yml') || f.endsWith('.yaml'));
    expect(files.length).toBeGreaterThan(0);

    for (const file of files) {
      const raw = readFileSync(join(workflowsDir, file), 'utf8');
      const parsed = YAML.parse(raw);
      expect(parsed, `${file} failed to parse`).toBeTruthy();
      expect(parsed.on, `${file} missing triggers`).toBeTruthy();
      expect(parsed.jobs, `${file} missing jobs`).toBeTruthy();
    }
  });

  it('removes duplicate changelog.yml bundle workflow and avoids release/** push double-trigger', () => {
    expect(existsSync(join(workflowsDir, 'changelog.yml'))).toBe(false);

    const deployWorkflow = YAML.parse(readFileSync(join(workflowsDir, 'deploy.yml'), 'utf8'));
    expect(deployWorkflow.on.push.branches).toEqual(['master', 'develop']);
  });

  it('gates heavy workflows with classify-changes without workflow-level paths-ignore', () => {
    for (const file of gatedWorkflows) {
      const raw = readFileSync(join(workflowsDir, file), 'utf8');
      const parsed = YAML.parse(raw);

      expect(parsed.concurrency, `${file} should define concurrency`).toBeTruthy();
      expect(parsed.on.pull_request?.['paths-ignore'], `${file} must not use paths-ignore`).toBeUndefined();
      expect(raw, `${file} should invoke classify-changes.mjs`).toContain(
        'node scripts/ci/classify-changes.mjs',
      );
    }
  });
});
