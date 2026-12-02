# Current work: FE #477 이해 조건 칩

- Branch: `feat/477-need-state-chips` from FE `develop` commit `ed264712`.
- BE contract: PR #919 proposes nullable polling `needState: { where: string[], what: string[] }`, populated only for completed non-degraded LLM proposals. AI topic-shift/reset is not part of this field.
- Implementation: attach snapshot needState only to the matching completed proposal turn; display region names from response resources and allowlisted concept labels; chip edit pre-fills the existing REFINE composer. Unknown codes are hidden.
- Verification: 28 focused Vitest tests passed; `npx tsc --noEmit`, targeted ESLint and `npm run build` passed.
- Next: wait for BE #919 to merge, regenerate FE API types from merged OpenAPI, then run the connected polling-to-REFINE E2E and update the #477 PR. Keep #477 open until its integration acceptance passes.
- Risk: backend CI Java lane for PR #919 is still reported `in_progress`; #896 staging verification is blocked because `staging-api.onmaru.site` does not resolve from this environment.
