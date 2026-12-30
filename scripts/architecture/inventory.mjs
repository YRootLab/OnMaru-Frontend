import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { analyze } from './inventory-analysis.mjs';
import { regressions } from './inventory-duplicates.mjs';

const mode = process.argv[2] ?? '--check';
if (process.argv.length > 3 || !['--check', '--json', '--write-baseline'].includes(mode)) {
  throw new Error('Usage: node scripts/architecture/inventory.mjs [--check|--json|--write-baseline]');
}

const files = new Map();
function walk(dir) {
  for (const item of readdirSync(dir, { withFileTypes: true })) {
    const file = dir + '/' + item.name;
    if (item.isDirectory()) walk(file);
    if (item.isFile()) {
      const data = readFileSync(file);
      files.set(file, data.includes(0) ? null : data.toString('utf8').replace(/\r\n?/g, '\n'));
    }
  }
}
walk('src');
const manifest = JSON.parse(readFileSync('package.json', 'utf8'));
const { baseline, report } = analyze(files, Object.keys(manifest.dependencies));
const target = new URL('./inventory-baseline.json', import.meta.url);
if (mode === '--json') {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log(JSON.stringify(report.metrics, null, 2));
  if (mode === '--write-baseline') {
    const lines = Object.entries(baseline).map(([key, files]) => '  "' + key + '": ' + JSON.stringify(files));
    writeFileSync(target, '{\n' + lines.sort().join(',\n') + '\n}\n');
  } else {
    const changes = regressions(baseline, JSON.parse(readFileSync(target, 'utf8')));
    if (changes.length) {
      console.error('신규 중복 구간 수', changes.length);
      for (const [key, files] of changes.slice(0, 10)) console.error(key, files.join(', '));
      process.exitCode = 1;
    }
  }
}
