# OnMaru 소스 현황

기준 커밋 `9280e878`의 `src` 전체를 집계했다. 이후 변경분은 저장소 루트에서 아래 명령으로 확인한다. 날짜, 절대 경로, 운영체제별 개행을 결과에서 제외한다.

```sh
node scripts/architecture/inventory.mjs
node scripts/architecture/inventory.mjs --json
node --test scripts/architecture/inventory.test.mjs
```

첫 명령은 지표와 [신규 중복 검사](duplication-report.md) 결과를 출력한다. 두 번째는 검사용 기준선을 읽거나 변경하지 않고 JSON을 표준 출력에 쓴다. 전체 파일별 경로·줄 수·스타일 지표는 `files`, 중복 위치는 `blocks`, 미사용 후보 전체 목록은 `unused`, 합계는 `metrics`에 있다.

## 규모와 우선순위

| 항목 | 기준값 |
| --- | ---: |
| 전체 일반 파일 | 1,073 |
| 텍스트 물리 줄 수 (빈 줄 포함) | 164,190 |
| JS·TS 계열 모듈 (선언 파일 제외) | 1,014 |
| CSS | 23 |
| 1,000줄 이상 모듈·CSS | 16 |
| 중복 블록 | 104 |
| 미사용 후보 파일 / export / 런타임 의존성 | 94 / 525 / 5 |

`private/core-ui`, `temp`, 테스트와 스토리도 포함한다. NUL 바이트가 있는 파일은 줄 수를 null로 둔다. 선언 파일·데이터·기타 자산은 전체 파일 목록에 포함하고 모듈·스타일·중복 분석에서 제외한다.

1. **P0**. 방문 후기의 상태 전이와 저장소 구현이 두 경로에 존재한다. 기존 호출자와 테스트를 대조한 뒤 한 구현으로 수렴한다. 신규 중복 검사를 유지한다.
2. **P1**. `src/features/journey-curator/presentation/JourneyChatInterface.tsx`(2,475줄, 색상 표기 211회)와 `src/features/travel-planner/presentation/Planner.module.css`(1,735줄)를 화면별로 나눠 검토한다. `src/features/seasons/presentation/SeasonScrollGuide.module.css`의 색상 표기 276회는 계절별 콘텐츠 색과 공통 UI 색을 먼저 분류한다. 토큰 교체 전후 라이트·다크 화면을 대조한다.
3. **P2**. 미사용 후보는 호출자, 런타임 등록, 테스트 및 별도 빌드 도구의 사용 여부를 확인한 뒤 정리한다. 예를 들어 `src/features/auth/components/HanokLogin3DStage.tsx`와 로그인 경로의 동명 파일은 모두 정적 진입점에서 도달하지 못했다.

## 디자인 토큰 사용

| 검출 지표 | JS·TS | CSS |
| --- | ---: | ---: |
| design-system/tokens 직접 참조 구문 | 189 | 해당 없음 |
| theme 속성 접근 | 129 | 해당 없음 |
| var() 전체 / 디자인 계열 접두사 | 307 / 191 | 308 / 16 |
| CSS 사용자 정의 속성 선언 | 집계 제외 | 96 |
| 색상 표기 | 4,191 | 665 |
| px 표기 | 8,481 | 2,304 |

CSS는 PostCSS 선언 값, JS·TS는 전체 텍스트에서 횟수를 센다. 직접 참조는 TypeScript AST로 경로를 해석하며 타입과 재수출도 포함한다. theme은 colors, typography, layout, borderRadius, spacing, transition, shadow, breakpoints의 직접 점 접근을 센다. 디자인 계열은 `--color-`, `--font-`, `--spacing-`, `--radius-`, `--shadow-`, `--typography-` 접두사로 추정한다. 지역 변수도 같은 접두사를 쓸 수 있다. 색상은 HEX, RGB(A), HSL(A), OKLCH 표기를 센다. 토큰 정의 자체, 주석이나 테스트 문자열, 폴백 색이 섞일 수 있어 이 수치로 토큰 준수율을 계산하지 않는다.

## 미사용 후보 판정

- 파일은 Next.js App Router 규약 파일, Pages Router, 미들웨어·프록시·계측, next-intl의 `src/i18n/request.ts`에서 시작해 상대 경로와 `@/`를 따라간다. 진입점에서 닿지 않는 순환 참조도 포함한다. 테스트·스토리는 진입점과 후보에서 제외한다.
- export는 전체 모듈에서 이름으로 가져오거나 재수출하지 않은 선언을 센다. 테스트가 사용하는 이름도 사용으로 본다. 네임스페이스, 전체 재수출, 문자열 동적 import와 require는 대상의 모든 이름을 사용한 것으로 간주한다. 파일 후보와 export 후보는 겹칠 수 있다.
- `package.json`의 dependencies 중 소스 import에서 발견하지 못한 패키지는 `@microsoft/clarity`, `@supabase/ssr`, `@supabase/supabase-js`, `graphql-tag`, `leva`다. 예를 들어 `src/app/layout.tsx`는 Clarity를 스크립트로 로드하므로 패키지 정리와 서비스 제거를 구분해야 한다.
- 계산된 모듈 경로, 런타임 주입, 설정·스크립트, 피어 의존성, 구조 분해 export 등은 누락될 수 있다. 후보 수는 검사 종료 코드에 영향을 주지 않는다.
