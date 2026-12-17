// 기준폭 설정과 레이아웃·컴포넌트·인터랙션 카탈로그
import {
  Breakpoint,
  ComponentType,
  GridRect,
  InteractionType,
  LayoutType,
} from '../types/spec';

export const BREAKPOINT_CONFIG: Record<
  Breakpoint,
  { label: string; width: number; description: string }
> = {
  desktop: { label: '데스크톱', width: 1280, description: '1280px' },
  tablet: { label: '태블릿', width: 768, description: '768px' },
  mobile: { label: '모바일', width: 375, description: '375px' },
};

// 화면 크기 버튼. 1920·1024는 데스크톱 배치를 그대로 쓰고 캔버스 폭만 바꿈. frameWidth = 실제 폭 × 0.84(앱 화면에 맞춘 축소)
export const VIEW_WIDTHS: { width: number; bp: Breakpoint; label: string; frameWidth: string }[] = [
  { width: 1920, bp: 'desktop', label: '와이드', frameWidth: '1620px' },
  { width: 1280, bp: 'desktop', label: '데스크톱', frameWidth: '1080px' },
  { width: 1024, bp: 'desktop', label: '소형 데스크톱', frameWidth: '864px' },
  { width: 768, bp: 'tablet', label: '태블릿', frameWidth: '768px' },
  { width: 375, bp: 'mobile', label: '모바일', frameWidth: '375px' },
];

export interface LayoutMeta {
  type: LayoutType;
  name: string;
  description: string;
  defaultLabel: string;
  defaultOptions: Record<string, unknown>;
  createDefaultSlots: () => Array<{ name: string; desktop: GridRect; tablet?: GridRect; mobile?: GridRect; hidden?: Partial<Record<Breakpoint, boolean>> }>;
}

export const LAYOUT_CATALOG: LayoutMeta[] = [
  {
    type: 'sticky-header',
    name: '스티키 헤더',
    description: '상단 고정 내비게이션 바',
    defaultLabel: '상단 메뉴',
    defaultOptions: {
      height: 72,
      shrinkOnScroll: true,
      shrinkHeight: 56,
      transparentToOpaque: false,
      publicType: false, // 공공형: 정부 누리집 배너·본문 바로가기·통합검색·글자 크기·고대비 (KRDS)
    },
    createDefaultSlots: () => [
      { name: '로고', desktop: { x: 0, y: 0, w: 3, h: 1 }, tablet: { x: 0, y: 0, w: 4, h: 1 }, mobile: { x: 0, y: 0, w: 6, h: 1 } },
      { name: '내비게이션', desktop: { x: 3, y: 0, w: 6, h: 1 }, tablet: { x: 4, y: 0, w: 5, h: 1 }, mobile: { x: 0, y: 1, w: 12, h: 1 }, hidden: { mobile: true } },
      { name: '액션', desktop: { x: 9, y: 0, w: 3, h: 1 }, tablet: { x: 9, y: 0, w: 3, h: 1 }, mobile: { x: 6, y: 0, w: 6, h: 1 } },
    ],
  },
  {
    type: 'hero',
    name: '히어로 섹션',
    description: '메인 헤드라인·CTA·미디어 영역',
    defaultLabel: '히어로',
    defaultOptions: {
      heightMode: 'fixed', // 'full' | 'fixed' | 'compact'
      align: 'left', // 'center' | 'left'
      mediaPosition: 'right', // 'right' | 'bottom' | 'background' | 'none'
    },
    createDefaultSlots: () => [
      { name: '헤드라인', desktop: { x: 0, y: 0, w: 6, h: 1 } },
      { name: '서브카피', desktop: { x: 0, y: 1, w: 6, h: 1 } },
      { name: 'CTA', desktop: { x: 0, y: 2, w: 6, h: 1 } },
      { name: '미디어', desktop: { x: 6, y: 0, w: 6, h: 3 } },
    ],
  },
  {
    type: 'single',
    name: '단일 섹션',
    description: '제목과 본문 한 덩어리 구역',
    defaultLabel: '단일 섹션',
    defaultOptions: {
      maxWidth: '960px', // 'full' | '960px' | '720px'
      align: 'left', // 'left' | 'center'
      showTitle: true,
    },
    createDefaultSlots: () => [
      { name: '제목', desktop: { x: 0, y: 0, w: 12, h: 1 } },
      { name: '본문', desktop: { x: 0, y: 1, w: 12, h: 3 } },
    ],
  },
  {
    type: 'card',
    name: '카드 레이아웃',
    description: '2~6열 반복 카드 그리드',
    defaultLabel: '카드 목록',
    defaultOptions: {
      columnsDesktop: 3,
      columnsTablet: 2,
      columnsMobile: 1,
      gap: 16,
      aspectRatio: 'auto', // 'auto' | '1:1' | '4:3' | '16:9'
    },
    createDefaultSlots: () => [
      { name: '카드 1', desktop: { x: 0, y: 0, w: 4, h: 2 } },
      { name: '카드 2', desktop: { x: 4, y: 0, w: 4, h: 2 } },
      { name: '카드 3', desktop: { x: 8, y: 0, w: 4, h: 2 } },
    ],
  },
  {
    type: 'bento',
    name: '벤토 그리드',
    description: '크기가 다른 5개 비대칭 셀',
    defaultLabel: '벤토 그리드',
    defaultOptions: {
      gap: 16,
      borderRadius: 16,
    },
    createDefaultSlots: () => [
      { name: '핵심 셀 1 (2×2)', desktop: { x: 0, y: 0, w: 6, h: 2 } },
      { name: '셀 2 (1×1)', desktop: { x: 6, y: 0, w: 3, h: 1 } },
      { name: '셀 3 (1×1)', desktop: { x: 9, y: 0, w: 3, h: 1 } },
      { name: '셀 4 (2×1)', desktop: { x: 6, y: 1, w: 6, h: 1 } },
      { name: '셀 5 (2×1)', desktop: { x: 0, y: 2, w: 12, h: 1 } },
    ],
  },
  {
    type: 'sidebar',
    name: '사이드바 레이아웃',
    description: '사이드바(3) + 본문(9) 구조',
    defaultLabel: '사이드바 본문',
    defaultOptions: {
      position: 'left', // 'left' | 'right'
      stickyInSection: true,
      mobileDrawer: true,
    },
    createDefaultSlots: () => [
      { name: '사이드바', desktop: { x: 0, y: 0, w: 3, h: 4 }, tablet: { x: 0, y: 0, w: 4, h: 4 }, mobile: { x: 0, y: 0, w: 12, h: 2 }, hidden: { mobile: true } },
      { name: '본문', desktop: { x: 3, y: 0, w: 9, h: 4 }, tablet: { x: 4, y: 0, w: 8, h: 4 }, mobile: { x: 0, y: 0, w: 12, h: 4 } },
    ],
  },
  {
    type: 'split',
    name: '스플릿 레이아웃',
    description: '좌·우 2분할 레이아웃',
    defaultLabel: '스플릿 섹션',
    defaultOptions: {
      ratio: '5:5', // '5:5' | '4:6' | '3:7'
      mobileStackOrder: 'left-first', // 'left-first' | 'right-first'
    },
    createDefaultSlots: () => [
      { name: '좌측 영역', desktop: { x: 0, y: 0, w: 6, h: 3 } },
      { name: '우측 영역', desktop: { x: 6, y: 0, w: 6, h: 3 } },
    ],
  },
  {
    type: 'footer',
    name: '푸터',
    description: '페이지 하단 링크 묶음·저작권',
    defaultLabel: '푸터',
    defaultOptions: {
      linkGroupCount: 4,
      showBottomBar: true,
      mobileLayout: 'accordion', // '1col' | '2col' | 'accordion'
      publicType: false, // 공공형: 기관 주소·연락처·개인정보처리방침·저작권·웹 접근성 안내 (KRDS)
    },
    createDefaultSlots: () => [
      { name: '링크 묶음 1', desktop: { x: 0, y: 0, w: 3, h: 2 } },
      { name: '링크 묶음 2', desktop: { x: 3, y: 0, w: 3, h: 2 } },
      { name: '링크 묶음 3', desktop: { x: 6, y: 0, w: 3, h: 2 } },
      { name: '링크 묶음 4', desktop: { x: 9, y: 0, w: 3, h: 2 } },
      { name: '하단 줄', desktop: { x: 0, y: 2, w: 12, h: 1 } },
    ],
  },
];

