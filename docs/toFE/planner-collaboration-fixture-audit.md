# Planner collaboration fixture audit

Date: 2026-12-29 KST

## Scope and contract result

The repository currently contains map-room collaboration (`src/features/map/collaboration`) but no planner page, planner HTTP client, or handling for `PLAN_READY`, `PLAN_CHANGED`, `PLAN_HEAD`, `readPlan`, or `listChanges`. Therefore the HTTP/WS planner requirements cannot be verified as a live product flow on this branch. The deterministic planner domain fixtures added by this audit encode the required revision, gap, reconnect ordering, and `stopId` projection rules, but they are not a substitute for wiring a planner presentation and transport.

The existing map cursor implementation had these contract gaps:

- `CURSORS` replaced the complete cursor collection instead of merging the incremental batch by `memberId`.
- `PRESENCE.online=false` did not clear a cursor, and a late cursor packet could revive an offline member.
- unchanged coordinates were transmitted, and a hide/leave clear could be dropped by the throttle.
- cursor state remained visible through reconnect, and the shared context made all map collaboration consumers observe cursor-only updates.

The changes merge cursor batches, hide the current member, clear null/offline members, reject stale revival while offline, gate changed coordinates to 80 ms, immediately clear on hide/unmount, reset without replay on reconnect, and split cursor context from stable room/pin state. `WELCOME` and snapshot recovery clear old cursor state.

Planner fixtures verify that HTTP receipts and `PLAN_CHANGED` in either order request revision application once, stale/duplicate revisions are ignored, contiguous changes are combined, gaps fall back to a full read, reconnect normalization preserves date/position order, and repeat visits sharing a `placeId` remain distinct by server `stopId` in both list and map projections.

## Reproducible fixture measurements

Environment: Microsoft Windows 11 Home 10.0.26300 x64, Intel Core i7-1255U (12 logical processors), Node v22.20.0, React 19.2.4, Vitest 4.1.12. Tests used only synthetic coordinates and identifiers.

| Measurement | Before | After | Samples | Meaning |
| --- | ---: | ---: | ---: | --- |
| Non-cursor consumer commits during cursor updates | 101 | 1 | 100 cursor updates | jsdom context fixture; initial commit included |
| Coordinate messages in one virtual second | 9 | 13 | 1,000 changed samples at 1 ms | old 100 ms gate vs 80 ms changed-only gate; after remains below 15/s |
| Peer snapshot projection CPU p95 | N/A | 0.462 ms | 1,000 projections of 60 days × 20 stops | local pure list/map projection only; not network or paint latency |

Run:

```powershell
npx vitest run src/features/map/collaboration/collaborationRender.test.tsx src/features/planner/domain/collaboration.measure.test.ts --reporter=verbose --silent=false
```

Timing varies by machine and load. Render counts and virtual send counts are deterministic; the CPU p95 is the recorded run on the environment above.

### Integrated branch rerun

The integration branch reran these tests on the same Windows 11 x64, i7-1255U, Node 22.20.0, React 19.2.4 and Vitest 4.1.12 environment. The projection figure below comes from the standalone measurement run. There is no pre-change peer projection or live peer paint measurement to compare.

| Measurement | Before | After | Samples | Environment and coverage |
| --- | ---: | ---: | --- | --- |
| Non-cursor consumer commits | 101 | 1 | 100 cursor updates plus the initial commit | React context fixture in jsdom |
| Changed coordinate sends in one second | 9 | 13 | 1,000 changed samples 1 ms apart | Vitest virtual-clock fixture |
| Peer snapshot projection CPU p95 | Unmeasured | 0.706 ms | 1,000 projections of 60 days × 20 stops | Node fixture using synthetic input |
| A-save to B-list-and-POI paint p95 | Unmeasured | Unmeasured | 0 | Live planner runtime and test accounts pending |

The integration also checks the rolling 15-message limit when movement and immediate clears alternate. Socket replacement discards peer cursor state and late frames. The planner fixture releases a failed latest read or gap-recovery request so a subsequent head notification can retry it.

## Verification

