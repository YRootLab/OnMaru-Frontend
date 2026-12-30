# Phase 4 브라우저 동작 검증

2026-12-30에 `feat/architecture-foundation` 작업 트리에서 Playwright 1.65.1의 Chromium으로 실행했다. 데스크톱 1440×900과 모바일 에뮬레이션 390×844에서 각각 8개 흐름을 확인했다. 모바일에는 터치와 모바일 뷰포트를 적용했다. 두 환경 모두 한국어, 서울 시간대, 밝은 테마, 동작 줄이기를 사용했다.

## 실행 결과

- 첫 실행에서 16건 중 14건이 통과했다(4분 54초). 수결첩 외 7개 경로는 두 화면에서 모두 통과했다.
- 수결첩 첫 인장에서 Enter로 상세창을 열고 Escape로 닫았을 때 데스크톱에서 원래 버튼으로 초점이 돌아오지 않았다. 담당자가 DOM 제거 전 대화상자를 닫도록 수정한 뒤 두 화면에서 초점 복귀를 확인했다.
- 모바일 선물함은 ‘여행과 활동’ 메뉴 안에 있어 직접 버튼을 찾던 테스트를 수정했다. `-g stamps` 재실행에서 2건 모두 통과했다(59.3초). 합산 16건을 확인했으며 수정 후 전체를 한 번에 재실행한 결과는 아니다.
- `node node_modules/eslint/bin/eslint.js e2e/phase4.spec.ts` 통과. 검증 후 전용 서버를 종료하고 34764 포트가 닫힌 것을 확인했다.

## 확인한 동작

모든 테스트가 첫 문서의 HTTP 200, 진입·조작 후 문서 가로 넘침, 처리되지 않은 자바스크립트 예외와 hydration 관련 콘솔 오류를 검사한다. 키보드 검사는 해당 컨트롤에 초점을 둔 뒤 키로 조작하는 방식이다.

| 경로 | 검증 내용 |
| --- | --- |
| `/ko` | 추천 로드 실패 시 재시도 버튼 노출, 질문 입력 후 Enter로 여정 페이지 이동 및 초안 유지 |
| `/ko/journey` | 추천 질문 키보드 선택, 여행 질문 값·초점, 비회원 로그인 안내 |
| `/ko/stamps` | 인장 12개, 상세창 가로폭, Escape와 초점 복귀, 선물함 미리보기 버튼 3개 |
| `/ko/planner` | 목록 모드에서 제목을 ‘전주 산책’으로 수정하고 첫날에 ‘전주한옥마을’을 직접 추가한 뒤 내 플랜 저장 대화상자와 localStorage의 제목·장소 확인 |
| `/ko/map` | 지도 설정 누락 시 재시도 버튼 실제 클릭, 오류 안내 유지, 숙소 필터 키보드 선택 및 눌림 상태 확인 |
| `/ko/mypage` | 테스트 회원으로 북마크 필터 선택, 빈 상태와 지도 링크, 담은 소리 전환 |
| `/ko/discover` | 탐색 준비 안내, 키보드로 작품 목록 이동, 도착 페이지 제목 노출 |
| `/ko/sorimaru` | 이야기 3개의 추천 영역에서 다음 이야기로 전환한 뒤 이전 버튼으로 최초 선택 복귀 |

## 재현

프로젝트 루트에서 지도 키와 실서비스 환경 파일이 없는 상태로 PowerShell 창 두 개를 사용한다. 첫 창에서 로컬 서버를 실행한다.

```powershell
$env:NEXT_TELEMETRY_DISABLED='1'
$env:NEXT_PUBLIC_API_URL_INTERNAL='http://127.0.0.1:1'
$env:NEXT_PUBLIC_API_URL='/api/proxy'
$env:NEXT_PUBLIC_PRESENCE_ENABLED='false'
node node_modules/next/dist/bin/next dev --webpack -H 127.0.0.1 -p 34764
```

두 번째 창에서 아래 명령을 실행한다. 수결첩만 다시 확인하려면 마지막에 `-g stamps`를 추가한다. 종료 후 첫 창에서 Ctrl+C로 서버를 중지한다.

```powershell
$env:PLAYWRIGHT_TEST_BASE_URL='http://127.0.0.1:34764'
node node_modules/@playwright/test/cli.js test e2e/phase4.spec.ts --project=chromium --workers=1 --reporter=list --output=build/architecture/phase4-qa
```

## 격리 범위와 한계

전용 주소가 아니면 테스트를 건너뛴다. 서비스 워커를 차단하고 브라우저에서 외부 HTTP 요청과 GET 이외의 요청을 중단한다. `/api/` GET은 테스트에서만 인장 계약 데이터, 가상 회원, 소리 목록 등으로 응답한다. 나머지는 비회원 401 또는 마이페이지 503을 반환한다. 서버의 내부 API 주소는 연결되지 않는 루프백으로 지정했다.

실제 로그인, 원격 저장, 체크인·보상 지급, 지도 SDK 정상 로드, 오디오 재생, 실기기, 전체 Tab 순서, 내부 요소별 잘림과 픽셀 일치는 이 검사 범위에 포함하지 않았다. 예상된 API 실패 로그는 허용한다. 개발 서버 실행 시간은 성능 지표로 사용할 수 없다.

## 최종 빌드 재검증

수정 후 별도 webpack 프로덕션 빌드에서 Playwright webServer로 127.0.0.1의 34764 포트에 Next를 실행했다. 같은 격리 조건으로 Chromium 단일 워커 16건이 한 번에 통과했다(1.1분).
