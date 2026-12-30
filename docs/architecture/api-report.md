# 공통 API와 오류 처리

기준 커밋 `9280e878`의 기능별 사용 현황과 Phase 1에서 추가한 공개 진입점을 정리한다.

## 공개 진입점

- 기능의 infrastructure에서 JSON 요청은 `@/shared/api`의 `apiRequest<T>(path, options)`와 `ApiRequestOptions`를 사용한다. 기존 메서드별 함수와 `CursorPage`, `shouldLoadNextPage`도 같은 경로에서 제공한다. 기존 `src/lib/api` 구현을 다시 내보내므로 인증, CSRF, 재시도 상태를 공유한다. 테스트용 초기화와 토큰 변경 함수는 공개하지 않는다.
- 오류만 다루는 코드는 `@/shared/api/errors`에서 `OnmaruApiError`, `normalizeApiError`, `isOnmaruApiError`, `classifyApiError`, `getApiErrorDetails`, `getApiErrorMessage`를 가져온다. 이 경로는 HTTP 클라이언트를 초기화하지 않는다.
- UI에는 유스케이스의 결과를 전달한다. 비동기 요청 실패는 호출 경계에서 처리하고 렌더링 예외는 라우트 오류 경계에 맡긴다. 도메인과 application에는 HTTP 모듈 의존성을 추가하지 않는다.

## 사용 현황

`git ls-files`에 포함된 `src/features`의 ts와 tsx 파일에서 test, spec, stories를 제외하고 문자열이 일치한 파일을 집계했다. 범주 간 중복이 있다.

| 검색 기준 | 파일 수 | 기능 수 |
| --- | ---: | ---: |
| `@/lib/api/` | 66 | 14 |
| `@/lib/api/client` | 51 | 14 |
| `@/lib/api/errors` | 19 | 6 |
| `@/lib/graphql/` | 3 | 2 |
| 직접 호출 정규식 `\bfetch\(` | 18 | 10 |

- 직접 호출은 map, journey-curator, sorimaru-audio 각 3개, hanok-archive와 seasons 각 2개, admin, k-culture-discovery, realtime-presence, stamp, travel-planner 각 1개다. 주입된 `fetcher` 호출은 집계에 포함되지 않는다.
- `JourneyHeroSearch.tsx`와 `SorimaruQuestionAssistant.tsx`는 컴포넌트에서 직접 호출한다. 향후 기능별로 훅과 어댑터로 옮길 때 로딩, 취소, 오류 표시를 비교한다.
- map의 `mapLoadError.ts`는 HTTP 상태를 별도 오류 종류로 변환한다. stamp의 `updateStampRanking.ts`, `stampListening.ts`도 application에서 기존 오류 가드를 사용한다. visit-review의 `domain/review.ts`는 커서 타입을 참조한다. 각 기능을 이전할 때 필요한 오류와 페이지 계약을 내부 타입으로 정의하고 어댑터에서 변환한다.

## 호환성과 주의점

- 기본 주소가 없으면 모의 응답을 사용한다. 주소가 있으면 일반 경로에 `/api/v1`을 붙이며 `/api/` 경로도 설정된 호스트를 사용한다. 동일 출처 Next 라우트, 서버 캐시 옵션, SSE, 파일 다운로드, GraphQL은 일괄 교체하지 않는다. 서버 요청 간 사용자 토큰을 모듈 상태로 공유하지 않는다.
- 기본 재시도는 쓰기 요청에도 적용된다. 중복 실행 위험이 있으면 멱등성 키와 `retry: false`를 검토한다. CSRF 복구와 관리자 인증 갱신은 일반 재시도와 별개다. 호출자가 취소하면 취소 사유가 그대로 전달될 수 있다.
- `normalizeApiError`는 상태, 코드, 메시지, 요청 ID, 상세 정보, 분류를 제공한다. 503의 절전 복귀와 일반 장애를 구분한다. 기존 가드는 상태와 코드만 확인한다. 공통 섹션 오류 모델은 분류나 요청 ID가 누락되거나 메시지가 객체여도 렌더링 가능한 기본값을 사용한다.
- 기존 정규화 결과에 원문 메시지와 헤더가 포함될 수 있다. 오류 객체 전체를 로그나 응답에 전달하지 않는다. 섹션 UI는 기존 문자열 메시지를 표시하므로 외부 메시지의 공개 여부를 보장할 수 없으면 안전한 설명을 명시한다.

## 회귀 검사

`node_modules/.bin/vitest.cmd run src/shared/api src/lib/api src/shared/components/SectionErrorFallback`으로 기존 클라이언트와 공개 진입점의 함수 동일성, 오류 메타데이터, 취소, 재시도, CSRF 복구와 UI 기본값을 확인한다.
