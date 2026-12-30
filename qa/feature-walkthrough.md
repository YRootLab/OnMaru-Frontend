# OnMaru-Frontend 주요 페이지 및 기능 점검 리포트

- **점검 대상**: `http://localhost:3000` (Next.js 개발 서버 기준)
- **점검 도구**: Orca 내장 브라우저 (데스크톱 뷰포트 + 모바일 `390×844` 뷰포트) 및 HTTP 라우트 응답 점검
- **점검 범위**: 앱 내 전체 주요 페이지(`/`, `/ko`, `/en`, `/ko/hanok`, `/ko/sorimaru`, `/ko/discover`, `/ko/discover/works`, `/ko/map`, `/ko/guide`, `/ko/journey`, `/ko/seasons`, `/ko/planner`, `/ko/stamps`, `/ko/mypage`, `/ko/auth/login`, `/ko/auth/onboarding`, `/admin/login`, `/admin` 및 하위 관리자 경로)

---

## 1. 라우트별 점검 요약

| 경로 | HTTP / 접근 결과 | 주요 인터랙션 점검 | 가로 스크롤 | 깨진 이미지 | 콘솔/런타임 이슈 |
| :--- | :---: | :--- | :---: | :---: | :--- |
| `/` → `/ko` | 200 (리다이렉트) | 카테고리 필터, 푸터 법적 모달(Esc 닫기), 검색 폼 제출 | 없음 | 0건 (51개 중) | 검색 제출 시 `/auth/login` RSC fetch 오류 1건 |
| `/en` | 200 | 영문 로케일 렌더링 확인 | - | - | - |
| `/ko/hanok` | 200 | 지역별 스테이 필터(`전북 19곳`), 페이지네이션(`?page=2`), 처마 그림자 시뮬레이션 모달 | 없음 | 0건 (49개 중) | **`next-intl` `FORMATTING_ERROR` 12건**, `THREE.Clock` deprecation 경고, 모달 닫기 후 클릭 차단 오버레이 |
| `/ko/sorimaru` | 200 | 카테고리(`#전통시장`), 캐러셀(`다음 이야기`), 오디오 카드 클릭, 지역별 카운트 로딩 | 없음 | 0건 (47개 중) | 콘솔 에러 없음 / 캐러셀 카드 제목 중복, `<h1>` 누락 |
| `/ko/map` | 200 (`?mode=info&category=hanok`) | 카카오맵 클러스터 핀, 카테고리(`숙소`), 모드 탭(`온기`/`정보`) 전환 | 없음 | 0건 (85개 중) | 콘솔 에러 없음 / `<h1>` 누락, 접근성 라벨 누락 버튼 1건, 네비게이션 메뉴 불일치 |
| `/ko/planner` | 200 | `＋ 장소 추가` 다이얼로그 열기(검색창/카테고리 필터), 일차 탭/일정 카드, 모바일 `390×844` 반응형 | 없음 (PC/모바일) | 0건 (36개 중) | 콘솔 에러 없음 |
| `/ko/journey` | 200 | 추천 프롬프트, 새 대화/지난 대화 토글, 질문 입력창/보내기 비활성 상태 | 없음 | 0건 (2개 중) | 콘솔 에러 없음 |
| `/ko/stamps` | 200 | 인장 목록, 획득 조건/선물 확인 버튼, 탐방 랭킹 아코디언 | 없음 | 0건 (17개 중) | 콘솔 에러 없음 |
| `/ko/guide` | **404 Not Found** | `src/app/[locale]/guide/page.tsx` 존재하나 404 반환 | - | - | **라우트 404 오류** |
| `/ko/discover` | 타임아웃 (>25s) | 초기 SSR 응답 지연/타임아웃 | - | - | **응답 타임아웃** |
| `/ko/discover/works` | 타임아웃 (>25s) | 초기 SSR 응답 지연/타임아웃 | - | - | **응답 타임아웃** |
| `/ko/seasons` | 타임아웃 (>25s) | 초기 SSR 응답 지연/타임아웃 | - | - | **응답 타임아웃** |
| `/ko/mypage` | 200 (HTTP) / 브라우저 로딩 미완료 | 비로그인 상태에서 브라우저 네비게이션 완료 실패 | - | - | **브라우저 로딩 미완료(`browser_navigation_failed`)** |
| `/ko/auth/login` | 200 | 네비게이션 및 로그인 화면 렌더링 | 없음 | - | - |
| `/ko/auth/onboarding` | 타임아웃 (>25s) | 초기 응답 지연/타임아웃 | - | - | **응답 타임아웃** |
| `/admin/login` | 200 | 이메일/비밀번호 입력, 잘못된 계정 제출 시 `인증 확인 중...` 상태 전환, 개발용 원클릭 로그인 버튼 | 없음 | - | Next.js Dev Tools `01 Issue` 배지, `<h1>` 누락 |
| `/admin` (+하위 5개) | 200 → `/admin/login` | 비로그인 시 `"관리자 세션 확인 중..."` 후 `/admin/login` 리다이렉트 정상 동작 | 없음 | - | 콘솔 에러 없음 |

