# OnMaru-Frontend 콘텐츠 화면 & 제스처 QA 리포트 (2차)

- **기준 브랜치**: `origin/develop` (`aa1e20c2`, PR #616, #617 반영 확인)
- **점검 환경**: Local Next.js dev server (`http://localhost:3100`), Playwright Chromium
- **뷰포트**: 데스크톱 (`1440x900`), 모바일 (`390x844`, `hasTouch: true`, 가로 회전 `844x390` 포함)
- **점검 라우트 (auth/admin 제외)**:
  - `/ko` (홈)
  - `/ko/hanok` (한옥도감)
  - `/ko/sorimaru` (소리마루)
  - `/ko/map` (지도마루)
  - `/ko/planner` (여행 플래너)
  - `/ko/journey` (AI 여정 대화)
  - `/ko/discover` (탐색마루)
  - `/ko/discover/works` (작품 목록)
  - `/ko/seasons` (한옥의 사계)
  - `/ko/guide` (여행 가이드)
  - `/ko/stamps` (수결첩)

---

## 발견된 결함 목록

### 1. [높음] `/ko/map` Kakao Maps SDK `preload` 스크립트가 CSP `strict-dynamic`에 차단됨
- **재현 스텝**:
  1. 데스크톱(`1440x900`) 또는 모바일(`390x844`)에서 `/ko/map` 접속
  2. 개발자 도구 콘솔 및 네트워크 탭 확인
- **기대값**: CSP 위반 없이 Kakao Maps SDK 프리로드/로드가 정상 동작함
- **실제값**: `Loading the script 'https://dapi.kakao.com/v2/maps/sdk.js?...' violates the following Content Security Policy directive: "script-src 'nonce-...' 'strict-dynamic' https: 'unsafe-inline' ...". Note that 'strict-dynamic' is present, so host-based allowlisting is disabled. The action has been blocked.` 콘솔 에러 및 요청 차단 발생
- **[추정] 원인 파일**: `src/app/[locale]/map/page.tsx` (`preload(KAKAO_SDK_SRC, { as: 'script' })`가 nonce 없이 `<link rel="preload" as="script">`를 삽입하여 `strict-dynamic` CSP와 충돌)
- **심각도**: 높음
- **스크린샷**: `qa/screenshots/map-desktop.png`, `qa/screenshots/map-mobile.png`

### 2. [중간] `/ko/sorimaru` SVG `<motion.linearGradient>` 속성 `"undefined"` 콘솔 에러 4건
- **재현 스텝**:
  1. 데스크톱(`1440x900`) 또는 모바일(`390x844`)에서 `/ko/sorimaru` 접속
  2. 개발자 도구 콘솔 확인
- **기대값**: 콘솔 에러 없이 지역 지도 SVG 그라데이션 애니메이션이 렌더링됨
- **실제값**: 페이지 로드 시 콘솔 에러 4건 반복 출력:
  - `Error: <linearGradient> attribute x1: Expected length, "undefined".`
  - `Error: <linearGradient> attribute y1: Expected length, "undefined".`
  - `Error: <linearGradient> attribute x2: Expected length, "undefined".`
  - `Error: <linearGradient> attribute y2: Expected length, "undefined".`
- **[추정] 원인 파일**: `src/private/core-ui/sorimaru/SoundConstellationSection.tsx` (`<motion.linearGradient>`에 `initial` 속성 없이 `animate` 키프레임 배열을 지정)
- **심각도**: 중간
- **스크린샷**: `qa/screenshots/sorimaru-desktop.png`, `qa/screenshots/sorimaru-mobile.png`

### 3. [중간] `/ko` 홈 실시간 온기(Presence) SSE 연결이 로컬 비기본 포트에서 CSP `connect-src`에 차단됨
- **재현 스텝**:
  1. `.env.local`에 `NEXT_PUBLIC_API_URL=http://localhost:3000/api/proxy`가 설정된 상태에서 다른 포트(`3100`)로 `/ko` 접속
  2. 모바일/데스크톱 콘솔 및 네트워크 탭 확인
- **기대값**: 브라우저에서 동일 오리진 `/api/proxy` 상대 경로로 SSE 스트림에 연결되어 CSP `connect-src 'self'`를 통과함
- **실제값**: `Connecting to 'http://localhost:3000/api/proxy/api/v1/realtime/presence/stream?...' violates the following Content Security Policy directive: "connect-src 'self' blob: https: wss:". The action has been blocked.` 에러 2건 발생
- **[추정] 원인 파일**: `src/features/realtime-presence/infrastructure/ssePresenceTransport.ts` (`createSsePresenceTransport`에서 로컬 프록시 절대 URL을 상대 경로로 정규화하지 않음)
- **심각도**: 중간
- **스크린샷**: `qa/screenshots/home-mobile.png`

### 4. [낮음] `/ko/stamps` 브랜드 이미지 종횡비 경고
- **재현 스텝**: `/ko/stamps` 접속 후 브라우저/서버 로그 확인
- **기대값**: Next.js `<Image>` 종횡비 경고 없음
- **실제값**: `Image with src "/images/stamps/brand.png" has either width or height modified, but not the other.` 경고 출력
- **[추정] 원인 파일**: `src/features/stamps/` 내 `/images/stamps/brand.png` 렌더링 컴포넌트
- **심각도**: 낮음
- **스크린샷**: `qa/screenshots/stamps-desktop.png`, `qa/screenshots/stamps-mobile-pass2.png`

### 5. [낮음 / 제품 결정 필요] 비로그인 상태 `GET /api/proxy/api/v1/members/me` 401 콘솔 에러 및 오프라인 폴백 미지원
- **재현 스텝**:
  1. 비로그인 상태로 `/ko/sorimaru`, `/ko/map`, `/ko/planner`, `/ko/journey`, `/ko/discover`, `/ko/seasons`, `/ko/guide`, `/ko/stamps` 접속 → 매 페이지 401 콘솔 에러 1건
  2. 모바일에서 `/ko/discover` 접속 후 오프라인 전환 및 리로드 → `net::ERR_INTERNET_DISCONNECTED`
- **기대값**: 비로그인 조회 시 401 콘솔 노이즈 최소화 및 오프라인 안내(필요 시)
- **실제값**: 401 응답이 콘솔 에러로 노출되며, 오프라인 리로드 시 브라우저 기본 오류 화면 표시
- **[추정] 원인 파일**: 인증 세션 조회 훅 및 백엔드 `/api/v1/members/me` 응답 계약 (제품/OAuth 정책 결정 필요)
- **심각도**: 낮음
- **스크린샷**: `qa/screenshots/discover-desktop.png`, `qa/screenshots/discover-mobile.png`

---

## 잘 되는 점
- **반응형 & 회전 레이아웃**: 점검한 11개 전체 콘텐츠 라우트에서 데스크톱(`1440x900`), 모바일(`390x844`), 모바일 가로 회전(`844x390`) 모두 가로 스크롤 오버플로우(`horizontalOverflow: false`) 0건으로 안정적임.
- **깨진 이미지 / 빈 링크**: 전체 11개 라우트에서 깨진 이미지(`naturalWidth === 0`) 0건, 빈 링크(`href="#"`) 0건.
- **소리마루 인터랙션**: 태그 필터(`#한옥`, `#전통시장` 등), 지역 선택 버튼, 이전/다음 이야기 캐러셀 전환 및 모바일 스와이프 제스처가 정상 동작함.
- **지도/탐색 필터**: `/ko/map` 카테고리 탭(`한옥`, `숙소`, `전통 맛집`), `/ko/discover` 검색 입력 및 필터 전환이 에러 없이 동작함.
- **한옥도감(`/ko/hanok`) 및 수결첩(`/ko/stamps`)**: 데스크톱/모바일 모두 정상 렌더링(200 OK, JS 런타임 에러 0건).
