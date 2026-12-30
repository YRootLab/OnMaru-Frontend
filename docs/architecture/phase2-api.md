# Phase 2 공통 HTTP 진입점 전환

기준 커밋 `9280e878`에서 `@/lib/api/client` 또는 `@/lib/api/errors`를 직접 참조한 파일을 집계했다. 범위는 src 아래에서 auth, map, private, visit-review, design-system, shared/components, hanok-archive와 공통 진입점 자체인 shared/api를 제외한 경로다. 관리자 세션은 admin 기능에 속한다.

| 기존 경로를 하나 이상 참조한 파일 | 이전 | 이후 |
| --- | ---: | ---: |
| 실행 코드와 타입 | 46 | 4 |
| 테스트 | 11 | 3 |

## 전환한 계약

- `src/shared/api/index.ts`에서 기존 `USE_MOCK`, `getApiRootBaseUrl`, `getApiV1BaseUrl`을 다시 내보낸다. `src/shared/api/errors.ts`에는 기존 응답 검사에 쓰이는 `isRecord`를 추가했다. 이 함수는 배열도 허용하므로 응답 스키마 검증을 대신하지 않는다.
- 기존 소비자 53개 파일 중 두 미리보기 레이아웃은 공통 레이아웃을 다시 내보낸다. 나머지 51개 파일 중 38개는 `@/shared/api`, 19개는 `@/shared/api/errors`를 사용한다. 6개는 양쪽을 사용한다. 오류만 필요한 코드는 클라이언트를 초기화하지 않는다. 요청 옵션, 인증 상태, 재시도, 직접 fetch, 화면 마크업은 그대로 유지했다.
- k-culture-discovery의 탐색 훅 2개와 stamp의 application 및 presentation 4개에서 오류 모듈에 대한 기존 client 경계 위반 6건이 해소되는 구조다. stamp의 상태 코드 해석은 여전히 기능에 남아 있다. 다음 단계에서 어댑터가 업무 오류로 변환할 수 있다.

## 기존 경로를 유지한 이유

- `admin/api/adminAuth.api.ts`와 `admin/hooks/useAdminAuth.ts`는 메모리 토큰 변경을 담당한다. 세션 전용 함수는 공통 공개 계약에서 제외했다. 훅에서는 같은 모듈의 모의 응답 플래그도 함께 읽는다.
- `stamp/infrastructure/stampClientSession.ts`는 세션 변경 시 CSRF 상태를 초기화한다. 이 작업도 일반 HTTP 호출과 구분한다.
- `travel-planner/presentation/SharedIllustration.tsx`는 이미지 주소를 구성한다. 여기서 HTTP 진입점을 새로 참조하면 presentation 경계에 위반이 추가된다. 상위 조립 지점이 이미지 URL을 전달하도록 바꿀 때 기존 의존성을 제거한다.
- `adminAuth.api.test.ts`, `useAdminAuth.test.tsx`, `stampHttpRepository.test.ts`는 클라이언트 초기화, 주소 해석 또는 세션 모의 구현 때문에 기존 경로를 유지한다.
- 직접 fetch와 GraphQL 전송 방식은 별도로 검토한다. 동일 출처 Next 경로와 스트리밍, 파일 다운로드, 서버 캐시 옵션을 보존해야 한다.

## 미리보기 화면

`src/app/dalbit-7c42ab19/PreviewLayout.tsx`가 icons와 journey-rail의 QA 세션 확인, 거부 시 이동, 언마운트 시 취소를 담당한다. `atelierSession.ts`는 DevAccess와 미리보기의 세션 조회 옵션을 공유한다. 경로별 레이아웃을 유지하므로 화면을 옮길 때 각각 세션을 확인한다. 두 경로의 동작은 같은 폴더의 `PreviewLayout.test.tsx`에서 검사한다.

## 변경한 소비자 파일

- `src/app/` 아래 `[locale]/mypage/page.tsx`, `dalbit-7c42ab19/DevAccess.tsx`, `dalbit-7c42ab19/icons/layout.tsx`, `dalbit-7c42ab19/journey-rail/layout.tsx`
- `src/lib/` 아래 `graphql/resolvers.ts`, `tour-api/tourApiClient.ts`
- `src/features/admin/` 아래 `api/adminApi.ts`, `api/adminAuth.api.ts`, `hooks/useAdminApi.ts`, `hooks/useAdminAuth.test.tsx`, `hooks/useAdminAuth.ts`, `hooks/useAdminPipeline.ts`, `infrastructure/adminPipelineRepository.ts`, `infrastructure/adminPlannerStatusRepository.test.ts`, `infrastructure/adminPlannerStatusRepository.ts`, `services/adminPipelinePresentation.ts`
- `src/features/journey-curator/` 아래 `api/homeApi.test.ts`, `api/homeApi.ts`, `api/journeyApi.ts`, `api/journeyCreditsApi.ts`, `api/journeyCurationApi.ts`, `api/journeyThreadsApi.ts`, `api/savedJourneysApi.ts`, `hooks/useHomeData.ts`, `infrastructure/conversationHttpRepository.ts`, `services/hanokSounds.test.ts`, `services/hanokSounds.ts`, `store/useJourneyStore.ts`, `store/useSavedExplorationStore.ts`
- `src/features/k-culture-discovery/` 아래 `infrastructure/discoverySource.test.ts`, `infrastructure/discoverySource.ts`, `presentation/hooks/useDiscoveryPlaces.ts`, `presentation/hooks/useDiscoveryWorks.ts`
- `src/features/member-timeline/` 아래 `api/memberTimelineApi.ts`
- `src/features/planner/` 아래 `infrastructure/plannerApi.test.ts`, `infrastructure/plannerApi.ts`
- `src/features/push/` 아래 `device.test.ts`, `device.ts`
- `src/features/saved-resources/` 아래 `api/savedResourcesApi.ts`
- `src/features/sorimaru-audio/` 아래 `api/odiiEngagementApi.ts`, `infrastructure/sorimaruHttpRepository.ts`
- `src/features/stamp/` 아래 `application/stampListening.ts`, `application/updateStampRanking.ts`, `infrastructure/searchStampPlaces.ts`, `infrastructure/stampHttpRepository.ts`, `infrastructure/stampServerRepository.ts`, `presentation/stampRankingController.ts`, `presentation/useStampCheckIn.ts`
- `src/features/travel-planner/` 아래 `collaboration/infrastructure/api.test.ts`, `collaboration/infrastructure/api.ts`, `exports/infrastructure/api.test.ts`, `exports/infrastructure/api.ts`, `infrastructure/visitSearch.ts`
