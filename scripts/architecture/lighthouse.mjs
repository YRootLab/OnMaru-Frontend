import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { appendFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const cli = process.env.LIGHTHOUSE_CLI;
if (!cli) throw Error('Set LIGHTHOUSE_CLI to lighthouse/cli/index.js');
const port = '34871';
const origin = 'http://127.0.0.1:' + port;
const output = resolve('build/architecture/lighthouse');
const routes = ['/ko', '/ko/planner', '/ko/journey', '/ko/map'];
const samples = Number(process.env.AUDIT_SAMPLES ?? 3);
if (![1, 3, 5].includes(samples)) throw Error('Expected 1, 3 or 5 samples');

async function ready(server, url) {
  for (let i = 0; i < 60; i++) {
    if (server.exitCode !== null) throw Error('Next exited before serving ' + url);
    const response = await fetch(url, { signal: AbortSignal.timeout(15000), redirect: 'manual' }).catch(() => null);
    if (response) {
      await response.body?.cancel();
      if (response.status !== 200) throw Error(url + ' HTTP ' + response.status);
      return;
    }
    await delay(500);
  }
  throw Error('No response from ' + url);
}

async function audit(path, i) {
  const target = resolve(output, path.slice(1).replaceAll('/', '-') + '-' + i + '.json');
  const child = spawn(process.execPath, [
    cli, origin + path, '--quiet', '--output=json', '--output-path=' + target,
    '--only-categories=performance', '--chrome-flags=--headless --disable-extensions',
  ], { stdio: 'inherit', windowsHide: true });
  const [code] = await once(child, 'exit');
  if (code !== 0) throw Error('Lighthouse exited with code ' + code);
  const report = JSON.parse(await readFile(target, 'utf8'));
  const url = new URL(report.finalDisplayedUrl);
  if (report.runtimeError || url.origin !== origin || url.pathname !== path) throw Error('Invalid navigation for ' + path);
  const value = key => report.audits[key]?.numericValue;
  const javascript = report.audits['resource-summary']?.details?.items.find(item => item.resourceType === 'script');
  const row = [report.categories.performance.score * 100, value('first-contentful-paint'),
    value('largest-contentful-paint'), value('cumulative-layout-shift'), value('total-blocking-time'),
    javascript?.transferSize / 1024];
  if (!row.every(Number.isFinite)) throw Error('Missing metrics for ' + path);
  console.log(path, i, row);
  return row;
}

await mkdir(output, { recursive: true });
const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-H', '127.0.0.1', '-p', port],
  { stdio: 'inherit', windowsHide: true });
try {
  const lines = ['## Lighthouse (' + samples + ' runs per URL, median)',
    '|URL|Score|FCP ms|LCP ms|CLS|TBT ms|JS KiB|', '|---|---:|---:|---:|---:|---:|---:|'];
  for (const path of routes) {
    await ready(server, origin + path);
    const rows = [];
    for (let i = 1; i <= samples; i++) rows.push(await audit(path, i));
    const median = rows[0].map((_, j) => rows.map(r => r[j]).sort((a, b) => a - b)[Math.floor(samples / 2)]
      .toFixed(j === 3 ? 4 : j === 5 ? 1 : 0));
    lines.push('|' + [path, ...median].join('|') + '|');
  }
  const markdown = lines.join('\n') + '\n';
  await writeFile(resolve(output, 'summary.md'), markdown);
  if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, markdown);
} finally {
  server.kill();
}