export const LAYOUT_MAP = Object.fromEntries(
  LAYOUT_CATALOG.map((item) => [item.type, item])
) as Record<LayoutType, LayoutMeta>;

export type ComponentCategory = 'component' | 'input' | 'navigation' | 'feedback' | 'media';

// 사이드바 카테고리 표시 순서와 이름 (모두 2단계 소속)
export const COMPONENT_CATEGORIES: { key: ComponentCategory; label: string }[] = [
  { key: 'component', label: '컴포넌트' },
  { key: 'input', label: '입력' },
  { key: 'navigation', label: '내비게이션' },
  { key: 'feedback', label: '피드백·데이터' },
  { key: 'media', label: '미디어' },
];

// 오른쪽 패널 옵션 칸 정의. 이 목록이 있으면 패널과 프롬프트가 자동으로 그림·출력함
// select의 값은 화면에 보이는 한국어 그대로 저장한다(프롬프트에 그대로 출력)
export type OptionField =
  | { key: string; label: string; kind: 'number'; min?: number; max?: number }
  | { key: string; label: string; kind: 'text' }
  | { key: string; label: string; kind: 'select'; choices: string[] }
  | { key: string; label: string; kind: 'checkbox' };

export interface ComponentMeta {
  type: ComponentType;
  category: ComponentCategory;
  name: string;
  description: string;
  requiresTrigger: boolean;
  defaultOptions: Record<string, unknown>;
  fields?: OptionField[];
}

const num = (key: string, label: string, min?: number, max?: number): OptionField => ({ key, label, kind: 'number', min, max });
const txt = (key: string, label: string): OptionField => ({ key, label, kind: 'text' });
const sel = (key: string, label: string, choices: string[]): OptionField => ({ key, label, kind: 'select', choices });
const chk = (key: string, label: string): OptionField => ({ key, label, kind: 'checkbox' });

