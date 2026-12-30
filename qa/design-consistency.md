# OnMaru-Frontend 디자인 일관성 QA 리포트 (2차)

- **점검 기준 브랜치/커밋**: `origin/develop` (`aa1e20c2`, PR #616·#617 반영 확인 / PR #637 커밋 미확인)
- **점검 범위**: 전 사용자 페이지 13개 라우트 (`/`, `/discover`, `/discover/works`, `/hanok`, `/guide`, `/journey`, `/map`, `/seasons`, `/sorimaru`, `/planner`, `/stamps`, `/mypage`, `/auth/login`)
- **점검 환경**: Playwright Chromium — 데스크톱(`1440×900`), 모바일(`390×844`, `hasTouch: true`), 라이트/다크 모드(`data-theme="dark"` + `prefers-color-scheme: dark`), `ko` / `en` 로케일
- **측정 원본 데이터**: `qa/screenshots/design-consistency/audit-results.json`

---

## 1. 핵심 결함 상세

### [DC-01] 다크모드 미적용 — `/planner`, `/stamps`, `/seasons` 라이트 배경 하드코딩
- **심각도**: 높음
- **재현 스텝**:
  1. 브라우저를 다크모드(`prefers-color-scheme: dark` 및 `html[data-theme="dark"]`)로 설정한다.
  2. 데스크톱(`1440×900`)에서 `/ko/planner`, `/ko/stamps`, `/ko/seasons`에 순차 접속한다.
- **기대값**: 전역 다크모드 표면 토큰(`surface.dark.app: #151515`, `surface.dark.surface: #202020`, `surface.dark.card: #292929`)이 일관되게 적용되어야 한다.
- **실제값**:
  - `/ko/planner`: `bodyBg`는 `rgb(21, 21, 21)`이나 `main` 및 전체 패널이 `rgb(255, 255, 255)`(`#ffffff`) 순백 라이트 UI로 렌더링됨.
  - `/ko/stamps`: `main` 및 카드 영역이 `rgb(255, 255, 255)`(`#ffffff`) 순백 라이트 UI로 렌더링됨.
  - `/ko/seasons`: 상단 히어로는 다크 배경이나 하단 본문 `main` 배경이 `rgb(245, 245, 244)`(`#f5f5f4`) 라이트 톤으로 고정됨.
- **[추정] 원인 파일**:
  - `src/features/travel-planner/presentation/*`
  - `src/features/stamp/presentation/*`
  - `src/features/seasons/presentation/*`
- **스크린샷**:
  - `qa/screenshots/design-consistency/dark-ko-planner.png`
  - `qa/screenshots/design-consistency/dark-ko-stamps.png`
  - `qa/screenshots/design-consistency/dark-ko-seasons.png`

---

### [DC-02] 헤더·푸터·네비게이션 및 브랜드 CTA 색상 시스템 불일치
- **심각도**: 높음
- **재현 스텝**:
  1. 데스크톱(`1440×900`)에서 `/ko`, `/ko/discover`, `/ko/hanok`을 확인한 뒤 `/ko/planner`, `/ko/stamps`, `/ko/map`으로 이동한다.
  2. 상단 헤더 높이·구조, 푸터 유무, 주요 CTA 버튼 색상을 비교한다.
- **기대값**:
  - 전 페이지에서 일관된 헤더/네비게이션 규격과 푸터를 유지해야 한다(전체화면 지도 등 명시적 예외 제외).
  - `src/design-system/tokens.ts` 시맨틱 규칙상 주요 CTA 버튼(`action.primary`)은 주황(`juhong[500] #FF5500`), 보조/저장/탐색(`action.secondary`)은 청록(`cheongrok`)을 사용해야 한다.
- **실제값**:
  - 기본 페이지(`home`, `discover`, `hanok`, `guide`, `journey`, `seasons`, `sorimaru`, `mypage`)는 **46px** 다크 플로팅 필 헤더 + **405px** 푸터를 사용함.
  - `/planner`는 **64px** 독립 화이트 헤더(`온마루 | 여행 플래너 | 내 플랜`), 푸터 없음, 주요 CTA(`일정 저장`, `공동 편집할 여행 만들기`)에 **청록(`#00C471`)** 사용.
  - `/stamps`는 **59px** 독립 화이트 헤더(`온마루 | 수결첩 | 여행 플래너 | 방문 선물함`), 푸터 없음, 주요 CTA(`달빛 야행인 획득 조건 보기`)에 **청록(`#00C471`)** 사용.
  - `/map`은 좌측 세로 `MapNavRail`을 사용하며 `1440×900` 뷰포트에서 하단 `모음 리스트` 아래 아이콘 버튼이 잘림.
- **[추정] 원인 파일**:
  - `src/features/travel-planner/presentation/*`
  - `src/features/stamp/presentation/*`
  - `src/features/map/components/MapNavRail.tsx`
- **스크린샷**:
  - `qa/screenshots/design-consistency/dark-ko-planner.png`
  - `qa/screenshots/design-consistency/dark-ko-stamps.png`
  - `qa/screenshots/design-consistency/desktop-ko-map.png`

---

### [DC-03] 모바일(390×844) 44px 터치 타겟 대량 미달 및 하단 내비게이션 8개 과밀 배치
- **심각도**: 높음
- **재현 스텝**:
  1. 모바일 뷰포트(`390×844`, `hasTouch: true`)에서 전 페이지(`/ko`, `/ko/seasons`, `/ko/hanok`, `/ko/sorimaru`, `/ko/map`, `/ko/planner`, `/ko/stamps`)에 접속한다.
  2. 상단 로고, 하단 내비게이션 바, 페이지 내 버튼/링크의 실제 렌더 크기(`width × height`)를 측정한다.
- **기대값**: 모든 터치 인터랙티브 요소는 최소 `44×44px` 이상이어야 하며, 모바일 하단 내비게이션은 4~5개 이내로 여유 있게 배치되어야 한다.
- **실제값**:
  - 공통 모바일 하단 내비게이션에 **8개 항목**(`소리마루`, `한옥마루`, `AI홈마루`, `지도마루`, `K-마루`, `수결첩`, `플래너`, `로그인`)이 한 줄에 과밀 배치되어 각 항목 너비가 **42×50px**(`width < 44px`)이며 좌측 첫 항목이 밀림/겹침.
  - 공통 홈 로고 링크(`온마루 홈으로 이동`)가 **38×34px**로 전 페이지에서 44px 미달.
  - 페이지별 44px 미달 인터랙티브 요소 수: `/seasons` **59개**, `/hanok` **27개**, `/sorimaru` **24개**, `/map` **22개**, `/discover/works` **20개**, `/journey` **15개**, `/discover` **14개**, `/guide` **14개**, `/mypage` **13개**, `/login` **13개**, `/home` **12개**.
  - `/planner` 모바일 버튼: `함께 편집` **59×23px**, `새 여행` **67×33px**, `다시 시도` **43×17px**.
  - `/stamps` 모바일 버튼: `로그인` **79×38px**.
- **[추정] 원인 파일**:
  - 공통 헤더/모바일 내비게이션 컴포넌트 (`src/shared/` 또는 `src/private/core-ui/`)
  - `src/features/seasons/presentation/*`
  - `src/features/travel-planner/presentation/*`
- **스크린샷**:
  - `qa/screenshots/design-consistency/mobile-ko-seasons.png`
  - `qa/screenshots/design-consistency/mobile-ko-hanok.png`
  - `qa/screenshots/design-consistency/mobile-ko-planner.png`

---

### [DC-04] `/en` 로케일 전환 시 전역 헤더 및 홈·주요 UI 한국어 미번역 잔존
- **심각도**: 높음
- **재현 스텝**:
  1. 데스크톱(`1440×900`)에서 `/en`에 접속한다.
  2. 헤더 내비게이션, 히어로 타이틀/서브타이틀, 검색 플레이스홀더, 추천 코스 섹션 및 카테고리 탭 텍스트를 확인한다.
- **기대값**: `/en` 경로에서는 헤더, 히어로, 탭, 버튼이 영문으로 렌더링되고 레이아웃 깨짐 없이 유지되어야 한다.
- **실제값**:
  - `/en` 홈 화면의 헤더(`소리마루`, `한옥마루`, `AI홈마루`, `지도마루`, `여행 플래너`, `K-마루`, `수결첩`, `여행과 활동`, `로그인`), 히어로(`어떤 장소로 떠나고 싶으세요?`), 섹션(`이번 주 추천 코스`, `전체`, `한옥 숙박`, `문화 예술`, `전통 음식`, `한옥 체험`, `지역 생활`, `앨범형`, `표지형`)이 모두 한국어 그대로 출력됨.
  - (단, 가로 오버플로우 `scrollWidth > clientWidth`는 데스크톱 `/en` 전 13개 라우트에서 발생하지 않음.)
- **[추정] 원인 파일**:
  - `src/app/[locale]/page.tsx` 및 공통 헤더/홈 컴포넌트의 하드코딩된 한국어 문자열
- **스크린샷**:
  - `qa/screenshots/design-consistency/desktop-en-home.png`

---

### [DC-05] 타이포그래피 계층·폰트·크기 스케일 불일치
- **심각도**: 중간
- **재현 스텝**:
  1. 데스크톱(`1440×900`)에서 전 페이지의 `h1` 폰트 패밀리, 크기, 굵기, 상단 요소 배치를 비교한다.
- **기대값**:
  - `AGENTS.md` 타이포그래피 계층 규칙에 따라 **메인 타이틀(`h1`)은 최상단에 위치**하고 부제목/보조 요소는 타이틀 아래에 배치되어야 한다.
  - 페이지 간 `h1` 폰트와 크기 스케일이 일관된 토큰 체계를 따라야 한다.
- **실제값**:
  - **타이틀 상단 요소 배치**: `/ko/seasons`에서 `봄/여름/가을/겨울` 라벨(`16px`)과 캐릭터 아이콘 그룹이 `h1` `"한옥의 사계."` 상단에 배치됨.
  - **`h1` 크기·폰트 편차 극심**:
    - `/seasons`: `Spoqa Han Sans Neo` `72px / 500`
    - `/guide`: `Spoqa Han Sans Neo` `48.96px / 750`
    - `/hanok`: `Dohyun` `36px / 400` (단독으로 디스플레이 서체 + 투명 그라데이션 텍스트 사용)
    - `/discover`: `Spoqa Han Sans Neo` `34px / 800`
    - `/stamps`: `Spoqa Han Sans Neo` `34px / 700`
    - `/discover/works`: `Spoqa Han Sans Neo` `26px / 700`
    - `/planner`: `Spoqa Han Sans Neo` `23px / 700`
    - `/journey`: `Spoqa Han Sans Neo` **`18px / 700`** (타 페이지 본문/소제목 수준)
    - `/map`, `/sorimaru`, `/mypage`, `/auth/login`: 가시적 `h1` 없음.
  - `/auth/login` 초기 렌더 시 `bodyFont`가 `Times New Roman`으로 폴백되는 구간 확인.
- **[추정] 원인 파일**:
  - `src/features/seasons/presentation/*`
  - `src/features/journey-curator/*`
  - `src/features/hanok-archive/*`
  - `src/app/[locale]/auth/login/page.tsx`
- **스크린샷**:
  - `qa/screenshots/design-consistency/desktop-ko-seasons.png`
  - `qa/screenshots/design-consistency/desktop-ko-journey.png`
  - `qa/screenshots/design-consistency/desktop-ko-hanok.png`

---

### [DC-06] 키보드 포커스 링(`outline: none`) 제거 다수 발견
- **심각도**: 중간
- **재현 스텝**:
  1. 각 페이지에서 `Tab` 키로 인터랙티브 요소를 순차 이동하며 `outline` / `box-shadow` 포커스 링 표시 여부를 확인한다.
  2. 코드베이스 내 `outline: none` / `outline: 0` 선언을 점검한다.
- **기대값**: 모든 포커스 가능한 버튼·링크·입력창은 `:focus-visible` 시 명확한 포커스 링(`outline` 또는 `ringShadow.focusJuhong` 등)을 제공해야 한다.
- **실제값**:
  - `/ko/auth/login`에서 `Tab` 이동 시 8회 연속 가시적 포커스 링 없음(`outlineStyle: none`, `boxShadow: none`).
  - 코드 전반 30여 개 위치에서 대체 포커스 스타일 없이 `outline: none`이 선언됨 (`src/design-system/components.tsx:180`, `src/app/[locale]/auth/onboarding/page.tsx:149`, `src/features/map/components/MapNavRail.tsx:115`, `src/features/map/components/SearchBar.tsx:60`, `src/features/travel-planner/presentation/*`, `src/features/sorimaru-audio/components/*` 등).
- **[추정] 원인 파일**:
  - `src/design-system/components.tsx`
  - `src/app/[locale]/auth/onboarding/page.tsx`
  - `src/features/map/components/MapNavRail.tsx`, `SearchBar.tsx`
- **스크린샷**:
  - `qa/screenshots/design-consistency/desktop-ko-login.png`

---

### [DC-07] 기본 표면 웜 베이지/크림색 금지 규칙 위반 (`/map` 등)
- **심각도**: 중간
- **재현 스텝**:
  1. 데스크톱(`1440×900`)에서 `/ko/map`에 접속해 DOM 컨테이너의 computed `background-color`를 검사한다.
- **기대값**: `AGENTS.md` 색상 가이드에 따라 페이지 캔버스·카드·빈 상태에는 웜 베이지/크림/파치먼트 톤을 사용하지 않고 무채색 그레이(`#f8f8f7`, `#f5f5f4` 등) 또는 다크 무채색(`#151515`)을 사용해야 한다.
- **실제값**:
  - `/ko/map` 내 전체 뷰포트(`1440×900`) 래퍼에 `rgb(246, 236, 217)` (`#f6ecd9`, 웜 베이지/크림 톤) 배경이 남아 있음.
  - 정적 코드 스캔상 `src/app/[locale]/mypage/MyPage.styles.ts`, `src/features/journey-curator/presentation/*`, `src/features/map/components/KakaoMap.tsx` 등에도 웜 베이지/크림 계열 hex 값이 잔존함.
- **[추정] 원인 파일**:
  - `src/features/map/components/KakaoMap.tsx` (line 242 부근)
  - `src/app/[locale]/mypage/MyPage.styles.ts` (line 23 부근)
- **스크린샷**:
  - `qa/screenshots/design-consistency/desktop-ko-map.png`

---

## 2. 잘 되는 점
- **가로 오버플로우(Horizontal Overflow) 0건**: 데스크톱(`1440×900` ko/en) 및 모바일(`390×844` ko) 전 13개 라우트에서 `scrollWidth > innerWidth` 가로 스크롤 깨짐이 발생하지 않음.
- **금지 이모지(`🏯`) 0건**: 전 페이지 렌더링 텍스트에서 일본 성 이모지 미검출.
- **전역 디자인 토큰 정의 체계**: `src/design-system/tokens.ts`에 `meok`, `surface.light/dark`, `ringShadow`, `semanticTokens`가 체계적으로 정의되어 있고, 홈·탐색·한옥·가이드·여정·소리마루·마이페이지의 기본 다크모드(`#151515`)와 전역 헤더(46px)/푸터(405px) 일관성이 양호함.

---

## 3. 전 페이지 측정 요약표 (데스크톱 `ko` / 다크모드 / 모바일 `ko`)

| 라우트 | 헤더 높이 | 푸터 높이 | `h1` 폰트/크기/굵기 | 다크모드 `mainBg` | 모바일 `<44px` 수 |
| :--- | :---: | :---: | :--- | :---: | :---: |
| `/ko` (홈) | 46px | 405px | Spoqa / — | `rgb(21,21,21)` | 12 |
| `/ko/discover` | 46px | 405px | Spoqa `34px / 800` | `rgb(21,21,21)` | 14 |
| `/ko/discover/works` | 46px | 405px | Spoqa `26px / 700` | `rgb(21,21,21)` | 20 |
| `/ko/hanok` | 46px | 405px | Dohyun `36px / 400` | `rgb(21,21,21)` | 27 |
| `/ko/guide` | 46px | 405px | Spoqa `48.96px / 750` | `rgba(0,0,0,0)` | 14 |
| `/ko/journey` | 46px | 405px | Spoqa `18px / 700` | `rgb(21,21,21)` | 15 |
| `/ko/map` | 46px | 없음 | 없음 | `rgb(21,21,21)` | 22 |
| `/ko/seasons` | 46px | 405px | Spoqa `72px / 500` | **`rgb(245,245,244)`** | **59** |
| `/ko/sorimaru` | 46px | 405px | 없음 | `rgba(0,0,0,0)` | 24 |
| `/ko/planner` | **64px** | 없음 | Spoqa `23px / 700` | **`rgb(255,255,255)`** | 3 |
| `/ko/stamps` | **59px** | 없음 | Spoqa `34px / 700` | **`rgb(255,255,255)`** | 1 |
| `/ko/mypage` | 46px | 405px | 없음 | `rgb(21,21,21)` | 13 |
| `/ko/auth/login` | 없음 | 없음 | 없음 | `rgb(21,21,21)` | 13 |
