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

## Verification

```powershell
npx vitest run src/features/map/collaboration/collaborationRender.test.tsx src/features/planner/domain/collaboration.measure.test.ts src/features/map/domain/collaborationCursor.test.ts src/features/map/application/cursorSendGate.test.ts src/features/planner/domain/collaboration.test.ts src/features/map/collaboration/reducer.test.ts
npx eslint src/features/map/collaboration/MapCollabProvider.tsx src/features/map/collaboration/CollabCursorsOverlay.tsx src/features/map/collaboration/collaborationRender.test.tsx src/features/map/application/cursorSendGate.ts src/features/map/application/cursorSendGate.test.ts src/features/map/domain/collaborationCursor.ts src/features/map/domain/collaborationCursor.test.ts src/features/planner/domain/collaboration.ts src/features/planner/domain/collaboration.test.ts src/features/planner/domain/collaboration.measure.test.ts
npx tsc --noEmit
```

The installed `next@16.4.6` package does not include the repository-mandated `node_modules/next/dist/docs` directory. Before editing the client boundary, the current official Next.js 16 Server/Client Components and `use client` documentation was reviewed instead. No route, page, server component, or data-fetching code changed.

## Live integration dependency

No production or staging endpoint was called. No authenticated server URL or two test accounts were supplied, so this audit does not claim a real two-browser/server integration test. That test remains dependent on a planner runtime being implemented in this branch plus an authenticated non-production server and two authorized accounts. It must measure A-save to B-list-and-POI paint, verify `PLAN_READY`/`readPlan`/changes recovery over a real reconnect, and confirm zero duplicate stops and final revision mismatch.
