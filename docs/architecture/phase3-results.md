# Phase 3 기능별 책임 분리

비교 기준은 db381942 위에 Phase 0–2를 적용한 로컬 소스 사본이다. 이 브랜치의 HEAD와 비교하면 이전 단계 변경까지 포함된다.

## 변경 위치

| 영역 | 변경을 시작할 위치 | 책임 |
|---|---|---|
| 여행 대화 | journey-curator/presentation/chat | 질문 입력, 응답·진행 상태, 기록과 장소 추출 |
| 추천 결과 | journey-curator/presentation/story, curationSource.ts | 챕터, 사진, 스트리밍 구독 및 해제 |
| 여행 플래너 | planner/presentation, travel-planner/application/visitQueries.ts | 실시간 일정, 방문 초안, 조회 조건과 편집 패널 |
| 수결첩 | stamp/domain/rewardRules.ts, application/loadStampEligibility.ts, presentation/stampCheckInController.ts | 보상 조건, 자격 조회, 체크인 |
| 마이페이지 | app/[locale]/mypage | 활동과 프로필 훅, 프로필 편집, 저장 항목과 커뮤니티 탭 |
| 지도 | map/hooks, map/components/marker* | 위치 권한, 추적, 뷰포트 구독, 마커 선택과 해제 |
| 소리마루 | sorimaru-audio/infrastructure/audioEvents.ts, hooks/usePlayerMediaSession.ts, private/core-ui/sorimaru | 재생 이벤트, 미디어 세션과 조작 UI |
| 공통 헤더 | shared/components/Header | 탐색 경로, 메뉴, 스크롤 상태와 모바일 탭 |

## 규모

| 기존 진입 파일 | 이전 행 | 이후 행 |
|---|---:|---:|
| 마이페이지 | 1442 | 201 |
| JourneyChatInterface.tsx | 2475 | 214 |
| JourneyStoryResult.tsx | 1366 | 288 |
| KakaoMap.tsx | 1137 | 173 |
| PlaceMarkers.tsx | 1173 | 202 |
| usePlanner.ts | 401 | 74 |
| StampBook.tsx | 779 | 290 |
| StampFlow.tsx | 233 | 106 |
| AccountEditor.tsx | 531 | 411 |
| VisitSearch.tsx | 732 | 484 |
| LocalMiniPlayer.tsx | 1393 | 203 |
| Header.tsx | 1102 | 512 |

줄 끝 구분자를 기준으로 계산했다. 추출한 컴포넌트와 스타일 파일도 포함하면 src 파일은 1,087개에서 1,163개로 늘었다. 변경된 100개 파일 기준 약 1,300행이 증가했고 그중 테스트가 404행이다. 화면 진입 파일에서 각 책임을 찾아가기 쉽게 하는 데 초점을 맞췄다.

## 의존성 및 중복

- 의존성 위반은 366건에서 362건으로 줄었다. 채팅 계약과 추천 스트림, 마이페이지 후기 타입, 방문 검색 어댑터에 대한 네 직접 참조를 제거한 뒤 기준선을 축소했다.
- 순환 의존성은 0개다. 중복 블록 82개와 검사 구간 462개는 그대로다. 미사용 후보는 파일 93개, export 512개, 패키지 0개다. 이전 채팅 구현에 남아 있던 미참조 스타일 12개는 새 공개 API에 포함하지 않았다.
- 기존 기능의 외부 동작을 유지했다. 모든 기술 부채를 해소한 상태는 아니며, 남은 비공개 참조는 기능 경계를 이전할 때 검토한다.

## 화면 회귀 확인

[기존 화면 검사](performance.md)와 같은 로컬 설정에서 node scripts/architecture/screenshots.mjs를 실행한다. 두 추가 경로는 같은 서버에서 node scripts/architecture/screenshots.mjs --member-and-audio로 검사한다. 마이페이지는 회원 조회에만 테스트 응답을 제공하고 나머지 API는 오류 응답으로 제한한다. 소리마루는 고정된 이야기 세 건을 사용한다.

- 8경로 두 크기 중 12장은 픽셀이 동일했다. 홈 데스크톱 4,569픽셀과 모바일 4,628픽셀, 모바일 수결첩 98픽셀, 모바일 마이페이지 391픽셀에서 차이를 관측했다. 가로 초과 폭은 모두 0이었다. 모션과 렌더링 시점에 따라 차이가 날 수 있어 완전한 시각 일치를 보장하지 않는다.
- 모바일 지도는 첫 캡처에서 동적 패널이 늦게 나타났다. 목록 표시까지 기다리도록 검증기를 고치고 다시 비교해 차이 0픽셀을 확인했다. 키가 없는 조건에서 패널이 오류 버튼을 가리는 기존 현상은 별도 개선 과제다.
- 플래너의 장소 추가에서 전국 검색으로 이동한 뒤 성심당 입력, 로그인 안내와 직접 입력 노출을 두 크기에서 확인했다.
- 측정은 외부 네트워크를 차단한 로컬 개발 환경으로 한정했다. 실제 위치 인증, 운영 WebSocket과 보상, 실기기 미디어 동작 및 운영 성능은 포함되지 않는다.

## 통합 검사

- Vitest 280개 파일, 1,315건 통과. 최종 플래너와 마이페이지 대상 5파일 14건 재확인. 전체 합계에 재실행 횟수를 더하지 않았다.
- 전체 TypeScript, src와 scripts/architecture ESLint 오류 검사, npm run check:architecture, git diff --check 통과.
- 로컬 증거는 build/architecture/phase3-tests.json, phase3-check.json, phase3-visual.json에 있다.
