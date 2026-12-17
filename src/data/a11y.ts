// 웹 접근성(KWCAG 2.2) 규칙·공공 모드 제한·KRDS 컴포넌트 대응표
// 웹 접근성(KWCAG 2.2 · WCAG 2.2 AA)과 KRDS 규칙 데이터 (제안서 6장).
// Record 타입이라 컴포넌트·인터랙션이 늘면 여기 규칙이 없을 때 tsc가 실패한다.
import { ComponentType, InteractionType, KrdsImpl, KrdsLevel } from '../types/spec';

// §0-1 공통 접근성 전제. 공공 모드와 상관없이 모든 프롬프트에 넣는다 (6.3 ①)
export const A11Y_BASELINE: string[] = [
  '`<html lang="ko">`, 페이지마다 고유한 `<title>`, 제목(h1~h3) 순서를 건너뛰지 말 것',
  '본문 바로가기(건너뛰기) 링크를 첫 초점 위치에 둘 것',
  '글자와 배경 명도 대비 4.5:1 이상(큰 글자·아이콘·입력창 테두리 3:1 이상)',
  '모든 기능은 키보드로 조작 가능하게 하고, 초점 표시(:focus-visible)를 지우지 말 것',
  '클릭·터치 대상은 최소 24×24px',
  '의미 있는 이미지는 alt 제공, 장식 이미지는 alt=""',
  '입력창마다 `<label>` 연결, 오류는 색이 아닌 문구로 알리고 해결 방법을 안내할 것',
  '5초 넘게 자동으로 움직이는 콘텐츠에는 정지 버튼, 초당 3회 넘는 번쩍임 금지',
  '움직임 줄이기 설정(prefers-reduced-motion) 시 모든 애니메이션 비활성화',
  '확대 200%에서도 내용이 잘리거나 겹치지 않을 것',
];