// 새 컴포넌트 정의 헬퍼: 옵션 칸과 기본값을 한 곳에 적음
const comp = (
  type: ComponentType,
  category: ComponentCategory,
  name: string,
  description: string,
  fields: Array<[OptionField, unknown]>
): ComponentMeta => ({
  type,
  category,
  name,
  description,
  requiresTrigger: false,
  fields: fields.map(([f]) => f),
  defaultOptions: Object.fromEntries(fields.map(([f, v]) => [f.key, v])),
});

export const COMPONENT_CATALOG: ComponentMeta[] = [
  {
    type: 'tabs',
    name: 'Tabs',
    description: '탭 전환 컨테이너',
    category: 'component',
    requiresTrigger: false,
    defaultOptions: {
      tabCount: 3,
      tabNames: '탭 1, 탭 2, 탭 3',
      orientation: 'horizontal', // 'horizontal' | 'vertical'
      mobileFallback: 'accordion', // 'none' | 'dropdown' | 'accordion'
    },
  },
  {
    type: 'accordion',
    name: 'Accordion',
    description: '접고 펼치는 목록',
    category: 'component',
    requiresTrigger: false,
    defaultOptions: {
      itemCount: 4,
      singleOpen: true,
      defaultOpenIndex: 1,
    },
  },
  {
    type: 'modal',
    name: 'Modal',
    description: '화면 중앙 팝업 대화상자',
    category: 'component',
    requiresTrigger: true,
    defaultOptions: {
      trigger: '',
      openMethod: 'button', // 'button' | 'auto' | 'exit-intent'
      size: 'md', // 'sm' | 'md' | 'lg' | 'full'
      closeOnBackdrop: true,
      closeOnEsc: true,
    },
  },
  {
    type: 'drawer',
    name: 'Drawer',
    description: '가장자리에서 나오는 서랍 패널(오프캔버스)',
    category: 'component',
    requiresTrigger: true,
    defaultOptions: {
      trigger: '',
      direction: 'right', // 'left' | 'right' | 'bottom'
      width: '320px',
      dimBackdrop: true,
      openStyle: '위에 덮기',
    },
    fields: [sel('openStyle', '열리는 방식', ['위에 덮기', '본문 밀어내기(오프캔버스)'])],
  },
  {
    type: 'dropdown',
    name: 'Dropdown',
    description: '선택 목록 팝오버',
    category: 'component',
    requiresTrigger: false,
    defaultOptions: {
      openMethod: 'click', // 'click' | 'hover'
      itemCount: 5,
      searchable: false,
    },
  },
  {
    type: 'tooltip',
    name: 'Tooltip',
    description: '짧은 보조 설명 말풍선',
    category: 'component',
    requiresTrigger: false,
    defaultOptions: {
      placement: 'top', // 'top' | 'bottom' | 'left' | 'right'
      delayMs: 200,
    },
  },
  {
    type: 'toast',
    name: 'Toast',
    description: '모서리에 잠깐 뜨는 알림',
    category: 'component',
    requiresTrigger: true,
    defaultOptions: {
      trigger: '',
      position: 'top-right', // 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left'
      durationMs: 3000,
      variant: 'info', // 'success' | 'error' | 'info'
    },
  },
  {
    type: 'snackbar',
    name: 'Snackbar',
    description: '하단 액션 포함 알림 바',
    category: 'component',
    requiresTrigger: true,
    defaultOptions: {
      trigger: '',
      position: 'bottom-center', // 'bottom-center' | 'bottom-left'
      hasAction: true,
      actionLabel: '실행 취소',
      durationMs: 4000,
    },
  },
  {
    type: 'carousel',
    name: 'Carousel',
    description: '가로 슬라이드 목록',
    category: 'component',
    requiresTrigger: false,
    defaultOptions: {
      visibleDesktop: 3,
      visibleTablet: 2,
      visibleMobile: 1,
      autoplay: false,
      pauseButton: false, // 자동 재생 정지·재생 버튼 (KWCAG 2.2.2)
      showArrows: true,
      showDots: true,
      infinite: true,
    },
  },
  {
    type: 'skeleton',
    name: 'Skeleton Loading',
    description: '로딩 중 자리 표시자',
    category: 'component',
    requiresTrigger: false,
    defaultOptions: {
      shape: 'card', // 'text' | 'card' | 'image' | 'table-row'
      lines: 3,
      shimmer: true,
    },
  },
  comp('button', 'component', 'Button', '누르면 동작하는 기본 버튼(주요·보조·위험 등)', [
    [txt('label', '버튼 글자'), '시작하기'],
    [sel('variant', '종류', ['주요(채움)', '보조(외곽선)', '텍스트', '위험(삭제 등)']), '주요(채움)'],
    [sel('size', '크기', ['작게', '보통', '크게']), '보통'],
    [sel('icon', '아이콘', ['없음', '글자 앞', '글자 뒤', '아이콘만']), '없음'],
    [chk('loadingState', '누른 뒤 로딩 상태 표시(너비 고정)'), false],
  ]),
  {
    ...comp('popover', 'component', 'Popover', '버튼 옆에 뜨는 작은 정보·폼 상자(툴팁보다 큼)', [
      [sel('placement', '위치', ['위', '아래', '왼쪽', '오른쪽']), '아래'],
      [sel('content', '내용', ['정보 글', '작은 입력 폼', '사용자 카드']), '정보 글'],
      [chk('closeOnOutside', '바깥 클릭 시 닫기'), true],
    ]),
    requiresTrigger: true,
  },
  {
    ...comp('command-palette', 'component', 'Command Palette (⌘K)', '단축키로 여는 검색·명령 실행 창', [
      [txt('shortcut', '여는 단축키'), 'Ctrl+K / ⌘K'],
      [txt('placeholder', '플레이스홀더'), '무엇을 찾으시나요?'],
      [chk('recent', '최근 항목 표시'), true],
      [chk('groups', '결과를 종류별로 묶기'), true],
    ]),
    requiresTrigger: true,
  },
  comp('coach-mark', 'component', 'Coach Mark / 온보딩 투어', '처음 방문자에게 기능을 단계별로 짚어 주는 말풍선', [
    [num('steps', '단계 수', 1, 10), 3],
    [chk('spotlight', '대상 강조(주변 어둡게)'), true],
    [chk('skip', '건너뛰기 버튼'), true],
    [sel('showWhen', '보여 줄 때', ['첫 방문 1회', '도움말 버튼을 누를 때']), '첫 방문 1회'],
  ]),
  // 입력
  comp('text-input', 'input', 'Text Input', '글자를 입력하는 칸(플레이스홀더 포함)', [
    [sel('inputType', '입력 종류', ['텍스트', '이메일', '비밀번호', '숫자', '검색', '여러 줄']), '텍스트'],
    [txt('label', '라벨'), '이름'],
    [txt('placeholder', '플레이스홀더'), '예: 홍길동'],
    [chk('required', '필수 입력'), false],
  ]),
  comp('radio', 'input', 'Radio Button', '여러 옵션 중 하나만 고르는 버튼', [
    [txt('choices', '선택지 (쉼표 구분)'), '옵션 1, 옵션 2, 옵션 3'],
    [sel('direction', '배치', ['세로', '가로']), '세로'],
    [num('defaultIndex', '처음 선택 번호(0=없음)', 0, 20), 1],
  ]),
  comp('checkbox', 'input', 'Checkbox', '여러 개 고르거나 켜고 끄는 선택 칸', [
    [txt('items', '항목 (쉼표 구분)'), '약관에 동의합니다'],
    [chk('selectAll', '전체 선택 칸 포함'), false],
    [chk('required', '필수 체크'), false],
  ]),
  comp('toggle', 'input', 'Toggle Switch', '설정을 바로 켜고 끄는 스위치', [
    [txt('label', '라벨'), '알림 받기'],
    [sel('defaultState', '처음 상태', ['꺼짐', '켜짐']), '꺼짐'],
    [sel('size', '크기', ['작게', '보통']), '보통'],
  ]),
  comp('select-box', 'input', 'Select Box', '브라우저 기본 목록에서 하나 고르기', [
    [num('itemCount', '항목 수', 1, 50), 5],
    [txt('placeholder', '플레이스홀더'), '선택하세요'],
    [chk('multiple', '여러 개 선택'), false],
  ]),
  comp('combobox', 'input', 'Combobox / Autocomplete', '입력한 글자로 후보를 실시간 필터', [
    [txt('placeholder', '플레이스홀더'), '검색어를 입력하세요'],
    [num('maxSuggestions', '최대 후보 수', 1, 50), 8],
    [sel('matchMode', '일치 방식', ['앞부분 일치', '포함 일치']), '포함 일치'],
    [chk('allowNew', '목록에 없는 값 허용'), false],
  ]),
  comp('slider', 'input', 'Slider / Range', '손잡이를 끌어 연속 값 조절', [
    [num('min', '최솟값'), 0],
    [num('max', '최댓값'), 100],
    [num('step', '간격'), 1],
    [chk('range', '범위 선택(손잡이 2개)'), false],
  ]),
  comp('date-picker', 'input', 'Date Picker', '달력에서 날짜(또는 기간)를 고르는 칸', [
    [txt('label', '라벨'), '날짜'],
    [sel('mode', '선택 방식', ['하루', '기간(시작~끝)', '날짜+시간']), '하루'],
    [chk('typing', '직접 입력 허용(예: 2026-12-17)'), true],
    [txt('disabledDates', '고를 수 없는 날(선택)'), '지난 날짜'],
  ]),
  comp('file-upload', 'input', 'File Upload', '파일 선택 버튼 또는 끌어 놓는 업로드 영역', [
    [sel('style', '모양', ['버튼', '끌어 놓기 영역']), '끌어 놓기 영역'],
    [txt('accept', '허용 형식'), 'PDF, JPG, PNG'],
    [txt('maxSize', '최대 크기'), '10MB'],
    [chk('multiple', '여러 개 업로드(목록·진행률 표시)'), true],
  ]),
  comp('segmented', 'input', 'Segmented Control', '붙어 있는 버튼 묶음 중 하나를 고르는 전환기', [
    [txt('options', '선택지 (쉼표 구분)'), '월간, 연간'],
    [num('defaultIndex', '처음 선택 번호', 1, 10), 1],
    [chk('fullWidth', '가로 꽉 채우기'), false],
  ]),
  comp('rating', 'input', 'Rating', '별점·이모지로 평가 입력', [
    [sel('kind', '종류', ['별 5개', '이모지 5단계', '0~10점(NPS)', '좋아요·싫어요']), '별 5개'],
    [chk('half', '반 개 단위'), false],
    [chk('readOnly', '보기 전용(평균 별점 표시)'), false],
  ]),
  // 내비게이션
  comp('breadcrumb', 'navigation', 'Breadcrumb', '현재 위치를 경로로 표시', [
    [num('depth', '단계 수', 2, 8), 3],
    [sel('separator', '구분 기호', ['/', '>', '›']), '›'],
    [chk('collapseMobile', '모바일에서 중간 단계 줄임'), true],
  ]),
  comp('pagination', 'navigation', 'Pagination', '페이지 번호와 이전·다음 버튼', [
    [num('visiblePages', '보이는 번호 수', 3, 15), 5],
    [chk('prevNext', '이전·다음 버튼'), true],
    [chk('firstLast', '처음·끝 버튼'), false],
  ]),
  comp('infinite-scroll', 'navigation', 'Infinite Scroll', '바닥에 닿으면 다음 목록 자동 로드', [
    [num('batchSize', '한 번에 불러올 개수', 1, 200), 20],
    [num('thresholdPx', '미리 불러올 거리(px)', 0, 2000), 200],
    [sel('loader', '로딩 표시', ['스피너', '스켈레톤']), '스피너'],
    [txt('endMessage', '끝 안내 문구'), '마지막 항목입니다'],
  ]),
  comp('bottom-nav', 'navigation', 'Bottom Nav Bar', '모바일 하단 고정 주요 메뉴', [
    [txt('items', '메뉴 (쉼표 구분)'), '홈, 검색, 알림, 내 정보'],
    [chk('showLabels', '아이콘 아래 글자 표시'), true],
    [sel('visibleOn', '표시 화면', ['모바일만', '태블릿 이하', '모든 화면']), '모바일만'],
  ]),
  comp('hamburger', 'navigation', 'Hamburger Menu', '줄 세 개 버튼으로 여는 압축 메뉴', [
    [sel('openStyle', '열리는 방식', ['아래로 펼침', '전체 화면', '옆에서 슬라이드']), '옆에서 슬라이드'],
    [sel('visibleOn', '표시 기준', ['모바일만', '태블릿 이하', '항상']), '태블릿 이하'],
    [num('itemCount', '메뉴 수', 1, 20), 5],
  ]),
  comp('fab', 'navigation', 'Floating Action Button', '구석에 떠 있는 핵심 동작 버튼', [
    [txt('action', '동작'), '맨 위로 가기'],
    [sel('position', '위치', ['오른쪽 아래', '왼쪽 아래']), '오른쪽 아래'],
    [chk('showAfterScroll', '스크롤한 뒤에만 표시'), true],
  ]),
  comp('stepper', 'navigation', 'Stepper / 단계 표시', '여러 단계 과정에서 현재 단계와 남은 단계 표시', [
    [txt('steps', '단계 이름 (쉼표 구분)'), '정보 입력, 확인, 완료'],
    [num('current', '현재 단계', 1, 10), 1],
    [sel('direction', '방향', ['가로', '세로']), '가로'],
    [chk('clickable', '지난 단계로 돌아가기 허용'), true],
  ]),
  comp('mega-menu', 'navigation', 'Mega Menu', '메뉴를 열면 여러 열의 하위 메뉴가 한꺼번에 펼쳐지는 패널', [
    [num('columns', '열 수', 2, 6), 4],
    [sel('openMethod', '여는 방법', ['클릭', '호버(키보드로도 열림)']), '클릭'],
    [chk('featured', '추천 카드·이미지 칸 포함'), false],
    [sel('mobile', '모바일 표시', ['아코디언으로 전환', '햄버거 메뉴 안에 표시']), '아코디언으로 전환'],
  ]),
  comp('toc', 'navigation', 'Table of Contents / 스크롤스파이', '긴 글의 목차, 지금 읽는 위치를 강조', [
    [sel('position', '위치', ['오른쪽 고정', '왼쪽 고정', '본문 위']), '오른쪽 고정'],
    [num('depth', '목차 깊이(제목 단계)', 1, 4), 2],
    [chk('scrollSpy', '지금 읽는 제목 강조'), true],
    [chk('progress', '읽은 진행 막대'), false],
  ]),
  comp('language-switcher', 'navigation', 'Language / Theme Switcher', '언어·화면 테마(라이트/다크) 전환', [
    [sel('kind', '전환 대상', ['언어', '테마(라이트·다크·시스템)', '언어+테마']), '언어'],
    [txt('options', '선택지 (쉼표 구분)'), '한국어, English'],
    [sel('style', '모양', ['드롭다운', '나란한 버튼']), '드롭다운'],
  ]),
  // 피드백·데이터
  comp('spinner', 'feedback', 'Spinner', '처리 중임을 알리는 회전 표시', [
    [sel('size', '크기', ['작게', '보통', '크게']), '보통'],
    [txt('message', '안내 문구'), '불러오는 중…'],
    [chk('overlay', '영역 전체 덮기'), false],
  ]),
  comp('progress-bar', 'feedback', 'Progress Bar', '진행률을 막대로 표시', [
    [sel('mode', '방식', ['진행률 표시', '진행률 모름(반복)']), '진행률 표시'],
    [chk('showPercent', '퍼센트 글자 표시'), true],
    [sel('thickness', '두께', ['얇게', '보통', '두껍게']), '보통'],
  ]),
  comp('badge', 'feedback', 'Badge / Chip', '개수·상태를 작은 알약 모양으로', [
    [sel('kind', '종류', ['숫자 배지', '상태 칩', '필터 칩(삭제 가능)']), '상태 칩'],
    [sel('color', '색', ['회색', '파랑', '초록', '주황', '빨강']), '파랑'],
    [txt('sample', '예시 글자'), '진행중'],
  ]),
  comp('alert', 'feedback', 'Alert / Banner', '성공·경고·오류 안내 박스', [
    [sel('variant', '종류', ['정보', '성공', '경고', '오류']), '정보'],
    [chk('dismissible', '닫기 버튼'), true],
    [sel('placement', '위치', ['본문 안', '페이지 상단 고정']), '본문 안'],
  ]),
  comp('empty-state', 'feedback', 'Empty State', '목록이 비었을 때 안내와 다음 행동', [
    [txt('message', '안내 문구'), '아직 항목이 없습니다'],
    [chk('illustration', '안내 그림 표시'), true],
    [txt('actionLabel', '행동 버튼 글자'), '새로 만들기'],
  ]),
  comp('data-table', 'feedback', 'Data Table', '열 정렬·행 선택이 되는 표', [
    [txt('columns', '열 이름 (쉼표 구분)'), '이름, 상태, 날짜, 담당자'],
    [chk('sortable', '열 정렬'), true],
    [chk('selectable', '행 선택'), true],
    [sel('mobileView', '모바일 표시', ['가로 스크롤', '카드로 전환']), '카드로 전환'],
  ]),
  comp('divider', 'feedback', 'Divider / Separator', '콘텐츠 사이 얇은 구분선', [
    [sel('direction', '방향', ['가로', '세로']), '가로'],
    [sel('lineStyle', '선 모양', ['실선', '점선']), '실선'],
    [txt('label', '가운데 글자(선택)'), ''],
  ]),
  comp('list', 'feedback', 'List', '아이콘·제목·설명·오른쪽 동작이 반복되는 목록', [
    [num('itemCount', '항목 수', 1, 50), 5],
    [sel('lines', '항목 줄 수', ['1줄', '2줄(제목+설명)', '3줄']), '2줄(제목+설명)'],
    [sel('leading', '앞쪽 요소', ['없음', '아이콘', '아바타', '썸네일']), '아이콘'],
    [chk('dividers', '항목 사이 구분선'), true],
  ]),
  comp('timeline', 'feedback', 'Timeline', '시간 순서로 이어진 일정·이력 표시', [
    [num('itemCount', '항목 수', 2, 20), 4],
    [sel('direction', '방향', ['세로', '가로']), '세로'],
    [chk('highlightCurrent', '현재 단계 강조'), true],
  ]),
  comp('avatar', 'feedback', 'Avatar', '사람·조직을 나타내는 둥근 사진·이니셜', [
    [sel('content', '내용', ['사진', '이니셜', '아이콘']), '사진'],
    [sel('size', '크기', ['작게', '보통', '크게']), '보통'],
    [chk('group', '여러 명 겹쳐 보이기(+N)'), false],
    [chk('status', '접속 상태 점'), false],
  ]),
  comp('stat', 'feedback', 'Stat / KPI', '핵심 숫자와 증감을 크게 보여 주는 통계 카드', [
    [txt('label', '지표 이름'), '이번 달 방문자'],
    [txt('value', '값 예시'), '12,480'],
    [chk('delta', '증감 표시(화살표+글자)'), true],
    [chk('sparkline', '작은 추세 그래프'), false],
  ]),
  comp('code-block', 'feedback', 'Code Block', '코드 예시를 구문 강조해 보여 주는 상자', [
    [txt('language', '언어'), 'JavaScript'],
    [chk('copy', '복사 버튼'), true],
    [chk('lineNumbers', '줄 번호'), false],
  ]),
  // 미디어
  comp('video', 'media', 'Video Player', '재생 버튼·컨트롤이 있는 동영상', [
    [sel('source', '영상 출처', ['직접 올린 파일', 'YouTube 등 외부 임베드']), '직접 올린 파일'],
    [chk('autoplay', '자동 재생(음소거)'), false],
    [chk('captions', '자막'), true],
    [chk('poster', '첫 화면 이미지(포스터)'), true],
  ]),
  comp('chart', 'media', 'Chart', '숫자 데이터를 막대·선·원 그래프로 표시', [
    [sel('kind', '종류', ['막대', '선', '영역', '원·도넛', '산점도']), '막대'],
    [chk('legend', '범례'), true],
    [chk('tooltip', '마우스를 올리면 값 표시'), true],
    [chk('dataTable', '표로 보기 대안'), true],
  ]),
  comp('map', 'media', 'Map', '위치를 핀으로 표시하는 지도', [
    [sel('provider', '지도 서비스', ['카카오맵', '네이버 지도', 'Google 지도', '정적 이미지']), '카카오맵'],
    [num('pins', '핀 수', 1, 100), 1],
    [chk('listSplit', '목록+지도 나란히'), false],
    [txt('address', '주소 글자 표시'), '기관 주소 (지도 아래 글자로 표시)'],
  ]),
  comp('before-after', 'media', 'Before / After Slider', '손잡이를 끌어 두 이미지를 비교', [
    [txt('beforeLabel', '왼쪽 이름표'), '전'],
    [txt('afterLabel', '오른쪽 이름표'), '후'],
    [num('startPercent', '처음 손잡이 위치(%)', 0, 100), 50],
  ]),
];

