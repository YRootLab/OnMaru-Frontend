# Current work: PR #575 review follow-up

- Verified valid findings and fixed detail SEO fallback, page-scoped metadata, GraphQL pagination and response mapping, request field-count limit, rate-map capacity, proxy matcher/decoding, and journey stream cleanup.
- Verification passed: 25 focused tests, TypeScript `--noEmit`, touched-file ESLint, and `npm run build` (113 static pages; `/api/graphql`, `/robots.txt`, and `/sitemap.xml` emitted). No live upstream/API smoke test was run.
- Kept `/admin` crawlable so crawlers can read middleware `X-Robots-Tag: noindex`; `robots.txt` still disallows `/api`. Locale-aware `buildAlternates(pathname, locale)` already exists and public route metadata callers pass `params.locale`.
- PR #575 remains open against `develop`; existing GitHub inline threads were already resolved. Update the PR description template and recheck CI/review state after publishing this follow-up.

# Current work: PR #576 stamp-book conflict resolution

- Follow-up review verification: ranking withdrawal, server-driven region goal copy, `overflow-x: clip`, and the close ref guard are already present. The medium desktop grid now uses four columns from 1121–1319px; loading cards share the same `StampsGrid`. Native reward dialog key events bypass the stamp modal keyboard handler, with focused coverage added.
- Re-run stamp tests, TypeScript, touched-file ESLint, and production build; then push the reviewed follow-up and resolve the new open PR thread after validation.
- Branch: `feature/stamp-book-figma` (`f326b63f`), based on the earlier `develop` revision `50e7993c`.
- Merged current `origin/develop` (`4e1a54ff`) to bring the branch current with the merged SEO work. The Figma layout remains, while stamp cards use the current server-code color/gray SVG manifest and retain login, eligibility, reward, and ranking flows.
- The merge changed the desktop grid to the Figma 444px/876px split and restores the Figma 12-stamp order and short labels. The server-code SVG manifest and gray-state route remain the sole seal-art sources; redundant WebP seal pairs were removed. Merge commit `213e8516` is pushed, and GitHub reports no branch conflicts.
- Follow-up review fixes: the completed region-goal copy now uses `requiredRegionCount`; the stamp detail modal traps Tab focus and uses a shared ref guard against duplicate close callbacks. The reward dialog and ranking withdrawal path were already present after the develop merge. Added focused tests for the goal copy and focus wrapping.
- Verification: 74 tests across 22 stamp test files, touched-file ESLint, TypeScript `--noEmit`, and `npm run build` passed. Push these follow-up fixes, resolve verified review threads, and check the updated PR CI and approval status.

# Completed work: PR #574 SEO review follow-up

- Updated `yshls/seoaeo` with latest `origin/develop` (merge commit `58f3f27b`).
- Added locale-aware canonical and Open Graph URLs to public route metadata, including localized homepage, discover, hanok, journey, map, seasons, SoriMaru, stamps, works and detail routes. Robots now disallows only `/api`, leaving middleware `X-Robots-Tag` available for private routes.
- `seo.test.ts`, touched-file ESLint, TypeScript and production build passed. Local HTTP checks confirmed canonical and `og:url` on `/ja/discover`, `/en/sorimaru` and `/ko/stamps`; robots.txt lists only `/api` as disallowed.
- The new CodeRabbit FAQ finding was valid: translated the FAQ content for all four locales and made the WebPage JSON-LD language follow the route locale. JSON parse checks passed for all locale message files; targeted lint, SEO/middleware tests (5), TypeScript and production build passed. HTTP checks returned 200 and the correct FAQ title for `/ko`, `/en`, `/ja` and `/zh`.
- Pushed commit `1ed174dd` to PR #574, resolved all four inline review conversations, and confirmed the PR merged to `develop` as `4e1a54ff` on 2026-12-29.

# Stamp book #1009 integration

## 2026-12-29 · Stamp 3001 stale mock session fix

- Chrome Network showed `GET /api/proxy/api/v1/me/stamp-book` returning 401 while the public stamp catalog remained available. A stale `onmaru.mock_session` flag was incorrectly treated as a real login in API mode, which caused the personal-book failure screen to hide the catalog.
- `fix/stamp-book-stale-mock-session` gates mock-session handling on `USE_MOCK` in both auth and member API paths. The regression test proves API mode queries `/members/me` even when the stale flag is present.
- Verified 22 focused auth/stamp tests, TypeScript, touched-file ESLint, and a 3001 browser probe with the stale flag injected: 12 gray stamp SVGs rendered, no catalog error, only the expected `/members/me` 401, and no `/me/stamp-book` request.