// 컴포넌트별 접근성 규칙 (6.3 ②). 프롬프트의 컴포넌트 줄 아래에 붙는다
export const COMPONENT_A11Y: Record<ComponentType, string> = {
  tabs: 'role="tablist"/"tab"/"tabpanel", 좌우 화살표로 탭 이동, 선택 탭에 aria-selected="true"',
  accordion: '제목은 `<button>`, aria-expanded·aria-controls로 패널과 연결',
  modal: 'role="dialog", aria-modal="true", 제목을 aria-labelledby로 연결, 열리면 첫 요소로 초점 이동, 안에서 초점 순환, ESC로 닫기, 닫히면 연 버튼으로 초점 복귀',
  drawer: 'role="dialog", aria-modal="true", 열리면 첫 요소로 초점 이동, 안에서 초점 순환, ESC로 닫기, 닫히면 연 버튼으로 초점 복귀',
  dropdown: '여는 버튼에 aria-expanded, 목록은 role="menu" 또는 "listbox", 위아래 화살표로 이동, 호버로 열리는 메뉴도 키보드(Enter·Space)로 열릴 것',
  tooltip: '초점을 받아도 표시, ESC로 닫기, 필수 정보는 툴팁에만 두지 말 것',
  toast: 'role="status"(오류는 role="alert"), 자동 닫힘 시간 안에 읽을 수 있게, 마우스를 올리거나 초점이 있으면 닫힘 타이머를 멈출 것',
  snackbar: 'role="status", 액션 버튼은 키보드로 도달 가능, 액션이 있으면 자동으로 닫지 않거나 충분한 시간(최소 10초)을 줄 것',
  carousel: '정지·재생 버튼, 이전·다음 버튼에 이름(aria-label), 자동 재생은 초점이 들어오거나 마우스를 올리면 멈출 것, 현재 장 번호를 알릴 것',
  skeleton: '로딩 영역에 aria-busy="true", 화면낭독기에 "불러오는 중" 안내, 다 불러오면 aria-busy 해제',
  'text-input': '`<label for>` 연결, 필수 표시는 글자로도("필수"), 도움말·오류 문구는 aria-describedby로 연결, 오류 시 aria-invalid="true"',
  radio: '그룹은 `<fieldset>`·`<legend>`, 각 선택지에 라벨 연결, 화살표 키로 선택 이동',
  checkbox: '각 항목에 라벨 연결, 여러 개면 `<fieldset>`·`<legend>`, 전체 선택 칸은 일부 선택 시 aria-checked="mixed"',
  toggle: 'role="switch"와 aria-checked, 라벨 연결, 켜짐·꺼짐을 색이 아닌 글자·모양으로도 구분',
  'select-box': '네이티브 `<select>`를 우선 사용, `<label>` 연결',
  combobox: 'role="combobox", aria-expanded, 후보 목록 role="listbox", 위아래 화살표로 선택·Enter로 확정, 후보 개수 변화를 aria-live로 알릴 것',
  slider: '네이티브 `<input type="range">` 우선, 직접 만들면 role="slider"·aria-valuemin/max/now, 화살표 키로 조절, 현재 값을 글자로도 표시',
  breadcrumb: '`<nav aria-label="경로">`, 현재 위치에 aria-current="page"',
  pagination: '`<nav aria-label="페이지">`, 현재 페이지에 aria-current="page", 이전·다음 버튼에 이름',
  'infinite-scroll': '"더 보기" 버튼 대안 제공(키보드 사용자가 푸터에 도달 가능해야 함), 새로 불러온 개수를 aria-live로 알릴 것',
  'bottom-nav': '`<nav aria-label>`, 아이콘에 글자 라벨 또는 aria-label, 현재 메뉴에 aria-current',
  hamburger: '버튼에 aria-label("메뉴 열기")·aria-expanded·aria-controls, 열린 메뉴 안에서 ESC로 닫기',
  fab: '버튼에 동작을 설명하는 이름(aria-label), 본문 내용을 가리지 않을 것',
  spinner: 'role="status"와 숨김 글자 "불러오는 중", 처리 영역에 aria-busy="true"',
  'progress-bar': '`<progress>` 또는 role="progressbar"·aria-valuenow, 진행률을 글자로도 표시',
  badge: '숫자·상태 의미를 글자로도 전달(예: "새 알림 3건"), 삭제 가능한 칩은 삭제 버튼에 이름',
  alert: '오류·경고는 role="alert", 정보는 role="status", 종류를 색이 아닌 아이콘·글자로도 구분',
  'empty-state': '안내 문구는 일반 텍스트로, 장식 그림은 alt=""',
  'data-table': '`<table>`·`<caption>`·`<th scope>` 사용, 정렬 열에 aria-sort, 행 선택 체크박스에 라벨',
  divider: '장식이면 화면낭독기에서 숨김(aria-hidden 또는 role="presentation"), 의미가 있으면 `<hr>`',
  button: '`<button>` 사용(이동이면 `<a>`), 아이콘만 있으면 aria-label, 초점 표시 유지, 로딩 중에는 aria-busy와 "처리 중" 안내, 비활성은 이유를 글자로 알릴 것',
  popover: '여는 버튼에 aria-expanded·aria-controls, 안에 입력이 있으면 열릴 때 초점 이동, ESC로 닫고 연 버튼으로 초점 복귀',
  'command-palette': 'role="dialog"와 aria-modal, 검색칸은 role="combobox", 결과는 role="listbox", 위아래 화살표·Enter로 실행, ESC로 닫고 초점 복귀, 단축키 외에 버튼으로도 열 것',
  'coach-mark': '말풍선은 role="dialog", 단계 번호(예: 2/3)를 글자로 표시, 건너뛰기·닫기 버튼을 키보드로 도달 가능, ESC로 닫기, 다시 볼 수 있는 길 제공',
  'date-picker': '직접 입력(예: YYYY-MM-DD)을 함께 허용, 달력은 화살표 키로 날짜 이동, 오늘·선택 날짜를 색이 아닌 글자(aria-current, aria-selected)로도 표시, 형식 안내를 라벨에 둘 것',
  'file-upload': '실제 `<input type="file">`에 라벨 연결, 끌어 놓기 영역은 클릭·키보드로도 파일 선택 가능, 허용 형식·크기를 글자로 안내, 업로드 결과·오류를 aria-live로 알릴 것',
  segmented: 'role="radiogroup"(또는 tablist), 화살표 키로 이동, 선택된 항목에 aria-checked, 선택을 색이 아닌 모양·글자로도 구분',
  rating: '라디오 그룹으로 구현(각 별에 "5점 중 3점" 같은 이름), 화살표 키로 조절, 보기 전용이면 "평점 4.5점" 글자로 제공',
  stepper: '`<ol>` 목록으로 순서 제공, 현재 단계에 aria-current="step", 완료·오류 상태를 색이 아닌 아이콘·글자로도 표시',
  'mega-menu': '`<nav>` 안 버튼에 aria-expanded, Enter·Space로 열고 ESC로 닫기, Tab으로 패널 안 링크를 차례로 이동, 호버로 여는 경우에도 키보드로 열 수 있을 것',
  toc: '`<nav aria-label="목차">`, 지금 읽는 제목에 aria-current="true", 링크를 누르면 해당 제목으로 초점 이동',
  'language-switcher': '버튼 이름에 현재 선택 표시(예: "언어: 한국어"), 각 언어 이름은 그 언어로 쓰고 lang 속성 지정, 테마는 시스템 설정(prefers-color-scheme)을 기본으로',
  list: '`<ul>`/`<ol>` 목록 구조 사용, 항목 전체가 링크면 링크 하나로, 항목 안 버튼에는 무엇을 하는지 이름(예: "홍길동 삭제")',
  timeline: '`<ol>` 시간 순서 목록, 날짜는 `<time datetime>`, 현재 항목을 색이 아닌 글자로도 표시',
  avatar: '사진에 사람 이름 alt(이름이 옆에 글자로 있으면 alt=""), 접속 상태 점은 글자로도 전달, 겹친 +N은 "외 N명"으로 읽히게',
  stat: '값과 증감을 글자로 전달(예: "12% 증가"), 증감을 색·화살표만으로 표시하지 말 것, 그래프는 장식이면 aria-hidden',
  'code-block': '`<pre><code>` 사용, 가로 스크롤 영역은 키보드로 초점 가능(tabindex="0"), 복사 버튼에 이름과 "복사됨" 결과 안내',
  video: '자막(captions) 제공, 컨트롤은 키보드로 조작 가능, 자동 재생은 음소거와 정지 버튼 필수, 내용 요약·대본 링크 제공',
  chart: '그래프 요약을 글자로 제공(예: "3월이 가장 높음"), 같은 데이터를 표로 보기 대안, 계열을 색만이 아닌 모양·라벨로 구분, 색각 이상 안전 팔레트',
  map: '지도 iframe에 title, 주소·찾아오는 길을 지도 밖 글자로 함께 제공, 지도 안에 키보드 초점이 갇히지 않게',
  'before-after': '손잡이는 role="slider"와 aria-valuenow(%), 화살표 키로 조절, 두 이미지 각각에 대체 텍스트',
};

