// 문서 데이터 구조 타입 — 기준폭·섹션·영역·컴포넌트·인터랙션·그리드 좌표
export type Breakpoint = 'desktop' | 'tablet' | 'mobile';

export type Step = 1 | 2 | 3;

export type LayoutType =
  | 'sticky-header'
  | 'hero'
  | 'single'
  | 'card'
  | 'bento'
  | 'sidebar'
  | 'split'
  | 'footer';

export type ComponentType =
  | 'tabs'
  | 'accordion'
  | 'modal'
  | 'drawer'
  | 'dropdown'
  | 'tooltip'
  | 'toast'
  | 'snackbar'
  | 'carousel'
  | 'skeleton'
  | 'button'
  | 'popover'
  | 'command-palette'
  | 'coach-mark'
  // 입력
  | 'text-input'
  | 'radio'
  | 'checkbox'
  | 'toggle'
  | 'select-box'
  | 'combobox'
  | 'slider'
  | 'date-picker'
  | 'file-upload'
  | 'segmented'
  | 'rating'
  // 내비게이션
  | 'breadcrumb'
  | 'pagination'
  | 'infinite-scroll'
  | 'bottom-nav'
  | 'hamburger'
  | 'fab'
  | 'stepper'
  | 'mega-menu'
  | 'toc'
  | 'language-switcher'
  // 피드백·데이터
  | 'spinner'
  | 'progress-bar'
  | 'badge'
  | 'alert'
  | 'empty-state'
  | 'data-table'
  | 'divider'
  | 'list'
  | 'timeline'
  | 'avatar'
  | 'stat'
  | 'code-block'
  // 미디어
  | 'video'
  | 'chart'
  | 'map'
  | 'before-after';

export type InteractionType =
  | 'hover'
  | 'scroll-reveal'
  | 'stagger'
  | 'smooth-transition'
  | 'glassmorphism'
  | 'parallax'
  | 'scroll-snap'
  | 'micro-interaction'
  | 'ripple'
  | 'shake'
  | 'spotlight'
  | 'drag-sort'
  | 'swipe'
  | 'hotspot'
  | 'zoom-lens'
  | 'ambient-gradient'
  // 모션
  | 'slide'
  | 'scale'
  | 'easing'
  | 'spring'
  | 'bounce'
  | 'loop'
  // 텍스트
  | 'typewriter'
  | 'text-scramble'
  | 'split-text'
  | 'count-up'
  | 'line-drawing'
  | 'morphing'
  | 'marquee'
  | 'motion-path'
  // 스크린
  | 'page-transition'
  | 'shared-element'
  | 'pin-scrollytelling'
  | 'horizontal-scroll'
  | 'magnetic-button'
  | 'custom-cursor'
  | 'tilt-3d'
  | 'confetti'
  | 'sticky-stack'
  | 'scroll-progress'
  | 'smooth-scroll'
  | 'preloader';

export type MotionPreset = 'subtle' | 'smooth' | 'lively';

export type TemplateId =
  | 'blank'
  | 'saas-landing'
  | 'admin-dashboard'
  | 'portfolio'
  | 'product-detail'
  | 'blog-article'
  // 공공 시작 템플릿 (제안서 6.4 ④)
  | 'gov-civil'
  | 'gov-board'
  | 'gov-dashboard'
  | 'gov-event'
  | 'gov-form';

export interface GridRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Interaction {
  type: InteractionType;
  options: Record<string, unknown>;
  custom?: boolean;
}

export interface ComponentItem {
  id: string; // e.g. "S3-A2-C1"
  type: ComponentType;
  options: Record<string, unknown>;
  interactions: Interaction[];
}

export interface Slot {
  id: string; // e.g. "S3-A2"
  previousId?: string; // Shown in inspector if moved across sections (§5.1)
  name: string;
  rect: Record<Breakpoint, GridRect>;
  customRect?: Partial<Record<Breakpoint, boolean>>; // true if manually adjusted on tablet/mobile (§7.3)
  hidden?: Partial<Record<Breakpoint, boolean>>;
  note?: string; // optional behavioral note for prompt (e.g. mobile table->card)
  alt?: string; // 이미지 영역의 대체 텍스트 메모 (프롬프트에 그대로 출력)
  components: ComponentItem[];
  interactions: Interaction[];
  counters: { component: number };
}

export interface Section {
  id: string; // e.g. "S3"
  label: string;
  layout: LayoutType;
  options: Record<string, unknown>;
  slots: Slot[];
  interactions: Interaction[];
  counters: { slot: number };
}

export interface DocMeta {
  title: string;
  purpose?: string;
  reference?: string;
  designStyle?: string; // frontend-slides 디자인 스타일 slug (src/data/designStyles.ts)
  publicMode?: boolean; // 공공 모드: KWCAG·KRDS 규칙을 프롬프트에 넣음
  krdsLevel?: KrdsLevel;
  krdsImpl?: KrdsImpl;
}

// KRDS 서비스 패턴 적용 수준 (필수·권장·최적)
export type KrdsLevel = 'required' | 'recommended' | 'optimal';
// KRDS 구현 방식: HTML 키트 / React·Vue 컴포넌트 / 토큰만
export type KrdsImpl = 'kit' | 'framework' | 'tokens';

export interface Doc {
  meta: DocMeta;
  template?: TemplateId;
  motionPreset: MotionPreset;
  counters: { section: number };
  sections: Section[];
}

export type SelectionTarget =
  | { kind: 'none' }
  | { kind: 'section'; sectionId: string }
  | { kind: 'slots'; sectionId: string; slotIds: string[] }
  | { kind: 'component'; sectionId: string; slotId: string; componentId: string };

export interface ValidationWarning {
  id: string;
  severity: 'warning';
  category: 'trigger' | 'footer' | 'interaction' | 'accessibility';
  targetId?: string;
  message: string;
}
