import ts from 'typescript';
import postcss from 'postcss';
import { posix as path } from 'node:path';
import { duplicates } from './inventory-duplicates.mjs';

const code = /\.[cm]?[jt]sx?$/;
const entry = /^src\/(?:app\/(?:.*\/)?(?:page|layout|route|loading|error|global-error|not-found|global-not-found|forbidden|unauthorized|template|default|robots|manifest|sitemap|opengraph-image|twitter-image|icon|apple-icon)|pages\/.+|middleware|proxy|instrumentation(?:-client)?|i18n\/request)\.[jt]sx?$/;
const fixture = /\.(test|spec|stories)\.[cm]?[jt]sx?$|\/__tests__\//;

function resolve(files, file, spec) {
  const base = spec.startsWith('@/') ? 'src/' + spec.slice(2) : path.join(path.dirname(file), spec);
  if (files.has(base)) return base;
  const stem = base.replace(/\.[cm]?jsx?$/, '');
  for (const ext of ['ts', 'tsx', 'js', 'jsx', 'mts', 'mjs', 'cts', 'cjs', 'json']) {
    for (const name of [stem + '.' + ext, stem + '/index.' + ext]) {
      if (files.has(name)) return name;
    }
  }
}

function moduleInfo(file, text) {
  const ast = ts.createSourceFile(file, text, ts.ScriptTarget.Latest);
  const imports = [];
  const names = new Set();
  function visit(node) {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
      const clause = node.importClause;
      const bindings = clause?.namedBindings ?? node.exportClause;
      const members = bindings?.elements?.map(item => (item.propertyName ?? item.name).text) ?? [];
      if (node.moduleSpecifier) {
        const all = (bindings && !bindings.elements) || (ts.isExportDeclaration(node) && !bindings);
        imports.push([node.moduleSpecifier.text, all ? ['*'] : [...members, ...(clause?.name ? ['default'] : [])]]);
      }
      node.exportClause?.elements?.forEach(item => names.add(item.name.text));
    } else if (ts.isCallExpression(node) && (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
      (ts.isIdentifier(node.expression) && node.expression.text === 'require'))) {
      const arg = node.arguments[0];
      if (arg && ts.isStringLiteralLike(arg)) imports.push([arg.text, ['*']]);
    } else if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument)) {
      imports.push([node.argument.literal.text, ['*']]);
    } else if (ts.isExportAssignment(node) || node.modifiers?.some(m => m.kind === ts.SyntaxKind.DefaultKeyword)) {
      names.add('default');
    } else if (node.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword)) {
      if (node.name?.text) names.add(node.name.text);
      node.declarationList?.declarations.forEach(d => { if (d.name.text) names.add(d.name.text); });
    }
    ts.forEachChild(node, visit);
  }
  visit(ast);
  return { names, imports };
}

function styling(file, text) {
  let definitions = 0;
  if (file.endsWith('.css')) {
    const values = [];
    postcss.parse(text, { from: file }).walkDecls(decl => {
      if (decl.prop.startsWith('--')) definitions++;
      values.push(decl.value);
    });
    text = values.join('\n');
  }
  const variables = Array.from(text.matchAll(/var\(\s*(--[\w-]+)/g), m => m[1]);
  return {
    definitions,
    variables: variables.length,
    systemVariables: variables.filter(name => /^--(?:color|font|spacing|radius|shadow|typography)-/.test(name)).length,
    theme: (text.match(/\btheme\.(colors|typography|layout|borderRadius|spacing|transition|shadow|breakpoints)\b/g) ?? []).length,
    colors: (text.match(/#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})\b|\b(?:rgba?|hsla?|oklch)\(/gi) ?? []).length,
    px: (text.match(/\d+(?:\.\d+)?px\b/g) ?? []).length,
  };
}

export function analyze(files, dependencies) {
  const paths = [...files.keys()].sort();
  const rows = [];
  const modules = new Map();
  const incoming = new Map();
  const packages = new Set(dependencies);
  const sources = new Map();
  const totals = {};
  for (const file of paths) {
    const text = files.get(file);
    const row = { file, lines: text === null ? null : text.split('\n').length - Number(text.endsWith('\n')) };
    rows.push(row);
    const css = file.endsWith('.css');
    if (!css && !code.test(file)) continue;
    if (/\.d\.[cm]?ts$/.test(file)) continue;
    sources.set(file, text);
    const style = styling(file, text);
    row.style = style;
    const kind = css ? 'css' : 'script';
    totals[kind] ??= {};
    if (!css) {
      const info = moduleInfo(file, text);
      modules.set(file, info);
      info.edges = [];
      style.tokenImports = 0;
      for (const [spec, names] of info.imports) {
        if (!spec.startsWith('.') && !spec.startsWith('@/')) {
          packages.delete(spec.split('/').slice(0, spec.startsWith('@') ? 2 : 1).join('/'));
          continue;
        }
        const target = resolve(files, file, spec);
        if (!target) continue;
        if (target === 'src/design-system/tokens.ts') style.tokenImports++;
        info.edges.push(target);
        if (!incoming.has(target)) incoming.set(target, new Set());
        names.forEach(name => incoming.get(target).add(name));
      }
    }
    for (const [key, count] of Object.entries(style)) {
      totals[kind][key] = (totals[kind][key] ?? 0) + count;
    }
  }
  const reachable = new Set(paths.filter(file => entry.test(file)));
  for (const file of reachable) {
    for (const target of modules.get(file)?.edges ?? []) reachable.add(target);
  }
  const unused = { files: [], exports: [], dependencies: [...packages].sort() };
  for (const [file, info] of modules) {
    if (entry.test(file) || fixture.test(file)) continue;
    if (!reachable.has(file)) unused.files.push(file);
    const used = incoming.get(file);
    if (used?.has('*')) continue;
    for (const name of info.names) {
      if (!used?.has(name)) unused.exports.push(file + '#' + name);
    }
  }
  const { baseline, blocks } = duplicates(sources);
  const metrics = {
    files: paths.length, modules: modules.size, css: paths.filter(p => p.endsWith('.css')).length,
    lines: rows.reduce((n, row) => n + row.lines, 0),
    blocks: blocks.length, windows: Object.keys(baseline).length,
    unusedFiles: unused.files.length, unusedExports: unused.exports.length,
    unusedDependencies: unused.dependencies.length, style: totals,
  };
  return { baseline, report: { metrics, blocks, unused, files: rows } };
}
