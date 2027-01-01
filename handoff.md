## 2027-01-01 디자인 통일, 지도마루 수정, 지도 초대 삭제, 수결첩 정리

모두 develop을 거쳐 master에 병합한다. #811까지는 master 검사와 프로덕션 배포가 성공했다.

| PR | 내용 | master 반영 |
|---|---|---|
| #776 | 후기가 하나도 없을 때 플래너 온기 안내 문구 | #777 (bb2cffd5) |
| #753 | 계절, 플래너, 수결첩 디자인 토큰 통일 | #785 (82f17c9b) |
| #784 | 지도마루 축제 카드 끌기와 전체보기, 오디오 해설 연결, 상세 태그 | #788 (14f95f5a) |
| #789 | 지도마루 현재 위치 찾기와 말풍선 간격 | #791 (897bf576) |
| #797 | 지도마루 친구 초대 버튼 삭제 | #800 (3aee1b08) |
| #799 | 플래너 이름 입력칸을 누르기 전 모양과 통일 | #800 (3aee1b08) |
| #801 | 수결첩 바로가기 버튼을 "다음 목표" 아래로 이동 | #803 (ac5299f3) |
| #805 | 수결첩을 회색·차콜로 바꾸고 주황은 핵심 버튼에만 사용 | #806 (f6a9d362) |
| #804 | 탭 전환과 여행 플래너의 선택 언어 유지 (SHcommit) | #807 (30473ebc) |
| #809 | 외국어 플래너에서 버튼과 날짜가 두 줄로 꺾이지 않게 수정 | #811 (032e02ac) |