```powershell
npx vitest run src/features/map/collaboration/collaborationRender.test.tsx src/features/planner/domain/collaboration.measure.test.ts src/features/map/domain/collaborationCursor.test.ts src/features/map/application/cursorSendGate.test.ts src/features/planner/domain/collaboration.test.ts src/features/map/collaboration/reducer.test.ts
npx eslint src/features/map/collaboration/MapCollabProvider.tsx src/features/map/collaboration/CollabCursorsOverlay.tsx src/features/map/collaboration/collaborationRender.test.tsx src/features/map/application/cursorSendGate.ts src/features/map/application/cursorSendGate.test.ts src/features/map/domain/collaborationCursor.ts src/features/map/domain/collaborationCursor.test.ts src/features/planner/domain/collaboration.ts src/features/planner/domain/collaboration.test.ts src/features/planner/domain/collaboration.measure.test.ts
npx tsc --noEmit
```

The installed `next@16.4.6` package does not include the repository-mandated `node_modules/next/dist/docs` directory. Before editing the client boundary, the current official Next.js 16 Server/Client Components and `use client` documentation was reviewed instead. No route, page, server component, or data-fetching code changed.

That dependency installation note applies to the originating collaboration worktree. The integrated worktree includes the local Next.js 16 server/client, authentication, and error-handling guides. The admin planner page uses a client composition boundary for the existing in-memory admin session and polling use case.

### Integrated verification

```powershell
npx vitest run --config ./vitest.config.mts src/features/admin-planner src/features/admin/components/AdminSidebar.planner.test.tsx src/lib/api/client.baseUrl.test.ts src/lib/api/client.contract.test.ts src/features/map/collaboration src/features/map/domain/collaborationCursor.test.ts src/features/map/application/cursorSendGate.test.ts src/features/planner/domain --reporter=dot --silent=false
npx vitest run --config ./vitest.config.mts src/features/map/collaboration/collaborationRender.test.tsx src/features/planner/domain/collaboration.measure.test.ts --reporter=verbose --silent=false
npx tsc --noEmit
$sourceFiles = @(git diff --name-only origin/develop | Where-Object { $_ -match '\.(ts|tsx)$' })
npx eslint $sourceFiles
$formatFiles = @(git diff --name-only origin/develop | Where-Object { $_ -match '\.(ts|tsx|css)$' })
npx --yes prettier --check $formatFiles
$newSource = @(git diff --diff-filter=A --name-only origin/develop | Where-Object { $_ -match '\.(ts|tsx|css)$' })
npx --yes prettier --check $newSource
npm run build
npm run build-storybook -- --output-dir "$env:TEMP/onmaru-fe1008-storybook-integrated" --quiet
npx vitest run --config ./vitest.config.ts --project storybook AdminPlannerStatusView.stories.tsx
git -c core.whitespace=cr-at-eol diff --check origin/develop
```

Targeted Vitest passed 61 tests in 14 files. The standalone measurement suite passed both tests. TypeScript, touched TypeScript/TSX ESLint, production build, Storybook build and all seven Chromium story tests passed. A separate Playwright check of the static Storybook found no horizontal overflow and identical loading/loaded card rectangles at 320 px and 1280 px across the four loaded status fixtures. Prettier passed for newly added sources. Its all-touched check flags eight legacy files that already fail on `origin/develop`. The branch whitespace check passed with Git configured to recognize the existing CRLF endings of `types.ts`.

Two local Playwright scripts additionally ran Chromium against the built Storybook and the production-built admin route:

```powershell
node "$env:TEMP/onmaru-fe1008-admin-browser.cjs" "$env:TEMP/onmaru-fe1008-storybook-integrated"
$env:NEXT_PUBLIC_API_URL = '/api/proxy'
$env:NEXT_PUBLIC_API_URL_INTERNAL = 'http://127.0.0.1:1'
npm run build
node "$env:TEMP/onmaru-fe1008-admin-route.cjs"
```

All five route fixtures passed. ADMIN fetched once with the expected Bearer authorization, and long metrics fit at 320 px. The proxy 403 rendered the access-denied message. EDITOR, USER and anonymous sessions made zero planner status requests. The test initially used the local cross-origin HTTP API setting, which the production CSP blocked. The same-origin fixture build passed with the existing CSP active and all API responses intercepted by Playwright.

## Live integration dependency

No production or staging endpoint was called. No authenticated server URL or two test accounts were supplied, so this audit does not claim a real two-browser/server integration test. That test remains dependent on a planner runtime being implemented in this branch plus an authenticated non-production server and two authorized accounts. It must measure A-save to B-list-and-POI paint, verify `PLAN_READY`/`readPlan`/changes recovery over a real reconnect, and confirm zero duplicate stops and final revision mismatch.