---

## 2. 정상 동작 항목

1. **홈 (`/`, `/ko`)**
   - `/` 접속 시 `/ko`로 정상 리다이렉트되며 상단 네비게이션(소리마루, 한옥마루, AI홈마루, 지도마루, 여행 플래너, K-마루, 수결첩, 여행과 활동, 로그인) 및 히어로 영역이 깨짐 없이 렌더링됨.
   - **이번 주 추천 코스 카테고리 필터**: `한옥 숙박` 클릭 시 목록이 한옥 숙박 항목(`한국전통음식문화체험관(정강원)`, `가람초연재`, `락고재 하회한옥호텔 초가별관`, `문화공간 양사재` 등)으로 즉시 필터링됨.
   - **푸터 법적 고지 모달**: `개인정보 처리방침` 클릭 시 모달이 열리고 `Escape` 키로 정상 닫힘.
2. **한옥도감 (`/ko/hanok`)**
   - 지역별 한옥 스테이 필터(`전북 19곳`) 클릭 시 필터링 정상 동작.
   - 목록 페이지네이션(`2` 버튼) 클릭 시 URL이 `/ko/hanok?page=2`로 갱신되고 2페이지 항목(`이해룡고가`, `농암종택` 등)이 정상 로드됨.
   - `처마 그림자 시뮬레이션 열기` 클릭 시 인터랙티브 시뮬레이션 UI가 열림.
3. **소리마루 (`/ko/sorimaru`)**
   - 장면 카테고리(`#전통시장` 등) 및 캐러셀(`다음 이야기`) 클릭 시 슬라이드 정상 전환.
   - 지역별 오디오 개수(`서울·경기 1098`, `강원 252`, `전북 218`, `전남·광주 589` 등) 비동기 로딩 정상 완료.
   - 주변 오디오 카드 클릭 시 정상 반응하며 콘솔 에러 없음.
4. **지도마루 (`/ko/map`)**
   - 기본 진입 시 `?mode=info&category=hanok` 쿼리와 함께 카카오맵 및 지역 클러스터 핀(`청주시 상당구 9곳`, `옥천군 6곳` 등) 정상 렌더링.
   - 카테고리(`숙소`) 및 탭(`온기` ↔ `정보`) 전환 정상 동작.
5. **여행 플래너 (`/ko/planner`)**
   - 1~14일차 일정 탭, 장소 카드(`경기전`, `오목대`, `전주한옥마을` 등), 이동 시간 표시 정상 렌더링.
   - `＋ 장소 추가` 클릭 시 `"1일차에 추가"` 다이얼로그가 열리며 검색창과 카테고리 필터(`한옥`, `음식점`, `카페` 등)가 정상 표시됨.
   - 모바일 뷰포트(`390×844`)에서도 가로 오버플로우 없이(`scrollWidth === 390`) 반응형 레이아웃 유지.
6. **AI 여정 대화 (`/ko/journey`) & 수결첩 (`/ko/stamps`)**
   - `/ko/journey`: 추천 질문 칩, 새 대화/지난 대화 토글, 입력 전 보내기 버튼 비활성화(`disabled`) 정상 동작.
   - `/ko/stamps`: 12개 인장 목록, 로그인 안내, 탐방 랭킹 아코디언 정상 렌더링.
7. **관리자 인증 가드 (`/admin`, `/admin/login`)**
   - 비로그인 상태로 `/admin` 접속 시 `"관리자 세션 확인 중..."` 표시 후 `/admin/login`으로 정상 리다이렉트.
   - `/admin/login`에서 이메일/비밀번호 입력 및 제출 시 버튼이 `"인증 확인 중..."`(`disabled`) 상태로 정상 전환됨.

---

## 3. 실패 / 결함 및 개선 필요 항목

### [High] 1. `/ko/guide` 라우트 404 반환
- **현상**: `src/app/[locale]/guide/page.tsx` 파일이 존재함에도 `GET /ko/guide` 요청이 `404 Not Found`를 반환함.
- **재현 스텝**:
  1. 브라우저 또는 HTTP 클라이언트로 `http://localhost:3000/ko/guide` 접속.
  2. `404 Not Found` 응답 확인.

### [High] 2. `/ko/hanok`에서 `next-intl` `FORMATTING_ERROR` 콘솔 에러 12건 발생
- **현상**: `/ko/hanok` 진입 및 페이지네이션 조작 시 콘솔에 `FORMATTING_ERROR`가 반복 출력되며 Next.js Dev Tools에 `12 Issues`가 표시됨.
  - `The intl string context variable "index" was not provided to the string "추천 한옥 {index}번째로 이동"`
  - `The intl string context variable "badge" was not provided to the string "{badge} {count}곳"`