export const COMPONENT_MAP = Object.fromEntries(
  COMPONENT_CATALOG.map((item) => [item.type, item])
) as Record<ComponentType, ComponentMeta>;

export type TargetKind = 'section' | 'slot' | 'component';

export type InteractionCategory = 'interaction' | 'motion' | 'text' | 'screen';

// 사이드바 카테고리 표시 순서와 이름
export const INTERACTION_CATEGORIES: { key: InteractionCategory; label: string }[] = [
  { key: 'interaction', label: '인터랙션' },
  { key: 'motion', label: '모션' },
  { key: 'text', label: '텍스트' },
  { key: 'screen', label: '스크린' },
];

export interface InteractionMeta {
  type: InteractionType;
  category: InteractionCategory;
  name: string;
  description: string;
  allowedTargets: TargetKind[];
  allowedComponents?: ComponentType[]; // if restricted when targeting component
}

const ALL: TargetKind[] = ['section', 'slot', 'component'];
const SLOT_COMP: TargetKind[] = ['slot', 'component'];

export const INTERACTION_CATALOG: InteractionMeta[] = [
  {
    type: 'hover',
    category: 'interaction',
    name: 'Hover Effect',
    description: '마우스 올릴 때 강조 효과',
    allowedTargets: ['slot', 'component'],
  },
  {
    type: 'scroll-reveal',
    category: 'interaction',
    name: 'Scroll Reveal',
    description: '스크롤 진입 시 등장 애니메이션',
    allowedTargets: ['section', 'slot', 'component'],
  },
  {
    type: 'stagger',
    category: 'interaction',
    name: 'Stagger Animation',
    description: '여러 자식을 시간차로 순차 등장',
    allowedTargets: ['section', 'slot'],
  },
  {
    type: 'smooth-transition',
    category: 'interaction',
    name: 'Smooth Transition',
    description: '상태 전환 시 부드러운 보간',
    allowedTargets: ['component'],
    allowedComponents: ['tabs', 'accordion', 'modal', 'drawer', 'dropdown', 'carousel', 'popover', 'command-palette', 'mega-menu', 'segmented'],
  },
  {
    type: 'glassmorphism',
    category: 'interaction',
    name: 'Glassmorphism',
    description: '반투명 흐림 유리 질감',
    allowedTargets: ['section', 'slot', 'component'],
  },
  {
    type: 'parallax',
    category: 'interaction',
    name: 'Parallax Scrolling',
    description: '스크롤 시 배경·미디어 시차 이동',
    allowedTargets: ['section', 'slot'],
  },
  {
    type: 'scroll-snap',
    category: 'interaction',
    name: 'Scroll Snap',
    description: '스크롤 위치 자동 자석 정렬',
    allowedTargets: ['section', 'component'],
    allowedComponents: ['carousel'],
  },
  {
    type: 'micro-interaction',
    category: 'interaction',
    name: 'Micro-interaction',
    description: '클릭·토글 등 즉각 반응 피드백',
    allowedTargets: ['slot', 'component'],
  },
  { type: 'ripple', category: 'interaction', name: 'Ripple', description: '누른 지점에서 물결이 퍼지는 눌림 피드백', allowedTargets: SLOT_COMP },
  { type: 'shake', category: 'interaction', name: 'Shake (오류 흔들림)', description: '잘못된 입력일 때 칸이 좌우로 짧게 흔들림', allowedTargets: SLOT_COMP },
  { type: 'spotlight', category: 'interaction', name: 'Spotlight Hover', description: '커서 위치를 따라 카드에 빛이 비침', allowedTargets: SLOT_COMP },
  {
    type: 'drag-sort',
    category: 'interaction',
    name: 'Drag & Drop Sort',
    description: '항목을 끌어서 순서 바꾸기',
    allowedTargets: SLOT_COMP,
    allowedComponents: ['list', 'data-table', 'file-upload', 'tabs'],
  },
  {
    type: 'swipe',
    category: 'interaction',
    name: 'Swipe Action',
    description: '밀어서 삭제·보관하거나 다음 카드로 넘김',
    allowedTargets: SLOT_COMP,
    allowedComponents: ['list', 'carousel', 'data-table'],
  },
  { type: 'hotspot', category: 'interaction', name: 'Hotspot', description: '이미지 위 깜빡이는 점을 누르면 설명이 열림', allowedTargets: SLOT_COMP },
  { type: 'zoom-lens', category: 'interaction', name: 'Zoom Lens', description: '마우스를 올린 부분을 돋보기처럼 확대', allowedTargets: SLOT_COMP },
  { type: 'ambient-gradient', category: 'interaction', name: 'Ambient Gradient', description: '배경 색이 천천히 흐르는 오로라·메시 그라데이션', allowedTargets: ['section', 'slot'] },
  // 모션 — 듀레이션·딜레이를 오른쪽 패널에서 설정
  { type: 'slide', category: 'motion', name: 'Slide', description: '옆·위·아래에서 밀려 들어옴', allowedTargets: ALL },
  { type: 'scale', category: 'motion', name: 'Scale', description: '작게 시작해 커지며 등장', allowedTargets: ALL },
  { type: 'easing', category: 'motion', name: 'Easing', description: '시작·끝 속도를 조절하는 가속 곡선', allowedTargets: ALL },
  { type: 'spring', category: 'motion', name: 'Spring', description: '용수철처럼 튕기며 안착', allowedTargets: ALL },
  { type: 'bounce', category: 'motion', name: 'Bounce', description: '통통 튀어 오르는 반복 움직임', allowedTargets: ALL },
  { type: 'loop', category: 'motion', name: 'Loop', description: '멈추지 않고 계속 반복 재생', allowedTargets: ALL },
  // 텍스트
  { type: 'typewriter', category: 'text', name: 'Typewriter', description: '글자가 한 자씩 타이핑되듯 표시', allowedTargets: SLOT_COMP },
  { type: 'text-scramble', category: 'text', name: 'Text Scramble', description: '뒤섞인 글자가 원래 문구로 정렬', allowedTargets: SLOT_COMP },
  { type: 'split-text', category: 'text', name: 'Split Text', description: '글자·단어 단위로 나눠 시간차 등장', allowedTargets: SLOT_COMP },
  { type: 'count-up', category: 'text', name: 'Count-up', description: '숫자가 0에서 목표값까지 올라감', allowedTargets: SLOT_COMP },
  { type: 'line-drawing', category: 'text', name: 'Line Drawing', description: '선·글자 윤곽이 그려지듯 나타남', allowedTargets: SLOT_COMP },
  { type: 'morphing', category: 'text', name: 'Morphing', description: '글자·도형이 다른 모양으로 변형', allowedTargets: SLOT_COMP },
  { type: 'marquee', category: 'text', name: 'Marquee', description: '글자 줄이 가로로 끊임없이 흐름', allowedTargets: SLOT_COMP },
  { type: 'motion-path', category: 'text', name: 'Motion Path', description: '지정한 경로를 따라 요소가 이동', allowedTargets: SLOT_COMP },
  // 스크린
  { type: 'page-transition', category: 'screen', name: 'Page Transition', description: '페이지 전환 시 화면 전환 효과', allowedTargets: ['section'] },
  { type: 'shared-element', category: 'screen', name: 'Shared Element Transition', description: '화면이 바뀌어도 같은 요소가 이어 이동', allowedTargets: SLOT_COMP },
  { type: 'pin-scrollytelling', category: 'screen', name: 'Pin·Scrollytelling', description: '화면을 고정하고 스크롤로 이야기 전개', allowedTargets: ['section'] },
  { type: 'horizontal-scroll', category: 'screen', name: 'Horizontal Scroll', description: '세로 스크롤을 가로 이동으로 변환', allowedTargets: ['section', 'slot'] },
  { type: 'magnetic-button', category: 'screen', name: 'Magnetic Button', description: '커서가 다가오면 버튼이 끌려옴', allowedTargets: ['component', 'slot'] },
  { type: 'custom-cursor', category: 'screen', name: 'Custom Cursor', description: '기본 커서를 전용 커서로 교체', allowedTargets: ['section', 'slot'] },
  { type: 'tilt-3d', category: 'screen', name: '3D Tilt', description: '마우스 위치에 따라 카드가 기울어짐', allowedTargets: SLOT_COMP },
  { type: 'confetti', category: 'screen', name: 'Confetti', description: '완료·성공 때 색종이 폭죽', allowedTargets: SLOT_COMP },
  { type: 'sticky-stack', category: 'screen', name: 'Sticky Stacking Cards', description: '스크롤하면 카드가 위에 고정되며 차례로 쌓임', allowedTargets: ['section'] },
  { type: 'scroll-progress', category: 'screen', name: 'Scroll Progress', description: '읽은 만큼 차오르는 진행 막대·단계 번호', allowedTargets: ['section'] },
  { type: 'smooth-scroll', category: 'screen', name: 'Smooth Scroll', description: '관성 있게 부드럽게 미끄러지는 스크롤', allowedTargets: ['section'] },
  { type: 'preloader', category: 'screen', name: 'Preloader', description: '첫 화면을 띄우기 전 로고·진행률 표시 후 공개', allowedTargets: ['section'] },
];

export const INTERACTION_MAP = Object.fromEntries(
  INTERACTION_CATALOG.map((item) => [item.type, item])
) as Record<InteractionType, InteractionMeta>;

export function canAttachInteraction(
  interactionType: InteractionType,
  targetKind: TargetKind,
  componentType?: ComponentType
): { allowed: boolean; reason?: string } {
  const meta = INTERACTION_MAP[interactionType];
  if (!meta.allowedTargets.includes(targetKind)) {
    const allowedLabels = meta.allowedTargets
      .map((t) => (t === 'section' ? '섹션' : t === 'slot' ? '영역' : '컴포넌트'))
      .join(', ');
    return {
      allowed: false,
      reason: `${meta.name}은(는) ${allowedLabels}에만 붙일 수 있습니다.`,
    };
  }
  if (
    targetKind === 'component' &&
    meta.allowedComponents &&
    componentType &&
    !meta.allowedComponents.includes(componentType)
  ) {
    return {
      allowed: false,
      reason: `${meta.name}은(는) ${meta.allowedComponents.join(', ')} 컴포넌트에만 붙일 수 있습니다.`,
    };
  }
  return { allowed: true };
}