// 인터랙션별 접근성 규칙. 공공 모드가 아니어도 출력한다
export const INTERACTION_A11Y: Record<InteractionType, string> = {
  hover: '같은 강조를 키보드 초점(:focus-visible)에도 줄 것',
  'scroll-reveal': '움직임 줄이기 시 처음부터 보이게, 등장 전에도 화면낭독기가 내용을 읽을 수 있게',
  stagger: '움직임 줄이기 시 시간차 없이 한 번에 표시',
  'smooth-transition': '움직임 줄이기 시 전환 시간 0',
  glassmorphism: '반투명 배경 위 글자 대비 4.5:1 이상 유지',
  parallax: '움직임 줄이기 시 시차 이동 정지',
  'scroll-snap': '키보드(화살표·Page Down)로도 다음 위치로 이동 가능',
  'micro-interaction': '상태 변화는 움직임 외에 글자·aria 속성으로도 전달',
  ripple: '물결은 장식이므로 초점 표시를 대신하지 말 것, 움직임 줄이기 시 생략',
  shake: '오류 내용은 흔들림 외에 글자(aria-describedby·aria-invalid)로 알릴 것, 움직임 줄이기 시 생략',
  spotlight: '같은 강조를 키보드 초점에도 줄 것, 빛 효과 위에서도 글자 대비 4.5:1 유지',
  'drag-sort': '끌기 없이도 순서를 바꿀 대안(위·아래 이동 버튼 또는 키보드) 필수, 바뀐 순서를 aria-live로 알릴 것',
  swipe: '밀기 없이도 같은 동작을 할 버튼 제공, 삭제는 실행 취소 기회 제공',
  hotspot: '점마다 이름 있는 버튼(예: "손잡이 설명 열기"), 키보드로 열고 ESC로 닫기, 깜빡임은 초당 3회 이하',
  'zoom-lens': '확대가 필요한 정보는 확대 이미지 보기(라이트박스) 버튼으로도 제공, 터치·키보드 대안',
  'ambient-gradient': '배경 위 글자 대비 4.5:1 유지, 5초 넘게 움직이면 정지 방법 제공, 움직임 줄이기 시 정지',
  slide: '움직임 줄이기 시 이동 없이 표시',
  scale: '움직임 줄이기 시 크기 변화 없이 표시',
  easing: '움직임 줄이기 시 적용 안 함',
  spring: '움직임 줄이기 시 튕김 없이 바로 안착',
  bounce: '반복이 5초를 넘으면 정지 버튼, 움직임 줄이기 시 정지',
  loop: '5초 넘게 반복되면 정지 버튼, 움직임 줄이기 시 정지',
  typewriter: '완성된 문장을 화면낭독기에 먼저 제공(aria-label 또는 숨김 글자), 애니메이션 글자는 aria-hidden',
  'text-scramble': '완성된 문장을 화면낭독기에 먼저 제공, 뒤섞이는 글자는 aria-hidden',
  'split-text': '나눈 글자 조각은 aria-hidden, 원문 전체를 aria-label로 제공',
  'count-up': '최종 숫자를 화면낭독기에 먼저 제공, 움직임 줄이기 시 바로 최종값 표시',
  'line-drawing': '장식이면 aria-hidden, 움직임 줄이기 시 완성된 모양으로 표시',
  morphing: '바뀐 뒤의 의미를 글자로도 제공, 움직임 줄이기 시 변형 생략',
  marquee: '정지 버튼 필수, 흐르는 글자는 정지 상태에서도 전부 읽을 수 있게',
  'motion-path': '움직임 줄이기 시 경로 이동 생략',
  'page-transition': '전환 뒤 새 화면의 제목으로 초점 이동, 움직임 줄이기 시 전환 효과 생략',
  'shared-element': '움직임 줄이기 시 이어 이동 생략',
  'pin-scrollytelling': '키보드·스크롤 없이도 모든 단계 내용에 도달할 대안(목록·버튼) 필수',
  'horizontal-scroll': '키보드·스크롤 없이도 모든 내용에 도달할 대안(이전·다음 버튼 또는 세로 목록) 필수',
  'magnetic-button': '버튼 위치가 움직여도 클릭·초점 영역은 그대로, 움직임 줄이기 시 끔',
  'custom-cursor': '기본 커서와 초점 표시를 가리지 말 것, 터치·키보드 사용자에게 영향 없게',
  'tilt-3d': '움직임 줄이기 시 끔, 기울어져도 글자 판독 가능',
  confetti: '번쩍임 금지, 움직임 줄이기 시 생략, 성공 사실은 글자로 알릴 것',
  'sticky-stack': '쌓인 카드가 초점 요소를 가리지 말 것(WCAG 2.4.11), 움직임 줄이기 시 일반 세로 목록',
  'scroll-progress': '진행 막대는 장식이면 aria-hidden, 단계 번호는 글자로도 제공',
  'smooth-scroll': '브라우저 기본 스크롤·키보드(Page Down·Space·Home/End)를 가로채지 말 것, 움직임 줄이기 시 끔',
  preloader: '로딩을 길게 끌지 말 것(콘텐츠 준비되면 즉시 공개), role="status"로 "불러오는 중" 안내, 움직임 줄이기 시 애니메이션 생략',
};

