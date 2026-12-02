# Current work: FE #477 이해 조건 칩

- Branch: `feat/477-need-state-chips` from FE `develop` commit `ed264712`.
- BE contract: PR #919 proposes nullable polling `needState: { where: string[], what: string[] }`, populated only for completed non-degraded LLM proposals. AI topic-shift/reset is not part of this field.
- Implementation: attach snapshot needState only to the matching completed proposal turn; display region names from response resources and allowlisted concept labels; chip edit pre-fills the existing REFINE composer. Unknown codes are hidden.
- Verification: 28 focused Vitest tests passed; the Playwright chip-edit-to-refinement test passed with the mock journey fixture; `npx tsc --noEmit`, targeted ESLint, `npm run build`, and `git diff --check` passed.
- API types: generated `NeedState` from BE PR #919 OpenAPI and referenced that generated schema in the FE journey contract.
- Next: after BE #919 merges, regenerate API types from merged develop OpenAPI and replace the fixture-only E2E with a connected polling-to-REFINE integration E2E. Keep #477 open until that acceptance passes.
- Risk: PR #919 Java CI remains in progress; #896 staging verification is blocked because `staging-api.onmaru.site` does not resolve from this environment. The latest FE commits had no GitHub check suite when queried; a normal SSH push is needed to trigger PR checks.