- **재현 스텝**:
  1. `http://localhost:3000/ko/hanok` 접속.
  2. 개발자 도구 콘솔 및 Next.js Dev Tools 이슈 배지(`12 Issues`) 확인.

### [High] 3. 일부 페이지 초기 응답 타임아웃 및 로딩 미완료
- **현상**:
  - `/ko/discover`, `/ko/discover/works`, `/ko/seasons`, `/ko/auth/onboarding`이 HTTP 요청 기준 25초 이상 응답하지 않고 타임아웃 발생.
  - `/ko/mypage`는 브라우저 탭 진입 시 페이지 로드가 완료되지 않음(`browser_navigation_failed`).
- **재현 스텝**:
  1. `http://localhost:3000/ko/discover`, `/ko/seasons`, `/ko/auth/onboarding`, `/ko/mypage`에 직접 접속.
  2. 초기 로딩이 25초 이상 지연되거나 로드 완료 이벤트가 발생하지 않음.

### [Medium] 4. `/ko` 홈 검색 폼 제출 시 `/auth/login` RSC fetch 에러 및 검색어 유실
- **현상**: 비로그인 상태에서 홈 검색창에 `"전주"` 입력 후 `"맞춤 코스 찾기"` 클릭 시 `/ko/auth/login`으로 리다이렉트되는데, 이 과정에서 콘솔에 `Failed to fetch RSC payload for http://localhost:3000/auth/login. Falling back to browser navigation. TypeError: Failed to fetch` 에러가 발생하고, URL에 로그인 후 복귀 경로(`next`/`redirect`)나 검색어(`전주`)가 유지되지 않음.
- **재현 스텝**:
  1. 비로그인 상태로 `http://localhost:3000/ko` 접속.
  2. 검색 입력창(`여행하고 싶은 한옥이나 지역 입력`)에 `"전주"` 입력 후 `"맞춤 코스 찾기"` 클릭.
  3. 콘솔 에러 및 `/ko/auth/login` 이동 후 쿼리 파라미터 누락 확인.

### [Medium] 5. `/ko/hanok` 모달 닫기(`Escape`) 후 상단 네비게이션 클릭 차단 오버레이 잔존
- **현상**: `/ko/hanok`에서 `처마 그림자 시뮬레이션 열기` 클릭 후 `Escape`를 눌러 닫고 최상단으로 스크롤했을 때, `<div.css-11uvgea.eprte9e0>` 요소가 상단 네비게이션 링크(`소리마루`)의 클릭 지점을 가려 클릭이 차단됨.
- **재현 스텝**:
  1. `http://localhost:3000/ko/hanok` 접속 후 하단 `"처마 그림자 시뮬레이션 열기"` 클릭.
  2. `Escape` 키 입력 후 `window.scrollTo(0, 0)`으로 최상단 이동.
  3. 상단 네비게이션 `"소리마루"` 링크 클릭 시도 → `<div.css-11uvgea.eprte9e0>`에 의해 클릭 가로채기 발생.

### [Medium] 6. `/ko/sorimaru` 에디토리얼 캐러셀 카드 제목 중복
- **현상**: `/ko/sorimaru` 상단 `"소리마루 추천"` 캐러셀의 노출 카드 5개(`img:14318`, `14317`, `14315`, `14313`, `14311` 등)가 모두 동일한 제목(`"풀빛향기 송정마을"`)으로 표시됨.
- **재현 스텝**:
  1. `http://localhost:3000/ko/sorimaru` 접속.
  2. `"소리마루 추천"` 캐러셀의 각 카드 제목과 `"다음 이야기"` 클릭 후 전환되는 카드 제목 확인.

### [Low] 7. 접근성(a11y) 및 UI 일관성 개선 항목
- **홈 추천 코스 카드 중복 접근성 텍스트**: `/ko`의 `"이번 주 추천 코스"` 카드 버튼에 폴백 이미지(`alt="... 이미지 없음"`)와 실제 이미지(`alt="..."`)가 함께 노출되어 스크린리더 텍스트에 장소명이 3회 반복됨.
- **`<h1>` 헤딩 누락**: `/ko/sorimaru`, `/ko/map`, `/admin/login` 페이지에 `<h1>` 태그가 없음.
- **접근성 라벨 누락 버튼**: `/ko/map`의 `"지역별 탐색"` 인접 버튼에 `aria-label` 또는 텍스트가 비어 있음.
- **네비게이션 메뉴 불일치**: `/ko/map` 상단 네비게이션에는 타 페이지(`/ko`, `/ko/hanok`, `/ko/sorimaru` 등)에 존재하는 `"여행과 활동"` 링크가 누락되어 있으며, `"여행 플래너"`가 `"플래너"`로 다르게 표기됨.
- **Three.js deprecation 경고**: `/ko/hanok` 콘솔에 `THREE.Clock: This module has been deprecated. Please use THREE.Timer instead.` 경고 출력.
