import assert from 'node:assert/strict';
import { analyze } from './inventory-analysis.mjs';
import { duplicates, regressions } from './inventory-duplicates.mjs';
const { it } = process.env.VITEST ? await import('vitest') : await import('node:test');

const lines = Array.from({ length: 15 }, (_, i) => 'const number' + i + ' = value + ' + i + ';');
const clone = lines.join('\n');

it('merges windows and allows shifts, indentation changes and partial deletion', () => {
  const { baseline, blocks } = duplicates([['a', clone], ['b', clone]]);
  assert.equal(blocks.length, 1);
  assert.equal(blocks[0].lines, 15);
  assert.equal(Object.keys(baseline).length, 6);
  const changed = duplicates([['a', '\n  ' + lines.slice(1).join('\n  ')], ['b', clone]]);
  assert.equal(changed.blocks[0].locations[0].start, 2);
  assert.deepEqual(regressions(changed.baseline, baseline), []);
});

it('rejects new locations, extra copies in one file and new content', () => {
  const current = (...texts) => duplicates(texts.map((text, i) => [String(i), text])).baseline;
  const accepted = current(clone, clone);
  const changed = clone.replace('number0', 'newNumber');
  for (const baseline of [current(clone, '', clone), current(clone, clone, clone),
    current(clone + '\n' + clone, clone), current(changed, changed)]) {
    assert.ok(regressions(baseline, accepted).length);
  }
  assert.deepEqual(current(clone), {});
});

it('resolves framework entries, named re-exports, dynamic imports and package subpaths', () => {
  const files = new Map([
    ['src/app/[locale]/page.tsx', "import {alias} from '@/lib'; import('./lazy'); import '@scope/pkg/ui';"],
    ['src/app/[locale]/lazy.ts', 'export default 1;'],
    ['src/lib/index.ts', "export {x as alias} from './impl.js';"],
    ['src/lib/impl.ts', 'export const x = 1, y = 2;'],
    ['src/middleware.ts', 'export function middleware() {}'],
    ['src/a.ts', "import './b';"],
    ['src/b.ts', "import './a';"],
    ['src/a.test.ts', "import './a';"],
    ['src/icon.ico', null],
  ]);
  const { report } = analyze(files, ['@scope/pkg', 'missing']);
  assert.equal(report.metrics.files, files.size);
  assert.deepEqual(report.unused, {
    files: ['src/a.ts', 'src/b.ts'], exports: ['src/lib/impl.ts#y'], dependencies: ['missing'],
  });
  assert.deepEqual(report, analyze(new Map([...files].reverse()), ['missing', '@scope/pkg']).report);
});

it('counts CSS declarations separately from local variables, theme and token imports', () => {
  const files = new Map([
    ['src/design-system/tokens.ts', 'export const palette = {};'],
    ['src/ui.ts', "import {palette} from './design-system/tokens'; const color = theme.colors.text;"],
    ['src/ui.css', '/* #123 */ :root { --local: #abc; color: var(--color-text, var(--local)); padding: 2px }'],
  ]);
  const { style } = analyze(files, []).report.metrics;
  assert.deepEqual(style.css, { definitions: 1, variables: 2, systemVariables: 1, theme: 0, colors: 1, px: 1 });
  assert.equal(style.script.tokenImports, 1);
  assert.equal(style.script.theme, 1);
});
