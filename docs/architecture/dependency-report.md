# 기능별 의존성 기준선

이 문서는 최초 진단 기록이다. 최신 기준선은 [Phase 2 결과](phase2-results.md)를 확인한다.

2026-12-30에 develop `9280e878`에서 시작한 작업 트리를 검사했다. 기존 위반은 **387건**이다. 한 파일에서 같은 대상을 여러 번 참조하면 한 번만 세고 서로 다른 규칙에 걸리면 각각 센다.

| 기능 | 비공개 참조 | 계층 | 프레임워크 | API | 순환 간선 | shared → 기능 | 외부에서 내부로 들어온 비공개 참조 |
|---|---:|---:|---:|---:|---:|---:|---:|
| admin | 0 | 2 | 0 | 0 | 0 | 0 | 48 |
| auth | 2 | 0 | 0 | 0 | 2 | 0 | 35 |
| hanok-archive | 10 | 2 | 0 | 0 | 0 | 0 | 11 |
| hanok-year | 1 | 0 | 0 | 0 | 0 | 0 | 2 |
| journey-curator | 24 | 4 | 0 | 17 | 0 | 0 | 25 |
| k-culture-discovery | 4 | 1 | 0 | 6 | 0 | 0 | 8 |
| map | 31 | 0 | 0 | 1 | 3 | 0 | 75 |
| member-timeline | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| planner | 0 | 0 | 0 | 0 | 0 | 0 | 10 |
| profile | 0 | 0 | 0 | 0 | 0 | 0 | 2 |
| push | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| realtime-presence | 0 | 3 | 1 | 0 | 0 | 0 | 12 |
| saved-resources | 1 | 0 | 0 | 0 | 0 | 0 | 4 |
| seasons | 1 | 0 | 0 | 0 | 0 | 0 | 4 |
| sorimaru-audio | 3 | 0 | 1 | 0 | 0 | 0 | 42 |
| stamp | 6 | 14 | 0 | 4 | 0 | 0 | 15 |
| travel-planner | 17 | 2 | 0 | 1 | 0 | 0 | 6 |
| trip-pocket | 0 | 0 | 0 | 0 | 0 | 0 | 1 |
| visit-review | 3 | 4 | 0 | 2 | 0 | 0 | 6 |
| 기능 외부 | 203 | 0 | 0 | 0 | 2 | 9 | 0 |
| 합계 | 306 | 32 | 2 | 31 | 7 | 9 | 306 |

마지막 열은 첫 열의 비공개 참조를 대상 기능별로 다시 집계했다. 기능 외부에는 app, shared, private 등이 포함된다. map의 내부 파일을 직접 참조하는 경로가 75건으로 가장 많다. 계층 위반은 stamp에 14건, API 의존은 journey-curator에 17건이 집중된다.

## 순환 경로

타입 의존성까지 포함한 정적 그래프에서 다음 세 묶음을 찾았다. 실행 시 순환이 발생한다는 뜻은 아니다.

- auth의 `memberApi → useAuthSessionStore → memberApi`
- map의 `useCatalogSearch → publishedSearch → useCatalogSearch`
- map과 private/core-ui의 `BottomSheet → WarmthFeed → DateScrubber → BottomSheet`

## 검사 범위

- `src/temp`를 제외한 src의 JS·TS 파일에서 테스트와 스토리도 검사한다. TypeScript AST에서 import, export from, import type, import equals, 문자열 리터럴 기반 import()와 require()를 읽는다. tsconfig의 모듈 해석 옵션으로 별칭과 상대 경로를 같은 파일로 통합한다.
- 다른 기능 또는 기능 외부에서 기능 파일을 가져올 때 루트 index와 [가이드의 명시적 공개 경로](target-architecture.md)만 허용한다. realtime-presence의 실제 공개 파일은 `domain/presence.types.ts`와 `domain/presence.policy.ts`다. shared는 공개 경로를 포함해 기능에 의존할 수 없다.
- 같은 계층을 허용한다. application은 domain을, presentation과 infrastructure는 application과 domain을 참조할 수 있다. 네 계층에서 app을 가져올 수 없다. domain과 application의 UI·프레임워크 의존, infrastructure 외 세 계층의 API 경로와 알려진 HTTP 클라이언트 의존도 검사한다.
- 계산된 모듈 이름, 전역 브라우저 API 사용, 공개 진입점 뒤의 간접 의존은 직접 참조 규칙으로 판정하지 않는다. 모듈을 찾지 못하면 실제 파일 경로를 알 수 없으므로 타입 검사도 함께 실행한다.

## 검증과 유지 관리

`node scripts/architecture/boundaries.mjs`는 [기준선](../../scripts/architecture/boundaries.baseline.json)의 규칙·출발 파일·도착 파일 조합과 비교한다. 새 위반이 생기면 해당 조합을 출력하고 종료 코드 1을 반환한다. 기존 순환 안에 새 간선이 생겨도 실패한다. ESLint의 `architecture/boundaries`는 편집 중인 파일의 직접 참조를 검사한다. 순환 검사는 전체 그래프가 필요한 CLI에서 실행한다.

해소한 위반은 기준선에서 해당 항목만 지워 재발을 막는다. `--write-baseline`은 전체 기준선을 다시 쓰므로 명시적으로 기준선을 재검토할 때만 사용한다. 규칙 변경 후 `npx vitest run scripts/architecture/boundaries.test.mjs`와 전체 검사를 실행하고 기준선 차이를 검토한다.

공통 HTTP 진입점 `@/shared/api`는 기능의 계층 중 infrastructure에서 사용한다. 화면에서 오류 분류만 사용할 때는 `@/shared/api/errors`를 가져온다. 두 경로의 구분은 회귀 테스트로 검사한다.
