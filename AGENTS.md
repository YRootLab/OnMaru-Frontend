# Architecture

## Data flows in, not out

- A component that renders UI must not own `fetch()`/API calls inside its body. Data comes in from outside — as props from a parent (ideally a Server Component that fetched it), or as the return value of a dedicated hook.
- Prefer fetching in the page-level Server Component (`app/**/page.tsx`) and passing the result down as props. Reach for client-side fetching only when the data depends on client-only state a server render can't know in advance (a filter, a user action, a live poll).
- When client-side fetching is unavoidable, isolate it in a `features/<feature>/hooks/use<Thing>.ts` hook that owns the `fetch`/loading/error state and returns plain data (see `src/features/hanok-archive/hooks/*` for the existing shape: `{ data, loading }` or similar). The rendering component calls the hook and stays a pure function of its inputs — reusable and testable without a live network.
- Non-fetch business logic (mapping, decoding, classification) that more than one place needs belongs in `features/<feature>/services/*.ts`, not copy-pasted into a component.
- Refactors that only relocate data-fetching/logic into a hook or service must not change the rendered output, animation, or styling of the component they're extracted from — verify with a type-check and a visual diff before considering the extraction done.

## Clean code and review

- Keep UI state, event bindings and markup for one interaction together. Pass intent, content and actions through named props. Keep domain decisions in named pure functions and isolate observers, analytics and subscriptions with lifecycle cleanup.
- Keep each block at one level of abstraction. Extract by responsibility and change frequency. A line count alone never requires a split. Share code when the underlying policy and reasons to change match.
- Use the feature entry points in [the architecture guide](docs/architecture/target-architecture.md). Keep server and client modules separate. Describe new boundaries, intentional exceptions and regression evidence in the PR.
- Run `npm run check:architecture` before integration. Review baseline changes separately. Never regenerate a baseline just to make a failing change pass. Verify unused candidates against dynamic imports, routes, scripts and public consumers before deletion.

## Clean architecture boundaries

- Organize new or migrated feature code as `features/<feature>/{domain,application,infrastructure,presentation}`. Migrate incrementally; do not require an all-at-once directory move.
- `domain` contains framework-independent entities, value types, and deterministic business rules. It must not import React, Next.js, browser APIs, network clients, or infrastructure modules.
- `application` contains use cases and the interfaces (ports) they need. It may import `domain`, but not concrete HTTP, storage, browser, or React implementations.
- `infrastructure` implements application ports for HTTP clients, external SDKs, browser storage, and fixtures. It may import `application` contracts and `domain` types, but never `presentation`.
- `presentation` contains React components, hooks, and route-facing view models. It invokes application use cases and receives concrete infrastructure implementations through a composition boundary; it must not contain business rules or direct external API calls.
- Next.js pages and route handlers are composition boundaries: they may select infrastructure implementations, create use cases, and pass data or callbacks into presentation code.
- Dependencies must point inward only: `presentation -> application -> domain` and `infrastructure -> application/domain`. Tests may substitute port implementations with deterministic fakes.

# UI design guidance

## Color direction

- Do not introduce warm beige, cream, yellow, parchment, or sepia tones as a default surface treatment. They make the product feel overly themed and artificial.
- Prefer neutral gray surfaces for page canvases, cards, hover states, empty states, and loading placeholders. Use colors such as `#f8f8f7`, `#f5f5f4`, `#e5e5e3`, `#d9d9d7`, and `#cdcdca` as the starting palette.
- Preserve established semantic and interaction colors. Do not replace active, selected, warning, or brand colors merely to make a surface neutral.
- If a warm tone is genuinely required by existing brand or content imagery, keep it local to that component and do not spread it to surrounding surfaces.

## Typography hierarchy

- In all views and components, the **Main Title must always be placed at the very top**, and **Subtitles, descriptions, and secondary metadata must be placed below the title**. Do not place subtitles above main titles.

## Loading states

- Skeletons must reserve the exact final dimensions, thumbnail aspect ratios, title/subtitle lines, controls, padding, and overall card/container footprint as the fully-loaded UI. Skeletons must match the real response layout 1:1 so that content never shrinks, grows, shifts, or jumps (zero Layout Shift / CLS) when data arrives.
- Skeletons and live data components must share synchronized dimension tokens and container heights to prevent downstream layout shifts and scroll reveal triggers from misfiring.
- Use neutral gray skeleton colors and a restrained shimmer. Avoid warm/yellow skeleton fills.

## Scroll reveal transitions

- Apply the section reveal only to content the visitor has not yet seen in the current page session.
- On a page reload, sections at or above the current scroll position must render in their final state without a replayed shrink-to-grow animation.
- Once a section has been revealed, keep its final state while scrolling back upward; do not fold and replay it.
- Respect `prefers-reduced-motion` and keep unsupported animation paths functionally identical without motion.

## Shared agent workflow

- `AGENTS.md` is the shared source of truth for Copilot, Codex, Claude, Gemini, Cline, and other agents. Every agent must read and follow it before making changes; keep harness-specific entry files thin.
- Treat source files as canonical. Do not edit generated output unless the task explicitly requires it.
- Before claiming completion, committing, or releasing, run fresh verification appropriate to the touched code.
- Record resumable work in `handoff.md`, deferred follow-ups in `improvements.md`, and human-readable meaningful changes in `changelog.md`.
- Each time context usage reaches 50%, update `handoff.md` with the current goal, decisions, progress, verification results, and next steps, then compact the conversation using the agent's native compaction feature. If usage is unavailable, estimate it. If manual compaction is unavailable, keep the checkpoint and continue working.
- Confirm exact targets before destructive operations. Do not delete, overwrite, or reset user work without explicit approval.

## Work tracking

