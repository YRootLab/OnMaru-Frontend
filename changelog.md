## 오디오 해설 제목 정합성
- 개별 audioTitle을 묶음 title보다 우선해 실제 해설과 표시 제목을 일치시킴. 영어 변환은 서버의 개별 필드를 사용함.

## 영어 홈·여정 표시 및 상세 연결 보정
- 선택 언어로 인기 오디오를 요청하고 영어 표시 제목 및 한옥 해설 필터를 연결함.

# changelog.md

## 수결첩 색

- 수결첩의 버튼, 카드, 글자에 쓰던 주황을 차콜과 회색으로 바꿨다. 주황은 핵심 버튼과 받을 수 있는 선물에만 남겼다. 밤 사진 위 버튼은 흰색이다. 지도와 다른 화면의 색은 그대로다.

## 수결첩 바로가기 위치

- PC에서 "함께한 날의 선물", "여행과 활동", 온이 버튼을 화면 위쪽에서 "다음 목표" 아래로 옮겼다.

## 지도마루 친구 초대 삭제

- 지도 위 "친구 초대" 버튼을 없앴다. 이미 받은 초대 링크는 만료될 때까지 열린다. 여행 플래너의 친구 초대는 그대로다.

## 지도마루 현재 위치 찾기

- 정밀한 위치와 대략적인 위치를 함께 요청해 먼저 온 쪽으로 이동한다. 둘 다 실패하면 확인할 것을 알려준다.
- "위치 찾는 중" 말풍선을 온이 머리 바로 위로 붙였다.

## 여행 플래너 이름 입력칸

- 여행 이름을 누르면 나오던 굵은 검은 밑줄을 없애고, 누르기 전과 같은 모양(얇은 회색 밑줄, 연필)으로 맞췄다.

## 지도마루 카드 끌어서 넘기기

- PC에서 "축제·기획전"과 근처 한옥 카드를 마우스로 끌어 넘길 수 있다. 끌어서 넘긴 직후에는 카드가 열리지 않는다.
- "축제·기획전"의 전체보기를 누르면 축제 전체 목록이 패널로 열린다. 전에는 눌러도 아무 일도 없었다.
- 축제를 누르면 "네트워크 연결이 원활하지 않아요"만 나오던 상세를 고쳐 소개, 기간, 연락처가 나온다.

## 장소와 오디오 해설 연결

- 이름 일부만 겹쳐도 붙던 해설을, 이름이 맞고 1km 안에 있을 때만 붙인다. 이름이 완전히 같으면 5km, 두 글자 이름은 300m까지 본다. 목록의 해설 표시도 같은 기준을 쓴다.

## 지도마루 장소 상세 태그

- "한옥", "한옥숙소", "#한옥숙박"처럼 뜻이 겹치는 태그를 하나로 줄이고 한 줄에 모았다. 아래 버튼과 정보 표에 다시 나오는 오디오 해설, 요금, 주차, 전화 태그는 뺐다.
- 거리는 태그가 아니라 주소 아래에 적고, 내 위치를 알 때만 보여준다.

## 계절·플래너·수결첩 디자인 통일

- 계절, 여행 플래너, 수결첩 화면의 모서리, 그림자, 글자 굵기, 색을 공통 디자인 값으로 맞췄다.
- 한옥 도감의 "한옥의 사계" 배너가 밝은 화면에서는 밝은 배경으로 나온다. 전에는 항상 어두웠다.
- 수결첩 랭킹 카드와 버튼이 다크 모드 색을 따른다.

## 여행 플래너 온기 빈 화면

- 전국에 후기가 하나도 없으면 지도를 확대하거나 옮기라고 하지 않고, 첫 후기를 남기도록 안내하며 지도마루 온기로 연결한다.

## 지도마루 모음마루

- 왼쪽 메뉴의 "모음마루"를 누르면 저장한 장소 목록이 나온다. 전에는 일반 정보 화면이 그대로 나왔다. 로그인 전, 저장한 곳이 없을 때, 불러오기에 실패했을 때도 각각 안내한다.

## 수결첩 모바일 상단

- 휴대폰에서 "여행과 활동" 버튼이 언어 선택 버튼을 덮던 문제와 화면 맨 위에 흰 띠가 보이던 문제를 고쳤다.

## 여행 플래너 색상

- 제목, 라벨, 아이콘, 보조 버튼, 선택 표시를 차콜과 회색으로 바꿨다. 주황은 화면의 주요 버튼, 온기, 이동 시간이 빠듯하다는 경고에만 쓴다.

## 여행 플래너 지도 위 패널

- 넓은 화면(1024px 이상)에서 지도가 화면 전체를 채우고, 메뉴바와 일정 패널이 지도마루처럼 그 위에 떠 있다. 경로와 핀은 패널에 가리지 않는 영역에 맞춰 보여준다.
- 모바일에서 카카오 로고와 축척이 일정 패널과 안내 문구에 가리지 않는다.
- 1023px 이하에서도 하단 메뉴바 뒤 단색 배경을 없앴다. 일정 패널과 지도가 화면 끝까지 이어진다.
- 휴대폰에서 상단 버튼 뒤 흰 배경을 없애 지도가 맨 위까지 보이고, 일정 시트를 끌어서 내리고 올릴 수 있다.

## 여행 플래너 왼쪽 메뉴바

- 여행 플래너도 넓은 화면(1024px 이상)에서 지도마루와 같은 왼쪽 메뉴바를 쓴다. 1023px 이하에서는 하단 탭을 쓴다.
- 메뉴바에서 긴 닉네임이 폭을 넘치지 않도록 말줄임으로 표시한다.

## 지도마루 위치 안내

- 지도에 처음 들어올 때 뜨던 위치 안내 창을 없앴다. "내 위치" 버튼을 누를 때만 묻고, 이미 허용한 방문자는 지금처럼 현재 위치에서 시작한다.

## 한옥 도감 지역 필터와 로딩

- 지역 선택지에 전체 주소가 섞여 590개까지 늘어나던 문제를 고쳤다. 백엔드의 `regionName`(번역된 주소 포함)에서 시·도를 뽑아 네 언어 모두 17개 시·도로 보여준다. 백엔드가 지역 코드를 주면 이 변환은 지운다.
- 한국어 목록을 50개씩 22번 대신 500개씩 3번 받고, CDN에 1시간 저장한다. 약 15초 걸리던 응답이 로컬 빌드에서 2~3초로 줄었다.
- 저장본과 백엔드의 장소 번호 형식이 달라 같은 장소 87곳이 두 번 나오던 문제를 고쳤다.
- 너비가 정확히 768px일 때 한옥 스테이 카드가 펼쳐지지 않던 문제를 고쳤다.

## 지도마루 정보 화면 첫인상

- 정보 모드 첫 화면에 매일 바뀌는 "오늘의 한옥"을 추가했다. 대표 고택 10곳의 실제 사진과 소개글을 보여주고, 누르면 지도에서 그곳을 연다.
- 지도 중심 5km 안에 오디오 해설이 있으면 "공간 오디오 투어" 카드로 바로 들을 수 있다. 없으면 카드를 숨긴다.

## 축제·기획전 날짜 표시

- 이미 끝난 축제가 섞이지 않도록 오늘 기준으로 진행 중이거나 예정된 행사만 가져온다. 지도마루 카드에 "진행 중 · 1.12까지", "D-5 · 1.5~1.12"처럼 기간을 표시하고, 곧 끝나거나 곧 시작하는 행사를 먼저 보여준다. 홈 축제 섹션도 같은 목록을 쓴다.

## 주황 버튼 대비와 온기 말풍선 위치

- 흰 글자를 올린 주황 버튼과 선택 표시의 배경을 진한 주황(`primaryFill`)으로 바꿔 글자 대비를 3.2:1에서 4.8:1로 높였다. 점, 선, 아이콘에 쓰는 주황은 그대로다.
- 플래너의 온기 말풍선이 지도 위 버튼 아래에 깔리거나 화면 위쪽에서 잘리지 않는다.

## 저장한 장소를 플래너에 담기

- 플래너의 장소 추가 창에 지도마루에서 저장한 장소가 나온다. 누르면 이름, 종류, 위치가 채워진 일정 입력 창이 열린다. 플래너 장소 목록에 없는 관광지도 담을 수 있다.

- #718: 영어 홈·여정 제목·소제목·안내와 메타데이터를 현지화하고 홈·Apollo 캐시를 언어로 분리했다. GraphQL 및 상세 SSR도 선택 언어를 BE까지 전달한다.

## 수결첩 폭과 플래너 상단

- 수결첩의 좌우 끝을 상단 메뉴바와 맞췄다. 최대 폭이 1320px에서 1140px로 줄고, 인장은 PC에서 항상 6열로 보인다.
- 플래너에서 메뉴바 뒤에 보이던 배경 띠를 없앴다. 지도와 일정 패널이 화면 맨 위까지 이어지고, 제목과 버튼은 메뉴바 아래에서 시작한다. 계정 일정의 "내 플랜"과 "동행 관리"도 띠 대신 패널과 지도 위에 놓인다.

## 릴리스 #719 리뷰 반영

- 모바일 더보기 메뉴: 메뉴 밖을 누르면 닫히고, 하단 탭은 한 번에 눌린다. 키보드 포커스가 메뉴로 들어갔다가 Escape를 누르면 더보기로 돌아온다.
- 온기: 열어 둔 후기 카드가 새로 불러온 후기를 따라가고, 넓은 지도에 후기가 없으면 확대를 안내한다.
- 앱 방문 적립: 자정 직전 요청이 자정을 넘겨 끝나도 새 날짜의 방문을 보낸다.

## 한옥의 사계 배경 움직임

- 배경의 빛 두 개가 스크롤과 마우스를 천천히 따라 움직이고, 다음 계절 색이 한쪽에서 먼저 번진다. 계절 사이마다 중간색을 둬 색이 탁해지지 않는다. 움직임 줄이기 설정에서는 멈춘다. 그림자는 디자인 시스템의 `ringShadow`로 통일했다.

## 화면 모드 자동 설정

- 화면 모드 "자동"이 시간(7시~19시) 대신 휴대폰과 PC의 라이트·다크 설정을 따른다. 기기 설정을 바꾸면 바로 반영된다. 직접 고른 라이트와 다크는 그대로 유지된다.

## 플래너 온기 말풍선

- "온기"를 켜면 담은 장소가 없어도 지금 보이는 지도 범위의 후기가 사람 말풍선으로 나온다. 말풍선에는 온이 프로필, 장소, 한적·북적, 후기 첫 줄이 보이고, 누르면 후기 전체가 열린다. 겹치는 말풍선은 최신 것만 보이고 확대하면 나머지가 나온다. 이전에는 담은 장소 2km 안의 후기만 보여 빈 일정에서는 아무것도 나오지 않았다.

## 한옥의 사계 순서와 계절 색

- 한옥의 사계를 항상 봄, 여름, 가을, 겨울 순서로 보여준다. 바탕색은 스크롤에 맞춰 다음 계절 색으로 이어지고, 라이트와 다크 모드에 각각 맞춘 색을 쓴다. 계절별 온이 이미지도 바꿨다. 모바일에서 소개 화면이 위로 밀려 보이지 않고 푸터가 배경에 가려지던 문제를 고쳤다.

## 플래너 상단·글자 정리와 여행 이름 입력

- PC에서 플래너 전용 상단 줄을 없앴다. 플래너 메뉴·내 플랜은 일정 패널 맨 위에, 함께 편집·일정 저장은 지도 오른쪽 위에 둔다.
- 이름을 정하지 않은 여행은 "여행 이름을 지어주세요"와 연필 아이콘으로 보여준다.
- 플래너 글자 크기와 굵기를 디자인 시스템 토큰(`--type-*`)에 맞췄다.

## 플래너 예상 도보 시간

- 계정에 저장된 일정에서 이동 시간이 비어 있으면 두 장소의 거리로 계산한 "도보 약 N분"과 거리를 보여준다. 30분을 넘으면 거리만 보여준다. 다음 방문까지 시간이 모자라면 알려주고, 카카오맵 도보 길찾기로 이어준다(30분을 넘으면 대중교통). 예상 시간은 저장하지 않는다.

## 푸터 개편

- 푸터에 주요 페이지와 내 여행 링크를 넣고 온이를 구분선 위에 작게 앉혔다. 문구는 선택한 언어로 나온다. 온이 영상(12MB)과 애플용 이미지(42MB) 대신 1.3MB 이미지를 쓰고, 움직임 줄이기 설정에서는 정지 이미지를 보여준다.

## 만료된 세션 로그아웃

- 서버 세션이 이미 만료된 상태(401)에서 로그아웃하면 브라우저의 사용자 정보와 대화 캐시를 지우고 다른 탭에도 알린다. 탈퇴는 접수되지 않았다고 안내한다. 네트워크와 서버 오류는 이전처럼 세션을 유지한다.

## 2026-12-31 여정 주변 검색

여정 탐색에서 추천 장소 기준으로 음식점·카페·숙소를 조회할 수 있게 추가했다.

## 플래너 온기

- 플래너 지도의 "온기" 버튼으로 방문 장소 2km 안의 후기를 켜고 끈다. 한적함과 북적임을 지도에 표시하고, 누르면 후기를 보여준다. 100m 안의 장소는 하나로 묶는다. 후기는 켰을 때만 해당 시군구 단위로 불러온다.

## 플래너·수결첩 디자인 통일

- 여행 플래너와 수결첩이 온마루 디자인 시스템의 주홍 강조색, 글꼴과 어두운 모드를 따른다. 자체 상단 메뉴 대신 공통 메뉴를 쓴다. 카카오 지도 라벨, 여행 일기와 인쇄 화면은 밝은 색을 유지한다.
- 어두운 모드에서 `--color-*` 변수가 서버가 보낸 밝은 값으로 남던 문제를 고쳤다.

## 장소 검색과 실시간 표시

- 온마루 카탈로그에 없는 관광지, 역과 해변도 찾도록 플래너와 지도 검색에 카카오맵 결과를 자동으로 함께 보여준다. 검색어는 카카오에도 전달된다. 플래너는 비회원도 검색할 수 있고 결과를 이어서 볼 수 있다.
- 동행의 입장과 퇴장, 방금 바뀐 방문 장소와 연결 상태를 움직임으로 알린다. 지도 커서는 끊기지 않고 이어서 움직인다. 다른 사람이 일정을 바꿀 때마다 연결 안내가 나타나 목록이 밀리던 문제를 고쳤다.
- 플래너 지도 핀이 방문 순서대로 나타나고 경로가 이어서 그려진다. 목록과 핀을 가리키면 서로 강조된다. 일정 패널의 여백을 줄이고 지도와 구분되는 그림자를 넣었다.
- 접속 중인 본인은 프로필 캐릭터로 표시한다. 동행도 프로필을 설정했으면 캐릭터로, 없으면 이름 첫 글자로 표시한다.
- 여행 계획표와 시간 분석 창이 화면을 가득 채우지 않게 폭을 줄이고 바깥 여백을 뒀다. 높이는 일정 수에 맞춰진다. 모바일에서는 하단 시트로 연다.