다국어 수정(#780, #782, #786, #790, #794)은 SHcommit이 같은 날 따로 배포했다.

- 지도 초대: 버튼과 방 만들기, 초대 만들기, 초대 취소 코드를 지웠다. 이미 받은 링크(`/map?invite=`)와 공유 지도 화면(`MapCollabProvider`)은 남아 있다. 여행 플래너의 친구 초대는 별개 코드라 그대로다.
- 플래너 이름: 입력칸은 `Planner.module.css`의 `.titleField`이고, 보기 상태의 버튼과 밑줄 스타일을 함께 쓴다. 밑줄은 `field-sizing: content`로 글자 길이에 맞춘다. 이 속성을 지원하지 않는 브라우저에서는 기본 입력칸 폭으로 보인다.
- 수결첩 배치: 바로가기 버튼은 `StampFlow.tsx`의 `StampLinks`다. 1120px보다 넓으면 왼쪽 단의 "다음 목표" 아래에, 그 이하에서는 맨 위에 나온다.
- 수결첩 색: `StampBook.styles.ts`의 `STAMP_TONE`이 수결첩 안에서만 주황 변수를 차콜과 회색으로 바꾼다. 핵심 버튼은 `--color-action-primary-fill`을 써서 주황으로 남는다. 수결첩 밖에 그려지는 창을 새로 만들면 `STAMP_TONE`을 함께 넣는다.
- 플래너 언어: 화면의 한국어 문구를 그대로 키로 쓴다. `usePlannerLocale()`의 `t('한국어 문구')`가 `messages/planner/{en,ja,zh}.json`에서 번역을 찾고, 없으면 한국어가 그대로 나온다. 문구를 고치면 세 파일의 키도 함께 고친다. 날짜와 기간은 `presentation/locale.tsx`에서 만든다. 짧은 날짜는 한국어가 `12.31 수`, 외국어가 `12/31 Wed`라서 날짜 탭은 점과 빗금을 모두 나눈다.
- 플래너 글자 길이: 계획표와 모바일 저장 버튼은 `min-width`만 정해 번역 길이에 맞춰 늘어난다. 고정 `width`로 되돌리면 일본어와 중국어에서 다시 꺾인다. 영어 날짜 줄은 "Start", "End"를 쓴다. 더 긴 말로 바꾸면 360px에서 "12/31 Wed", "30 days"가 넘친다.
- 디자인 통일: 한옥 도감의 "한옥의 사계" 배너는 이제 라이트 모드에서 밝게 나온다.
- 운영 확인(비로그인): 1280px 라이트와 390px 다크에서 이름 입력칸은 누르기 전후 위치와 크기가 같다. 지도 화면이 받는 코드에 초대 버튼 문구가 없다. 수결첩(1280px 라이트·다크, 390px)과 플래너 첫 화면(영어·일본어 1280px, 중국어 390px)은 오류와 가로 넘침이 없고, 플래너 첫 화면에 번역되지 않은 문구가 없다.
- 남은 확인은 improvements.md의 "2027-01-01 후속"에 있다.

## 2026-12-31 플래너 지도 위 패널 · fix/planner-floating-panel

1024px 이상에서 플래너 지도가 전체 화면이고 일정 패널이 그 위에 뜬다. 가려지는 영역은 `.map`의 `--map-left`·`--map-top`·`--map-bottom`이고, 경로는 이 값으로 배치한 `PlannerMap`의 `.view` 크기에 맞춘다. 패널 폭을 바꾸면 함께 바꾼다. 로그인 후 공동 편집 화면은 같은 스타일을 쓰지만 실제 계정으로 확인하지 않았다.

## 2026-12-31 여행 플래너 왼쪽 메뉴바 · feat/planner-nav-rail

`MapNavRail`을 플래너와 공유하고, 상단 헤더 숨김은 `usesNavRail`로 판단한다. 로컬에서 카카오 지도가 뜨지 않아 플래너 지도의 핀 맞춤은 프리뷰에서 확인이 필요하다. 모음마루 버튼이 저장 목록 대신 일반 정보 화면을 열던 문제는 #760에서 고쳤다. 메뉴바에 언어 선택이 없는 점은 남아 있다.

## 2026-12-31 지도마루 정보 화면 · feat/map-festival-dates

축제는 오늘 기준 `searchFestival2`만 조회하고 카드에 기간을 표시한다. 정보 첫 화면에 오늘의 한옥(대표 고택 10곳, 장소 상세 API)과 5km 안 오디오 투어 카드를 추가했다. 데스크톱·모바일 화면은 운영 API로 확인했고, 카카오 지도 이동은 등록된 도메인에서 확인이 필요하다.

## 2026-12-31 #718 실제 오디오 해설 제목 보존

영어 묶음 title이 실제 개별 해설과 다를 수 있어 audioTitle 우선 정책을 공통 함수로 유지한다. BE #843/PR1105에서 audioTitle 자체를 번역한다. 해설명·묶음명 구분 회귀5개, 타입·아키텍처 검증 통과.

추가 운영 검증: 홈 TourAPI 추천은 Discovery에 미색인돼 상세404였으므로 GraphQL에서 정확한 p-tourapi ID에 한해 기존 한옥 상세를 조회한다. locale을 유지하며 일반 오류는 숨기지 않는다. 회귀6개·타입·아키텍처 검사 종료 성공 확인.

## 2026-12-31 #718 영어 홈 오디오 표시 보정

공개 장소 데이터 영어 변환은 운영 확인됨. 소리 섹션의 고정 ko-KR 요청을 선택 언어로 바꾸고 영어 제목을 원문 audioTitle보다 우선 표시한다. 한옥 해설 필터는 영어 제목도 지원한다. 로컬 타입·아키텍처·대상 테스트 통과 후 develop 및 release/master로 전달한다.

## 2026-12-31 영어 홈·데이터 일관성 · #718

- feature/718-global-ui: 홈 제목·소제목·실시간·개인화·엽서 번역 키, 영어 메타데이터, 여정 잔여 문구·지도 locale·홈 캐시 분리. BE #843 및 AI #225 공개 관광 데이터 번역과 함께 운영 검증·배포 진행.

## 2026-12-31 영어 연결 · #697

영어 화면 언어를 API·SSE와 큐레이션 생성·캐시에 연결. 영어 원문이 없는 오디오와 장소 설명은 원문 대체를 유지한다. BE #843 전체 다국어 수집은 후속 범위다. 현재 작업 브랜치에서 검증 후 develop 및 운영 브랜치에 PR로 승격한다.

## 2026-12-31 여정 주변 검색

여정 탐색 채팅의 추천 장소 주변 업소 검색. 기존 회원 인증과 공개 지도 검색을 사용한다. 운영 채팅은 로그인 확인 필요. Refs YRootLab/onmaru-ai-engine#209.

## 플래너·수결첩 운영 확인

기존 관리자 모니터링과 최신 인증 클라이언트는 develop 구현을 유지했다. 배포 후 전용 회원 두 명과 직접 생성한 비공개 방에서 저장, 동행 반영, 재접속을 확인한다. 별도 관리자 인증으로 상태 조회와 권한 차단을 확인한다. 운영 응답의 requestId만 기록하고 인증정보와 초대 주소는 보관하지 않는다.

# Playwright CI follow-up to #605

- Deployment run 52586578420 succeeded. Run 52583833330 masked 13 failed tests. CI now starts the built app unless an external test URL is supplied. Run 52590926721 reached the app (6 passed, 7 failed). Reconcile Korean locale, journey fixture selection and current UI expectations in #607.

# 2026-12-30 · SEO·보안 후속 정리 및 프로덕션 릴리스

## 배포 결과

- #600과 #605로 `develop`을 `master`에 반영했고 프로덕션 배포가 성공했다. #597은 내용이 이미 #600에 포함된 상태로 머지되어 코드 변화가 없다(최종 `master`: `beccf142`).
- #600: 플래너·수결첩 지도 인증(#591), 한옥 아카이브 섹션 순서 변경(#596), robots.txt 되돌림(#598).
- #605: 플래너 오류 화면 재시도 수정(#602), 지도 축제 섹션 복구(#603), 수결첩·플래너 메뉴 통합(#604).
- 운영 사이트의 홈·한옥·지도·플래너·수결첩·여정이 모두 200으로 응답했다. #600 배포 후 한옥 섹션 순서, `/admin/login`의 noindex, GraphQL 응답도 확인했다.

## 결정 사항

- **robots.txt는 `/api`만 차단한다.** #593에서 `/admin/`, `/dev/`를 추가했다가 #598·#599로 되돌렸다. robots.txt로 막으면 크롤러가 미들웨어의 `X-Robots-Tag: noindex`를 읽지 못하므로 다시 추가하지 않는다.
- **CodeQL 경고 #415·#416·#417은 오탐으로 닫았다.** `scripts/build-data.mjs`와 `scripts/prepare-vercel-metadata.mjs`의 쓰기 경로는 고정값이거나 검증을 거친다. 근거는 #590의 리뷰 대화에 있다.
- `release/*` 브랜치는 직접 푸시할 수 없고 PR로만 변경할 수 있다. PR 제목에 `revert:`를 쓰면 PR Validation이 실패하므로 `fix:` 등을 사용한다.

## 확인하지 않은 것

- 배포 후 화면은 HTTP 응답과 HTML로만 확인했다. 모바일 하단 탭과 지도 축제 섹션은 육안 확인이 필요하다.
- 운영 환경에서 로그인 후 플래너를 생성·저장하는 흐름은 검증하지 않았다.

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

## 2026-12-30 수결첩 운영 API 연동

- 제공된 README, 수결첩 가이드, OpenAPI, 예시를 develop 기준 코드와 대조했습니다. 기존 FE에는 복수 장소 인증 조회와 인증된 CSRF 보호 체크인 요청이 구현되어 있었습니다.
- 01:33 KST 운영 공개 인증 조회에서 지도 API는 전주와 서울의 한옥 장소를 각각 20곳 반환했습니다. 인증 API는 HTTP 200과 계약에 맞는 응답을 반환했지만, 40곳 모두 `NOT_ELIGIBLE`이고 인증 가능한 후보는 없었습니다. 원인은 아직 확인되지 않았습니다.
- `npm run dev:prod-api -- --port 3118`로 실행했습니다. 동일 출처 프록시에서 지도 샘플과 인장 목록이 HTTP 200을 반환했고, 인장 목록은 schema 1.3의 12종이었습니다.
- Vitest 23개 파일, 77개 테스트와 수정 파일 ESLint, TypeScript 검사가 통과했습니다. 실제 체크인과 인장 지급은 인증 가능한 테스트 장소와 권한 있는 테스트 계정·설정이 없어 검증하지 않았습니다. 운영 공개 GET만 사용했습니다.
- Chromium에서 운영 전주 목록의 장소 ID로 두 번 조회해 인증 불가 안내와 버튼 비노출을 확인했습니다. 수결첩에서는 운영 인장 목록과 비회원 로그인 안내를 확인했습니다. 회색 인장 이미지는 최초 Next 컴파일 중 500 이후 재시도 시 200을 반환했습니다.
- Next가 route types를 생성한 뒤 TypeScript 검사가 통과했습니다.

## 2026-12-30 플래너 운영 API 연동

- 2026-12-30 백엔드 인계와 develop 코드 기준으로 플래너 API 연동을 시작했습니다. 운영 쓰기와 인증된 WebSocket 검증에는 전용 계정과 사용자가 직접 만든 테스트 방이 필요합니다.

- `npm run dev:prod-api -- --port 3119` 미리 보기에서 공개 삽화는 HTTP 200 PNG를 반환했습니다. 여행 목록, 전체 지도 개요, 지역 커버리지는 모두 `401 LOGIN_REQUIRED`였습니다. 로케일 플래너 경로는 HTTP 200으로 렌더링됐습니다. 운영 변경 요청과 인증된 소켓은 실행하지 않았습니다.

- FE-1008: Implemented admin-only planner monitoring on the PR #591 baseline. The repository contract and polling tests passed all 13 cases using a standalone Vitest configuration.

  - Admin planner implementation is based on a558d0c591ef5c4d92b1d6fb4341dc6b0fb58756. The package prompt is at its root; admin contains the README, OpenAPI and fixtures. Integration needs the API origin, allowed frontend origin, test accounts, and an authorized Grafana URL if available.

## FE-1008 planner collaboration audit

- Baseline is a558d0c591ef5c4d92b1d6fb4341dc6b0fb58756 from origin/feature/prod-planner-stamp-20261230. Work is isolated on fix/fe1008-planner-collaboration.
- The planner opens saved trips, displays confirmed visits and previews and saves over HTTP. Socket messages invalidate the schedule. The planner has no integrated map POI or planner cursor surface. The legacy map room has its own connection and sequence.
- Readiness uses the room welcome, matching plan ready and HTTP revision. Gaps page through history before snapshot recovery. Disconnect rechecks access and disables editing pending reconnection. Room closure or loss of access clears the schedule and stops subscriptions and retries.
- Live verification requires two dedicated accounts, a private test room and an approved integration origin. Local fixtures use synthetic data and stub sockets.

### Local performance fixture

Run with Node 22.20.0 and the lockfile dependencies. The fixture runs in jsdom on Windows with an Intel Core i7-1255U. It sends 100 identical revision notifications per trial, projects one confirmed visit, and repeats 30 times for each 14- and 60-day trip summary. Both summaries load the same seven-day window used by the planner API. React Profiler counts committed projections and the fixture clock measures elapsed time from first notice to the committed list row. The separate map provider fixture sends 100 pointer updates 10 ms apart and delivers 100 independent cursor batches to a consumer that renders only the pin count.

```powershell
node node_modules/vitest/vitest.mjs run --config vitest.config.mts src/features/planner/presentation/usePlanner.test.ts -t 'measures duplicate notifications' --maxWorkers=1 --disableConsoleIntercept
node node_modules/vitest/vitest.mjs run --config vitest.config.mts src/features/map/collaboration/cursorFixture.test.ts --maxWorkers=1 --disableConsoleIntercept
```

For the baseline, run the same fixture files against a separate checkout of a558d0c5. Compare the JSON emitted by each command. jsdom timings cover in-process projection. Browser paint, map POIs, real socket round trips and mobile timing require a live integration environment.

| Trip summary | Notices per run | Snapshot reads before → after | Projected updates before → after | Non-cursor commits before → after | p50 before → after | p95 before → after |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 14 days | 3,000 | 60 → 30 | 30 → 30 | 30 → 30 | 14.11 → 13.77 ms | 34.56 → 29.63 ms |
| 60 days | 3,000 | 60 → 30 | 30 → 30 | 30 → 30 | 16.26 → 14.68 ms | 33.21 → 23.97 ms |

The baseline run used a byte-identical copy of the a558d0c5 schedule hook, Git blob f2eda04007bc707e339bc61532b6564139aa2d37, in the same worktree and dependency tree. The benchmark sends revision 42 signals only, so it does not invoke the change-history helper. Planner cursor sends are inapplicable. The unchanged legacy map code sent 10 cursor frames and caused 100 pin-count consumer commits per 100 input moves and 100 inbound batches on both runs. The consumer counts commits in a layout effect.

TypeScript, Next.js and Vitest were resolved from a lockfile install in an isolated temporary dependency directory. The original workspace install hit ENOTEMPTY and yielded a mixed Vitest dependency tree, so those runs were discarded.

### Verification commands

- `node node_modules/vitest/vitest.mjs run --config vitest.config.mts src/features/planner/presentation/usePlanner.test.ts src/features/planner/application/planner.test.ts src/features/planner/infrastructure/plannerApi.test.ts src/features/map/collaboration --maxWorkers=1` passed 19 tests across five files. The revised map commit counter also passed in both measurement runs.
- `node node_modules/typescript/bin/tsc --noEmit --strict --skipLibCheck --target ES2017 --module esnext --moduleResolution bundler src/features/planner/application/planner.test.ts` exited 0 and verified the PR #591 failure site. The repository-wide `node node_modules/typescript/bin/tsc --noEmit` was stopped after it failed to return a result during the verification window.
- `npm run build` found a global Next.js 15.0.3 before the local executable shims were available and was stopped. `node node_modules/next/dist/bin/next build` used Next.js 16.4.6 and exited 1 because Turbopack could not resolve Next.js through the temporary junction outside the workspace root.

## 2026-12-30 Next.js planner error boundary follow-up

- PR #591 has merged to develop. Follow-up review found that the planner error.tsx uses reset, while the installed Next.js 16.4.6 file-convention guide specifies retry.
- Changed the fallback button to call retry. The full production build passed with the fix; the standalone type check and focused planner, stamp, and header checks also passed before isolating the follow-up branch.
- Authenticated edits and socket behavior still require dedicated accounts and a user-created room.

## #499 · #488
CSRF 25분 갱신 및 중복 갱신 방지, 주간 추천 옵션 연결. API·여정 테스트 191건 및 타입 검사 통과. BE #1042를 먼저 반영한다.

# 재방문 웹푸시 feature/490-push · FE #490 / BE #1042 구현 및 검증

## #612 추천 순번을 제목에 통합하고 장소 본문·동작 유지

긴 설명과 방문 팁 중복 제거, 사진 없는 장소는 단일 열. 여정 테스트 171건 및 로컬 예시 390·1440px 사진 전환·원문 토글 검증. 미리보기 경로는 커밋 제외.

#612 AI #208과 연동. 도입과 후기 이후 연속된 순번만 노출하고 종료 시 미생성분은 기본 정보로 표시. 여정 테스트 173건 및 역순 로컬 샘플 4개 폭 검증.

## #612 실제 여정 화면에서 API 응답만 로컬로 교체
- NEXT_PUBLIC_API_URL=/api/proxy NEXT_PUBLIC_JOURNEY_MOCK_ORIGIN=http://localhost:3613 node_modules/.bin/next dev --webpack -p 3612
- 별도 터미널에서 node scripts/journey-local.cjs 실행 후 http://localhost:3613/ko/journey?exploration=fixture-exploration 열기. 실제 계정 없이 사용하고 개인 정보를 입력하지 않는다. 같은 로컬 서버의 메모리 기록을 공유하며 프로세스 종료 시 사라진다. 역순 키워드는 02부터 전송. 장소는 서촌 3곳으로 고정.
- 빈 테스트 상태로 다시 실행하려면 인터셉터를 재시작한다. JOURNEY_LOCAL=1 node_modules/.bin/playwright test -c local612.config.ts intercept.local --workers=1
- 2건 통과. 여정 173건 통과. 새 대화 선택을 URL 동기화가 취소하던 문제 수정.

- #612 로컬 여정 검증. NEXT_PUBLIC_JOURNEY_REAL_API=true로 대화와 큐레이션 실 API 사용. 입력창 그림자 축소. Vitest 173건 통과. 운영 프록시 게스트 목록 200, 회원 401, 생성 403 CSRF_INVALID. 회원 로그인 및 실제 추천 본문 확인 필요.

- #612 로컬 3000 → 8080 → 8000. 격리 DB journey612, Flyway 79건. 게스트 생성 CSRF 통과 후 401, 질문 복원과 로그인 링크 Playwright 확인. 회원 세션과 검색 끝단 미검증. AI 단독 북촌문화센터 본문 3개 생성. readiness OUT_OF_SERVICE 조사 필요.

- #612 하단 로그인 액션 통합, 목록 오류와 재시도 분리, 로그인 질문 임시 보관. Vitest 173건과 로컬 비회원 Chrome 검증 통과.

- #612 온이 탐색 동작과 작은 화면 정리. 여정 UI 29건, Spring JDBC 생성 경합 5건 통과. 로컬 Spring은 ONMARU_JOURNEY_EXPLORATION_STORE=jdbc 및 ONMARU_JOURNEY_WORKER_DRAIN_ENABLED=true 필요.

- #612 사진 로드 후 출처 표시, 본문 순차 노출 후 피드백과 복사 표시, 장소 highlights와 AI highlight 병합. 여정 175개 테스트와 타입 검사 확인.

## #612 여정 진행과 저장 연동 (fix/612-journey-order)
- SSE 단계와 완료 요약을 답변 위에 연결하고 지도 상세 이동, 서버 북마크, 프로필 찜 해제를 수정했다.
- tsc 통과. 공유 node_modules 경로를 해소한 임시 복사본에서 여정·지도·소리·저장 612건 통과. 로그인 계정으로 실저장 및 추천 전체 동선은 추가 확인 필요.
- #612 온이 장면과 입력창에 눈 효과 추가. 모션 감소 시 입자 숨김. 로컬 Chromium 및 대화 테스트 31건 확인.
- #612 장소별 생성 실패 시 원문을 펼치고 강조 밑줄 및 홈 검색창 눈 효과 적용. 175건 통과, Chromium 홈 확인.

## #612 여정 모바일 및 계절 효과
- 홈 질문을 비회원 여정 입력창으로 전달하고 인증 후 목록과 잔여량을 요청한다. 모바일 입력창 가림, 이미지 실패, 추천 개수 차이, 다크 모드 대비를 보완했다.
- 검색창·여정 입력창·탐색 장면은 기기 월 기준 4계절로 전환한다. 겨울 눈 24초 누적, 모션 감소 시 정적 표시.
- 390px 사계절 및 홈 질문 전달 확인. 390/768/1024/1440px 비회원 입력창 확인. Chrome 로그인 목록은 확인했지만 실계정 저장·찜 변경 및 새 추천 SSE 전체 재검증은 남음.

### #612 여정 읽기 흐름
- 첫 주소 지역 추론 제거, 단일 페이지 스크롤, 다음 순번 대기 안내, 강조선 제거, 온이 동작과 홈 검색 간격 조정. AI 엔진 #209에 재현 및 부분 실패 기록.
- 여정 테스트 177개 통과, tsc 진단 없음. 1280/390 비회원 페이지 확인. 로그인 실시간 응답 재검증은 남음.

- #612 홈·채팅 포커스와 간격, 발자국 대기 모션, 첫 노출 강조, 대화 목록 토글 개선. 177개 통과. 1440 최초 열기 실패 후 재시험 2회 성공. 실계정 대기는 미확인.

- #612 대화 복원·추천 중 다음 질문 초안 작성 및 하단 이용 안내 배치 조정. 여정 179개 통과, 타입 진단 없음.

- #612 온이 세 명의 탐색 장면과 개발 전용 SSE 시연. 179개 통과. 1200px 브라우저에서 단계별 y=288.27px 유지, 예시 답변·완료 토글 제거 확인.

- #612 단계별 온이 동작, 채팅 색상, SSE 시연의 장소 2곳과 예시 이미지. 179개 통과, 브라우저 이미지 너비 746/1024 확인.

- #612 홈 검색·태그·인기 지역 진입 통합, 옛 모달 삭제 및 최근 여정 그리드. 비회원 태그 2개 초안 확인. 아이보리 로고 #FF8A3D 적용, 온이 원본 모션 변환, 채팅 눈 제거. 여정 179개 및 최종 채팅 41개 통과. 로그인 개인화 시각 확인은 남음.

- #612 AI홈마루 최근 여정 최대 두 건과 전체 대화 화살표, 채팅 입력창 계절 효과 복구. 태그는 기존 openJourney 경로 유지. 채팅 35건 및 타입 검사 통과, 비회원 브라우저에서 겨울 효과와 대화 목록 자동 열림 확인.

- #612 홈과 대화에서 실 API·SSE 사용. 시연 경로와 채팅 제목의 중복 플래너 링크 제거. 로컬 인터셉터 종료.

- #612 운영 승격 기록. #628 전체 검사 및 회원 조건 수정 E2E 통과. #629와 #628 직전 개발 파일이 동일함을 확인하고 #632에서 병합 이력을 연결. 운영 검증 대상은 실제 API와 SSE, 홈 최근 대화 두 건, 채팅 상단 플래너 중복 링크 제거.

## Actions 실행 복구
- develop #633 이후 실행 전 실패한 7개 워크플로의 작업 ID 9개를 수정했다. PR 및 push 이벤트별 실행 결과를 확인한다.

- 2026-12-30 플래너 QA 후속. 운영 WebSocket 400 및 장소 집계 0건은 서버 점검 후 두 계정으로 재검증 필요. 직접 입력 장소 미리보기는 200이며 일정 버전 유지 확인.

## 플래너·수결첩 운영 검증 기록 정리

- 2026-12-30 로컬 작업 폴더의 운영 검증 기록에서 남은 과제만 `improvements.md`로 옮겼다. 저장소가 공개이므로 API별 검증표와 요청 ID는 올리지 않았다. 문서만 변경했으며 과제의 현재 상태는 다시 확인하지 않았다.

- #635 초안 생성 후 PR 댓글 403을 확인했다. #639에서 기존 초안을 보존하고 실행 요약으로 링크를 전달한다.

## Actions 릴리스 검증 완료
- #634와 #635에서 작업 ID 9개를 수정했다. 초안 생성 뒤 PR 댓글 권한 문제는 #640과 #642에서 실행 요약 링크로 해결했다.
- master 54a567d3에서 [릴리스 초안 작업](https://github.com/YRootLab/OnMaru-Frontend/actions/runs/52695313973)이 성공했다. 기존 날짜의 초안은 덮어쓰지 않는다. 이슈 자동 라벨은 실제 이슈 이벤트 발생 시 확인한다.

2026-12-30 fix/planner-place-lookup | 성심당 카카오 SDK 실조회 15건. 검색 버튼으로 지점 선택 후 custom.point 전달. 운영 저장은 WS 복구 후 검증.

- 운영 지도에서 전주 풍패지관 선택 시 좌표 메서드 오류 재현. 실제 SDK의 x, y 속성으로 보정하고 브라우저에서 확인한다.

## 지도·플래너 운영 검증 #649
- 운영 배포 24cb0c6b 이후 Edge 1440px, 1280px에서 전주 풍패지관, 390px에서 모바일 표시 장소 선택 시 panTo 호출 및 상세 화면 표시 확인. 페이지 예외 0건.
- 플래너 검색은 비로그인 안내까지 확인했다. 계정 기반 결과와 일정 저장은 전용 계정 검증이 남았다.
- #650에서 반복된 소리마루 대비 검사 실패는 표시점 배경색 전환이 끝난 뒤 기존 기준으로 측정하도록 조정했다.

2026-12-30 Phase 0·1 진행. develop 9280e878 기준으로 의존성, 중복, 미사용 코드, API, 디자인 토큰, 성능 및 주요 화면을 병렬 진단한다. 결과를 통합한 뒤 검사와 기준선을 검증한다.

Phase 0·1 통합 검증 완료. npm run check:architecture 신규 위반과 신규 중복 0건, npm run test:architecture 18건, 지도 커서 테스트 1건, 전체 타입 검사와 src ESLint 오류 검사 통과. docs/architecture/refactoring-roadmap.md에서 이어간다. 브라우저 증거는 로컬 build/architecture/2026-12-30T07-44-19.845Z 에 있다.

2026-12-30 Phase 2. 방문 후기, 인증·지도 순환, 공통 API, 디자인 시스템은 병렬 작업 중이다. 미사용 후보는 작업 시작 시점의 build/architecture/phase2-start.json과 대조한다. 통합 후 기준선 축소와 화면 비교를 수행한다.

Phase 2 통합 결과는 docs/architecture/phase2-results.md 참고. 전체 274파일 1289건, 관리자 Storybook 16건, 타입 검사, ESLint 오류 검사와 기준선 검사 통과. 브랜치 feat/architecture-foundation에서 미커밋 상태로 보존한다.

2026-12-30 Phase 3. A–G 병렬 리팩터링 전 변경분을 %TEMP%/onmaru-p3-db381942에 보관. 기존 파일과 신규 파일은 검사기와 화면 비교 후 통합한다.

Phase 3 A–G 통합 완료. 280파일 1315건 및 최종 14건 재검사 통과. 타입·ESLint·경계·중복 검사 통과. 8경로 16장 중 12장 일치. docs/architecture/phase3-results.md 참고. 커밋과 PR은 진행하지 않았다.

2026-12-30 Phase 4 A–H 병렬 작업. Phase 3 사본은 %TEMP%/onmaru-p4-before. 전후 환경을 일치시키고 실패와 대역 검증을 구분한다.
Phase 4 체크포인트 — AB·CE·DF·H 병렬 작업 진행. 변경 전 소스는 임시 onmaru-p4-before에 보존. 빌드 후 Lighthouse 비교 및 통합 검사 예정.

## Phase 4 통합 결과

Orca 4개 작업 및 Lighthouse 24회, 최종 Playwright 16건 통과. docs/architecture/phase4-results.md 참고. 전체 단위 검사 286개 파일 1,329건 중 1,328건 통과. 소리마루 자동 재생 1건은 병렬 실행에서 15초 제한을 초과했다. 같은 제한으로 단독 재검사한 해당 파일 12건 모두 통과했다. 전체 타입·ESLint 오류·공백·아키텍처 검사와 전후 빌드는 통과했다. 위반 362→359건, 신규 0건, 중복 82블록·462구간 유지. 운영 계정 재접속 및 정상 지도 성능 검증은 남아 있다. 커밋과 PR은 진행하지 않았다.
- #651 추천 실패 안내 중복 제거 및 같은 대화에서 재시도·질문 수정 지원. 타입 검사·여정 179건·Playwright 2건 통과. 운영 QA 실생성은 키체인 승인 대기.

## develop 통합

Phase 0~4를 feat/architecture-foundation에서 develop으로 통합한다. develop 1d0af722의 재시도 및 질문 수정 흐름을 분리된 채팅 컴포넌트에 반영했다. 관련 52건과 타입, 린트, 경계 검사를 통과했다. 운영 배포는 범위 밖이다.

## Phase 0~4 릴리스 이력

추가 승인에 따라 develop의 PR #654를 release/architecture-654에서 PR #655로 master에 병합했다. master 3a1f8e72와 develop c3e820cf는 같은 파일 트리다. 운영 배포 실행은 GitHub Actions 52727675303에서 확인한다. PR #656은 이 병합 이력과 인수인계 기록을 develop에 동기화한다.

## Phase 5

feat/architecture-zero, develop 7a905cc4 기준 실제 경계 위반 359건. Orca 4개 작업과 기능별 공개 API 전환을 병렬 진행한다. 기존 위반 예외는 최종 검사 후 제거한다.

Phase 5 체크포인트. Orca 네 작업 완료. 37개 명시적 public 계약을 등록하고 기능 내부 이름 내보내기만 허용했다. 예전 검사 결과와 공통 위반 0, 구 검사기의 새 계약 참조 167, 새 검사기에서 빈 기준선으로 0. 빌드와 격리 브라우저 16건 통과. 단위 검사 및 화면 차이 재확인 중.

Phase 5 최종 결과는 docs/architecture/phase5-results.md에 기록했다. 빌드·타입·ESLint·빈 기준선 검사 및 브라우저 16건 통과. 전체 Vitest에서 실패한 두 파일은 수정 후 검사기와 함께 26건 통과. 커밋, PR, 배포는 진행하지 않았다.
- 여정 상세 설명 부분 실패 복구 및 회귀 검증 · AI #210 / BE #1061 / FE #657
- FE #657 · 여정 185건 통과, 타입 검사 및 변경 파일 ESLint 통과 · 로컬 검증, 운영 배포 전
2026-12-30 Fix selected account trip lost on reload by synchronizing planId into current URL; test account selection, creation, exit and reload initialization. Production two-account network-disconnection/recovery QA also requested. No publish or merge authorized in this turn.

2026-12-30 Completed local reload fix on fix/planner-reload-selection: useAccountSelection writes/removes planId using native replaceState, preserves unrelated query/hash and router state, clears newTrip/start/days. Hook + existing recovery tests 12 passed; ESLint, full tsc and boundary gate passed (0 violations). Live production Chrome DevTools Offline -> No throttling: read-only/error and reconnect UI on loss; automatic recovery with ws?planner=1 HTTP101 and peer roster 2 online. This live test used deployed code; reload fix is local, not deployed. No changes while offline or prolonged sleep tested.

2026-12-30 Seoul QA checkpoint: user changed real-trip scenario to Seoul 1 night/2 days/2 people (Jan22-23 2027). Authorized develop PR+merge after fixes/tests persists. New production account trip created in incognito Chrome hwnd4591378; currently revision4 with Gyeongbokgung 10-12 cost6000, Tosokchon12:30-13:30 cost40000, MMCA Seoul14-16 cost10000 on Jan22, each QA assumption memo. Hotel draft now open (NineTree by Parnas Insadong), entering17:00. Normal member-B hwnd8392682 has user draft Hannam cafe street: preserve. GUI helper %TEMP%/onmaru-qa-controls.ps1 uses fresh UIA targets and approved foreground time-input control. Search recent-history not implemented in deployed/current source; catalog query Gyeongbokgung yields unrelated names first, manual Kakao search finds correct place; MMCA exact query empty catalog, Kakao succeeds. Need complete itinerary, invite B without losing draft, offline remote edit/recover, implement recent-search history under clean boundaries, tests, local reload E2E, PR/CI/develop merge. Current hook + planner/collab suite40 passed. No PR yet.
2026-12-30 Seoul scenario completed on production: Jan22-23, two test accounts, eight real Kakao places saved (revision9). Invitation and two online members verified. A offline while B changed palace stay120->110: B revision10; A remained120/read-only; restore No throttling automatically delivered110 (10:00-11:50) and revision10 without reload. A reload on invitation-derived planId preserved trip; B day2 shows all3 stops. Production screenshots in %TEMP%/orca-computer-use/b6c55ba5-db50-4609-a487-c4e0a513b4d2-screenshot.png and d57fee02-b024-482e-ae6f-2cedb97b7647-screenshot.png. DevTools closed and network restored. Local recent-search implementation/tests added plus fixed long-title time collision. Full tsc passed; 12files54tests passed before final CSS/cleanup-fixture tweaks; boundary0. Local Playwright running on34768 with webpack (node_modules symlink prevents Turbo resolution), API env explicitly set to local proxy; initial fixture run in missing-API mode failed. Need finish E2E, run final verification, manual work-log reconciliation then authorized develop PR+CI+merge. Detailed report docs/qa/planner-seoul-2026-12-30.md (may require force-add because docs ignored).
2026-12-31 Final checkpoint: production Seoul two-account scenario complete; source fixes passed webpack production build, tsc, scoped ESLint, architecture zero, 54 related tests plus final 11 retests and isolated production-build Playwright desktop/mobile 2/2. Recent history is current-tab, member-isolated, logout-cleared; no server sync claim. Selected Orca executable disappeared; further live GUI control stopped. User approval for develop PR and merge remains valid. Manually reconciled branch/logs/open Issues in place of unavailable cleaning-work-logs as previously authorized; no related open Issue. Proceed with develop PR, required CI, then merge; no master release authorized here.


## 2026-12-31 플래너 릴리스

PR #664를 develop a540b087에 병합한 뒤 release/planner-664에서 PR #665를 master 4f450e03에 병합했다. #660 아키텍처 정리와 #664 플래너 수정은 모두 develop을 먼저 거쳤다. 릴리스 PR의 모든 실행된 CI 검사가 통과했다. 운영 배포는 GitHub Actions 52782283884에서 확인한다. 이 변경은 릴리스 병합 이력과 작업 기록을 develop에 동기화하며 소스 변경은 없다. 두 PR에 연결된 별도 Issue는 없다. 기본 장소 검색 순위·커버리지와 실기기 절전 검증은 improvements.md의 후속으로 남긴다.

## 2026-12-31 관리자와 내 기록 릴리스

PR #666을 develop b162b5f1에 병합한 뒤 #668로 master 1631de37에 반영했다. 관리자 대시보드의 누적 실패 횟수 누락 대응, 운영용 인증 분리, 로그인 자동 전환, 마이페이지와 지도 저장 개선을 포함한다. 단위 테스트 1,402건 통과. 운영 빌드는 Actions 52785936063에서 확인한다.

## 플래너·수결첩 디자인 통일

- 브랜치 `style/planner-stamp-design-system`. 색을 디자인 시스템 변수로 바꾸고 공통 메뉴를 적용했다. Figma 시안(#1009 등)의 초록색과 달라진다. 비회원 화면만 확인했으며 로그인 후 공동 편집, 일기, 인쇄 화면은 육안 확인이 남았다.
- 장소 검색: 2026-12-31 운영 `/map/info/search`는 한옥, 음식점, 카페, 숙소만 돌려준다. "경복궁" 30건은 식당 위주이고 "해운대해수욕장"은 0건이다. 프론트는 카카오 결과로 보완했다. 관광지 적재와 정렬(짧은 이름 우선)은 백엔드 후속이다.
- 실시간 표시: 동행 접속, 변경 강조, 커서 이동은 모의 WebSocket으로 확인했다. 두 계정 운영 검증이 남았다.

- #695 운영 보상 활성화 값을 GitHub 설정에서 Vercel 브라우저 빌드로 전달. BE #1041 실제 수령 검증은 ego lite에서 이어감. 활동일 임의 변경 없음.
## 2026-12-31 플래너 개선과 온기 운영 반영

모두 develop을 거쳐 master에 병합했고 운영 배포가 성공했다.

| PR | 내용 | master 반영 |
|---|---|---|
| #674 | 플래너·수결첩 디자인 통일, 카카오 장소 검색 보완, 실시간 표시, 지도 핀 인터랙션, 본인 프로필 캐릭터, 계획표 창 여백 | #681 (701d963a) |
| #684 | 플래너 지도에서 근처 후기를 켜고 끄는 온기 | #688 (9c91fefd) |
| #686 | 만료된 세션(401)에서 로그아웃하면 브라우저 정보 정리 | #688 (9c91fefd) |

- 배포 방식: #681은 develop 시점을 고정한 `release/planner-674`를 거쳤다. #688부터 이 작업은 develop에서 master로 바로 PR을 연다. 병합 직전에 develop에 새 변경이 없는지 확인한다.
- 백엔드: 동행 프로필을 YRootLab/OnMaru-backend#1083으로 요청했고 v0.4.4에 포함되어 배포됐다. 소셜 로그인 주소 네 개는 배포 뒤 302로 응답했다.
- 온기: `GET /visit-reviews?scope=REGION`을 켰을 때만 호출한다. 시군구 코드는 카카오 좌표 변환 결과의 앞 5자리이며 종로구만 `kr-11-jongno`이다. 방문 장소 2km 안, 100m 단위로 묶어 가까운 30곳까지 표시한다.
- 운영 확인(비로그인): 홈, 지도, 플래너, 수결첩, 탐색, 영어 홈, 로그인 화면이 오류 없이 열린다. 전주 일정으로 온기 켜기, 후기 보기, 끄기, 다시 켜기와 모바일 카드 닫기를 확인했다.
- 두 계정이 서로 접속 중으로 보이는 것은 운영 화면으로 확인했다. 아직 확인하지 못한 항목은 improvements.md의 "2026-12-31 플래너 후속"에 있다.

- #710 / BE #1095 로그인 방문을 한국 날짜별 1회 적립. 최초 진입·포커스·자정에 방문 API 호출, 서버 일일 유일성으로 중복 방지. 함께한 날 안내 및 ego lite 운영 재검증.

## 2026-12-31 오후 도보 길찾기와 수결첩·플래너 화면 정리

| PR | 내용 | master 반영 |
|---|---|---|
| #699 | 비어 있는 이동 시간에 예상 도보 시간 표시 | #706 (자동 병합된 #705 포함) |
| #739 | 길찾기를 도보로 열기. 30분을 넘는 구간은 대중교통 | #740 (78c24c7f) |
| #742 | 저장한 장소를 일정에 담기 | #747 (838eb943) |
| #744 | 보안 취약점이 있는 하위 패키지 갱신 | #747 (838eb943) |
| #746 | 수결첩 폭을 메뉴바에 맞추고 플래너 메뉴바 뒤 배경 띠 제거 | #747 (838eb943) |

- #745(주황 버튼 대비, 온기 말풍선 위치)는 #748로 master에 반영됐다.
- 길찾기 주소: `https://map.kakao.com/link/by/walk/출발,위도,경도/도착,위도,경도`. 대중교통은 `walk` 대신 `traffic`을 쓴다.
- 수결첩 폭: `StampBook.tsx`의 `--stamp-width`를 본문과 상단 버튼 줄이 함께 쓴다. 메뉴바 폭(`Header.tsx`)이 바뀌면 같이 바꾼다.
- 플래너 상단: `Planner.module.css`의 `--menu-gap`(PC 68px, 767px 이하 0)이 메뉴바에 가리는 높이다. 지도 위에 버튼을 새로 놓을 때 `top`에 더한다. 대화상자 안에서는 0이다.
- 운영 확인: 수결첩은 1920~800px에서 메뉴바와 본문의 좌우 끝이 같다. 플래너는 PC, 태블릿, 모바일과 다크 모드에서 띠가 없다. 계정 일정과 도보 길찾기 링크는 운영 코드에 모의 데이터를 넣어 확인했다.
- 로컬 빌드: `google` 타입 오류가 나면 `npm install`을 다시 실행한다(`@types/google.maps` 추가됨).

- #766 · 최초 커밋부터 PR 병합까지 리뷰 선택 정책 정리. 필수 CI 유지.

## 2026-12-31 저녁 한옥 도감 수정과 지도·플래너·수결첩 화면 정리

모두 develop을 거쳐 master에 병합했다. 마지막 릴리스 #773의 master 검사는 모두 통과했다.

| PR | 내용 | master 반영 |
|---|---|---|
| #750 | 지도마루 정보 화면에 오늘의 한옥, 오디오 투어, 축제 기간 표시 | #751 (96b3d2df) |
| #754 | 한옥 도감 지역 필터, 로딩, 중복, 768px 카드 | #755 (f2cd3e27) |
| #756 | 위치 안내 창을 "내 위치" 버튼을 누를 때만 표시 | #757 (5ca688a9) |
| #758 | 여행 플래너에 지도마루 왼쪽 메뉴바 적용 | #759 (272b50b3) |
| #760 | 모음마루에서 저장한 장소 목록 표시 | #761 (c880a6aa) |
| #752 | 지도, 한옥, 소리마루, 여정 디자인 토큰 통일 | #764 (ce1a380f) |
| #763 | 수결첩, 한옥, 탐색 다국어 표시 개선 (SHcommit) | #764 (ce1a380f) |
| #765 | 플래너 지도 위 패널, 차콜·회색 색상 | #768 (1cc63797) |
| #767 | PR 리뷰 선택 정책 (SHcommit) | #768 (1cc63797) |
| #769 | 모바일 플래너 메뉴바 뒤 배경 제거, 카카오 로고 위치 | #770 (483c64c6) |
| #771 | 모바일 플래너 시트 끌기, 전체 화면 지도 | #773 (fcac5cb0) |
| #772 | 수결첩 모바일 상단 버튼 겹침과 흰 띠 제거 | #773 (fcac5cb0) |

한옥 도감(#754)에서 이어서 볼 내용:

- 지역: `src/features/hanok-archive/domain/region.ts`의 `resolveRegion`이 주소에서 시·도를 뽑는다. 1,079곳을 네 언어로 비교해 결과가 모두 같았다. 백엔드가 지역 코드를 따로 주면 이 파일을 지운다.
- 로딩: 한국어 화면은 `/api/tourapi`로 받고, 이 경로가 백엔드를 500개씩 조회해 CDN에 1시간 저장한다. 다른 언어 화면은 #763부터 백엔드에서 직접 처음 50개, 이후 250개씩 받아 첫 목록 약 0.6~1.7초, 전체 약 4~6초다(운영 API 언어별 2회 측정). 한국어는 운영에서 약 15초가 첫 요청 3.3초, 저장된 뒤 약 0.4초로 줄었다.
- 중복: 저장본의 `p-tourapi-` 접두사를 떼고 장소 번호를 비교한다. 같은 장소 87곳이 두 번 나오던 문제가 없어졌다.
- 운영 확인(비로그인): 지역 선택지는 전국과 시·도 17개다. 1280px에서 충북 필터가 동작하고, 768px에서 스테이 카드가 280px로 펼쳐진다. 390px 필터는 로컬 빌드에서만 확인했다.

당시 열려 있던 #753은 2027-01-01에 #785로 배포했다. 남은 확인과 후속은 improvements.md의 "2026-12-31 플래너 후속"과 "한옥 도감 후속"에 있다.

- #778 문서 PR 검사 선택 실행 및 중복 번들 분석 제거. actionlint, Vitest 10개 통과.

- #762 네 언어 번역 키 일치, 한옥 초기 조회·사계·구조 체험·수결첩·지역 표시 개선. 관련 테스트 379개 통과, 아키텍처 검사 후 테스트 경계 분리.

- #762 운영 추가 QA. 사계 대표 8곳 현지화, 주소·고유명사 대체 표기, 지도 시간과 홈 로딩 문구 처리. 원문 열람 보존.

- #762 운영 추가 QA에서 확인한 지도 마커·추천 배너·홈 카드 언어 보완. 지도 테스트 12개 통과.

- #762 홈 해설 제목 및 지역 언어 우선순위 회귀 테스트 9개 통과.