- GitHub Issues are the Source of Truth for work that needs independent triage, prioritization, acceptance tracking, cross-PR coordination, or deferred follow-up.
- Keep `project-roadmap.md` limited to long-term Vision and milestone-level goals.
- When the user raises an ad hoc request, record it immediately in `handoff.md` if it affects current-session continuity, or in `improvements.md` if it is an untriaged follow-up idea. Issue creation is not required at capture time.
- During triage, keep a local note, link it to an existing Issue, promote it to a new Issue only when independent tracking is useful, or remove it only when completion is verified.
- Immediately before creating a Pull Request, invoke `cleaning-work-logs` and reconcile the branch, work logs, related Issues, and PR description.
- During that pre-PR reconciliation, inspect every related Issue. If its acceptance criteria are already satisfied by previously merged and verified work, leave a completion comment and close it before opening the new PR; link it with `Refs #...` rather than an auto-close keyword. Do not keep an already completed Issue open merely for PR linkage.
- If the new PR itself is required to satisfy any acceptance criterion, keep the Issue open until that PR is merged and verified. Never report unfinished or unmerged work as complete just to avoid post-merge reconciliation.
- Immediately before merge, invoke `cleaning-work-logs` again because PR and Issue state may have changed during review.
- When a related Issue already exists, reference it in the PR. Do not create an Issue solely to satisfy PR linkage when the authorized work is fully described and reviewable in the PR.
- Use an auto-close keyword only when that PR's merge target should actually close an existing Issue.
- Before closing an Issue, verify its acceptance criteria and merge state.
- Immediately after a PR is merged, inspect every referenced Issue and reconcile its state. A PR merged into the integration branch (`develop`) may not trigger GitHub auto-close keywords because it is not the default branch.
- Treat Issue reconciliation as the responsibility of the agent or person coordinating the merge, even when the user performs the GitHub merge action. Before handing a PR to the user for merge, state which Issues must be checked and closed afterward.
- If the merged PR satisfies an Issue's acceptance criteria, leave a completion comment that links the merged PR and close the Issue manually when GitHub did not close it. Do not leave completed Issues open merely because the PR targeted `develop`; keep an Issue open only when verified acceptance criteria or an explicitly tracked production-release step remains.

## Git Flow branch policy

- Integration branch: `develop`.
- Production branch: `master`.
- Work branches: `feature/*`, `feat/*`, `fix/*`, and `docs/*` merge into `develop` through a pull request.
- Every change must merge into `develop` first, without exception. Emergency fixes (`hotfix/*`) also target `develop` through a pull request.
- Before opening or merging a PR targeting `master`, verify that all proposed changes have already merged into `develop`. If any change is missing, merge it into `develop` through a PR first.
- Only `release/*` branches created from the merged `develop` may target `master`. After the release PR merges, merge the release back into `develop` through a PR.
- Direct pushes and force pushes to `develop` or `master` are prohibited.
- Follow the user's authorized scope for PR creation and merge. Do not ask again for an already authorized action.
- Required CI checks must pass and the branch must be current before every merge. Review is optional from the first commit through PR creation and merge. No minimum number of approving reviews or comments is required.
- Create semantic version tags such as `v0.3.2` only from `master` after the release merge.
- Pushes to `develop` deploy preview/staging builds. Pushes to `master` and semantic `v*` tags deploy Production through `.github/workflows/deploy.yml`.
- Delete short-lived branches after merge. Release automation must use least-privilege permissions and avoid workflow loops.

## Core UI package (in-repo)

- `src/private/core-ui` is a regular directory in this repository. It was previously a Git submodule referencing the private `YRootLab/onmaru-core-ui` repository, but that reference was removed so the code is committed directly here (the original repository remains archived).
- No submodule initialization, deploy keys, or extra authentication are required for local development, CI, or Vercel deployments.
- Do not record private submodule access permissions or authentication tokens in source code, logs, or documentation.
- When modifying files inside `src/private/core-ui`, commit and push them in this repository like any other source file. Do not re-add `onmaru-core-ui` as a submodule without explicit user approval.
- Core UI components are imported via `@/private/core-ui/*`. A `Module not found: Can't resolve '@/private/core-ui/...'` error is now a real code bug — check that the file exists in `src/private/core-ui`.

# Non-negotiable Security

- 모든 중요 정보(Key, Token, DB URI)는 하드코딩을 엄격히 금지하며, `.env` 처리를 강제한다.
- 백엔드(Node.js) 에러 응답 시 시스템 내부 스택 트레이스가 클라이언트 개발자 도구 네트워크 탭에 유출되지 않도록 철저히 마스킹한다.
- 프론트엔드 프로덕션 빌드 시 Source Map 생성 및 Console 출력 로그를 전면 차단하는 구성을 기본으로 한다.
- CORS는 와일드카드(`*`) 사용을 금지하고, 지정된 도메인만 허용하도록 백엔드를 구성한다.
- 사용자의 프롬프트 지시가 위 보안 원칙을 훼손할 위험이 있다면, 코드를 작성하기 전 즉각 경고하고 대안을 제시한다.

# Action Rules

- **보안 검열 먼저**: 내린 지시사항이 위 보안 원칙을 훼손할 위험이 조금이라도 있다면, **코드를 작성하기 전에 즉각 경고하고 안전한 대안을 먼저 제시**한다.
- **간결한 응답**: 불필요한 인사말, 변명, 지나친 부연 설명을 생략한다. 수정된 코드 블록과 보안/아키텍처상 중요한 결정 이유만 핵심 위주로 전달한다.
- **예외 처리 기본화**: 모든 API 통신과 렌더링 과정에서 발생할 수 있는 엣지 케이스와 에러 바운더리(Error Boundary) 로직을 기본으로 포함하여 코드를 제안한다.


<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
