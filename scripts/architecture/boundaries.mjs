import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = fileURLToPath(new URL("../../", import.meta.url));
const baselineFile = new URL("./boundaries.baseline.json", import.meta.url);
const extensions = [".ts", ".tsx", ".mts", ".cts", ".js", ".jsx", ".mjs", ".cjs"];
const allowed = {
  domain: ["domain"],
  application: ["application", "domain"],
  infrastructure: ["infrastructure", "application", "domain"],
  presentation: ["presentation", "application", "domain"],
};

// Existing narrow contracts listed in docs/architecture/target-architecture.md.
const publicModules = new Set([
  "hanok-year/presentation/seasonParticles",
  "journey-curator/presentation/JourneyChatInterface",
  "k-culture-discovery/KCultureDiscovery",
  "map/types",
  "member-timeline/components/MonthlyTimeline",
  "planner/application/planner",
  "profile/OniAvatar",
  "push/PushSettings",
  "realtime-presence/domain/presence.types",
  "realtime-presence/domain/presence.policy",
  "saved-resources/components/SavePlaceButton",
  "seasons/application/buildSeasonsGuide",
  "sorimaru-audio/components/SorimaruAudioFeature",
  "trip-pocket/presentation/TripPocket",
  "visit-review/presentation/useVisitReviewFeed",
]);

export function feature(file) {
  const [, name, directory] = /^src\/features\/([^/]+)\/(?:([^/]+)\/)?/.exec(file) ?? [];
  return { name, layer: Object.hasOwn(allowed, directory) ? directory : undefined };
}

// Split client, server and lazy imports without allowing internal source paths.
// Only named, feature-local re-exports can form a public subpath.
const publicContracts = new Set([
  "src/features/auth/public/member.ts",
  "src/features/auth/public/session.ts",
  "src/features/hanok-archive/public/catalog.ts",
  "src/features/hanok-archive/public/details.ts",
  "src/features/journey-curator/public/cards.ts",
  "src/features/journey-curator/public/chat.ts",
  "src/features/journey-curator/public/festivals.ts",
  "src/features/journey-curator/public/history.ts",
  "src/features/journey-curator/public/home.ts",
  "src/features/journey-curator/public/preview.ts",
  "src/features/journey-curator/public/saved.ts",
  "src/features/k-culture-discovery/public/views.ts",
  "src/features/map/public/geometry.ts",
  "src/features/map/public/navigation.ts",
  "src/features/map/public/page.ts",
  "src/features/map/public/places.ts",
  "src/features/map/public/room.ts",
  "src/features/map/public/sdk.ts",
  "src/features/map/public/shell.ts",
  "src/features/map/public/stores.ts",
  "src/features/map/public/warmth.ts",
  "src/features/planner/public/editor.ts",
  "src/features/realtime-presence/public/widgets.ts",
  "src/features/seasons/public/details.ts",
  "src/features/seasons/public/views.ts",
  "src/features/sorimaru-audio/public/assistant.ts",
  "src/features/sorimaru-audio/public/engagement.ts",
  "src/features/sorimaru-audio/public/explore.ts",
  "src/features/sorimaru-audio/public/player.ts",
  "src/features/sorimaru-audio/public/stories.ts",
  "src/features/stamp/public/activity.ts",
  "src/features/stamp/public/animation.ts",
  "src/features/stamp/public/artwork.ts",
  "src/features/stamp/public/server.ts",
  "src/features/travel-planner/public/editor.ts",
  "src/features/travel-planner/public/invitation.ts",
  "src/features/travel-planner/public/journal.ts",
  "src/features/visit-review/public/forms.ts",
]);

export function isPublicContract(file, source) {
  if (!publicContracts.has(file)) return false;
  const ast = ts.createSourceFile(file, source, ts.ScriptTarget.Latest);
  return ast.statements.length > 0 && !ast.parseDiagnostics.length && ast.statements.every(statement => {
    if (!ts.isExportDeclaration(statement) || !statement.exportClause ||
        !ts.isNamedExports(statement.exportClause) || !statement.exportClause.elements.length ||
        !statement.moduleSpecifier || !ts.isStringLiteral(statement.moduleSpecifier)) return false;
    const target = statement.moduleSpecifier.text;
    if (!target.startsWith("../") || target.startsWith("../public/")) return false;
    return target.slice(3).split(/[./]/).every(part => /^[a-zA-Z0-9_-]+$/.test(part));
  });
}