// 공공 모드에서 제한하는 인터랙션 (6.3 ③). 값은 프롬프트에 덧붙는 처리 문구
export const PUBLIC_RESTRICTED: Partial<Record<InteractionType, string>> = {
  parallax: '정지 버튼 필수, 움직임 줄이기 시 정지',
  loop: '정지 버튼 필수, 움직임 줄이기 시 정지',
  marquee: '정지 버튼 필수, 움직임 줄이기 시 정지',
  bounce: '정지 버튼 필수, 움직임 줄이기 시 정지',
  typewriter: '완성된 문장을 화면낭독기에 먼저 제공(aria-label)',
  'text-scramble': '완성된 문장을 화면낭독기에 먼저 제공(aria-label)',
  'split-text': '완성된 문장을 화면낭독기에 먼저 제공(aria-label)',
  'count-up': '완성된 숫자를 화면낭독기에 먼저 제공(aria-label)',
  'horizontal-scroll': '키보드·스크롤 없이도 모든 내용에 도달할 대안 필수',
  'pin-scrollytelling': '키보드·스크롤 없이도 모든 내용에 도달할 대안 필수',
  confetti: '번쩍임 금지, 움직임 줄이기 시 생략',
  glassmorphism: '반투명 배경 위 글자 대비 4.5:1 확인',
  'custom-cursor': '공공 모드 기본 끔 — 꼭 필요할 때만 사용',
  'magnetic-button': '공공 모드 기본 끔 — 꼭 필요할 때만 사용',
  'tilt-3d': '공공 모드 기본 끔 — 꼭 필요할 때만 사용',
  'smooth-scroll': '기본 스크롤을 바꾸지 말 것 권장 — 키보드·보조기기 스크롤을 가로채지 않게',
  'ambient-gradient': '정지 버튼 필수, 움직임 줄이기 시 정지, 글자 대비 4.5:1 확인',
  'drag-sort': '끌기 없이 순서를 바꾸는 버튼 필수',
  swipe: '밀기 없이 같은 동작을 하는 버튼 필수',
  preloader: '로딩 화면 최소화 — 콘텐츠 준비되면 즉시 표시',
};

