import path from "node:path";
import { describe, expect, it } from "vitest";
import { ESLint } from "eslint";
import { readBaseline, isPublicContract, project, findings, markCycles } from "./boundaries.mjs";

const analyzer = project();
const inspect = (file, code) => analyzer.inspect(path.resolve("src", file), code);

describe("architecture boundaries", () => {
  it("resolves aliases, relative paths, dynamic imports, re-exports and import types", () => {
    const edges = inspect("app/example.ts", `
      export * from "@/features/map/hooks/useCatalogSearch";
      import("../features/map/hooks/useCatalogSearch");
      type Policy = import("@/features/map/services/publishedSearch").Policy;
      require("@/features/auth/api/memberApi");
      import type { Account } from "@/features/auth/store/useAuthSessionStore";
      // import "@/features/auth/privateState"
      const sample = 'require("@/features/auth/privateState")';
    `);
    expect(edges.size).toBe(4);
    expect(findings(edges.values()).map(item => item.key)).toEqual([
      "private-entry src/app/example.ts -> src/features/map/hooks/useCatalogSearch.ts",
      "private-entry src/app/example.ts -> src/features/map/services/publishedSearch.ts",
      "private-entry src/app/example.ts -> src/features/auth/api/memberApi.ts",
      "private-entry src/app/example.ts -> src/features/auth/store/useAuthSessionStore.ts",
    ]);
  });

  it("allows public contracts and intra-feature access, but isolates shared code", () => {
    const code = 'import "@/features/map"; import "@/features/map/types";';
    expect(findings(inspect("app/page.tsx", code).values())).toEqual([]);
    expect(findings(inspect("features/map/example.ts", 'import "./hooks/useCatalogSearch";').values())).toEqual([]);
    expect(findings(inspect("shared/utils/example.ts", code).values())).toHaveLength(2);
  });

  it("rejects forbidden directions even through public modules", () => {
    const edges = inspect("features/example/domain/model.ts", `
      import "react/jsx-runtime";
      import "next/navigation";
      import "axios";
      import "@/features/planner/application/planner";
      import "@/features/trip-pocket/presentation/TripPocket";
    `);
    expect([...edges.values()].flatMap(edge => edge.rules)).toEqual([
      "framework", "framework", "client", "layer", "layer",
    ]);
  });

  it("reserves the shared HTTP client for adapters, but allows UI error classification", () => {
    const code = 'import "@/shared/api"; import "@/shared/api/errors";';
    const ui = inspect("features/example/presentation/view.ts", code);
    expect(findings(ui.values()).map(item => item.key)).toEqual([
      "client src/features/example/presentation/view.ts -> src/shared/api/index.ts",
    ]);
    expect(findings(inspect("features/example/infrastructure/http.ts", code).values())).toEqual([]);
  });

  it("detects every cyclic edge, including self-loops and new shortcuts", () => {
    const graph = new Map();
    for (const [from, targets] of Object.entries({ a: "bc", b: "c", c: "a", d: "ad" })) {
      graph.set(from, new Map([...targets].map(to => [to, { from, to, rules: [] }])));
    }
    markCycles(graph);
    const baseline = new Set(["cycle a -> b", "cycle b -> c", "cycle c -> a", "cycle old -> gone"]);
    expect([...graph.values()].flatMap(edges => findings(edges.values(), baseline))
      .map(item => item.key)).toEqual(["cycle a -> c", "cycle d -> d"]);
  });

  it("reports new imports in ESLint even for unsaved source", { timeout: 60000 }, async () => {
    const [result] = await new ESLint().lintText('import "react";', {
      filePath: "src/features/example/application/useCase.ts",
    });
    expect(result.messages).toContainEqual(expect.objectContaining({
      ruleId: "architecture/boundaries", severity: 2, line: 1,
    }));
  });
});

describe("split feature contracts", () => {
  it("keeps the migration exception list empty", () => {
    expect(readBaseline().size).toBe(0);
  });

  it("accepts only registered, named and local re-exports", () => {
    const path = "src/features/map/public/sdk.ts";
    const valid = 'export { KAKAO_SDK_SRC } from "../infrastructure/kakaoSdk";';
    expect(isPublicContract(path, valid)).toBe(true);
    expect(isPublicContract("src/features/map/public/other.ts", valid)).toBe(false);
    for (const code of [
      'export * from "../hooks/useKakaoMap";',
      'export { x } from "../../other/private";',
      'export { x } from "../public/other";',
      'export { x } from "@/features/other/private";',
      'export const x = 1;',
      'import "react"; ' + valid,
    ]) expect(isPublicContract(path, code)).toBe(false);
  });

  it("still rejects internal and shared feature imports", () => {
    const code = 'import "@/features/map/public/sdk"; import "@/features/map/infrastructure/kakaoSdk";';
    const rules = file => [...inspect(file, code).values()].map(edge => edge.rules);
    expect(rules("app/example.ts")).toEqual([[], ["private-entry"]]);
    expect(rules("shared/example.ts")).toEqual([["shared-to-feature"], ["private-entry", "shared-to-feature"]]);
  });
});