## 여행 플래너와 수결첩

여행이 없는 계정에서 첫 여행을 만들 수 있다. 일정 편집, 지도, 동행 초대와 변경 복구, 주간 검토, 저장과 일기를 연결했다. 수결첩은 인장 12종을 공통 컴포넌트로 표시하고 인증 가능 장소와 방문 선물을 안내한다.

## FE-1008 planner collaboration

- Coalesce duplicate revision notices during an in-flight refresh and preserve the confirmed schedule until a current snapshot arrives.
- Revalidate access on disconnect, clear terminated schedules, and release the active subscription and retries.
- Complete paged revision-gap reads and narrow the helper's dependency to the change-history port, correcting the PR #591 TypeScript failure.
- Add offline collaboration, schedule UI and measurement fixtures.

## 수결첩 지도 인증 대상 연동

- 지도 상세에서 공개 카탈로그 장소 ID로 인증 가능 여부를 조회합니다. 서버가 인증 불가로 응답하면 안내를 표시하고 인증 버튼을 숨깁니다. 인증 가능한 장소는 기존 로그인 보호 체크인 흐름을 사용합니다.

## PR #575 review follow-up

- Hardened SEO and GraphQL BFF review fixes: detail metadata failures use the existing recovery UI, list resolvers honor bounded pagination and backend counts, and journey stream recovery is invalidated on conversation switch/unmount.

Lightweight human-readable summary of meaningful repository changes. This does not replace Git history.

## [Unreleased]

- 지도 추천 목록에서 장소 버튼 안에 담기 버튼이 중첩돼 발생하던 hydration 오류를 고쳤다.

- 여행 플래너의 장소 검색 창 크기를 고정하고 검색창, 방문 시간 창, 계획표 hover의 여백과 색을 정리했다. 1km로 넓힌 검색의 다음 결과가 비던 문제를 고치고 지도의 온이 그림을 바꿨다. `나의 여행`은 공용 헤더와 카드 형식에 맞췄다.

- Playwright CI waits for the built Next.js app and reports test failures while retaining the browser report.

- 수결첩 화면의 전용 상단 메뉴바를 없애고 `수결첩`·`여행 플래너`(`/planner`)·`여행과 활동`을 전역 헤더, 지도 메뉴, 모바일 하단 탭에서 이동하게 했다.

- 한옥 아카이브 섹션 순서를 바꿨다. 「한옥은 왜 이렇게 생겼을까」를 전국 한옥 지도 위로, 「한옥의 사계」를 그 바로 아래로 옮기고 사이드 목차 순서도 맞췄다.
- Ignore stale mock-login session flags whenever the real API is configured, preventing a development-only mock identity from turning a 401 personal stamp-book response into a full-page failure. The public catalog remains visible, and a regression test covers the stale-session case.
- Prevented the stamp modal keyboard handler from intercepting keys originating in an open native reward dialog, and kept the 1121–1319px stamp grid within its available width.
- Resolved PR #576 against current `develop` while retaining the Figma stamp-book layout and ordered cards with the shared server-code SVG manifest, reward, ranking, and eligibility behavior.
- Made the region-goal completion copy follow the server requirement and added a focus trap plus duplicate-close guard to the stamp detail modal.
- Updated PR #574 SEO metadata so public routes publish locale-specific canonical and Open Graph URLs, and robots.txt allows crawlers to read noindex headers for private routes.
- Localized the homepage FAQ title, summary, questions, answers, and WebPage language metadata for Korean, English, Japanese, and Chinese routes.