// 공공 모드를 켜면 문서에서 빼는 인터랙션 ("기본적으로 끔")
export const PUBLIC_OFF_BY_DEFAULT: InteractionType[] = ['custom-cursor', 'magnetic-button', 'tilt-3d'];

// 컴포저 컴포넌트 → KRDS 컴포넌트 대응 (6.4 ③). null = KRDS 미수록.
// 대응 근거: KRDS-uiux/krds-uiux 저장소 resources/scss/component/ 목록
export const KRDS_COMPONENT: Record<ComponentType, string | null> = {
  tabs: '탭(Tab)',
  accordion: '아코디언(Accordion)',
  modal: '모달(Modal)',
  drawer: null,
  dropdown: '드롭다운(Dropdown)',
  tooltip: '툴팁(Tooltip)',
  toast: null,
  snackbar: null,
  carousel: '캐러셀(Carousel)',
  skeleton: null,
  'text-input': '텍스트 입력(Input)',
  radio: '라디오 버튼(Form check)',
  checkbox: '체크박스(Form check)',
  toggle: '스위치(Switch)',
  'select-box': '셀렉트(Select)',
  combobox: null,
  slider: null,
  breadcrumb: '브레드크럼(Breadcrumb)',
  pagination: '페이지네이션(Pagination)',
  'infinite-scroll': null,
  'bottom-nav': null,
  hamburger: '메인 메뉴(Main menu) 모바일형',
  fab: null,
  spinner: '스피너(Spinner)',
  'progress-bar': null,
  badge: '배지·태그(Badge·Tag)',
  alert: '긴급 공지(Critical alerts)',
  'empty-state': null,
  'data-table': '표(Table)',
  divider: null,
  button: '버튼(Button)',
  popover: '맥락 도움말(Contextual help)',
  'command-palette': null,
  'coach-mark': '코치마크(Coach mark)',
  'date-picker': '달력(Calendar)',
  'file-upload': '파일 업로드(File upload)',
  segmented: null,
  rating: null,
  stepper: '단계 표시기(Step indicator)',
  'mega-menu': '메인 메뉴(Main menu)',
  toc: '콘텐츠 내 탐색(In-page navigation)',
  'language-switcher': '언어 변경(Language switcher)',
  list: '구조화 목록(Structured list)',
  timeline: null,
  avatar: null,
  stat: null,
  'code-block': null,
  video: null,
  chart: null,
  map: null,
  'before-after': null,
};

export const KRDS_LEVELS: Record<KrdsLevel, { label: string; line: string }> = {
  required: { label: '필수', line: 'KRDS 필수 항목은 반드시 따를 것' },
  recommended: { label: '권장', line: 'KRDS 필수 항목은 반드시, 권장 항목은 가능한 한 따를 것' },
  optimal: { label: '최적', line: 'KRDS 필수·권장 항목은 반드시, 최적 항목도 가능한 한 따를 것' },
};

// 6.4 ②
export const KRDS_IMPLS: Record<KrdsImpl, { label: string; line: string }> = {
  kit: {
    label: 'KRDS HTML 키트',
    line: 'KRDS HTML 키트(github.com/KRDS-uiux/krds-uiux)의 CSS·JS와 컴포넌트 마크업을 그대로 쓸 것',
  },
  framework: {
    label: 'KRDS React·Vue 컴포넌트',
    line: '사용하는 프레임워크(React·Vue)용 KRDS 컴포넌트를 우선 사용하고, 없는 것만 직접 구현할 것',
  },
  tokens: {
    label: '토큰만 적용',
    line: '색·글꼴·간격·모서리는 KRDS 토큰(CSS 변수, §5)으로 적용하고 컴포넌트는 직접 구현할 것',
  },
};

// 공공형 헤더·푸터 필수 요소 (6.4 ④)
export const PUBLIC_HEADER_ITEMS =
  '헤더 위: 공식 전자정부 누리집 표시 배너, 본문 바로가기 링크 / 헤더: 기관 로고·명칭, 통합검색, 글자 크기 조절·고대비 보기 설정';
export const PUBLIC_FOOTER_ITEMS =
  '기관 주소·연락처, 개인정보처리방침(강조 표시), 저작권 정책, 웹 접근성 안내';

// 이미지 영역으로 보는 이름 (대체 텍스트 검사용)
export const IMAGE_SLOT_PATTERN = /이미지|사진|미디어|썸네일|일러스트|그림|로고|배너 이미지|갤러리/;
