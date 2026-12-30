# 중복 코드 보고서

이 문서는 최초 진단 기록이다. 최신 기준선은 [Phase 2 결과](phase2-results.md)를 확인한다.

`9280e878` 기준 JS·TS 모듈 1,014개와 CSS 23개에서 중복 블록 104개를 찾았다. 검사에 사용하는 중복 구간은 712개다. 이 기준에서 CSS가 포함된 중복 블록은 0개였다. [전체 범위와 지표](current-state.md)도 함께 확인한다.

## 우선 검토할 블록

경로는 `src/` 기준이고 범위는 양 끝을 포함하는 원본 줄 번호다. 길이는 비교에 사용한 줄 수다.

| 순서 | 길이 | 첫 위치 | 두 번째 위치 |
| --- | ---: | --- | --- |
| P0 | 48 | `features/visit-review/domain/reviewListState.ts:3-58` | `features/visit-review/reducers/visitReviewListReducer.ts:3-58` |
| P0 | 44 | `features/visit-review/api/visitReviewApi.ts:32-88` | `features/visit-review/infrastructure/visitReviewRepository.ts:12-68` |
| P0 | 29 | `features/visit-review/api/visitReviewContract.ts:17-57` | `features/visit-review/domain/review.ts:17-57` |
| P1 | 28 | `features/hanok-archive/components/HanokDogamDetailModal.tsx:660-692` | `features/hanok-archive/components/HanokStayDetailModal.tsx:458-490` |
| P1 | 26 | `features/map/components/feed/FestivalExhibitionCarousel.tsx:159-196` | `features/map/components/feed/SmartAroundFeed.tsx:141-178` |
| P1 | 24 | `features/admin/domain/adminTypes.ts:1-29` | `features/admin/types.ts:5-33` |
| P2 | 39 | `features/hanok-archive/structure/HanokAssemblyPanel.jsx:81-143` | `temp/landing/components/LandingHanokAssembly.jsx:90-152` |
| P2 | 30 | `features/hanok-archive/structure/cameraUtils.js:26-61` | `temp/landing/scroll-core/cameraUtils.js:26-61` |

- P0은 상태 전이, 응답 변환, 타입의 변경 누락 위험이 크다. 도메인 규칙과 인프라 구현을 분리해 유지하고 기존 경로의 호출자는 순차적으로 이전한다. 요청 순서 역전과 페이지 추가 동작을 테스트한다.
- P1은 두 화면의 차이를 먼저 확인하고 동일한 동작만 공유한다. 모달과 피드는 로딩 크기, 스크롤과 키보드 동작을 비교한다. 관리자 타입은 외부 계약과 내부 모델이 같은 의미인지 확인한다.
- P2는 임시 랜딩 코드의 실제 사용처를 먼저 확인한다. 참조가 없는 실험 코드 때문에 운영 코드의 의존성을 늘리지 않는다.

## 검사와 기준선 관리

```sh
node scripts/architecture/inventory.mjs --check
node scripts/architecture/inventory.mjs --json
```

기본 실행도 `--check`와 같다. 중복이 늘어난 구간의 해시와 파일을 최대 10건 출력하고 종료 코드 1을 반환한다. JSON의 `blocks[].locations`에서 해당 파일의 시작·끝 줄을 찾을 수 있다. 미사용 후보와 디자인 지표는 참고용이다.

각 줄 양끝의 공백을 제거하고 빈 줄, //로 시작하는 줄, 괄호·쉼표·세미콜론만 있는 줄을 건너뛴다. 연속 10줄을 LF로 연결한 문자열이 200자 이상이면 SHA-256의 앞 96비트로 비교한다. 같은 파일에서 서로 겹치는 동일 구간은 한 번만 센다. 같은 위치 조합이 한 줄씩 이어지면 보고서에서 한 블록으로 묶는다. 블록 간 일부 줄이 겹칠 수 있으므로 길이 합계를 절감 가능 줄 수로 해석하면 안 된다. 내부 공백, 식별자, 리터럴 변경이나 짧은 복제는 놓칠 수 있고 여러 줄 주석과 반복 데이터는 포함될 수 있다.

`scripts/architecture/inventory-baseline.json`에는 구간 해시별 파일 경로를 출현 횟수만큼 기록한다. 줄 이동과 부분 삭제는 허용한다. 새로운 내용의 중복, 다른 경로로 옮긴 중복, 같은 파일의 추가 복사본은 검토 대상이다. 다른 중복을 삭제해도 새 중복이 상쇄되지 않는다.

중복을 정리한 뒤 기존 검사 통과를 확인하고 `node scripts/architecture/inventory.mjs --write-baseline`으로 기준선을 줄인다. 기준선에서 제거하지 않은 구간은 같은 경로에 되살아나도 검출되지 않는다. 갱신은 현재 중복 전체를 허용하므로 변경 내역을 대조하고 자동 검사에서는 실행하지 않는다.