- 수결첩 계약 (OnMaru-backend #1009)
  - 기존 인증 체크인과 랭킹을 유지하고, 서버의 장소 인증 가능 여부와 체크인 결과로 화면을 갱신한다. 최초 방문과 중복 응답을 구분하고 위치·거리·정확도·재시도 오류를 안내한다.
  - 피그마 수결첩 레이아웃과 서버 코드별 컬러 SVG 12종을 반영한다. 미획득 인장은 원본에서 생성한 별도 회색 SVG URL을 사용하며, 비회원은 공개 목록과 획득 조건을 확인할 수 있다.
  - 방문 선물 조회·수령·장착과 소리마루 청취 적립은 `NEXT_PUBLIC_STAMP_REWARDS_ENABLED`로 제어한다. 기본값은 OFF이며, 기능을 켠 회원에게 30·90·120일 선물별 기본 썸네일을 표시한다. 로그아웃 및 계정 변경 시 사적 수결 정보를 정리한다.
  - OpenAPI 1.4와 로컬 픽스처로 검증했다. 실제 인증 가능 장소, 플래너·여행일기 적립 및 선물 연동은 백엔드 #1013, #1008 및 PR #1014의 적용과 검증이 필요하다.

- FE #844 (미병합·미배포): 온보딩 완료를 서버 `onboardingCompleted`로 판정한다. 다른 브라우저의 완료 회원은 재설정을 건너뛰고, 서버 미완료 회원은 과거 localStorage 기록이나 pending save로 우회하지 않는다. 구 BE가 필드를 생략할 때만 기존 기록으로 한시 호환하며 저장 실패/명시 false 응답을 완료로 꾸미지 않는다.

- 홈 "이번 주 추천 코스" 수정 및 카테고리 하드코딩 제거:
  - 코스 카드 "일정 보기" 클릭 시 `regionName`(실제로는 전체 도로명 주소)을 검색어에 섞어 여정 AI가 되묻기만 반복하던 문제를 장소명만 전달하도록 수정.
  - 카테고리 라벨(`한옥 숙박`)과 백엔드 태그(`한옥숙박`)가 띄어쓰기만 달라 칩이 이중 노출되던 문제를 공백 무시 비교로 수정.
  - 카테고리 코드→라벨 맵과 필터 칩 목록 하드코딩을 제거하고 신설 백엔드 API(`GET /home/course-categories`)에서 받아 쓰도록 전환(미도착 시 안전 폴백).
- AI홈마루(`journey-curator`)를 백엔드 여정 AI 정책 및 입력·되묻기 계약에 맞춰 보강:
  - `listTurns` 응답에 `clarification`이 누락된 경우 `ExplorationSnapshot.latestRun.clarification`으로 복원하고, 지역 미지정 되묻기에 빠른 지역 선택 칩을 제공하며 중복 종료 안내 문구를 제거.
  - 확정된 보드가 없는 초기 되묻기 응답 직후 후속 턴에서 1턴 여행 의도를 함께 전달하고, `ExplorationController` 검증 규칙에 맞게 `clarificationAnswer`(`choiceId: null`, 비어 있지 않은 `text`)를 정규화.
  - 백엔드 AI 허용 범위 밖이거나 차단 키워드(`교통` 등)를 포함하던 추천 질문 칩과 홈 무드 옵션을 한옥·고택·전통시장·도보·역사 해설 중심으로 교체하고, 홈 검색창 입력어와 무드 칩 결합을 지원.
  - 백엔드 `DefaultPlanAuthorityGate.CONCEPTS` 20종 코드의 `needState.what` 한국어 칩 라벨 매핑과 동기 Intake 거절(`JOURNEY_SCOPE_UNSUPPORTED`, `PRIVACY_REDACT_REQUIRED`, `SAFETY_BLOCKED`, `RATE_LIMITED`) 사유별 안내 문구를 추가.
- FE #477: polling의 nullable `needState.where/what`를 HTTP repository와 대화 훅을 통해 해당 proposal 턴에 전달하는 계약 회귀 테스트를 추가했다. 안전한 표시명만 이해 조건 칩으로 렌더링하며, 칩 수정은 기존 REFINE 입력·전송 흐름을 사용한다. URL의 exploration ID는 mount 후 읽어 deep-link hydration 불일치를 막는다.
- FE #474/#476: 여정 되묻기 카드가 BE의 질문·선택지·자유 입력·건너뛰기 계약을 사용하고, 장소 추천 이유의 근거 출처와 확인되지 않은 조건을 표시하도록 보강했다. #478 크레딧 UI는 BE OpenAPI 조회 계약이 준비될 때까지 대기한다.

- Windows에서도 `npm run dev:prod-api`가 로컬 Next 프록시를 통해 실제 Spring API에 연결되도록 플랫폼 독립 실행 스크립트를 추가했다.
- 여정 대화 fixture의 턴 반환 순서를 최신순으로 고정하고, 대화 전환 중 대기 중인 생성 요청과 실패한 턴 조회를 안전하게 처리했습니다.
- Bento 여정 대체 장소 카드가 계획 ID를 사용하고, 계획 ID가 없으면 대화 turn ID를 사용하며, 실제 좌표가 없을 때 위치 정보를 만들지 않도록 회귀 테스트를 추가했습니다.
- K-마루(`/discover`) 해외 방문자 대상 다국어(ko/en/ja/zh) 전면 적용 및 콘텐츠 탐색 고도화:
  - `k-culture-discovery` 전 페이지·컴포넌트에 `next-intl` 번역과 `@/i18n/navigation` 로케일 라우팅을 적용하고, 17개 시·도 지역명 다국어 매핑 및 비한국어 로케일 작품 영문 제목 우선 표기 지원.
  - 메인 히어로를 최대 5개 추천 장소를 순환하는 에디토리얼 큐레이션 캐러셀(`FeaturedCarousel`)로 개편하고 `prefers-reduced-motion` 및 키보드 내비게이션을 지원.
  - 작품 상세(`/discover/works/[workId]`)에 촬영지 카카오 미니맵, 번호 핀·경로 폴리라인, 성지순례 타임라인(`WorkLocationsMapSection`) 추가.
  - 장소 상세의 K-콘텐츠 이력 카드(`KContentRelationCard`)에 작품 유형별 컬러 액센트 바, 장면 맥락 콜아웃, 검증 배지, 작품 촬영지 바로가기 링크 추가.

- Next.js 국제화(`next-intl`) 컨텍스트 및 레이아웃 구조 개선:
  - `RootLayout`(`src/app/layout.tsx`)에서 `Header`, `PageContainer`, `Footer`를 `[locale]/layout.tsx` 내부(`NextIntlClientProvider`)로 이동하여 클라이언트 네비게이션 시 `No intl context found` 런타임 오류 해결.
  - `PageContainer`에서 `@/i18n/navigation`의 `usePathname`을 사용하여 로케일 프리픽스 제거 후 경로 일치 검사하도록 개선.
  - `pageContainerPresentation.ts`의 `isFullBleed` 대상에 `/journey`를 추가하여 이중 여백 및 불필요한 레이아웃 래핑 방지.
- AI 여정 대화(`/journey`) 검색 및 카드 인터페이스 개선:
  - 검색 대기 중 3×2 후보 장소 썸네일 탐색 그리드와 4점 다이아몬드 스파클 로딩 인디케이터(`Looking into this for you`) 추가.
  - 결과 장소 카드를 4:3 비율의 대형 이미지, 돋보기·북마크 원형 퀵 액션 버튼, 별점(★ 4.9), 카테고리/지역 정보가 포함된 구조로 개편.
  - 답변 하단에 자연어 설명 문단 및 좋아요/아쉬워요 피드백 버튼, 답변 복사(Copy) 액션 바 추가.
  - 검색창 바로 위에 추천 질문 키워드 칩(`QuickChipsRow`)을 배치하여 클릭 시 입력창으로 해당 키워드가 자동 입력되도록 지원.
  - 타이틀 앞 주황색 세로 바 가상요소를 제거하고 다크 모드 토큰을 남색 계열(`surface.dark.app`, `surface.dark.card`, `surface.dark.surface`)로 전면 동기화.
  - 데스크톱 카드 레이아웃의 기본 좌우 여백(`padding: 68px 20px 24px`, `max-width: 1240px`) 유지.

## [v0.1.27] - 2026-11-27

- 홈 검색바와 AI 대화 하단 입력창의 강조(호버·포커스) 글로우를 약하게 조정:
  - 마우스를 따라가는 빛의 강도와 반경을 줄이고, 포커스 시 바깥 글로우를 낮춤 (라이트·다크 모두).
  - 포커스 링은 유지해 키보드 사용자의 현재 위치를 계속 알 수 있도록 함.
- API 생성 타입을 운영 명세 기준으로 다시 생성해, 여정 턴의 사유(degradedReason)·주소(address) 등 신규 필드를 반영.

## [v0.1.26] - 2026-11-26

- AI 여정 대화 진행 상황을 실시간 타임라인으로 표시:
  - 질문 이해, 장소 찾기, 장소 선정, 추천 이유 정리, 근거 확인 단계를 순서대로 보여 주고, 검색·선정 완료 시 장소 개수를 함께 표시.
  - 답변이 끝나면 "정리 과정 보기"로 접어서 다시 펼쳐 볼 수 있도록 함.
  - 연결이 잠시 끊기면 "연결을 다시 확인하고 있어요"를 안내하고 스냅샷으로 상태를 다시 맞춤.
  - 취소 버튼은 실행 중일 때만 표시.
- 추천 결과 장소 카드 개선:
  - 지역명은 응답의 지역 정보를 사용하고, 주소와 추천 이유가 있는 경우에만 표시.
  - 추천 결과가 없을 때 사유별 안내 문구(검색 조건, 조건 조정)를 표시하고, 실패·취소 턴은 실패·취소 문구로 구분.
- 되묻기 응답에 질문과 선택지 칩을 표시하고, 선택지를 누르면 그 답으로 이어서 질문.

## [v0.1.25] - 2026-11-15

- AI 여정 요청 시 Idempotency-Key UUID v4 규격 적용:
  - 여정 생성 요청(`POST /api/v1/explorations`), 턴 추가(`POST /api/v1/explorations/{id}/turns`), 관리자 API 등에서 전송하는 `Idempotency-Key` 헤더를 RFC 4122 v4 UUID(8-4-4-4-12) 형식으로 표준화.
  - 백엔드 `400 VALIDATION_ERROR` ('Idempotency-Key must be a UUID') 오류로 인해 여정 AI 생성이 중단되던 문제 해결.
  - `clientTurnId` 역시 UUID 형식으로 일원화.
- Added Korean living-culture paths from the Hanok map home into stay, food, hands-on experience, and traditional-market exploration.
- Limited the Hanok Culture Walk panel to places identified as Hanok and removed duplicate English copy from the panel.
- Refined the map cultural-discovery panel into a compact editorial section with vertically ordered places and accessible interaction states.
- 지도마루 정보 모드의 전국 한옥 홈에 문화 발견 패널을 추가했다. 지역과 한옥 생활문화를 소개한 뒤 실제 장소 선택으로 이어지고, 한옥마루의 심화 콘텐츠로 이동할 수 있다.
- 한국어 문화 맥락과 영어 보조 해설을 함께 제공해 해외 방문자도 장소를 문화적 맥락에서 탐색할 수 있게 했다.

## [v0.1.24] - 2026-11-09

- 모바일 좌우 여백을 16px로 통일:
  - 한옥·K-마루·소리마루·저니 큐레이터·지도마루 피드·계절 카드의 페이지 래퍼를 `calc(100% - 32px)`로 맞추고, 수결첩 루트의 좌우 패딩 0을 수정했다.
  - 전국 한옥 도감을 모바일에서 2열로 표시하고, 지역별 한옥 스테이의 결과 개수를 제목 오른쪽으로 옮겼다.
  - 가로 스크롤러의 스크롤바를 숨기고, 푸터에 모바일 하단 탭바 높이만큼 여백을 추가했다.
  - 소리마루 "오늘, 여기에서"에서 "기본 위치" 라벨과 장식용 "?" 글자를 제거했다.
- 카카오 장소 검색 기반 온기(방문 후기) 등록 404 오류 수정:
  - 백엔드 Issue #643 신규 외부 장소 등록 규격(`POST /api/v1/visit-reviews`) 연동:
    - 카카오 검색 장소 선택 시 카카오 외부 장소 페이로드(`provider: "KAKAO"`, `externalId`, `name`, `lat`, `lng`)를 신규 엔드포인트로 전송하도록 클린 아키텍처 포트, 유스케이스, 리포지토리 및 모달 UI를 수정했다.
    - 정규 카탈로그 장소(`p-` 접두사)는 기존 `POST /api/v1/places/{placeId}/visit-reviews` 엔드포인트를 유지하도록 분기 처리했다.
  - 온기 작성 전 로그인 인증 상태(`hasAuthenticatedUser`) 검사 및 미인증/세션 만료(401) 시 로그인 유도 안내 토스트와 에러 문구 처리를 추가했다.

## [v0.1.22] - 2026-10-15

- K-마루 탐색(`KCultureDiscovery`) 장소 이미지 응답 형태 대응:
  - 백엔드가 `placeImage` 필드를 객체(`{ url: string }`)로 반환할 때 안전하게 파싱하도록 도메인 모델(`PlaceImage`) 및 훅(`useTourApiImage`)을 수정했다.
  - 외부 관광공사 이미지의 `http://` URL을 `https://`로 자동 승격하여 브라우저 Mixed Content 차단 문제를 해결했다.
- K-마루(`KCultureDiscovery`) 장소 카드 및 페이지 디자인을 전면 개편했다:
  - 주제 탭 아래 중복되어 시각적 피로감을 주던 세부 서브 필터 영역(콘텐츠 유형, 지역, 장소 유형 칩 묶음)을 전면 제거하여, 주제 탭과 장소 카드가 시원하고 여백감 넘치게 이어지도록 페이지 구성을 정돈했다.
  - 장소 목록의 과도한 세로 스크롤을 방지하기 위해 6개 단위 그리드 페이지네이션(`DiscoveryPlacesSection`)을 구현하고, `ringShadow` 토큰 기반의 세련된 페이지 버튼(`[<] [1] [2] ... [>]`)과 페이지 전환 시 부드러운 상단 스크롤을 지원했다.
  - 장소 목록 상단의 '장소 N곳' 개수 표시 및 라이브 닷 인디케이터를 삭제하여 시각적 군더더기를 없애고, '작품 목록' 버튼만 우측에 단정하게 배치했다.
  - 온마루 디자인 시스템 원칙에 맞추어 장소 카드, 스켈레톤, 필터 칩, 네비게이션 탭의 불필요한 외곽선(`border`)을 일체 배제하고, 자연스러운 입체감을 위해 온마루 표준 `ringShadow` 토큰(`card`, `cardHoverGlow`, `button`, `chipActive` 등)으로 통일했다.
  - 장소 카드에 K-콘텐츠 전용 인라인 뱃지(`WorkRelationBadge`)를 도입해 작품명과 촬영지/방문지 역할을 세련된 미니 블록으로 시각화했다.
  - 지역명이 비어 있거나 없는 경우 빈 핀 아이콘만 노출되던 문제를 해결하고, 한국관광공사 지역 코드 매핑을 통해 정규화된 2글자 지역명을 렌더링하도록 개선했다.
  - 이미지 미제공 장소의 폴백을 은은한 수묵·한지 질감과 단정한 엠블럼의 고품격 비주얼로 업그레이드했다.
- 메뉴바(상단 데스크톱 네비게이션, 모바일 하단 탭바, 모바일 메뉴 및 지도 사이드 레일)에 K-콘텐츠 탐색을 위한 `K-마루` 항목을 추가하고 헤더 정렬 테스트를 갱신했다.
- 지도 화면의 네비게이션 레일(`MapNavRail`) 메뉴 순서를 홈 메뉴바와 동일하게 `홈 → 한옥마루 → K-마루 → 소리마루 → 지도마루`로 동기화하고, 지도마루 아이콘을 홈과 동일한 `MapIcon`으로 일치시켰으며 `모음마루`를 하단 개인화 영역으로 분리 정돈했다.
- 사계절(`seasons`) 컴포넌트의 `lucide-react` 화살표 아이콘을 프로젝트 표준인 `HugeIcons`로 교체하고 `lucide-react` 의존성을 제거했다.

## [v0.1.21] - 2026-10-13

- 사계 화면에서 장소 사진 미리보기를 마우스 hover가 아니라 탭(클릭)으로 바꿔, 모든 화면 크기에서 배경 사진이 깜빡이지 않게 했다.
- 사계 화면의 주변 한옥 패널에 "카드를 눌러 사진 보기" 한 줄 안내를 추가했다. 닫기 버튼을 누르면 localStorage에 기억해 다시 보이지 않는다.
- 사계 화면의 주변 한옥 목록 글자가 늦게 나타나던 등장 애니메이션 지연을 줄였다.
- 한옥 소개 폴라로이드 줄에서 이미지가 없는 장소를 제외했다.
- 사계 화면이 전체 폭 캔버스로 보이도록 조정했다.
- 한옥 화면에 사계 진입점과 /seasons 화면을 추가했다.
- 홈의 다크 모드 오로라 글로우와 유리 질감 카드 스타일을 다듬었다.

## [v0.1.20] - 2026-10-12

- ‘스크린 속 한옥’의 데스크톱 대표 카드와 스켈레톤 높이를 줄여 오른쪽 작은 카드가 약 3:4 비율로 보이도록 했다.
- 홈의 이번 주 추천 코스 요청량을 40개로 늘리고 화면의 7개 제한을 없앴다. 이미지가 없는 코스는 캐러셀 맨 오른쪽으로 정렬한다.
- 홈 추천 코스에서 결과가 없는 ‘정원 생태’ 필터는 제외하고 ‘한옥 체험’ 필터는 유지했다. 체험 API 결과에서는 확인된 한옥 관련 장소만 추천 카드에 표시한다.
- 지도 검색창의 기본 한옥 카테고리는 검색어를 자동 입력하지 않고 안내 문구를 보여준다. 검색창을 선택해도 입력 영역의 배경색이 유지된다.
- 지도에서 축제 필터와 축제·기획전 추천 영역을 제거하고, 오디오 투어 카드의 제목을 섹션으로 분리해 기존 강조 배경을 복원했다. 섹션 제목은 15px·굵게 통일하고 섹션 간 간격을 맞췄다.
- 정보지도 오디오 카드의 ‘공간 오디오 투어’를 제목으로 올리고 중복 이야기 문구를 지역명으로 바꿨다. 한옥·숙소·카페·체험을 포함하는 목록 건수는 ‘한옥 공간·체험’으로 표기한다.
- K-마루 내비게이션 진입점을 임시로 가리고, `/discover` 직접 접근을 유지했다.
- 운영 API를 직접 호출할 때 localhost 출처가 CORS로 거부되어, 로컬 운영 API 점검 명령은 3000번 Next 프록시를 경유하도록 바꿨다.
- 로컬에서 운영 스프링 API를 지정해 실행하는 명령을 추가하고, 탐색마루 개발 화면에서 API 실패를 fixture 콘텐츠로 숨기지 않도록 했다.
- 소리마루 확장 플레이어에서 배경 스크롤과 대본 자동 따라가기 범위를 분리하고, 전체 대본 전환·현장 사진 높이·로딩 스켈레톤을 정리했다. 대본 첫 줄과 제목의 시작선을 맞추고, 더 읽을 내용이 있는 방향에만 가장자리 페이드를 표시한다.
- 재생바의 온이 위치 표시를 제거하고 게이지와 손잡이가 소수점 재생 시간에 맞춰 함께 움직이도록 했다. 스테이징 API 사용 시에만 합성 샘플 오디오 호스트를 CSP에 허용한다.
- 정보지도 장소 목록의 일시적인 503 응답에 공통 API 재시도 정책을 적용했다. 첫 진입 목록 요청에는 15초 타임아웃을 적용하고, 외부 취소 신호가 공통 API 타임아웃을 무력화하지 않도록 수정했다.
- 기존 K-마루 아이콘 메타데이터 타입을 Hugeicons 입력 형식과 맞춰 PR 타입 검사가 통과하도록 했다.
- K-마루 메뉴 추가 후 갱신되지 않은 데스크톱 헤더 정렬 테스트의 메뉴 수를 실제 화면과 맞췄다.

## [v0.1.19] - 2026-10-08

- 지도 온기 모드의 기본 `시·군 행정별` 화면에서 행정구역 색상 캔버스가 빠진 회귀를 수정했다. 원형 히트맵과 행정구역 채우기는 기존 `HeatCanvas`의 모드별 그리기를 그대로 사용한다.
- 소리마루 음원 CDN을 CSP `media-src`에 허용해 브라우저의 오디오 재생 차단을 수정했다.
- 사용하지 않는 Netlify 프로젝트의 Git 연결과 프로젝트를 제거해 릴리스 PR의 배포 검증을 Vercel·GitHub Actions 기준으로 정리했다.

## [v0.1.18] - 2026-10-08
- 지도 온기 모드에서 동명이지만 다른 지역의 지점을 하나로 합치지 않도록 지역 식별자로 구분했다. 원본 지점이 아닌 실제 표시 핀 좌표가 화면에 없으면 최초 진입 때 지도 범위를 조정한다. 빈 응답을 캐시하지 않고 모드 전환 중 공유 조회를 취소하지 않아 재진입 시 다시 데이터를 받을 수 있게 했다. 정보·온기 전환을 URL의 `mode` 값과 동기화하고, 온기 URL에서는 정보 전용 카테고리·지역 필터를 제거해 새로고침 후에도 선택 모드가 유지된다.
- 정보지도 가까운 배율에서 운영 viewport API가 `CLUSTER`를 반환하면 동일 API를 작은 영역으로 분할 조회해 개별 장소를 모아 표시한다. 종로의 운영 응답 81곳을 로컬 지도에서 개별 핀으로 표시해 Kakao 레벨 6의 500m 부근에서 집계 핀이 남지 않도록 했다.
- 한옥 구조 카드 두 장의 소제목을 제목 아래로 옮기고, 설명 첫 문장 뒤에서 줄을 나눴다. 설명과 `3D로 보기` 사이 간격을 줄였다. 미리보기 영상의 정보 배지에서 장식 아이콘을 제거하고 글자를 키우면서 보통 굵기로 맞췄다.
- 처마 그림자 상세 모달이 열린 동안 문서 루트 스크롤도 잠가 배경 페이지 이동을 막았다. 첫 진입에서는 오늘 날짜의 남중고도·그림자 길이와 그래프 위치를 표시하고, 절기 선택 시 해당 절기 값으로 전환한다. 상단 문구를 구체적인 볕 설명과 오늘 날짜 중심으로 다듬고, 모달 양쪽 가장자리에 더 작고 적은 수의 입자가 계속 흐르게 했다. 계절이 바뀌어도 이동을 리셋하지 않고 입자 색과 배경 빛만 부드럽게 전환한다. 첫 방문에는 조작 안내 카드를 그래프 시작점 위에 표시하고, 이후에는 같은 위치의 `?` 버튼으로 다시 열 수 있다. 모달 바깥 페이지에는 더 짙은 딤과 블러를 적용했다.
- 한옥마루 처마 그림자 상세 화면에서 3D 모델의 첫 프레임이 준비될 때까지 온이 로딩 애니메이션을 보여주고, 준비 후 온이를 페이드아웃하며 모형과 설명을 아래에서 위로 자연스럽게 드러낸다. Apple 기기에서는 기존 온이 이미지로 대체하고 모션 감소 설정에서는 전환 애니메이션을 생략한다.
- 마이페이지 프로필 수정에서 닉네임 사용 가능 여부 사전 확인 API(`GET /members/nickname/check`)를 연동하고 300ms 디바운스, 인라인 사용 가능/중복 피드백 및 `PATCH /members/me`의 `409 NICKNAME_DUPLICATED` 에러 시 편집 상태 유지 처리를 추가했다. (OnMaru-backend#640)
- 지도 정보 모드에서 약 500m 축척인 Kakao 레벨 6까지 개별 장소(`PLACE`) 마커를 유지하고, 레벨 7부터 클러스터로 전환하도록 확대 수준 경계를 조정했다. Refs #352.
- 지도 확대·축소 중 새 응답이 오기 전에 이전 장소 마커가 아이콘 전용 축약형으로 바뀌던 중간 상태를 제거했다. PLACE·CLUSTER·DISTRICT·REGION은 새 `renderMode` 응답이 도착할 때만 완성형 컴포넌트끼리 교체된다. Refs #352.
- 지도 장소 상세 패널은 상세 API와 실제 이미지가 준비될 때까지 4:3 중립 회색 스켈레톤을 유지하고, 텍스트 등 이미 확보된 장소 정보는 먼저 표시한다. API 이미지를 지도 목록 이미지보다 우선하며 이미지 후보가 모두 실패한 경우에만 카테고리 기본 그래픽을 보여준다.
- 소리마루 `장면을 따라 걷는 소리`의 추천 레일을 하단 아카이브 페이지 추가 로딩과 분리해 여러 페이지를 넘겨도 카드가 단일 항목처럼 축소되지 않게 했다. 레일이 화면 밖으로 사라지면 자동 페이지 전환과 진행 중인 이동 tween을 멈추고, 다시 보일 때 재개한다.
- 한옥마루 `지역별 한옥 스테이`에서 늦게 도착한 불완전 API 응답이 정상 80개 목록을 7개 목록으로 덮어쓰지 않도록 스테이 컬렉션 완전성 검사를 추가했다.
- 소리마루 `소리로 만나는 한국`에서 다음 페이지 요청을 기다리는 동안 이전 카드가 남지 않도록, 즉시 동일 footprint의 아카이브 스켈레톤으로 전환하고 응답 완료 후 새 페이지 카드로 교체한다.
- 페이지 간 이동 시 이전 화면의 scrollY가 새 화면에 이어지지 않도록 경로별 스크롤 관리자를 추가했다. 처음 방문한 경로는 항상 맨 위에서 시작하고, 같은 탭에서 다시 방문한 경로만 스크롤 정지 후 저장된 위치를 복원한다. 홈의 중복 복원 로직은 전역 정책으로 통합했다.
- 소리마루 `오늘, 여기에서` 카드 레일의 흰색 leading/trailing 페이드를 스크롤 진행률 계산과 분리해 초기 너비 측정과 관계없이 항상 표시되도록 복구했다.
- 한옥마루 전국 한옥 도감의 지역 선택 메뉴가 검색창 너비만큼 늘어나지 않도록 선택값·chevron을 내용 너비로 묶고 좌우 16px, 내부 8px의 대칭 간격을 적용했다. Spring 한옥 목록의 `HANOK_STAY` 분류를 화면 도메인의 `한옥스테이`로 정규화해 API 숙소가 있어도 7개 데모 fallback으로 대체되던 회귀를 수정했다.

## [v0.1.17] - 2026-10-06

- FE #293: 관리자 세션 검증이 끝난 뒤 인증 사용자가 없으면 관리자 레이아웃과 대시보드 콘텐츠를 렌더링하지 않고 로그인 화면으로 교체 이동한다. 만료되거나 유효하지 않은 세션에서 보호 UI가 잠깐 노출되고 브라우저 기록에 `/admin`이 남던 문제를 수정했다.

## [v0.1.16] - 2026-10-06

- 홈 검색 제목에서 로그인 닉네임 중복 노출을 제거하고 플레이스홀더 문구를 구분했다. 인기 한옥 소리 카드 그리드는 긴 제목에도 1140px 콘텐츠 폭을 벗어나지 않도록 보강했으며, 공통 초기 로딩 화면은 뷰포트 높이를 예약해 Footer가 먼저 드러나지 않게 했다. 데스크톱 네비게이션과 프로필 버튼은 수동 `translateY` 없이 아이콘·텍스트·chevron을 동일한 centerY 기준으로 정렬한다.
- PR 전후 이슈 정리 규칙을 보강했다. 이미 병합·검증된 작업의 완료 이슈는 새 PR 전에 완료 근거를 남기고 닫으며, 현재 PR이 완료 조건인 이슈는 병합 전까지 유지하고 사용자가 직접 병합하는 경우에도 후속 상태 확인 대상을 명시한다.
- FE #293: 관리자 로그인 성공 직후 refresh token을 불필요하게 다시 회전시키던 호출을 제거했다. 로그인 응답의 access token으로 `/auth/admin/me`를 바로 확인해, 초기 세션 복구와 토큰 회전이 겹칠 때 간헐적으로 관리자 세션이 폐기되던 경쟁 상태를 방지한다.

## [v0.1.15] - 2026-10-06
- 소리마루 `소리로 만나는 한국`에 전체 보기와 6개 테마 탭을 연결하고, 각 탭이 BE 고정 category 코드·cursor·totalCount 계약을 사용하도록 변경했다. 해당 탭의 지역 칩과 regionCode 요청은 제거했다.
- 정보지도 추천 콘텐츠보다 위에 잘못 노출되던 장소 수 헤더를 실제 장소 목록 바로 앞으로 옮겼다. 지도 빈 영역을 클릭하면 선택·hover·상세 포커스를 함께 해제해 마커 강조가 남지 않도록 했다.
- FE #334: 정보지도의 `전체` 카테고리를 제거하고 첫 진입·온기모드 복귀·잘못된 URL category를 `한옥`으로 정규화했다. 장소 목록과 viewport 요청은 같은 유효 category를 항상 명시하며, 이동 중 background refresh가 기존 마커와 집계를 흐리게 만들던 pending opacity를 제거했다. `전체 온기`, viewport limit 60, 클러스터 및 줌 단계는 유지한다.
- 홈 첫 검색 영역에 주홍·황금·청록·코발트·자하 브랜드 5색이 구름처럼 천천히 흐르는 오로라 배경을 추가했다. 두 레이어가 서로 다른 18초·24초 주기로 좌우 8.5~9%를 이동하고, 흰색 홈 캔버스 위에서 추천 콘텐츠에 닿기 전에 투명해져 색 영역과 콘텐츠 사이에 경계선이 생기지 않는다. 다크 테마에서는 밝기를 낮추며 모션 감소 설정에서는 정지한다.
- PR 자체로 충분히 설명하고 검토할 수 있는 작업은 별도 Issue 생성을 요구하지 않고, 기존 Issue가 있거나 독립적인 추적이 필요한 경우에만 연결하도록 협업 규칙을 정리했다.
- 소리마루 `소리로 만나는 한국`에서 서버가 지원하지 않는 주제·도시 필터를 제거하고, 커서 페이지 이동을 전체 페이지 수가 고정 표시되는 `이전 · 현재/전체 · 다음` 형태로 정리했다.
- 소리마루 `지도로 듣는 이야기`의 오른쪽 이야기 목록에 중립 회색 외곽선을 추가하고, 오류 안내 안쪽의 회색 배경과 테두리는 제거했다.
- 마이페이지(`src/app/mypage/page.tsx`) Awwwards-grade 2-Column 서재 레이아웃 리뉴얼 및 GNB 메뉴바 너비(`1140px`) 1:1 맞춤 동기화.
- 헤더 유저 로그인 버튼(`LoginButton`)의 라이트모드 검정 바탕 현상 교정 및 `tokens.ts`의 `ringShadow` 토큰 일괄 적용.
- `MonthlyTimeline` 컴포넌트 하드코딩 갈색 배경을 `tokens.ts` 시맨틱 토큰(`var(--color-bg-surface)`)으로 전면 전환.
- 홈 화면 타이틀에 로그인 유저 닉네임 개인화(`{displayName}님, 어떤 장소로 떠나고 싶으세요?`) 반영.
- fix(map) Issue #321: 온기모드 방문자 수(PERSONS) 관측 데이터가 혼잡도 점수(0~100)로 잘못 사용되어 지도상의 모든 지점이 최대 혼잡(surge/빨간색)으로 표시되던 문제를 수정했다. 점수(SCORE) 단위만 혼잡도 시계열로 매핑하고, 지역 코드(regionCode) 기반의 엄격한 1:1 매칭을 적용하여 타 지역 스팟의 혼잡도 점수 오염을 차단했다.
- 소리마루 라이트 모드의 전체 캔버스를 순백색으로 복구하고, `오늘, 여기에서`의 `반경 3km`·`전국 큐레이션` 강조색을 선택된 지역 칩과 같은 브랜드 주황색으로 통일했다.
- 홈·한옥마루·소리마루의 라이트 모드 배경을 공통 중립 회색 캔버스 토큰으로 통일해, 소리마루만 순백색으로 떠 보이던 차이를 없앴다.
- 소리마루 다크 카드의 밝은 합성 경계를 재현·진단·해결한 과정을 변경 전·변경 후·라이트 모드 캡처와 함께 기술 블로그 초안으로 기록했다.
- 소리마루 `장면을 따라 걷는 소리`의 라이트 모드 좌우 화살표에서 hover 확대와 배경색 전환을 제거하고 아이콘 색만 바뀌게 했다. 버튼 뒤에 추가됐던 따뜻한 회색 그라데이션을 제거해 기존 카드 마스크 페이드와 투명한 섹션 배경을 복원했다. 라이트·다크 모두 카드의 둥근 모서리를 유지하면서, 모션 버튼과 실제 카드 면을 분리하고 다크 모드에만 무대색 외곽 마스크를 겹쳐 GPU 합성으로 생기던 밝은 하단 프린지를 제거했다.
- 홈 `이번 주 추천 코스`의 영문 분류 코드를 한국어로 바꾸고, 분류·콘텐츠·저장 상태를 중복 없는 최대 3개의 태그 칩으로 정리했다.
- 지도 정보모드를 cursor 기반 `/api/v1/map/info/places`와 zoom-aware `/api/v1/map/info/viewport`에 다시 연결했다. 데스크톱·모바일 목록을 `InfoPlaceList`로 통일하고, `totalCount`·중복 없는 cursor append·stale snapshot/abort·409 1회 복구·503 기존 데이터 유지·servedBbox 요청 생략을 보강했다. 정보모드에서는 legacy `/api/map/places`와 TourAPI 직접 조회를 차단하고 상세도 canonical `/api/v1/places/{placeId}`를 사용하며, `HANOK`을 list와 viewport에 같은 서버 category로 전달한다. REGION·DISTRICT는 서버 aggregate overlay, PLACE는 canonical `placeId` marker로 렌더링하며, CLUSTER 단계에서는 singleton PLACE category marker와 2개 이상 count overlay를 혼합한다. viewport는 확정된 지도 상태에서만 갱신하고 단독 오류에는 기존 오버레이를 유지한 재시도 안내를 표시한다.
- 최신 develop 병합 후 관리자 빠른 로그인 테스트가 production/development 환경을 명시하도록 교정하고, 한옥 fallback 테스트가 실 staging 재시도 대신 결정적 장애 fake를 사용하도록 격리했다. 브라우저 API 기준은 `NEXT_PUBLIC_API_URL`로 유지하되 `/api/proxy`의 내부 upstream 키는 `next.config.ts`에만 허용하도록 환경변수 계약을 갱신했다.
- 스테이징 API를 전용 SSH 시작 명령으로 기동해 TLS·OpenAPI·`category=HANOK` 목록 200과 한옥 canonical category 4종을 확인했다. 운영에서는 첫 30건의 `nextCursor`로 두 번째 30건을 조회해 동일 snapshot과 `placeId` 중복 0건을 검증했다. 스테이징 fixture는 2건이라 다음 cursor가 없으며, DISTRICT viewport가 전체 건수와 달리 빈 aggregate를 반환하는 상태는 백엔드 후속 확인 대상으로 남겼다.
- 소리마루의 한옥 글꼴·반응형 크기·라이트/다크 텍스트 그라디언트를 공통 섹션 헤더로 분리해 홈, 한옥마루, 소리마루의 최상위 섹션 제목과 부제 위계를 통일했다. 한옥 도감 카드의 `도감 해설 보기`는 호버 배경 피드백만 유지하고 위로 움직이던 애니메이션을 제거했다.
- 아이콘 라이브러리 교체 과정에서 카카오 지도 생성자 `kakao.maps.Map`이 `MapIcon`으로 바뀌어 지도가 초기화되지 않던 회귀를 복구했다. 로컬 JavaScript SDK 도메인을 등록한 3004 환경에서 SDK 응답과 실제 지도·클러스터 렌더링을 확인했다. 전국 지도의 초기 맞춤은 한 단계 확대된 64km 축척으로 조정하고 클러스터 숫자를 flex로 수평·수직 중앙 정렬했다.
- 전국 한옥 도감 카드의 상승·이미지 확대 호버를 제거하고 Microsoft Fluent Reveal에서 착안한 그리드 단위 Spotlight 효과로 교체했다. 하나의 포인터 위치를 모든 카드의 좌표계로 투영해 커서와 가까운 이웃 카드 모서리까지 반응한다. 라이트 모드는 차가운 회백색 광원과 커서 주변 사진만 `blur(3px)`·`saturate(1.08)`로 처리하는 절제된 프로스트 글래스 렌즈를 사용하고, 다크 모드는 216px 흰색 확산광을 사용한다. 밝은 아이보리에서 온마루 주홍으로 이어지는 테두리를 사용하되 외부 네온은 사용하지 않으며, 터치 화면과 모션 축소 설정에서는 효과를 표시하지 않는다.
- 한옥마루 전국 한옥 도감의 백엔드 카테고리 코드를 한국어로 표시하고, 카드 카테고리 태그를 이미지 좌측 상단으로 옮겼다. 상단 태그 글자는 10px에서 12px로 키워 읽기 쉽게 했으며, 긴 한옥 이름은 최대 2줄까지 노출하되 제목 영역 높이를 일정하게 유지해 하단 버튼 정렬이 흔들리지 않도록 개선했다.
- FE #293: 관리자 로그인 뒤 refresh 요청에 동적 CSRF header와 HttpOnly cookie credential을 포함하고, 동시 세션 복구를 하나의 Promise로 합쳤다. 로그인 401과 로그인 후 세션 복구 실패 메시지를 분리했으며 production 관리자 로그인 화면에서 개발용 원클릭 계정을 제거했다.
- 소리마루 주변 이야기와 아카이브 카드의 작은 글자를 한 단계 키우고 긴 제목을 최대 두 줄로 표시했다. 위치 기반 전국 큐레이션 안내는 핵심 조건과 대체 콘텐츠만 주황색으로 강조하고 카드 스켈레톤 높이를 실제 레이아웃과 맞췄다.
- 지도마루는 마지막 줌·이동 조작 후 900ms 동안 기다린 뒤 의미 있는 변화만 한 번 갱신하고, 새 데이터를 기다리는 동안 기존 목록과 마커를 유지하며 반복 등장 효과를 억제해 더 편안하게 탐색할 수 있도록 개선했다.
- 소리마루 `GET /api/v1/odii/stories`의 새 `totalCount` 계약을 반영했다. 전체·카테고리·지역 목록에서 현재 페이지의 최대 20건이 아니라 서버가 필터를 적용해 반환한 전체 이야기 수를 표시하며, 누락되거나 음수·소수인 `totalCount` 응답은 잘못된 계약으로 처리한다.
- FE #281: 소리마루의 정상적인 0건 결과와 서버/API 실패를 분리했다. 실패 시 차분한 서버 오류 온이 이미지와 `잠시 연결이 불안정해요` 안내, 즉시 오류를 숨기는 재시도 동작을 편집형 레일과 전체 이야기 목록에 공통 적용했다.
- FE #282: 지도 장소 목록과 Kakao 지도 SDK에 25초 로딩 상한을 적용하고 네트워크·타임아웃·429·5xx 상태별 편안한 안내와 재시도를 추가했다. 기존 장소가 있으면 유지한 채 비차단 안내를 표시하고, 데이터가 없으면 목록과 지도 캔버스가 각각 오류 상태로 종료되도록 했다. 내부 장소 API는 잘못된 좌표를 400, 폴백도 없는 상위 장애를 503으로 반환한다.
- 소리마루 재시도 중에는 상단 오류 안내를 즉시 숨기고, 요청이 다시 실패할 때만 복귀하도록 상태 전환을 수정했다. `지도로 듣는 이야기`의 지역 오류는 전역 안내와 분리해 섹션 내 재시도로 표시하고, 오류나 최종 빈 결과를 무한 스켈레톤으로 표시하지 않도록 개선했다.
- FE #276: 브라우저 API 호출, 인증 점검 스크립트와 GitHub Actions가 `NEXT_PUBLIC_API_URL`을 사용하도록 환경변수 계약을 통합하고, Next.js rewrite는 `/api/proxy` self-loop를 피하기 위한 전용 내부 upstream 키를 사용하도록 범위를 제한했다.
- 온이(Oni) 캐릭터 라이트 모드 백화(Ghosting) 현상 수정: 밝은 배경(`#ffffff`, `#f8f8f7`)에서 `mix-blend-mode: screen;` 적용 시 픽셀이 완전히 하얗게 날아가던 문제를 해결하기 위해 다크 모드(`[data-theme='dark']`) 환경에서만 screen 블렌딩이 활성화되도록 분기 처리했다.
- 전역 네비게이션 및 메뉴바 용어 표준화:
  - 지도 네비게이션 레일(`MapNavRail.tsx`) 및 관련 UI의 난해한 고어 표기 '수결첩'을 대중적이고 명확한 '도장첩'으로 개선했다.
  - 지도 모바일 탭(`MapMobileTabs.tsx`)의 띄어쓰기('온기피드' -> '온기 피드') 및 모바일 접근성 라벨(aria-label)을 간결하고 일관되게 정돈했다.
  - 한옥 아카이브 퀵인덱스 및 섹션 헤더의 외래어/약어('3D 구조 & 처마 일조 랩' -> '3D 구조와 처마 일조', '어디 있는지 한눈에' -> '전국 한옥 지도')를 정리하고 '이달의 픽'을 '이달의 추천'으로 개선했다.
- 전사 UX Writing 프린시플(Clear, Concise, Casual, Respect, Emotional) 전면 적용:
  - 8가지 라이팅 프린시플(Predictable hint, Weed cutting, Remove empty sentences, Focus on key message, Easy to speak, Suggest over force, Universal words, Find hidden emotion)을 준수하여 에러 상태, 빈 상태(Empty State), 모달 액션, 안내 문구, 검색창 플레이스홀더, 토스트 메시지를 친절한 해요체와 예측 가능한 동작 명칭으로 통일했다.
- 전사 인터랙티브 모달 및 상세창 이징 시스템(`modalMotion.ts`) 구축:
  - 사용자가 모달이나 상세 정보 창을 열 때 빠르게 가속하여 반응성을 높이고, 부드럽게 감속한 뒤 끝단에 미세한 반동(Overshoot bounce 약 2~4%)을 주어 생기와 유쾌한 촉각적 피드백을 전달하는 스프링 물리(`stiffness: 360`, `damping: 24`, `mass: 0.85`) 및 큐빅 베지어 곡선(`cubic-bezier(0.19, 1.15, 0.22, 1)`)을 구현했다.
  - 한옥 도감 상세 모달(`HanokDogamDetailModal`), 한옥 스테이 상세 모달(`HanokStayDetailModal`), 지도 온기 모달(`WriteWarmthModal`), 로드뷰 모달(`RoadviewModal`), 소리마루 전체 목록 모달(`AllStoriesModal`), 3D 구조 뷰어 쉘(`StructureModal`), 소리마루 미니플레이어 드로어(`LocalMiniPlayer`), 지도 상세 패널(`DetailPanel`), 모바일 바텀시트(`BottomSheet`), 정책 모달(`PolicyModal`)에 일관되게 적용했다.

## [v0.1.5] - 2026-09-29
- 소리마루 스켈레톤 레일의 좌우 카드가 첫 렌더에서 잠시 원본 크기로 보인 뒤 축소되던 현상을 수정했다. Framer Motion 초기 상태를 최종 scale에 맞춰 로딩 시작부터 중앙 카드와 주변 카드의 크기 관계가 즉시 표시되도록 했다.
- 공통 상단 네비게이션의 데스크톱 메뉴와 로그인 텍스트를 14px로 통일해 홈·한옥 이야기·소리마루·지도 라우트 이동 후에도 동일한 글자 크기를 유지하도록 조정했다.
- 소리마루 `장면을 따라 걷는 소리` 레일에 초기 로딩·새로고침용 카드 내부 스켈레톤을 추가했다. 기존 카드의 크기·위치·회전·확대 상태는 유지하고 이미지와 배지·제목·부제·재생시간 자리만 중성 회색 shimmer로 대체하며, 로딩 중 자동 스크롤과 선택은 잠시 멈춘다.
- 홈 화면 추천 코스 카드의 섬네일 상단 중복 위치 뱃지 UI(`LocationBadge`)를 제거하여 섬네일 시야를 확보하고 하단 설명의 위치 정보와 중복 표기되던 문제를 개선했다.
- 지도 온기모드 데이터를 Spring Backend API(`GET /api/v1/insights/heatmap`) 우선 호출 구조로 전환하고, 503 hibernate-wake/네트워크 타임아웃(`SERVER_WAKING`) 및 서비스 불가(`SERVICE_UNAVAILABLE`) 상태에 대한 2회 자동 재시도(3초/7초 간격) 및 관광공사 DataLab fallback(`fetchLegacyWarmthFallback`) 자동 전환 정책을 구현했다. 클라이언트 캐시 TTL 60초 및 in-flight 중복 호출 방지를 적용하여 지도 UI, 마커, 카드의 기존 렌더링 형식을 그대로 유지한 채 전국 모든 지역의 데이터를 고르게 지원하도록 개선했다.
- API 장애 상태 정책(API Outage / Failure State Policy)을 구현했다. Render 절전 복귀 중(`SERVER_WAKING`, HTTP 503 + 빈 본문 또는 `x-render-routing: hibernate-wake-error`), 백엔드 503 장애(`SERVICE_UNAVAILABLE`), 일반 서버 오류(`SERVER_ERROR`, HTTP 500), 429(`RATE_LIMITED`)를 분류하고 표준 사용자 메시지 및 지연/재시도 정책(`API_RETRY_POLICIES`)을 적용했다.
- 소리마루 지도는 화면 진입 시 지역 그룹과 첫 요약 목록을 각각 한 번 읽고, 이후 스크롤·휠·터치 동작에서 선택한 그룹의 실제 지역 코드와 cursor로 추가 목록을 조회한다. 짧거나 빈 목록도 자동 추가 요청 없이 휠·터치로 이어 볼 수 있다. 늦은 응답이 다른 지역 목록을 덮어쓰지 않으며 조회 실패를 0건으로 표시하지 않는다. 지도 카드 클릭에서만 상세 조회·재생을 시작하고 기존 지도·카드 배치를 유지했다.
- 소리마루 목록·상세·지역 조회를 백엔드 전용 저장소로 분리했다. 목록은 페이지당 20건을 단일 요청으로 받아 cursor를 전달하고, 상세는 선택한 이야기만 조회한다. 같은 목록·상세 요청은 브라우저 탭 메모리에서 공유하며 실패와 잘못된 응답은 호출자에게 전달한다. 두 번째 무한 레일은 이미 받은 summary만 로컬에서 반복해 애니메이션이나 순환으로 추가 요청하지 않는다.

- GitHub Actions에서 빌드를 수행하는 모든 workflow가 저장소 설정의 `NEXT_PUBLIC_API_BASE_URL`을 주입하도록 통일해 Spring API base URL이 CI와 production Vercel build에 전달되도록 했다.
- 수결첩 HTTP 어댑터가 API 1.3 카탈로그 구조를 검증하도록 보강했다. API 환경변수가 없는 CI에서 generic mock 응답을 카탈로그로 오인해 `/stamps` 사전 렌더링이 실패하던 문제를 막고, 잘못된 응답은 기존 오류 상태로 처리한다.
- 한옥 수결첩을 서버 API 계약 1.3으로 전환했다. 비회원 공개 수결 카탈로그, 로그인 회원의 개인 획득 상태, GPS·CSRF·멱등성 기반 현장 체크인과 다중 수결 애니메이션을 연결하고 검증되지 않은 localStorage 데모 도장을 제거했다.
- 탐방 랭킹의 하드코딩 데이터를 제거하고, 명시적으로 참여한 회원만 서버 생성 익명 별명으로 표시하는 공개 랭킹과 참여·철회 UI를 연결했다. 사용자 입력 닉네임과 OAuth 이름·회원 식별자는 표시하거나 로컬에 저장하지 않는다.
- 지도 온기 모드의 Map Heat와 방문 후기(VisitReview)를 독립 파이프라인으로 분리했다. 공개 후기의 중복 moderation 상태 필터를 제거하고 전국·지역·장소별 조회와 실제 작성 API를 연결했으며, 후기 실패가 Heat를 지우거나 Heat 실패가 후기를 지우지 않도록 했다. 후기 요청 공유 캐시로 중복 마운트의 네트워크 호출을 합치고, 전국 장소 조회의 canonical `placeId` 보존, Heat 응답만 사용하는 대표 명소, 현재 소리마루 목록 계약 기반 주변 이야기 조회를 함께 반영했다.
- 프론트엔드 Single Source of Truth 아키텍처 전환을 완료했다. 모든 데이터 처리 로직을 백엔드에 집중하고, 프론트엔드는 백엔드 API만 호출해 데이터를 표시하는 순수 UI 레이어로 변경했다.
  - 필터링 로직 완전 제거: 지역·카테고리·온기 등 모든 필터링을 백엔드로 이관
  - 클라이언트 캐싱 제거: localStorage, 메모리 캐시 모두 제거
  - 직접 API 호출 제거: TourAPI, Odii 모든 호출 백엔드 경유로 변경
  - API 키 노출 제거: 프론트엔드에서 API 키 완전 제거
  - 영향 모듈: Hanok Archive, Map, Sorimaru, TourAPI 클라이언트
- 단계적 클린 아키텍처 전환을 위한 공통 계층 경계와 import 방향 규칙을 정의했다.
- 한옥 아카이브의 지역·유형·배지·좌표·이미지 판별 규칙을 `domain/villageRules.ts` 하나로 통합하고, TourAPI 서비스·K-컬처 라우트·fallback 데이터가 이를 공유하도록 정리해 두 곳에 흩어져 있던 중복 로직을 제거했다.
- 한옥 아카이브 목록 조회의 TourAPI/백엔드 fetch를 `infrastructure/`로, 백엔드 우선·TourAPI 폴백 흐름 조합과 도메인 규칙 변환을 `application/fetchRealtimeHanoks.ts` 유스케이스로 분리했다. `HanokArchiveService`는 공개 인터페이스를 유지한 채 이 유스케이스를 내보내는 얇은 진입점이 됐다.
- 한옥 상세 조회도 같은 방식으로 `infrastructure/tourApiHanokDetailSource.ts`·`infrastructure/backendHanokDetailSource.ts`·`application/getHanokDetail.ts`로 분리하고, `HanokDetailService`를 얇은 진입점으로 축소했다.
- 혼잡도 점수를 여유 등급·안내 문구로 바꾸는 판정 로직을 `useHanokTranquility` 훅에서 `domain/tranquilityRules.ts` 순수 함수로 분리했다.
- K-컬처 스크린 한옥(`screenHanokService`)도 domain/data/infrastructure/application 계층으로 분리했다.
- TourAPI 카테고리 코드·"실시간 갱신 유형" 상수를 각각 인프라·도메인 계층으로 옮기고, 중복됐던 `lib/classify.mjs`와 그 계약 테스트를 제거했다.
- `domain/villageRules.ts`·`domain/tranquilityRules.ts`에 대한 전용 유닛 테스트를 추가했다.
- 소리마루의 스토리 매핑·키워드 매칭·거리 계산 순수 함수를 `sorimaruApi.ts`에서 `domain/sorimaruStoryRules.ts`로 분리하고 전용 유닛 테스트를 추가했다.
- 추적 소스·설정 파일의 불필요한 설명 주석을 제거하고, 컴파일러·린터·에디터 지시문과 실행용 shebang만 유지했다.
- 더 이상 사용하지 않는 이전 호스팅 서비스 관련 문서 안내를 제거했다.
- 카카오 로그인을 백엔드 신규 플로우(2026-09-21 가이드)에 맞춰 전면 갱신했다. FE는 카카오와 직접 통신하지 않는다 — 로그인 버튼은 브라우저를 `GET /auth/kakao/login?returnTo={현재 경로}`로 보내고, 백엔드가 code 교환·세션 쿠키(`__Host-onmaru-session`) 발급을 끝낸 뒤 `{returnTo}?auth=success|failed`로 돌려보내면 전역 `useAuthReturn` 핸들러가 복귀를 파싱한다. `NEXT_PUBLIC_KAKAO_CLIENT_ID`·`NEXT_PUBLIC_KAKAO_REDIRECT_URI`를 폐기했고, 개인 프로필을 localStorage에 캐시하던 로직을 제거해 로그인 판정을 오직 `GET /members/me`(200/401)로만 한다. 탈퇴 응답을 202 `{status:"DELETING"}`로, 프로필 필드를 `displayName`으로 갱신하고 로그인 시작 URL에 `explorationId`(게스트 탐색 승계) 파라미터를 지원한다.
- 로그인 흐름의 BE/FE 원인 판별 테스트를 구축했다. (1) 복귀 파싱·returnTo 결정·쿼리 정리 로직을 순수 함수(`features/auth/services/authReturn.ts`)로 추출해 13개 계약 테스트로 커버하고, (2) 세션 스토어(200=로그인·401=비로그인·자동 재시도 금지), kakaoAuth URL 빌더, memberApi 경로, privateState(localStorage 금지) 유닛 테스트를 추가해 auth 도메인 21개 테스트가 전부 통과한다. (3) `npm run probe:auth`로 실제 백엔드를 직접 검증하는 `scripts/probe-auth-flow.mjs`를 추가했다(CSRF 발급, 카카오 302, 비로그인 401 AUTH_REQUIRED, CSRF 로그아웃 4항목) — 프로브 통과+앱 실패면 FE 문제, 프로브 실패면 백엔드/환경 문제다. 배포 백엔드(onmaru-backend.onrender.com) 실측 4항목 전부 통과를 확인했다.
- README를 설치 안내 중심 문서에서 한옥 탐험 플랫폼의 서비스 목적, 핵심 사용자 경험, 화면별 역할, 데이터·협업 범위를 설명하는 외부 협업팀용 소개 문서로 개편했다.
- private submodule(`YRootLab/onmaru-core-ui`) 참조를 제거하고 `src/private/core-ui` 전체 코드를 이 저장소에 일반 파일로 직접 포함시켰다. `.gitmodules`·gitlink·`scripts/check-submodule.mjs`·`check:submodule`/`submodule:*` 스크립트와 CI(deploy.yml, playwright.yml)의 서브모듈 초기화 단계를 제거해 배포 시 private 저장소 접근이 더 이상 필요 없다. 원본 `onmaru-core-ui` 저장소는 아카이브로 유지한다.
- 홈 화면 API 재연동: 추천 코스·인기 소리·인기 지역을 `api/v1/home` 엔드포인트로 교체하고, 탐색 시작 요청을 `POST /api/journey-curator/explore` 호환 경로로 전환했다. (Closes #126)

- develop 최신 내역을 병합하며 `changelog.md`·`handoff.md`·Core UI submodule 충돌을 해소하고, Vercel Analytics·Speed Insights 의존성이 포함된 lockfile을 동기화했다.
- `HanokAtmosphereBackground` 고정 배경 레이어를 `z-index: -1`로 콘텐츠 뒤로 보냈다. 기존 `z-index: 0`에서는 불투명 배경이 정적 콘텐츠 위에 그려져, `VesselReveal`이 bloom되어 `transform`이 제거된 섹션(한옥 CTA 매니페스토 등)이 스크롤 리빌 직후 화면에서 사라지는 버그가 있었다.
- 매니페스토 CTA 섹션의 `exitThresholdRatio`를 0.9에서 기본값(0.67)으로 되돌렸다. 0.9에서는 접힘 경계가 뷰포트 하단 10% 지점이라 위로 스크롤해 CTA가 사라질 때 접히는 애니메이션이 화면에 보이지 않았고, 이제 다른 섹션과 동일하게 화면에 약 1/3이 남은 시점에 접히는(reversible reveal) 애니메이션이 보인다.
- 한옥도감과 지역별 한옥 스테이 카드 부모와 이미지 레이어의 배경을 일치시켜, 둥근 모서리에 부모 배경이 테두리처럼 비치던 합성 경계를 제거했다.
- 
- 소리마루와 한옥 지도에서 사진이 둥근 썸네일을 채우는 컨테이너에도 같은 배경 동기화 처리를 적용했다.
- 소리마루 “장면을 따라 걷는 소리” 편집형 레일 카드의 인라인 이미지가 남기던 하단 베이스라인 여백을 제거해 경계선을 없앴다.
- 소리마루 편집형 레일의 하단 정보 패널이 중복으로 둥근 모서리를 자르지 않도록 부모 카드만 최종 클리핑을 담당하게 해, 하단 좌우 모서리의 이중 경계를 제거했다.
- 소리마루 편집형 레일의 카드 바탕과 하단 패널을 같은 불투명 색으로 통일해, 페이지 배경이 하단 모서리에 섞이며 생기던 잔여 프린지를 제거했다.
- 소리마루 편집형 레일 카드의 그림자를 외곽선 제거 시 실수로 함께 지워진 원상태로 복원했다.

- 한옥 카드의 둥근 모서리 합성 경계 원인·해결·재발 방지 원칙을 `docs/reports/hanok-card-image-compositing-boundary.md`에 기록했다.
- 한옥 아카이브의 실제 7개 주요 섹션을 `VesselReveal` 경계로 통일하고, K-컬처 테마 섹션에도 소리마루와 동일한 스크롤 리빌 애니메이션을 적용했다.
- 구조 섹션과 매니페스토 내부의 중복 `whileInView` opacity 애니메이션을 제거해 섹션 제목·본문이 숨거나 다시 사라지는 현상을 막았다.
- 한옥 섹션 헤더를 콘텐츠 레이어 위에 고정해 K-컬처 섹션 제목이 배경·카드 합성 레이어에 가려지지 않도록 했고, 소리마루와 동일한 reversible reveal 동작을 사용한다.

- `스크린 속 한옥` 섹션의 진입 여백, 제목·필터·리스트 간격, Bento 카드 간격을 약 절반으로 압축했다.
- Vercel Git integration의 무인증 private submodule clone을 비활성화하고, `CORE_UI_READ_TOKEN`을 사용하는 GitHub Actions Vercel CLI 배포를 단일 배포 경로로 유지했다.
- 한옥 이야기의 처마 일조·7단계 조립 3D 모달을 문서 최상위 포털로 분리하고, 모바일 안전 영역과 동적 뷰포트 높이에 맞춰 표시했다.
- Vercel Analytics를 루트 레이아웃에 연결해 페이지 조회와 웹 분석 이벤트를 수집한다.
- Next.js·Vitest 및 전이 의존성을 보안 patch 버전으로 올려 의존성 감사 취약점을 모두 해결했다.
- Vitest/Vite의 YAML 2.x 의존성을 lockfile에 고정해 CI의 `npm ci` 설치가 일관되게 동작하도록 했다.
- Vercel CLI pull을 이전 성공 방식으로 되돌려 잘못 해석된 `VERCEL_ORG_ID` scope 때문에 발생하던 `User not found` 배포 실패를 제거했다.
- 홈 추천 코스, 인기 한옥 소리, 인기 지역을 백엔드 홈 API로 연동하고 기존 홈 목데이터 프록시를 제거했다.
- 인기 한옥 소리 원천이 `503 SERVICE_UNAVAILABLE`일 때 빈 재시도 UI를 표시한다.
- 여정 탐색 시작 요청이 백엔드 호환 경로와 CSRF·멱등성 요청 정책을 사용한다.
- 홈 데이터가 없거나 요청에 실패하면, 한옥 지붕 캐릭터와 섹션별 재시도 동작을 갖춘 안내 카드로 빈 화면을 대체한다.
- **소리마루 백엔드 우선 데이터 연동**:
  - `GET /api/v1/odii/stories` 목록과 각 상세 응답을 결합해 재생 URL·대본·좌표·콘텐츠 태그를 화면 모델로 전달.
  - 백엔드 요청 또는 상세 응답이 실패하면 기존 공공 Sorimaru API로 자동 폴백해 서비스 목록을 계속 제공.
  - 데이터 요청 중에는 기존 카드 크기의 스켈레톤을 유지하고, 요청 실패 시 경고 아이콘과 재시도 동작을 표시.
- Playwright E2E 테스트가 `E2E_PORT`로 3000~3007 등 실행 중인 개발 서버 포트를 선택하도록 하고 `test:e2e` 스크립트를 추가했다.

- **Microsoft Clarity 사용자 행동 분석 연동**:
  - `NEXT_PUBLIC_CLARITY_PROJECT_ID`가 설정된 환경에서 Clarity 세션 분석을 초기화.
  - 프로젝트 ID가 없으면 분석 스크립트를 로드하지 않아 로컬 개발 환경의 불필요한 수집을 방지.
- **Private core UI 서브모듈 운영 규칙 정비**:
  - `.gitmodules`가 SSH 기반 private `YRootLab/onmaru-core-ui`를 가리키도록 정정.
  - clone·배포 전 서브모듈 초기화와 Vercel CLI 배포 기준을 `AGENTS.md`에 명시.
  - Playwright CI도 recursive submodule checkout을 사용해 Core UI 의존 단위 테스트를 실행하도록 정정.
  - `CORE_UI_READ_TOKEN`으로 CI·배포에서 private submodule을 인증하고, 테스트·빌드 전 `check:submodule` 스크립트로 초기화 누락을 명확히 차단.
- **소리마루 진입 시 간헐적 자동재생 방지**:
  - 초기 URL 대상 이야기는 명시적으로 `autoPlay=true`가 전달된 경우에만 자동재생하도록 변경.
  - 페이지를 떠날 때 오디오를 일시정지하고 소스를 정리해 다음 진입 시 이전 재생 상태가 되살아나지 않도록 수정.
- **로그인 필수 저장 기능 가드**:
  - 비로그인 사용자가 장소/여정/소리/스크린 한옥의 좋아요·북마크를 누르면 저장되지 않고 `로그인해주세요.` 토스트가 표시되도록 통일.
  - 저장 기능의 UI 핸들러와 Zustand 저장소 양쪽에서 인증을 확인해 모든 클릭 경로를 차단.
- **Private Core UI 서브모듈 분리 및 AI / CI 자동화 체계 구축**:
  - 핵심 UI 컴포넌트(지도 온기/히트맵 및 소리마루 오디오/플레이어 등 34개 파일)를 비공개 서브모듈(`src/private/core-ui`, `onmaru-core-ui.git`)로 분리 및 이전.
  - Next.js `@/private/core-ui/*` alias 경로 연동 및 TypeScript 검증 완료.
  - `package.json`에 `submodule:init`, `submodule:update` 스크립트 추가.
  - `AGENTS.md` 및 `.agents/AGENTS.md`에 AI 어시스턴트용 Submodule 자동 초기화/동기화 규칙 추가.
  - GitHub Actions 배포 워크플로우(`deploy.yml`)에 Submodule recursive checkout 및 SSH Key 연동 구성.
- **스크린 속 한옥 (Issue #103) 백엔드 API 연동 및 Fallback 큐레이션 보강**:
  - `GET /api/v1/hanoks/screen-hanok` 엔드포인트 연동 서비스(`screenHanok.service.ts`), `useKCultureThemes` 훅, `KCultureThemeFeed` 카드 UI를 Issue #103 명세 계약에 맞게 정비.
  - 백엔드 실서버 미배포(404) 시에도 드라마/영화/K-POP 탭별로 풍부한 큐레이션이 노출되도록 명세 기반 표준 Fallback 데이터셋(7종)을 적용. 백엔드 배포 후에는 코드 수정 없이 실데이터가 우선 노출됨.
- **GitHub Labels 및 Issue Template 확장 및 정비**:
  - 온마루 프론트엔드 도메인 및 대중적인 FE 태그를 포함한 38종 GitHub Label 체계(Type, Domain, Scope, Priority, Status) 구축 및 동기화.
  - 사용자 경험 및 질문/제안 프로세스를 위한 GitHub Issue Template 4종(`ux_improvement.yml`, `inquiry_question.yml`, `bug_report.yml`, `feature_request.yml`) 및 `config.yml` 추가.
  - `next.config.ts`의 ESM 모듈 참조 및 `process.cwd()` 호환성 개선.

  - 상세 모달 최초 진입 시 상단 메타(제목 · 서브제목 · 핵심 해시태그)와 대본 내용 컴포넌트 전체가 순차적으로 부드럽게 slide-up & fade-in 되는 시네마틱 애니메이션 구현.
  - 대본 문단별 개별 분할 stagger 모션을 내용 컴포넌트 전체 덩어리 단위 모션으로 통합하여 시각적 안정성 및 자연스러운 전환감 제공.
  - 모달 내부에서 상단 탭(`현장 사진 뷰어` ↔ `전체 대본 모드`) 전환 시 매번 재실행되지 않고 즉시 온전한 상태를 유지하도록 세션 상태 관리 및 모달 재오픈 시 1회 애니메이션 자동 리셋 적용.
  - 현장 사진 뷰어 최상단 배치, 하단 실시간 대본 높이 확장, 대본 패널 배경/테두리 투명화 및 상하단 페이드 마스크 적용, 오디오 재생 인디케이터 바 65% 정돈.
- Enforced one-shot scroll reveal rules and reload protection across page sections via `VesselReveal`: sections entering from below bloom once (`0.96 -> 1.0`), stay bloomed when scrolling back upward without folding or replaying, render immediately in final state on page reload without layout shift, and disconnect observers upon reveal for zero CPU overhead.
- Documented scroll reveal rules and state machine in `src/shared/components/animation/README.md` and added unit test coverage in `vesselRevealState.test.ts`.
- Removed redundant inner component slide-up animations inside Sorimaru sections (`SorimaruAudioFeature.tsx`) to prevent double entrance animations with `VesselReveal`, while preserving self-contained staggered reveal on the interactive map constellation (`SoundConstellationSection.tsx`).
- Replaced liquid spring morphing (`layoutId`) across GNB and mobile bottom tabs (`Header.tsx`, `GlobalMobileTabs.tsx`) with a refined, solid glassmorphic capsule active indicator.
- Polished Sorimaru editorial rail and indicator bar padding to eliminate clipping and background box mismatches using pure alpha gradient masks.
- Restored the leading and trailing `linear-gradient` overlays on the Sorimaru Section 2 editorial rail (`SorimaruEditorialRail.tsx`) navigation buttons for both light and dark modes.
- Added new OnMaru app logo assets, switched the global header and map rail logo by light/dark theme, aligned the header theme picker under the right action group, restored the neutral gray VesselReveal border with proper Hanok section breathing room during scroll reveal, refreshed Sorimaru section 2 edge fades and shadow clearance to match the neutral page canvas, restored the section 3 map story list boundary with a thin no-shadow frame, and stabilized the map story section reveal animation.
- Added restrained reading-flow motion to Hanok data and history: one-shot growing distribution bars, synchronized count-up values, and centered paragraph focus inside the detail modal.
- Reserved the responsive “이달의 픽” footprint during hydration so the following Hanok distribution chart no longer appears briefly and shifts out of view.
- Kept the Hanok regional distribution chart visible when a degraded live TourAPI response omits regional data.
- Fixed Sorimaru’s initial listening data to load a playable themed story search. The upstream base list currently contains metadata-only rows, so audio-less entries are now excluded before they reach the player.
- Improved the Sorimaru expanded player: background scrolling now locks without a layout jump, touch overscroll stays inside the drawer, and Roadview uses a responsive 16:9 canvas with resize relayout and a motion-safe fallback image.
- The expanded Sorimaru player now pairs Roadview and playback controls with a scrollable synchronized transcript on desktop, then stacks them for mobile.
- Added a heart control to the expanded Sorimaru player and connected it to the persisted saved-sounds drawer.
- Added a Web Audio analyser-backed GSAP aura to the Sorimaru Roadview player, making playback energy visible without layout or paint-heavy animation.
- Added restrained GSAP parallax/reveal motion to the Sorimaru hero and staggered story-card entry motion.

- Added `docs/specs/TOFE_IMPLEMENTATION_STATUS.md` to make backend `toFE` implementation coverage, gaps, and refreshed BE spec needs visible to the FE team.
- Fixed the Onmaru landing header so light mode keeps the same white navigation surface as the other top-level pages.
- Replaced the header and map rail theme cycle button with an explicit `자동` / `라이트` / `다크` picker while preserving existing light navigation styling.
- Made `system` theme mode time-aware: it now resolves to light during local daytime and dark at night, while still preserving explicit user choices for light or dark.
- Added an environment contract guard for Odii/Sorimaru API keys: `.env.example` is now the tracked template, `.env.local` stays ignored, `npm run check:env` validates supported aliases, pre-push runs the same check locally, and GitHub Actions verifies the contract on PR/push.
- Re-mapped backend feature delta wiring to the existing product surfaces without changing established UI: home `/` journey search now uses the backend journey run path when a backend base URL is configured, `/discover` redirects to `/`, `/map` warmth mode keeps the existing "여행자들이 남긴 온기 이야기" UI while ingesting server VisitReview data through a Warmth adapter, map place cards use canonical saved-place actions with guest login intent, `/mypage` shows the monthly timeline, and logout/account deletion clears private client state.
- Added typed repositories for journey curator, VisitReview, saved resources, and member timeline backend APIs with focused contract tests.
- Added backend feature foundation modules for API error/cursor/CSRF handling, cookie/idempotency `apiRequest`, journey SSE run reduction, VisitReview validation and stale-response protection, saved place login intent, member timeline contracts, and the shared place-slip motion primitive.
- Added a frontend design spec for the backend feature delta covering `/discover` REST+SSE journey runs, `/map` VisitReview, shared canonical place saves, My Page monthly timeline, auth/CSRF/cache rules, neutral "place slip" motion, and performance verification requirements.
- **전국 한옥 수결첩 (手決帖) 스탬프 시스템 (`src/features/stamp`, `/stamps`)**:
  - 장소 상세 정보창(`PlaceDetail.tsx`)에서 "한옥 수결첩 방문 기록 / 인장 찍기" 기능 및 역동적인 전통 인주 도장 찍힘 연출 모달(`StampSealAnimation.tsx`) 구현.
  - 전국 8도 권역별 인터랙티브 SVG 지도 채색(`KoreaMapCanvas.tsx`), 스탬프 도감(`StampBook.tsx`, `StampCard.tsx`), 순례 랭킹 리더보드(`StampLeaderboard.tsx`).
  - Zustand persist 기반 로컬스토리지 영구 보관 및 사용자 계정 동기화.
  - 지도 좌측 네비게이션 레일(`MapNavRail.tsx`)에 [수결첩] 전용 바로가기 메뉴 추가.
- **지도 인터랙티브 효과**:
  - 마우스 커서 이동 시 은은한 금빛 잔상 트레일 (`MapCursorTrail.tsx`).
  - 마커 클릭 시 방사형 파동(Ripple Wave) 및 선택 핀 주변 은은한 동심원 Glow Ring 효과.
  - 수결첩에 기록된 방문 한옥 핀에 붉은 관인 체크 뱃지 표식 표시.
  - 온기 모드 시야를 방해하던 하단 파티클(뽀글거림) 레이어를 제거하여 단정한 지도 뷰 유지.
- **지도 축소 시 마커 뭉침 현상 개선 및 모드 토글 정제**:
  - `PIN_MAX_LEVEL = 6`으로 조정하여 축소 시(레벨 7 이상) 시·군·구 권역별 스마트 클러스터 캡슐(`om-cluster-pill`)로 자동 통합.
  - 뱃지 핀 배경을 불투명 화이트(`#ffffff`)로 변경하고, 주변으로 돌출되던 별무리와 화살표 꼬리를 정리하여 단정한 원형 토큰으로 개선.
  - 라이트 모드 모드 토글(`ModeToggle.tsx`)에서 짙은 블랙 필을 화이트 필로 변경하고, 온기 텍스트 옆 붉은 점 제거.

- **Map Page (`/map`)**: Added `/logo.png` to the Left Navigation Rail and implemented comprehensive Dark Mode support:
  - Replaced text cursive script brandmark in `MapNavRail.tsx` with high-resolution `/logo.png` symbol mark.
  - Added dedicated dark/light mode toggle button to the navigation rail, synchronized with `useOnmaruTheme()`.
  - Seamless dark theme support across all map UI:
    - KakaoMap night mode (`Canvas` moonlight filter) synchronized directly with the global dark theme.
    - Side navigation rail, list panel (`ListPanel.tsx`), search bar (`SearchBar.tsx`), mode toggle (`ModeToggle.tsx`), place list (`PlaceList.tsx`), place list item (`PlaceListItem.tsx`), detail panel (`DetailPanel.tsx`, `PlaceDetail.styles.ts`), popular ranking panel (`PopularPlacesPanel.tsx`), and mobile bottom sheet (`BottomSheet.tsx`).
    - Smart around feed, festival carousel, sorimaru spotlight, and live notice ticker banners.
    - Map control stack and research floating button.

- Implemented traditional Korean ambient background effects for Sorimaru and Hanok Maru:
  - **Sorimaru (`/sorimaru`)**: Added `[Eaves Droplet Ripple]` (concentric water ripple waves simulating raindrops falling from the hanok eaves) and `[Hanji Ink Wash Bleed]` (authentic soft Korean ink diffusion along the vertical hanji deckle edges).
  - **Hanok Maru (`/hanok`)**: Added `<HanokAtmosphereBackground />` featuring the authentic royal **Irworobongdo (日月五峰圖, Sun and Moon and the Five Peaks)** folding screen motif:
    - White Moon on the left and Red Sun on the right with subtle celestial pulse animations.
    - Five stylized mountain peaks (오봉) with traditional ink ridges.
    - Twin waterfalls (쌍폭포) cascading between peaks.
    - Swaying wave lines at the bottom and red pine trees (적송) flanking both sides.
    - 6-panel vertical folding screen creases with full dark mode (`[data-theme='dark']`) and mobile responsive support.
  - Full support for dark mode (`[data-theme='dark']`), responsive layouts, and `prefers-reduced-motion` accessibility.

- Fixed `JourneyAssemblyLoader` automatically popping up upon entering the home/OnMaru page (`/`). The AI journey loading modal and mini-game are now only activated when the user actually initiates a search via the "여정 탐색" button or selects a mood chip.

- Completely removed artificial horizontal hanji tear lines (`HanjiTearTransition` returns null, tags removed) to eliminate floating strip/dot artifacts and let sections breathe with negative space and smooth atmospheric backgrounds.
- Added authentic vertical hanji deckle edge frame to Hanok Maru (`/hanok`) via new shared Emotion component `<HanjiDeckleEdge />` (`src/shared/components/HanjiDeckleEdge`), unifying traditional aesthetic framing across both Sorimaru and Hanok Maru with full dark-mode and mobile support.
- Removed protruding horizontal deckle fiber needle lines (`LEFT_DECKLE_FIBERS`, `RIGHT_DECKLE_FIBERS`) and background window lattice grid pattern (`.thresholdShadow` and repeating-linear-gradients).
- Restored Section 2 ("장면을 따라 걷는 소리") horizontal gutters and aligned all section widths using `CenteredContainer` (`max-width: 72rem`, `padding: 0 1rem` to `2rem`).
- Implemented comprehensive, end-to-end Dark Mode (`[data-theme='dark']`) support across the entire Sorimaru experience:
  - Applied OnMaru dark tokens from `src/design-system/tokens.ts` (`surface.dark.app` `#1C1A17`, `surface.dark.surface` `#24211D`, `surface.dark.card` `#2D2924`, `meok[100]` `#fafafa`, `meok[400]` `#b0b8c1`).
  - Added full dark mode styles to `SorimaruBackgroundStage.module.css`: dark atmospheric canvas, translucent night-sky paper sheets, and dark hanji tear fringe boundaries.
  - Added dark mode support to GNB `Header.tsx` (backdrop glass, nav links, theme toggle button, login button, mobile menu panel) and `GlobalMobileTabs.tsx` so non-landing pages do not render a bright white header capsule in dark mode.
  - Added dark mode styles to `SorimaruAutoSliceRail` (hero typography, play circle, now-playing text) and the Section 2 study variants (`Section2UiImprovements`, `StudyPrimitives`, `CompactPosterVariant`, `EditorialCaptionVariant`, `LandscapeCardVariant`, `OverlayInfoVariant`).
  - Supported dark surfaces and typography across all subcomponents: `SorimaruAtmosphereBackground`, `SorimaruEditorialRail`, `SoundConstellationSection`, `StoryCarousel`, `CategoryTagFilter`, `SorimaruArchiveBrowse`, `SorimaruArchiveMetaBar`, `LocalMiniPlayer`, `SavedSoundDrawer`, `SorimaruQuestionAssistant`, and `SorimaruFooterCTA`.
- Migrated all of Sorimaru (`src/features/sorimaru-audio`) to Emotion CSS and unified color styling with design system tokens (`src/design-system/tokens.ts`):
  - Converted all 26 components in `src/features/sorimaru-audio/components/` and `src/features/sorimaru-audio/section2-study/` to semantic Emotion styled components.
  - Purged all Tailwind CSS classes, `--tw-*` CSS variables, and `@tailwind` directives from `globals.css` and the entire codebase.
  - Deleted `tailwind.config.ts`, and removed `tailwindcss` plugin/dependency from `postcss.config.mjs` and `package.json`.
  - Preserved 100% of custom audio controls, script synchronization, SVG interactive constellation map, 3D Z-translate perspective stages, and floating vinyl disc animations.

- Fixed leftover `react-icons/io5` and `Io*` references after the Lucide migration so `/odii` can compile and respond again in dev.

- Implemented OnMaru Admin Web Console (`/admin` suite) for Spring Boot backend readiness with complete mock datasets and dual-mode API client (`src/lib/api/client.ts`):
  - **Issue #52 (Foundation & Auth)**: Dual-mode API client (`apiGet`, `apiPost`, `apiPatch`, `apiDelete`), JWT refresh interceptor, RBAC `useAdminAuth` hook (`ADMIN`, `EDITOR`, `USER`).
  - **Issue #53 (Layout & Reusable UI System)**: 240px `AdminSidebar` with active indicators & badges, 60px blurred `AdminHeader`, `DataTable` with pagination and selection, `StatCard`, `StatusBadge`, `ConfirmDialog`, `Pagination`, `EmptyState`, `TableSkeleton`, and `Toast`.
  - **Issue #54 (Dashboard & Reviews)**: `/admin` KPI overview (today's warmth, pending reports, new signups, total users) with manual pipeline rebuild modal, and `/admin/reviews` with multi-filter bar, sticky batch action bar, and 400px slide-in detail drawer.
  - **Issue #55 (Reports & Curation)**: `/admin/reports` card-based moderation view with quote block, report status tabs, and destructive confirm dialogs; `/admin/curation` inline-editing table for Hanok villages (17), stays (172), and routes (41) with badge popovers, inclusion switches, unsaved orange indicators, and rebuild triggers.
  - **Issue #56 (Users, Pipeline & Login)**: `/admin/users` RBAC user management with role change guards and reason-mandatory suspension modal; `/admin/data` pipeline monitor with quota gauges, 20 failure logs, JSON export, and live progress simulator; and `/admin/login` card-based authentication with quick dev login helpers.

- Fixed the /map bottom navigation "jump": Header now stays mounted on /map and its mobile tab bar crossfades between the global tabs and map-specific tabs from the same fixed shell, instead of hard-swapping two differently-positioned components.
- Added a desktop /map entrance choreography: the GNB flips away (3D rotateX, calendar-page style) while the left navigation rail slides in simultaneously, the floating list/detail panel springs in next, and the top category chip bar rises in last — timing centralized in `mapEntranceTiming.ts`.
- Redesigned `MapNavRail` (desktop left rail) as a slim floating glass capsule (60px wide, 14px inset, `border-radius: 22px`, backdrop blur) matching the GNB capsule's visual language, replacing the old 68px flush opaque sidebar; removed the redundant chevron/dropdown on its 지도 item.
- Repositioned and resized the /map category chip bar (`MapChips`) to align with the GNB's position/height (`HEADER_HEIGHT`) and shrank the individual chip pills for a slimmer profile.

- Standardized the entire icon system across 60+ components to rounded React library icons (`react-icons/io5` Ionicons 5 outline & round series, and `react-icons/ri` Remix Icons for 5-tier sentiment ratings). Completely purged all non-react-library icons, raw SVG polygons, and raw unicode symbols (`➔`, `←`, `›`, `▲`, `▼`, `×`, `✕`) for cross-app visual harmony.
- Replaced legacy multi-colored raw SVG strings in `PlaceMarkers` (`CATEGORY_STYLES`), `WarmthLayer`, and `WarmthNotesLayer` with 1:1 matching rounded `react-icons/io5` SVGs (`IoStorefrontOutline`, `IoBookOutline`, `IoHomeOutline`, `IoRestaurantOutline`, `IoCafeOutline`, `IoSparklesOutline`, `IoCalendarOutline`, `IoBagHandleOutline`). All map label pins (`.om-pin`), circular badge pins (`.om-badge-pin`), cluster pills (`.om-cluster-pill`), and warmth overlays now perfectly match the top floating category chips in style, roundness, and category color.
- Redesigned top navigation bar with a Mindtrip-inspired floating capsule pill (`border-radius: 9999px`) architecture, layered backdrop blur (`HeaderBackdrop`), and clean pill-shaped hover micro-interactions replacing rigid underline animations.
- Removed upward Y-shift animation (`translateY(-1px)`) on navigation hover, ensuring stable, zero-motion typography where only the subtle 3% background tint and font color smoothly transition.
- Simplified the `지도` navigation item from a 2-item dropdown menu (`정보지도`/`온기지도`) into a direct, clean `NavLink`, eliminating visual clutter in GNB and mobile menu.
- Slimmed down navigation bar height to 46px (from 56px) with compact padding, 24px logo, 13px link typography, and 30px CTA button for an ultra-sleek, lightweight Mindtrip silhouette.
- Refined navigation hover background to a soft, airy feather-light gray (`rgba(0, 0, 0, 0.03)` / `rgba(255, 255, 255, 0.07)`) for higher transparency and subtlety.
- Unified the Login CTA button to a consistent black tone (`rgba(28, 26, 23, 0.94)` / `rgba(20, 18, 16, 0.95)` with `#ffffff` text and refined borders) matching the Hanok Archive (한옥도감) aesthetic across all pages.
- Enhanced white/light mode surface adaptation with neutral frosted glass (`rgba(255, 255, 255, 0.88)` + 16px blur) and preserved scroll-direction hide/reveal thresholds (`320ms cubic-bezier(0.16, 1, 0.3, 1)`).
- Implemented AI Journey Curator (`/discover`) with interactive Knowledge Graph, Bento Grid (Map route, Hanok 3D, ODII audio, real-time Warmth), and natural language/mood search.
- Added global GNB and mobile menu navigation link (`✨ 여정 탐색`) for the Journey Curator.
- Redesigned Map `ModeToggle` with a Silicon Valley capsule form factor, semantic iconography (`Landmark` & `Flame`), live warmth pulse, and zero-shadow/zero-border aesthetic.
- Updated `WarmthFeed` 14-region carousel with clean flat chips and smooth gradient/backdrop-blur masks on navigation chevrons.
- Fixed hovered marker z-index in `PlaceMarkers` and updated `warmthRepo` 14-province mapping.
- Fixed build parsing error in `odiiNetwork.ts` by removing dangling code block and properly exporting `odiiNetworkClient`.

- Configured project initial harness files (`CLINE.md`, `project-roadmap.md`, `CONTRIBUTING.md`) and enriched `AGENTS.md` with work tracking & issue-first guidelines.
- Installed client-side Git Flow pre-push hook (`.githooks/pre-push`, `scripts/install_git_hooks.sh`) blocking accidental direct pushes to `develop`, `main`, and `release/*`.
- Fixed syntax error and export in `odiiNetwork.ts`, resolved test runner config for Vitest/Playwright, and refined `OdiiEditorialRail` card index badge size/positioning.
- Standardized `VesselReveal` morph width across `/hanok` to `w-full` with nested `max-w-6xl` padding containers, preventing edge clipping during scroll morphing.
- Updated `/hanok` grid layout to a 4-column desktop layout (`repeat(4, 1fr)`) and optimized `VillageCard` font sizes, badges, and padding proportions.
- Restored `PolaroidCard` frame `box-shadow` styling and converted Odii API network error handling to gracefully suppress Next.js dev overlay error popups.
- Aligned the Odii scene title and editorial rail to one shared content boundary and applied the existing Vessel reveal behavior to all major Hanok archive sections.
- Restored the Hanok Kakao map by accepting either local Kakao key name and pinned the active Hanok route's document canvas, layout gutters, and deferred map surface to white.
- Made `/hanok` render immediately from a non-empty snapshot and refresh TourAPI data after hydration, preventing the external 10-second timeout from blocking navigation; changed only the page canvas/background to white.
- Prevented first-entry Odii scroll contention by waiting until the Sound Constellation actually enters the viewport and by giving its SVG paths complete initial Motion values.
- Restored reversible Odii vessel reveals: unseen sections bloom while scrolling down, fold through the lower boundary while scrolling up, and do not replay from a shrunken state after reload.
- Reduced `/odii` and `/hanok` server HTML by incrementally flushing Emotion styles instead of repeating accumulated CSS.
- Added one-shot viewport activation for the Odii sound map and Hanok Kakao map while preserving their existing frames, UI, and motion.
- Isolated Odii endpoint resolution and raw response decoding behind an injectable normalized transport adapter.
- Consolidated Odii hero/archive loading and batched carousel scroll measurements.
- Added deterministic cleanup for Hanok map listeners, overlays, markers, clusters, and timers, plus memoized archive filtering and a deferred detail modal bundle.
- Refined Odii sound-map scrolling, list layout, image fallbacks, and neutral loading surfaces.
- Optimized traditional hanok map markers (rest-state static with hover burst animation, yellow color tokens) and fixed zoom/viewport place loss on API failures.
- Hardened Odii audio guide API proxy with a 6-second timeout and fail-safe fallback payload to prevent developer console error overlays during public portal downtime.
- Added shared multi-agent project guidance and Git Flow policy.
- Reworked the Odii archive into a paginated two-column story browser with an optional current-page place grouping view.
- Added a source-grounded natural-language Odii assistant UI and server proxy contract for a future RAG/LangGraph backend.
- Added ADR-0002 for story-first archive behavior and ADR-0003 for the cited RAG/LangGraph architecture.

## [Unreleased] 

- 수결첩 화면의 전용 상단 메뉴바를 없애고 `수결첩`·`여행 플래너`(`/planner`)·`여행과 활동`을 전역 헤더, 지도 메뉴, 모바일 하단 탭에서 이동하게 했다.
### Changed 
- 정보지도 viewport 요청이 2초 이상 지속될 때만 `지도 장소를 업데이트하고 있어요`를 표시하도록 지연해 빠른 요청의 안내 깜빡임을 제거했다. 오류 안내는 기존처럼 즉시 표시한다.
- 정보지도의 다른 카테고리·지역 결과에 `지도 홈으로 가기`를 추가하고 원시 지역 breadcrumb를 제거했다. 복귀하면 한옥 전국 화면과 함께 이탈 전 목록 스크롤, 지도 중심, 줌을 데스크톱·모바일별로 복원한다.
- 정보지도 장소 선택 마커에서 클릭 리플·스프링 바운스·반복 글로우를 제거하고 색상 전환만 유지했다. 선택 배경은 테마와 무관한 검정 고정값 대신 라이트 모드 연회색, 다크 모드 소프트 차콜을 사용한다.
- 정보지도에서 장소를 선택하면 전체 캔버스가 아니라 목록·상세 패널을 제외한 실제 노출 지도 영역의 중앙에 마커가 오도록 포커스 이동을 조정했다. 모바일에서는 기존 중앙 이동을 유지한다.
- 지도 정보모드의 운영 viewport 계약을 객체형 `servedBbox`와 nullable `snapshotId`에 맞춰 이동 시 전역 페이지 오류를 제거했다. 지도 요청은 현재 viewport당 최대 60개 집계만 받으며, 줌 집계가 비정상적으로 비거나 요청이 실패해도 마지막 정상 마커를 유지한다. 최초 Kakao SDK 네트워크 오류는 한 번 자동 복구하고, 정보 패널에는 축제·소리마루·추천 한옥 콘텐츠를 canonical cursor 목록과 함께 복원했다.
- 지역별 한옥 스테이의 단방향 `다른 스테이 보기`를 7개 숙소 단위의 이전·다음 페이지네이션으로 교체했다. 지역 필터 우측 결과 수는 `전국 N곳` 또는 선택 지역 기준으로 즉시 갱신하고, 이전 버튼·현재 페이지·다음 버튼은 카드 아래 중앙에 하나의 pagination control로 묶었다. 예약 CTA는 가로 여백을 유지하면서 세로 패딩만 줄여 숙소 상세 버튼과 높이를 맞췄고, hover 상태에서도 글자와 아이콘의 흰색 대비가 유지되도록 했다.
- 한옥마루 인트로 제목을 공통 섹션 제목의 글자 크기·그라디언트 위계에 맞추고, `지금 한옥`은 브랜드 주황색으로, 기록 문구는 중립 회색으로 정리했다.
- 전국 한옥 도감 Spotlight의 라이트 모드 중심광·외곽광 범위를 넓히고 이미지 질감을 흐리던 backdrop blur를 제거해 더 자연스러운 확산광으로 조정했다. 다크 모드 광원은 기존 크기를 유지한다.
- 소리마루 `장면을 따라 걷는 소리` 카드 레일의 좌·우 탐색 화살표를 복구하고, 각 클릭이 이야기를 정확히 한 칸씩 이동하도록 회귀 테스트를 추가했다.
- 지도 온기 모드에서 방문량 기반 Map Heat와 사용자 VisitReview를 완전히 분리했다. 공개 후기 응답의 비공개 moderation `status` 필터와 후기/장소 기반 Heat fallback을 제거하고, 서버 지역 코드·장소별 전용 조회·실제 후기 작성 POST(CSRF/멱등성)를 연결했다.
- 지도 인기 장소 카드에서 이미지 요청이 실패해도 빈 썸네일을 남기지 않고, 58px placeholder로 전환하도록 보완했다.
- 홈 `이번 주 추천 코스` 카드에서 placeholder보다 실제 이미지를 뒤에 렌더링해 TourAPI 썸네일이 가려지지 않도록 수정하고, 공백 URL 및 이미지 요청 실패 시에는 placeholder를 유지하도록 했다.
- Split long Odii narration text into timed sentence cues and present it as
  numbered listening segments, with only the active sentence at full opacity.
- Redesigned the expanded Odii player around one readable, scrollable
  transcript panel with a restrained dark lamp header, centered active
  sentence tracking, 60% inactive sentence opacity, direct sentence seeks,
  content tags, and dimension-stable transcript loading skeletons.
- Removed empty and duplicate Hanok detail tags, normalized both galleries, and assigned distinct AnimatePresence keys to the detail and lightbox overlays so opening a photo no longer triggers duplicate React key warnings.
- Fixed horizontal clipping in the Hanok AI story panel by wrapping the complete result in a forced single-column grid, constraining every content boundary, and rendering sources as multiline full-width rows.
- Prevented address-only Hanok summaries from appearing as AI history, merged verified snapshot descriptions into address-only live list records, delayed Gemini context until TourAPI detail resolution, and updated the grounded-search model candidates to the current Gemini 3.x Flash models.
- Fixed the global theme toggle hydration mismatch by deferring browser-only preference, time, and viewport state until after the server-matching first render, adding a server snapshot guard to the header UI, and preserving the pre-hydration `data-theme` paint.
- Added a source-grounded AI story panel to Hanok Dogam details, with history summaries, timelines, on-site observation points, public source links, neutral loading states, request cancellation, and a non-hallucinatory TourAPI fallback; repaired both Hanok detail modals to call the existing TourAPI detail endpoint instead of the removed `/api/village/:id` route.
- Migrated all icons in the project to lucide-react. Removed react-icons dependency. (Resolves #60, #61, #62, #63, #64)
- Replaced emoji usages in data files (e.g. curatedJourneys.ts) with lucide-react components.
- 지도 카테고리 칩의 mask 기반 edge fade를 제거해 그림자 잘림을 막고, PR #66 이전의 둥근 pill 크기와 stagger pop-in 동작을 복원했다.
- 전국 한옥 도감 페이지네이션 버튼이 다크 테마 배경에 묻히지 않도록 버튼 배경과 테두리 대비를 강화함.
- 마지막 매니페스토 섹션이 화면 하단에 남아 있을 때 reveal 경계 밖으로 조기 접히지 않도록 종료 경계를 조정함.
- 매니페스토가 자체 여백을 가진 섹션인데 바깥 컨테이너 여백이 중복 적용되던 구조를 제거해 콘텐츠 위치를 안정화함.
- 2026-09-23: #184·#185 오디오 지역 그룹/인기 소리 API 연결, 재생 기록·찜 영속화, 실제 응답 크기에 맞춘 인기 소리 로딩 스켈레톤 개선.
- 2026-09-23: 홈 인기 소리와 소리마루 지도 지역 그룹을 실제 백엔드 응답에 연결.
- 2026-09-23: 추천 코스 캐러셀 버튼 레이어 및 상세 카드 스켈레톤 개선.
# 2026-10-05

- 정보지도 레벨 1~5의 개별 장소를 카테고리 아이콘·장소명 마커로, 레벨 6~11의 집계를 이름·개수 배지로 표시한다. 숫자가 클수록 배지와 여백을 완만하게 키우고 장소 호버 미리보기는 차분한 페이드로 표시한다.
- 받아 둔 장소 좌표와 집계 오버레이를 재사용해 지도 이동 중 마커가 불필요하게 재생성되지 않도록 했다. 지도 마커 선택은 상세 뷰를 열되 목록을 자동 스크롤하거나 다른 마커를 흐리지 않는다.
- 지도 목 응답과 개발 미리보기를 제거하고 Spring 장소 목록·뷰포트 API만 사용한다. 운영 응답의 `displayCategory`, 집계 `id`, 빈 집계 이름을 UI 데이터 형식으로 변환한다.

- 관리자 사용자·후기·신고·검수 큐·큐레이션 목록 API의 `totalCount`를 FE 커서 응답에 반영했다. (#297)
- 관리자 목록 하단에서 필터 기준 전체 결과 수, 현재 표시 범위, 현재/전체 페이지를 확인할 수 있도록 커서 페이지네이션을 개선했다. (#297)

## 2026-12-04 로그인 복귀 수정

- 언어 접두사가 있는 인증 화면에서 카카오 로그인 시 홈으로 복귀하도록 수정. BE Issue YRootLab/OnMaru-backend#934.
- 인증 복귀 테스트 13개, 프로덕션 빌드 통과.

# 2026-12-07

- AI 여정 홈 검색창의 글자 크기와 추천 태그 간격을 조정했습니다.
- 여정 대기 장면에서 온이가 한옥 골목과 전통시장 사이를 걷고 살피도록 분리 애니메이션을 적용하고, 질문 전송 직후 중복 전송을 막았습니다.

# 2026-12-30

- 데스크톱 내비게이션, 모바일 메뉴, 하단 탭에 수결첩 링크를 복구했습니다. `/stamps`에서도 공통 헤더가 유지됩니다. 데스크톱 내비게이션과 모바일 메뉴에서 플래너 경로로 이동할 수 있습니다.

- 운영 API 기반 여행 플래너 경로를 추가했습니다. 기존 여행 조회, 장소 검색, 방문 미리 보기와 확정, 일정 revision 기반 갱신을 지원합니다.

- FE-1008: Added an administrator-only travel planner status panel to the admin dashboard. It shows server health, database sample time, queue metrics, and process counters, and pauses polling in hidden tabs.

## Planner error recovery compatibility

- Updated the planner route error boundary to use the retry callback documented by Next.js 16.4.6.

- GitHub Actions에서 작업 ID 9개를 영문으로 변경해 워크플로 7개의 실행 전 오류를 수정하고 한국어 표시 이름을 유지했습니다.

- 2026-12-30 플래너 연결 상태·재시도와 읽기 전용 안내, 장소 직접 입력, 모달 초점 복귀, 지도 버튼 터치 영역을 개선했습니다.

- 같은 날짜 릴리즈를 재사용하고 GitHub Actions 실행 요약에 링크를 표시합니다.

- 내 플랜에서 카카오맵으로 지점별 주소를 확인하고 좌표와 함께 장소를 선택할 수 있도록 개선.

- 지도에서 장소 선택 시 카카오 지도 좌표를 올바르게 읽어 상세 패널 옆으로 지도가 이동하도록 수정했습니다.

- 기능별 공개 경계와 검토 절차를 docs/architecture에 기록하고 아키텍처 검사 실행 단계를 추가했습니다.

- 방문 후기 API·상태 구현과 한옥 상세 모달을 통합하고 공통 HTTP 진입점 사용을 확대했습니다. 인증 및 지도 순환 의존성 세 그룹을 해소하고 사용하지 않는 직접 의존성 다섯 개를 정리했습니다.

- AI 여행 대화와 추천, 플래너, 수결첩, 마이페이지, 지도, 소리마루, 헤더를 기능별 화면·훅·규칙으로 분리했습니다. 모바일 지도 패널 준비 상태와 마이페이지·소리마루 화면을 비교할 수 있게 검사를 확장했습니다.

## Phase 4 성능과 사용성

홈 대화 모듈을 지연 로드하고 채팅 입력의 반복 계산과 중복 조회를 줄였다. 모바일 지도 재시도와 인장 상세 키보드 복귀를 수정하고 Lighthouse 및 브라우저 회귀 검사를 추가했다.

## Phase 5 기능 경계

기능별 계약과 의존성 주입을 적용하고 앱 헤더와 지도 사전 로딩을 앱 셸로 옮겼다. 37개 공개 진입점은 이름을 명시한 내부 모듈 재내보내기만 허용하고 기존 의존성 위반 예외 목록은 비웠다.

- 2026-12-30: Preserve selected account planner in the URL on open/create; remove stale creation parameters and clear selection on exit. Verified production tab-offline recovery to WebSocket 101.
- 2026-12-31: 장소 추가 창에 최근 검색어 재사용·개별/전체 삭제를 추가했다. 기록은 회원별 현재 탭에 저장하고 로그아웃 시 제거한다. 긴 숙소명과 방문 시각의 겹침도 수정했다. 실제 두 계정으로 서울 1박 2일 8개 방문 저장과 오프라인 중 상대 수정 후 자동 복구를 검증했다.

- #729 · 마이페이지에 함께한 날·다음 선물의 남은 일수와 진행도를 연결하고, 발자취 지도는 지역별 획득 인장 수에 따른 농도와 작은 지역 선택을 사용한다. 주요 탭과 마이페이지 내부 기록 로딩을 목적지 스켈레톤으로 전환한다.