- `feature/stamp-book-1009-integrated` starts at `origin/develop` `50e7993c`. It applies the focused frontend changes from `ddc8de1c`, `82d20482`, `e680e0ec` and `4946f3d9`. The twelve canonical files and validator match artwork commit `6f0f02da` byte for byte. Frontend PR #576 supplied reviewed layout and illustrations.
- Existing check-in and ranking consume server results. Eligibility gates check-in in the map, journey recommendations and K-Maru. The application distinguishes first visit (201) and replay (200), deduplicates awards, and handles CSRF, rate limit, missing place and location errors. Account changes cancel pending stamp work and clear private stamp, reward and CSRF state.
- Rewards use a separate feature flag, `NEXT_PUBLIC_STAMP_REWARDS_ENABLED`, which defaults OFF. The gated paths cover reads, claims, equipment and listening, with refresh after check-in, a public visit review or completed listening. The 30-, 90- and 120-day entries each render an independent fallback thumbnail and label.
- The asset manifest keeps twelve authored transparent color SVGs with embedded PNGs and derives twelve gray SVG URLs from those originals at build time. Figma session `72006ff2-da2e-49ce-8230-b6383649d23d` updated the component set `373:2562` in file `WgsJrK8b9gKsEUJ5W1EmkH`. Dependency screenshots for guide, desktop `400:2649` and mobile `400:3004` are in `%LOCALAPPDATA%/Temp/onmaru-stamp-source-f2f0abd7`. The supplied source is a closest match for the Hahoe mask, Silla pattern, Jeju thatch and royal seal/cloud motifs.
- Verification uses a loopback-only fixture upstream. Vitest passes 152 tests in 27 files. `verify.py` passes OpenAPI 1.4, embedded examples, seven fixtures and fifteen asset keys. TypeScript, ESLint for changed source files, `git diff --check`, the SVG validator and the production build pass. The advisory default Prettier check reports style differences in 60 files.
- Edge fixture screenshots and the runner are in `%LOCALAPPDATA%/Temp/stamp1009-integrated-evidence`. Desktop has six columns and twelve gray guest SVGs. Mobile has four columns, three color and nine gray member SVGs, and no horizontal overflow. The suite covers login, night conditions, collected detail, ranking, private-book failure, and the flag-off default with zero reward calls. With the flag on, it verifies gift fallbacks, claim, equipment restoration and logout.
- Live eligibility remains tracked in [backend #1013](https://github.com/YRootLab/OnMaru-backend/issues/1013), which records the 404. Authenticated staging verification, V079, and the planner-export/diary completion triggers remain pending with [backend #1008](https://github.com/YRootLab/OnMaru-backend/issues/1008), [backend #1009](https://github.com/YRootLab/OnMaru-backend/issues/1009) and [backend PR #1014](https://github.com/YRootLab/OnMaru-backend/pull/1014). A frontend merge alone does not satisfy these backend acceptance criteria.

# 2026-12-07 · 여정 검색 대기 UX 조정

- Branch: `hotfix/journey-waiting-ux` (`origin/master` `f4df8438` 기반, 로컬 worktree `/tmp/onmaru-fe-waiting`).
- 홈 검색 입력 글자를 1px 줄이고 검색창과 추천 태그의 간격을 약 0.82배로 조정.
- 여정 대기 화면의 기존 벡터 장면을 온이·한옥·전통시장 이미지로 교체하고, 작은 탐색 표시와 모션 감소 대응을 추가. 배경 121KB WebP와 온이 투명 cutout 6KB WebP를 분리해 8초 걷기·탐색 동작을 적용. 모션 감소 시 정지.
- 질문 전송 직후 `pendingQuery`부터 run 진행까지 입력·보내기를 잠그고, 동기 중복 전송도 ref로 차단.
- 검증: 관련 Vitest 30개, TypeScript `--noEmit`, 수정 파일 ESLint, `git diff --check` 통과. Playwright로 280px 표시 크기와 CSS 이동·모션 감소 정지 확인. 운영 hotfix 배포 준비.

# Current work: AI홈마루(`homeai`) 백엔드 여정 AI 정책·계약 정렬

- Branch: `yshls/homeai` (`origin/master` `01672da4` 기반).
- Summary:
  - 되묻기(`CLARIFICATION_REQUIRED`) 응답 복원: 운영 백엔드(`master`)의 `listTurns`에서 `clarification`이 `null`로 내려올 때 `snapshot.latestRun.clarification`으로 보완하고, `REGION_MISSING` 시 빠른 지역 선택 칩 제공 및 0단계 타임라인의 중복 문구 노출 제거.
  - 다중 턴 초기 의도 보존 및 `clarificationAnswer` 계약 정합화: 보드가 아직 확정되지 않은 초기 되묻기 직후 후속 질문(`대전에서 말이야` 등) 전송 시 1턴의 여행 주제 질의를 함께 결합(`240`자 코드포인트 상한 준수)하고, 백엔드 `ExplorationController.regionCode` 검증 규칙에 맞춰 `choiceId: null` + 비어 있지 않은 `text`만 전송하도록 정규화.
  - 백엔드 AI 허용 범위(`HANOK`, `TRADITIONAL_MARKET`, `ODII` 등) 및 차단 키워드(`교통`, `날씨` 등)에 맞춰 하단 추천 칩·빈 화면 예시·홈 무드 옵션 문구와 `NeedState` 대문자 Concept 코드(`DefaultPlanAuthorityGate.CONCEPTS` 20종) 라벨 매핑 정렬.
  - 동기 Intake 거절(`422 JOURNEY_SCOPE_UNSUPPORTED`, `PRIVACY_REDACT_REQUIRED`, `SAFETY_BLOCKED`, `429 RATE_LIMITED`) 사유별 한국어 안내 문구 표시 및 되묻기 자유 입력창 한글 IME 조합 중 `Enter` 오작동 방지(`isComposing` / `keyCode === 229`).
# Current handoff: stamp navigation visibility

- The `/stamps` route was returning no shared header, which also removed all global navigation on that page. Desktop navigation, the mobile menu, and the mobile tab bar now include the stamp-book route, and the header suppression is limited to `/admin`.
- Changes are in `src/shared/components/Header/Header.tsx` and `src/shared/components/Header/GlobalMobileTabs.tsx` on `fix/stamp-book-stale-mock-session-verify`.
- Targeted ESLint and TypeScript passed. The production build passed, and Playwright verified visible stamp navigation on `/ko/stamps` at 1280px and 390px against the restarted port 3001 server.
- The first PR CI run caught the desktop header alignment test's stale five-item expectation after adding the stamp link; the test now expects six items and asserts the stamp navigation entry. Removed the unused `SearchAreaIcon` import identified by CodeQL.

## 2026-12-30 production stamp integration

- Reviewed the supplied README, stamp guide, OpenAPI and examples against develop commit 04df368a. The existing repository already implements the plural eligibility query and the authenticated, CSRF-protected check-in request.
- Ran the supplied public eligibility probe at 01:33 KST. The production map returned 20 HANOK places each in Jeonju and Seoul. Eligibility returned HTTP 200 with 40 NOT_ELIGIBLE results and zero eligible candidates in those samples. The payload matched the contract. The catalog classification and stamp eligibility differed for the sampled places. The backend cause is unverified.
- Started npm run dev:prod-api -- --port 3118. The same-origin production proxy returned HTTP 200 for the map sample and stamp catalog. The catalog returned schema 1.3 with 12 stamps.
- Focused Vitest run passed 77 tests across 23 files. Live check-in and stamp awards remain unverified because no eligible test place or authorized test account and setup were provided. Verification used public GETs only.
- Chromium confirmed the unavailable message and absent check-in action on two map loads for an ID drawn from the live Jeonju list. The stamp book showed the live catalog stamp with its guest login label. A gray stamp asset returned 500 during the initial Next compilation and returned 200 on retry. Targeted ESLint passed.
- TypeScript passed on rerun after Next generated its route types.

## 2026-12-30 planner production integration

- Planner production integration started from 04df368a using the 2026-12-30 backend handoff. Production writes and authenticated socket verification require dedicated accounts and a user-created room.

- Planner preview uses npm run dev:prod-api -- --port 3119. Anonymous GET verified the shared illustration (200 PNG), and trips, overview, and coverage all returned 401 LOGIN_REQUIRED. The localized planner route rendered HTTP 200. No production mutations or authenticated sockets were exercised.
