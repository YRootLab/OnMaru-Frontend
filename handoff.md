# Current work: FE #477 이해 조건 칩

- Branch: `feat/477-need-state-chips`, PR #482 (`develop` 대상, ready for review; not merged).
- BE contract: PR #919 merged to BE `develop` at `16eb898d`; polling exposes nullable `needState: { where: string[], what: string[] }` only for completed non-degraded LLM proposals. AI topic-shift/reset is not part of this field.
- Implementation: attach snapshot needState only to its matching completed proposal turn; render safe region names and allowlisted concept labels; chip edits use the existing REFINE composer. Unknown codes stay hidden.
- Verification: 28 focused tests and local fixture Playwright passed before this continuation. Added a repository-to-hook regression test using the exact generated BE `ExplorationSnapshot` and `NeedState` contract; current focused suite: 7 tests passed, `npx tsc --noEmit`, targeted ESLint, and `git diff --check` passed. Regenerated types from BE develop with no diff.
- Remaining: staging API DNS currently fails (`staging-api.onmaru.site` cannot resolve), so live polling → chip → REFINE acceptance is not verifiable here. Require PR checks and shared-change approval before merge; keep #477 OPEN until staging acceptance.
