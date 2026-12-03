# Current work: FE #477 이해 조건 칩

- Branch: `feat/477-need-state-chips`, PR #482 (`develop` 대상, ready for review; not merged), latest local head `41dbeb89`.
- BE contract: PR #919 merged to BE `develop` at `16eb898d`; polling exposes nullable `needState: { where: string[], what: string[] }` only for completed non-degraded LLM proposals. AI topic-shift/reset is not part of this field.
- Implementation: attach snapshot needState only to its matching completed proposal turn; render safe region names and allowlisted concept labels; chip edits use existing REFINE composer. URL exploration IDs now load after mount to keep server/client hydration consistent on deep links.
- Verification: focused Vitest suites 31 passed; Playwright deep-link chip-edit/refine E2E 1 passed and asserts no hydration error; `npx tsc --noEmit`, targeted ESLint, `git diff --check` passed. Regenerated types from BE develop with no diff.
- Remaining: staging API DNS fails (`staging-api.onmaru.site` cannot resolve), so live polling → chip → REFINE acceptance cannot be checked here. New head currently has no PR-associated checks and no review request; keep #477 open until required checks/review and acceptance are complete.