function rules(from, to, contract) {
  const source = feature(from);
  const target = feature(to);
  const layer = source.layer;
  const violations = [];
  const modulePath = to.slice("src/features/".length).replace(/\.[cm]?[jt]sx?$/, "");
  if (target.name && source.name !== target.name &&
      modulePath !== target.name + "/index" && !publicModules.has(modulePath) && !contract(to)) {
    violations.push("private-entry");
  }
  if (from.startsWith("src/shared/") && target.name) violations.push("shared-to-feature");
  if (layer && (to.startsWith("src/app/") ||
      (target.layer && !allowed[layer].includes(target.layer)))) violations.push("layer");
  if (layer === "domain" || layer === "application") {
    if (/^(react|react-dom|next|server-only|client-only|zustand|@tanstack\/react-query)(\/|$)/.test(to)
        || /^src\/(hooks|design-system|private\/core-ui|shared\/(components|hooks))\//.test(to)
        || /^src\/features\/[^/]+\/(components|hooks|store)\//.test(to)) {
      violations.push("framework");
    }
  }
  if (layer && layer !== "infrastructure" &&
      (to === "src/shared/api/index.ts"
        || /^(axios|ky|node-fetch|undici|graphql-request|@apollo\/client|@supabase\/supabase-js)(\/|$)/.test(to)
        || /^src\/(lib\/(api|graphql|tour-api)|features\/[^/]+\/api)\//.test(to))) {
    violations.push("client");
  }
  return violations;
}

function moduleLiteral(node) {
  if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) return node.moduleSpecifier;
  if (ts.isExternalModuleReference(node)) return node.expression;
  if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument)) return node.argument.literal;
  if (ts.isCallExpression(node) && (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
      (ts.isIdentifier(node.expression) && node.expression.text === "require"))) return node.arguments[0];
}

export function project(directory = root) {
  const config = ts.readConfigFile(path.join(directory, "tsconfig.json"), ts.sys.readFile);
  if (config.error) throw new Error(ts.flattenDiagnosticMessageText(config.error.messageText, "\n"));
  const { options, errors } = ts.convertCompilerOptionsFromJson(config.config.compilerOptions, directory);
  if (errors.length) throw new Error(ts.flattenDiagnosticMessageText(errors[0].messageText, "\n"));
  const cache = ts.createModuleResolutionCache(directory, ts.sys.useCaseSensitiveFileNames
    ? (name) => name : (name) => name.toLowerCase(), options);
  const relative = (file) => path.relative(directory, file).split(path.sep).join("/");
  const contracts = new Map();
  function contract(file) {
    if (!publicContracts.has(file)) return false;
    if (!contracts.has(file)) {
      const source = ts.sys.readFile(path.join(directory, file));
      contracts.set(file, source !== undefined && isPublicContract(file, source));
    }
    return contracts.get(file);
  }
  function inspect(file, text) {
    const ast = ts.createSourceFile(file, text, ts.ScriptTarget.Latest);
    const from = relative(file);
    const edges = new Map();
    function visit(node) {
      const literal = moduleLiteral(node);
      if (literal && ts.isStringLiteralLike(literal)) {
        const specifier = literal.text;
        const resolved = ts.resolveModuleName(specifier, file, options, ts.sys, cache).resolvedModule;
        const to = resolved && !resolved.isExternalLibraryImport
          ? relative(resolved.resolvedFileName) : specifier;
        if (!edges.has(to)) {
          const { line, character } = ast.getLineAndCharacterOfPosition(literal.getStart(ast));
          edges.set(to, { from, to, line: line + 1, column: character, rules: rules(from, to, contract) });
        }
      }
      ts.forEachChild(node, visit);
    }
    visit(ast);
    return edges;
  }
  function scan() {
    const files = ts.sys.readDirectory(path.join(directory, "src"), extensions, ["temp", "**/node_modules"]);
    const graph = new Map(files.map(file => [relative(file), inspect(file, fs.readFileSync(file, "utf8"))]));
    markCycles(graph);
    return graph;
  }
  return { inspect, scan };
}

// Tarjan's strongly connected components. Track cyclic edges individually so a
// new shortcut inside an existing component cannot hide behind its old nodes.
export function markCycles(graph) {
  const indexes = new Map();
  const low = new Map();
  const stack = [];
  const active = new Set();
  function visit(file) {
    indexes.set(file, indexes.size);
    low.set(file, indexes.get(file));
    stack.push(file);
    active.add(file);
    for (const next of graph.get(file).keys()) {
      if (!graph.has(next)) continue;
      if (!indexes.has(next)) {
        visit(next);
        low.set(file, Math.min(low.get(file), low.get(next)));
      } else if (active.has(next)) {
        low.set(file, Math.min(low.get(file), indexes.get(next)));
      }
    }
    if (low.get(file) !== indexes.get(file)) return;
    const component = new Set();
    do {
      const member = stack.pop();
      component.add(member);
      active.delete(member);
    } while (!component.has(file));
    for (const member of component) {
      for (const edge of graph.get(member).values()) {
        if (component.has(edge.to)) edge.rules.push("cycle");
      }
    }
  }
  for (const file of graph.keys()) if (!indexes.has(file)) visit(file);
}

export function findings(edges, baseline = new Set()) {
  const result = [];
  for (const { from, to, rules, line, column } of edges) {
    for (const rule of rules) {
      const key = [rule, from, "->", to].join(" ");
      if (!baseline.has(key)) result.push({ key, line, column });
    }
  }
  return result;
}

export function readBaseline() {
  return new Set(JSON.parse(fs.readFileSync(baselineFile, "utf8")));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const graph = project().scan();
  const all = [...graph.values()].flatMap(edges => findings(edges.values())).map(item => item.key).sort();
  if (process.argv[2] === "--write-baseline") {
    fs.writeFileSync(baselineFile, JSON.stringify(all, null, 2) + "\n");
  } else {
    const baseline = readBaseline();
    const added = all.filter(key => !baseline.has(key));
    console.log({ files: graph.size, violations: all.length, added: added.length,
      resolved: baseline.size - all.length + added.length });
    for (const key of added) console.error(key);
    if (added.length) process.exitCode = 1;
  }
}
