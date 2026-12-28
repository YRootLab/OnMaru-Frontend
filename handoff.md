# FE #1008 · 관리자 상태 및 공동 편집 점검

- `yshls/fe1008-integrate`는 `origin/develop`의 `50e7993c`에서 생성됐다. 관리자 작업 `abc6f34b`와 공동 편집 작업 `bb1e3794`의 변경만 각각 `769fa411`, `35748d26`으로 가져왔다.
- 관리자 경로는 기존 관리자 Bearer 세션을 사용한다. Strict Mode 재마운트와 탭 복귀 시 폴링을 재개하고 권한 제거·숨김·이탈 시 늦은 응답을 폐기한다. 모바일에서는 기존 고정 사이드바 대신 대시보드·로그아웃 링크를 제공한다.
- 공유 지도는 연결이 끊기면 커서를 지우고 이전 소켓과 스냅샷 응답을 무시한다. 이동과 즉시 지우기를 합쳐 소켓 한 연결에서 초당 15개 이하로 전송한다. 일정 변경 순서, 재조회, 날짜·방문 순서 및 `stopId` 목록·지도 일치는 도메인 픽스처에서 검증한다.
- 재개 조건과 명령, 측정값은 [공동 편집 픽스처 점검](docs/toFE/planner-collaboration-fixture-audit.md)에 기록했다. 실제 일정 연동에는 플래너 화면·HTTP/WS 연결과 승인된 비운영 서버 및 계정 두 개가 필요하다. 관리자 API도 해당 환경의 ADMIN 계정과 실제 배포된 경로에서 확인해야 한다.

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
