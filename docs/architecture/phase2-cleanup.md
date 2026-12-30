# 미사용 코드와 의존성 정리

## 후보 판정

시작 시점의 작업본에는 Phase 1에서 만든 공통 API 파일도 포함된다. 검사기에서 도달하지 못한 파일 95개와 사용처를 찾지 못한 export 530개가 나왔다. 앱 진입점에서 시작한 정적 분석이므로 이 숫자를 삭제 가능한 파일 수로 해석하면 안 된다.

- 로그인 라우트의 HanokLogin3DStage는 Next 예약 파일이 아니고 전체 참조 검색에서 호출자가 없었다. 중복 구현 중 오류 경계가 없는 라우트 버전을 제거하고 auth 기능 버전은 보존했다.
- 수결첩의 hooks/useStampStore는 내부 구현을 다시 내보내기만 했다. 사용처가 없는 이 경로만 제거했다. 공개 index와 presentation 구현은 유지했다.
- 태양 계산 상수와 적위 계산 함수, CSRF와 재시도 내부 타입, 절전 해제 판정 함수, 여행 플래너 테스트용 catalog는 각 파일 내부에서만 쓴다. 불필요한 export를 제거했다.
- solar.check.mjs가 같은 배열의 길이를 24와 8로 동시에 검사하던 문제를 고쳤다. 현행 solarShadow.json의 8개 지점에 대해 월·일, 고도, 그림자, 설명과 짝 검증을 유지한다.
- 테스트에서 불러오는 example.ts, kakaoMapEnv.ts, 기능별 공개 index, 동적 로딩 대상 및 작업용 src/temp는 일괄 삭제 대상에서 제외했다.

## 패키지

애플리케이션과 스크립트에서 직접 사용하지 않는 @microsoft/clarity, @supabase/ssr, @supabase/supabase-js, graphql-tag, leva를 직접 의존성에서 제외했다. graphql-tag는 다른 패키지가 필요로 하므로 잠금 파일에 남는다. 과거 라이선스 고지는 유지했다. npm 10 환경에서 별도 폴더로 package.json과 잠금 파일을 복사해 npm ci --dry-run --ignore-scripts --offline 검사를 했다. 잠금 파일의 패키지 경로가 59개 줄었고 남은 버전은 동일하다. 설치 크기나 브라우저 번들 감소량은 따로 측정해야 한다.

## 재검증

저장소 루트에서 node scripts/architecture/inventory.mjs --json을 실행하고 unused.files와 unused.exports를 검토한다. 기능별 공개 계약, 스토리, 테스트, 동적 import, 스크립트 소비자를 확인한 뒤 소유 모듈 단위로 정리한다.

추가로 별도 폴더에서 npm ci --ignore-scripts --offline을 실행했다. Windows에서 일부 선택 패키지 디렉터리 정리 경고가 있었으며 설치는 종료 코드 0이었다. src, 번역 파일, Next 타입 선언과 프로젝트 설정을 복사해 tsc --noEmit도 통과했다. 설치 스크립트와 운영 빌드는 이 검사 범위에 포함되지 않는다.
