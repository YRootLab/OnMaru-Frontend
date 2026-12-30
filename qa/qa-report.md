# OnMaru-Frontend Automated QA Fix & Verification Report

## 1. 최신 원격 반영 및 공통화
- `origin/develop` 최신 변경사항(`a5308e85`, `origin/master` 포함)을 충돌 없이 병합 완료.
- 중복 코드 제거를 위해 공통 E2E 헬퍼 `e2e/helpers/qa-fixtures.ts` (`e2eOrigin`, `corsHeaders`, `mockQaStories`, `attachPageErrorCollector`)를 추출하여 `e2e/qa-edge-cases.spec.ts`와 `e2e/qa-touch-gestures.spec.ts`에서 재사용.

## 2. 수정 내역
1. **앱 버그 수정 (`src/features/hanok-archive/sections/HanokHero.tsx:200`)**
   - `messages/{ko,en,ja,zh}.json` 모두 `goToSlide` 플레이스홀더로 `{index}`를 사용하고 있어 `t('goToSlide', { number: i + 1 })` → `t('goToSlide', { index: i + 1 })`로 수정 (`FORMATTING_ERROR` 해소).
2. **`e2e/qa-edge-cases.spec.ts` — admin 로그인 중복 제출 방지**
   - `src/features/admin/api/adminAuth.api.ts` 실제 경로(`GET **/auth/csrf`, `POST **/auth/admin/login`)에 맞춰 mock route 수정, `requestCount === 1` 및 에러 메시지 검증 통과.
3. **`e2e/qa-edge-cases.spec.ts` — 뒤로가기/앞으로가기 안정성**
   - dev 모드 3D/미디어 로딩 지연을 고려해 `waitUntil: 'domcontentloaded'` + 명시적 `toHaveURL` / `toBeVisible` assertion으로 전환.
4. **`e2e/qa-touch-gestures.spec.ts` — 모바일 `/ko/hanok` 터치 제스처**
   - 임의 sleep 없이 `waitUntil: 'load'` 및 `status` 텍스트·버튼 enabled 상태 명시적 대기 후 `tap` / `double-tap` / `long-press` / 세로 스크롤 검증 통과.

## 3. 최종 테스트 실행 결과
- **Vitest (`src/app/[locale]/auth/onboarding/page.qa-edge-cases.test.tsx`)**: **4/4 통과** (0 실패)
- **Playwright (`e2e/qa-edge-cases.spec.ts`, `e2e/qa-touch-gestures.spec.ts`)**: **9/10 통과, 1 실패**
  - JUnit 아티팩트: `D:\Users\light\orca\workspaces\OnMaru-Frontend\triton\test-results\qa-junit.xml`
  - 통과 (9건):
    - `admin login rejects empty, whitespace-only, and handles emoji/non-ASCII & long input`
    - `admin login prevents duplicate submission during in-flight request`
    - `sorimaru handles 500 server error without unhandled page crash`
    - `sorimaru recovers from delayed API response and renders content`
    - `offline transition does not crash active page and online recovery works`
    - `tap, double-tap, long-press, and vertical scroll work without errors on /hanok`
    - `horizontal swipe/drag and pinch touch events dispatch cleanly on /sorimaru`
    - `primary form controls meet 44px touch target height and are not blocked by overlays`
    - `keyboard focus and portrait-to-landscape rotation keep controls within viewport`
  - 실패 (1건, dev 서버 동시 부하로 인한 60s 타임아웃):
    - `e2e/qa-edge-cases.spec.ts:173` (`browser back and forward navigation preserves page stability`) — 직전 실행(44.9s)에서는 통과했으나 2 worker 동시 `/ko/hanok` 로드 시 `goForward` 단계에서 60s 초과.
    - 아티팩트: `test-results/qa-edge-cases-QA-Edge-Case-74f33-on-preserves-page-stability-chromium/error-context.md`

## 4. 미자동화 리스크
- 실기기(iOS Safari / Android Chrome) 물리 터치 및 가상 키보드 리사이즈(`visualViewport`), OS 권한(위치/카메라/알림), Kakao 실 OAuth 및 외부 결제 플로우는 별도 실기기/스테이징 검증이 필요합니다.
