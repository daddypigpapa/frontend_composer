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
  // 입력
  | 'text-input'
  | 'radio'
  | 'checkbox'
  | 'toggle'
  | 'select-box'
  | 'combobox'
  | 'slider'
  // 내비게이션
  | 'breadcrumb'
  | 'pagination'
  | 'infinite-scroll'
  | 'bottom-nav'
  | 'hamburger'
  | 'fab'
  // 피드백·데이터
  | 'spinner'
  | 'progress-bar'
  | 'badge'
  | 'alert'
  | 'empty-state'
  | 'data-table'
  | 'divider';

export type InteractionType =
  | 'hover'
  | 'scroll-reveal'
  | 'stagger'
  | 'smooth-transition'
  | 'glassmorphism'
  | 'parallax'
  | 'scroll-snap'
  | 'micro-interaction'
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
  | 'confetti';

export type MotionPreset = 'subtle' | 'smooth' | 'lively';

export type TemplateId =
  | 'blank'
  | 'saas-landing'
  | 'admin-dashboard'
  | 'portfolio'
  | 'product-detail'
  | 'blog-article';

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
}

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
  category: 'trigger' | 'footer' | 'interaction';
  targetId?: string;
  message: string;
}
