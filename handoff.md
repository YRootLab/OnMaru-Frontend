# 2026-12-28 · 피그마 수결첩 화면 및 인장 12종 적용

- `C:\Users\light\Downloads\oni-sugyeol-badges.zip`의 컬러 12종과 그레이 12종을 512px 투명 WebP로 최적화해 `public/images/stamps`에 추가.
- 수결 ID별 공용 이미지 매핑을 `src/features/stamp/presentation/stampArtwork.ts`에 두고, 수결첩 카드에서는 미획득 시 그레이·획득 시 컬러 도안을 표시하도록 변경.
- 피그마 `400:2649`를 기준으로 전용 헤더, 진행률/다음 목표, 방문 선물, 야간 한옥 히어로, 6×2 인장 그리드 구조를 구현하고 모바일에서는 2열로 반응하도록 구성.
- 피그마 원본의 야간 한옥 배경과 온이 이미지를 적용하고, 달빛 야행인 카드·히어로 버튼에서 획득 조건 모달을 열도록 연결. 모달에는 키보드 Escape, 대화상자 ARIA, 스크롤 잠금을 포함.
- 획득 완료/상세 모달에서도 같은 컬러 도안을 사용하며, 향후 서버에 새 인장이 추가되어 이미지가 없을 때는 기존 한자 도장으로 안전하게 폴백.
- 원본 모티브 매핑: 북촌=한옥마을, 은평=전통정원, 수원=성곽, 강릉=정자, 아산=향교, 전주=전통시장, 구례=고택, 안동=서원, 경주=돌다리, 제주=공방, 달빛 야행인=야간문화유산, 팔도어보=궁궐.
- 검증: Storybook에서 1320px 데스크톱 및 390px 모바일 시각 비교, 이미지 누락·가로 오버플로 없음 확인. 관련 Vitest 12개와 수정 파일 ESLint 통과, 24개 WebP의 512×512·알파 채널 확인. 전체 TypeScript/로컬 페이지는 기존 미완료 변경(`mypage/page.tsx`의 미정의 `t`, `messages/zh.json`의 스마트 따옴표 JSON 오류) 때문에 중단됨.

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
