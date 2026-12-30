# 온마루 코드 탐색과 변경 가이드

한 Next.js 앱 안에서 기능별 소유권을 관리한다. 화면에서 시작할 때는 app의 해당 page, 기능의 화면 컴포넌트, 훅, 유스케이스 순으로 따라간다. 저장 형식이나 외부 서비스 변경은 어댑터부터 확인한다.

## 기능별 공개 경계

경로는 src/features 아래 기준이다. index는 기존 루트 진입점이다. 나머지는 현재 파일을 활용한 제한된 계약이다. 화면 경로는 페이지 조립용이다. 도메인과 서버 코드에서 클라이언트 화면을 가져오지 않는다. 타입은 import type으로 참조한다. 이미 존재하는 깊은 참조를 전부 공개 API로 승인하지 않는다.

| 기능 | 우선 사용할 경로 | 책임 |
|---|---|---|
| admin | index | 관리자 화면과 세션 |
| auth | index | 인증 상태와 로그인 |
| hanok-archive | index | 한옥 목록과 상세 |
| hanok-year | presentation/seasonParticles | 계절 표현 |
| journey-curator | presentation/JourneyChatInterface | 여행 대화 화면 |
| k-culture-discovery | KCultureDiscovery | 문화 탐색 |
| map | index, types | 지도와 장소 타입 |
| member-timeline | components/MonthlyTimeline | 월별 활동 |
| planner | application/planner | 일정 명령과 저장 계약 |
| profile | OniAvatar | 프로필 표현 |
| push | PushSettings | 알림 설정 |
| realtime-presence | domain/presence.types, domain/presence.policy | 접속 상태 타입과 정책 |
| saved-resources | components/SavePlaceButton | 장소 저장 동작 |
| seasons | application/buildSeasonsGuide | 계절 안내 생성 |
| sorimaru-audio | components/SorimaruAudioFeature | 재생 UI |
| stamp | index | 수결첩과 인장 |
| travel-planner | 화면 조립은 app에서, map 및 diary는 기능 내부에서 사용 | 일정 편집 UI |
| trip-pocket | presentation/TripPocket | 여행 보관함 |
| visit-review | presentation/useVisitReviewFeed | 후기 피드 |

## 변경 예시

장소 검색의 경우 사용자가 지점을 선택하는 화면은 이름과 주소를 보여준다. 검색 시점과 취소는 훅, 추가 가능 여부는 유스케이스, 좌표 유효성은 순수 함수, 카카오 SDK 응답 변환은 어댑터가 맡는다. 페이지 조립 지점에서 실제 어댑터를 주입한다. 기존 구현을 변경할 때 이 방향으로 단계적으로 이전한다.

공통 UI는 design-system, 도메인 독립 유틸리티는 shared, 특정 서비스 정책은 해당 기능이 소유한다. 기존 private/core-ui의 소비자를 먼저 추적한다. 같은 모양이라도 수정 이유가 다르면 별도로 유지한다.

## 리뷰 절차

1. 진입 화면과 핵심 사용 시나리오, 기존 예외 처리를 적는다.
2. 변경 전 동작을 테스트로 고정한다. 추출과 동작 변경은 구분한다.
3. npm run check:architecture, 타입 검사, 변경 파일 ESLint와 관련 테스트를 실행한다. UI 추출 시 동일한 뷰포트와 데이터로 전후 화면을 비교한다.
4. 추가된 의존성과 기준선 변동을 확인한다. 의도적 예외는 사유, 소유 기능, 제거 조건을 기록한다.

## Phase 5 이후 기능 간 참조

기본 진입점은 기능 루트의 index.ts다. 서버와 클라이언트 코드 또는 지연 로드 대상이 섞이면 기능 아래 public에 용도별 계약을 둔다. 예를 들어 지도 최초 화면은 map/public/shell, 사용자 의도에 따른 사전 로드는 map/public/page, 지도 공통 계산은 map/public/geometry를 사용한다. 수결첩 서버 조회는 stamp/public/server로 분리되어 있다.

1. 같은 기능 안에서는 구현 모듈을 직접 참조한다. 자기 기능의 공개 모듈을 경유하면 순환이 생길 수 있다.
2. 다른 기능에 필요한 이름만 내보낸다. 타입은 type으로 표시한다. 여러 구현을 묶을 때는 각 모듈의 초기화 부수 효과와 서버 실행 가능 여부를 검토한다.
3. 분리된 공개 계약은 scripts/architecture/boundaries.mjs의 publicContracts에 등록하고 기능 내부 모듈만 참조한다. 검사기는 구현 코드, 전체 내보내기, 다른 기능으로 올라가는 경로와 미등록 파일을 거부한다. 기존 내부 구현 경로는 등록하지 않는다.
4. 앱 전역 탐색과 기능별 연결은 src/app/_shell에서 조립한다. shared에서 공개 계약에 접근하는 경우에도 shared-to-feature가 적용된다.
5. npm run check:architecture와 npm run test:architecture를 실행한다. 기존 의존성 위반을 허용하는 목록은 비워 두며 테스트에서 이를 검증한다. 중복 검사 기준선은 별도로 관리한다.
