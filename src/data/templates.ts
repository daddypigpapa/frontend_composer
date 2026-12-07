import { COMPONENT_MAP, LAYOUT_MAP } from './catalog';
import {
  Breakpoint,
  ComponentItem,
  ComponentType,
  Doc,
  GridRect,
  Interaction,
  InteractionType,
  LayoutType,
  MotionPreset,
  Section,
  Slot,
  TemplateId,
} from '../types/spec';
import { autoGenerateResponsiveRects } from '../utils/grid';

export interface TemplateMeta {
  id: TemplateId;
  code: string;
  name: string;
  purpose: string;
  preset: MotionPreset;
  build: () => Doc;
}

interface SlotSpec {
  name: string;
  desktop: GridRect;
  tablet?: GridRect;
  mobile?: GridRect;
  hidden?: Partial<Record<Breakpoint, boolean>>;
  note?: string;
  components?: Array<{
    type: ComponentType;
    options?: Record<string, unknown>;
    interactions?: Array<{ type: InteractionType; options?: Record<string, unknown>; custom?: boolean }>;
  }>;
  interactions?: Array<{ type: InteractionType; options?: Record<string, unknown>; custom?: boolean }>;
}

interface SectionSpec {
  label: string;
  layout: LayoutType;
  options?: Record<string, unknown>;
  slots: SlotSpec[];
  interactions?: Array<{ type: InteractionType; options?: Record<string, unknown>; custom?: boolean }>;
}

function makeInteractions(
  list?: Array<{ type: InteractionType; options?: Record<string, unknown>; custom?: boolean }>
): Interaction[] {
  if (!list) return [];
  return list.map((item) => ({
    type: item.type,
    options: item.options ? { ...item.options } : {},
    custom: item.custom ?? false,
  }));
}

function buildDocFromSpecs(
  template: TemplateId,
  title: string,
  purpose: string,
  motionPreset: MotionPreset,
  sectionSpecs: SectionSpec[]
): Doc {
  const sections: Section[] = sectionSpecs.map((sSpec, sIdx) => {
    const sectionNum = sIdx + 1;
    const sectionId = `S${sectionNum}`;
    const autoRects = autoGenerateResponsiveRects(sSpec.slots.map((sl) => sl.desktop));

    const slots: Slot[] = sSpec.slots.map((slSpec, aIdx) => {
      const slotNum = aIdx + 1;
      const slotId = `${sectionId}-A${slotNum}`;
      const components: ComponentItem[] = (slSpec.components ?? []).map((cSpec, cIdx) => {
        const compNum = cIdx + 1;
        const compId = `${slotId}-C${compNum}`;
        return {
          id: compId,
          type: cSpec.type,
          options: {
            ...COMPONENT_MAP[cSpec.type].defaultOptions,
            ...(cSpec.options ?? {}),
          },
          interactions: makeInteractions(cSpec.interactions),
        };
      });

      return {
        id: slotId,
        name: slSpec.name,
        rect: {
          desktop: { ...slSpec.desktop },
          tablet: slSpec.tablet ? { ...slSpec.tablet } : { ...autoRects[aIdx].tablet },
          mobile: slSpec.mobile ? { ...slSpec.mobile } : { ...autoRects[aIdx].mobile },
        },
        customRect: {
          tablet: Boolean(slSpec.tablet),
          mobile: Boolean(slSpec.mobile),
        },
        hidden: slSpec.hidden ? { ...slSpec.hidden } : undefined,
        note: slSpec.note,
        components,
        interactions: makeInteractions(slSpec.interactions),
        counters: { component: components.length },
      };
    });

    return {
      id: sectionId,
      label: sSpec.label,
      layout: sSpec.layout,
      options: {
        ...LAYOUT_MAP[sSpec.layout].defaultOptions,
        ...(sSpec.options ?? {}),
      },
      slots,
      interactions: makeInteractions(sSpec.interactions),
      counters: { slot: slots.length },
    };
  });

  return {
    meta: { title, purpose, reference: '' },
    template,
    motionPreset,
    counters: { section: sections.length },
    sections,
  };
}

export const TEMPLATES: TemplateMeta[] = [
  {
    id: 'blank',
    code: 'T0',
    name: '빈 페이지',
    purpose: '처음부터 레이아웃을 직접 조립',
    preset: 'smooth',
    build: () =>
      buildDocFromSpecs('blank', '새 페이지', '', 'smooth', []),
  },
  {
    id: 'saas-landing',
    code: 'T1',
    name: 'SaaS·서비스 랜딩 페이지',
    purpose: '제품·서비스 소개 및 가입 유도',
    preset: 'smooth',
    build: () =>
      buildDocFromSpecs(
        'saas-landing',
        'SaaS 랜딩 페이지',
        '방문자에게 제품 가치를 전달하고 무료 체험·가입을 유도',
        'smooth',
        [
          {
            label: '상단 메뉴',
            layout: 'sticky-header',
            options: { height: 72, shrinkOnScroll: true, shrinkHeight: 56, transparentToOpaque: false },
            interactions: [{ type: 'glassmorphism' }],
            slots: [
              { name: '로고', desktop: { x: 0, y: 0, w: 3, h: 1 }, tablet: { x: 0, y: 0, w: 4, h: 1 }, mobile: { x: 0, y: 0, w: 6, h: 1 } },
              {
                name: '메뉴',
                desktop: { x: 3, y: 0, w: 6, h: 1 },
                tablet: { x: 4, y: 0, w: 5, h: 1 },
                mobile: { x: 0, y: 1, w: 12, h: 1 },
                hidden: { mobile: true },
                note: 'S1-A3-C1 Drawer로 대체',
                components: [{ type: 'dropdown', options: { openMethod: 'hover', itemCount: 5 } }],
              },
              {
                name: '가입 버튼',
                desktop: { x: 9, y: 0, w: 3, h: 1 },
                tablet: { x: 9, y: 0, w: 3, h: 1 },
                mobile: { x: 6, y: 0, w: 6, h: 1 },
                components: [
                  {
                    type: 'drawer',
                    options: { direction: 'right', width: '320px', trigger: 'S1-A3의 햄버거 버튼(mobile만)' },
                  },
                ],
              },
            ],
          },
          {
            label: '히어로',
            layout: 'hero',
            options: { heightMode: 'fixed', align: 'left', mediaPosition: 'right' },
            slots: [
              { name: '헤드라인', desktop: { x: 0, y: 0, w: 6, h: 1 } },
              { name: '서브카피', desktop: { x: 0, y: 1, w: 6, h: 1 } },
              {
                name: 'CTA 2개',
                desktop: { x: 0, y: 2, w: 6, h: 1 },
                interactions: [{ type: 'micro-interaction' }],
              },
              { name: '제품 이미지', desktop: { x: 6, y: 0, w: 6, h: 3 } },
            ],
          },
          {
            label: '고객 로고',
            layout: 'card',
            options: { columnsDesktop: 6, columnsTablet: 3, columnsMobile: 2, gap: 16 },
            interactions: [{ type: 'stagger' }],
            slots: [1, 2, 3, 4, 5, 6].map((n) => ({
              name: `로고 ${n}`,
              desktop: { x: (n - 1) * 2, y: 0, w: 2, h: 1 },
            })),
          },
          {
            label: '기능 소개',
            layout: 'bento',
            options: { gap: 16, borderRadius: 16 },
            interactions: [{ type: 'scroll-reveal' }, { type: 'stagger' }],
            slots: [
              { name: '핵심 기능 1', desktop: { x: 0, y: 0, w: 6, h: 2 }, interactions: [{ type: 'hover' }], components: [{ type: 'tooltip', options: { placement: 'top' } }] },
              { name: '기능 2', desktop: { x: 6, y: 0, w: 3, h: 1 }, interactions: [{ type: 'hover' }] },
              { name: '기능 3', desktop: { x: 9, y: 0, w: 3, h: 1 }, interactions: [{ type: 'hover' }] },
              { name: '기능 4', desktop: { x: 6, y: 1, w: 6, h: 1 }, interactions: [{ type: 'hover' }] },
              { name: '기능 5', desktop: { x: 0, y: 2, w: 12, h: 1 }, interactions: [{ type: 'hover' }] },
            ],
          },
          {
            label: '작동 방식',
            layout: 'split',
            options: { ratio: '5:5', mobileStackOrder: 'left-first' },
            slots: [
              {
                name: '설명',
                desktop: { x: 0, y: 0, w: 6, h: 3 },
                components: [
                  {
                    type: 'tabs',
                    options: { tabCount: 3, tabNames: '1단계 연결, 2단계 자동화, 3단계 분석', orientation: 'horizontal', mobileFallback: 'accordion' },
                    interactions: [{ type: 'smooth-transition' }],
                  },
                ],
              },
              { name: '제품 화면', desktop: { x: 6, y: 0, w: 6, h: 3 } },
            ],
          },
          {
            label: '고객 후기',
            layout: 'single',
            options: { maxWidth: '960px', align: 'center', showTitle: true },
            interactions: [{ type: 'scroll-reveal' }],
            slots: [
              { name: '제목', desktop: { x: 0, y: 0, w: 12, h: 1 } },
              {
                name: '후기',
                desktop: { x: 0, y: 1, w: 12, h: 3 },
                components: [
                  {
                    type: 'carousel',
                    options: { visibleDesktop: 3, visibleTablet: 2, visibleMobile: 1, showArrows: true, showDots: true, infinite: true },
                  },
                ],
              },
            ],
          },
          {
            label: '요금제',
            layout: 'card',
            options: { columnsDesktop: 3, columnsTablet: 3, columnsMobile: 1, gap: 20 },
            interactions: [{ type: 'stagger' }],
            slots: [
              { name: 'Starter 요금제', desktop: { x: 0, y: 0, w: 4, h: 3 }, interactions: [{ type: 'hover' }] },
              { name: 'Pro 요금제 (강조)', desktop: { x: 4, y: 0, w: 4, h: 3 }, interactions: [{ type: 'hover' }] },
              { name: 'Enterprise 요금제', desktop: { x: 8, y: 0, w: 4, h: 3 }, interactions: [{ type: 'hover' }] },
            ],
          },
          {
            label: '자주 묻는 질문',
            layout: 'split',
            options: { ratio: '4:6', mobileStackOrder: 'left-first' },
            slots: [
              { name: '제목', desktop: { x: 0, y: 0, w: 4, h: 2 } },
              {
                name: '질문 목록',
                desktop: { x: 4, y: 0, w: 8, h: 3 },
                components: [
                  {
                    type: 'accordion',
                    options: { itemCount: 5, singleOpen: true, defaultOpenIndex: 1 },
                    interactions: [{ type: 'smooth-transition' }],
                  },
                ],
              },
            ],
          },
          {
            label: '마지막 CTA',
            layout: 'hero',
            options: { heightMode: 'compact', align: 'center', mediaPosition: 'none' },
            interactions: [{ type: 'scroll-reveal' }],
            slots: [
              { name: '헤드라인', desktop: { x: 2, y: 0, w: 8, h: 1 } },
              { name: 'CTA', desktop: { x: 4, y: 1, w: 4, h: 1 }, interactions: [{ type: 'micro-interaction' }] },
            ],
          },
          {
            label: '푸터',
            layout: 'footer',
            options: { linkGroupCount: 4, showBottomBar: true, mobileLayout: 'accordion' },
            slots: [
              { name: '링크 묶음 1', desktop: { x: 0, y: 0, w: 3, h: 2 } },
              { name: '링크 묶음 2', desktop: { x: 3, y: 0, w: 3, h: 2 } },
              { name: '링크 묶음 3', desktop: { x: 6, y: 0, w: 3, h: 2 } },
              { name: '링크 묶음 4', desktop: { x: 9, y: 0, w: 3, h: 2 } },
              { name: '하단 줄', desktop: { x: 0, y: 2, w: 12, h: 1 } },
            ],
          },
        ]
      ),
  },
  {
    id: 'admin-dashboard',
    code: 'T2',
    name: '관리자 대시보드',
    purpose: '지표·차트·표를 보여 주는 관리 화면',
    preset: 'subtle',
    build: () =>
      buildDocFromSpecs(
        'admin-dashboard',
        '관리자 대시보드',
        '주요 운영 지표와 최근 활동 내역을 한눈에 모니터링',
        'subtle',
        [
          {
            label: '위쪽 바',
            layout: 'sticky-header',
            options: { height: 64, shrinkOnScroll: false, transparentToOpaque: false },
            slots: [
              { name: '로고', desktop: { x: 0, y: 0, w: 3, h: 1 }, tablet: { x: 0, y: 0, w: 3, h: 1 }, mobile: { x: 0, y: 0, w: 5, h: 1 } },
              { name: '검색', desktop: { x: 3, y: 0, w: 6, h: 1 }, tablet: { x: 3, y: 0, w: 6, h: 1 }, mobile: { x: 5, y: 0, w: 4, h: 1 } },
              {
                name: '사용자 메뉴',
                desktop: { x: 9, y: 0, w: 3, h: 1 },
                tablet: { x: 9, y: 0, w: 3, h: 1 },
                mobile: { x: 9, y: 0, w: 3, h: 1 },
                components: [{ type: 'dropdown', options: { openMethod: 'click', itemCount: 4 } }],
              },
            ],
          },
          {
            label: '본문',
            layout: 'sidebar',
            options: { position: 'left', stickyInSection: true, mobileDrawer: true },
            interactions: [{ type: 'stagger' }],
            slots: [
              {
                name: '메뉴',
                desktop: { x: 0, y: 0, w: 2, h: 8 },
                tablet: { x: 0, y: 0, w: 3, h: 8 },
                mobile: { x: 0, y: 0, w: 12, h: 1 },
                hidden: { mobile: true },
                note: '모바일에서 S2-A1-C1 Drawer로 대체',
                components: [
                  {
                    type: 'drawer',
                    options: { direction: 'left', width: '260px', trigger: 'S1-A1의 메뉴 버튼(mobile만)' },
                  },
                ],
              },
              {
                name: '지표 1',
                desktop: { x: 2, y: 0, w: 5, h: 1 },
                tablet: { x: 3, y: 0, w: 4, h: 1 },
                mobile: { x: 0, y: 0, w: 12, h: 1 },
                interactions: [{ type: 'hover' }],
                components: [{ type: 'skeleton', options: { shape: 'card', lines: 2 } }],
              },
              {
                name: '지표 2',
                desktop: { x: 7, y: 0, w: 5, h: 1 },
                tablet: { x: 7, y: 0, w: 5, h: 1 },
                mobile: { x: 0, y: 1, w: 12, h: 1 },
                interactions: [{ type: 'hover' }],
                components: [{ type: 'skeleton', options: { shape: 'card', lines: 2 } }],
              },
              {
                name: '지표 3',
                desktop: { x: 2, y: 1, w: 5, h: 1 },
                tablet: { x: 3, y: 1, w: 4, h: 1 },
                mobile: { x: 0, y: 2, w: 12, h: 1 },
                interactions: [{ type: 'hover' }],
                components: [{ type: 'skeleton', options: { shape: 'card', lines: 2 } }],
              },
              {
                name: '지표 4',
                desktop: { x: 7, y: 1, w: 5, h: 1 },
                tablet: { x: 7, y: 1, w: 5, h: 1 },
                mobile: { x: 0, y: 3, w: 12, h: 1 },
                interactions: [{ type: 'hover' }],
                components: [{ type: 'skeleton', options: { shape: 'card', lines: 2 } }],
              },
              {
                name: '차트',
                desktop: { x: 2, y: 2, w: 10, h: 3 },
                tablet: { x: 3, y: 2, w: 9, h: 3 },
                mobile: { x: 0, y: 4, w: 12, h: 3 },
                components: [{ type: 'skeleton', options: { shape: 'image', lines: 1 } }],
              },
              {
                name: '최근 활동 표',
                desktop: { x: 2, y: 5, w: 10, h: 3 },
                tablet: { x: 3, y: 5, w: 9, h: 3 },
                mobile: { x: 0, y: 7, w: 12, h: 3 },
                note: '모바일에서는 표를 카드 목록으로 전환',
                components: [
                  { type: 'skeleton', options: { shape: 'table-row', lines: 5 } },
                  {
                    type: 'toast',
                    options: { position: 'bottom-right', variant: 'success', trigger: 'S2-A7의 행 작업 버튼' },
                  },
                ],
              },
            ],
          },
        ]
      ),
  },
  {
    id: 'portfolio',
    code: 'T3',
    name: '포트폴리오',
    purpose: '작업물 소개 및 연락 유도',
    preset: 'smooth',
    build: () =>
      buildDocFromSpecs(
        'portfolio',
        '개인 포트폴리오',
        '대표 프로젝트와 경력을 소개하고 협업 문의를 받음',
        'smooth',
        [
          {
            label: '상단 메뉴',
            layout: 'sticky-header',
            options: { height: 68, shrinkOnScroll: false, transparentToOpaque: true },
            slots: [
              { name: '이름', desktop: { x: 0, y: 0, w: 3, h: 1 }, tablet: { x: 0, y: 0, w: 4, h: 1 }, mobile: { x: 0, y: 0, w: 6, h: 1 } },
              {
                name: '메뉴',
                desktop: { x: 3, y: 0, w: 9, h: 1 },
                tablet: { x: 4, y: 0, w: 8, h: 1 },
                mobile: { x: 6, y: 0, w: 6, h: 1 },
                components: [
                  {
                    type: 'drawer',
                    options: { direction: 'right', width: '280px', trigger: 'S1-A2의 햄버거 버튼(mobile만)' },
                  },
                ],
              },
            ],
          },
          {
            label: '소개 히어로',
            layout: 'hero',
            options: { heightMode: 'fixed', align: 'left', mediaPosition: 'right' },
            interactions: [{ type: 'scroll-reveal' }],
            slots: [
              { name: '이름·한 줄 소개', desktop: { x: 0, y: 0, w: 6, h: 3 } },
              { name: '대표 이미지', desktop: { x: 6, y: 0, w: 6, h: 3 } },
            ],
          },
          {
            label: '작업물',
            layout: 'bento',
            options: { gap: 16, borderRadius: 16 },
            interactions: [{ type: 'stagger' }],
            slots: [
              {
                name: '작업 1',
                desktop: { x: 0, y: 0, w: 6, h: 2 },
                interactions: [{ type: 'hover' }],
                components: [
                  {
                    type: 'modal',
                    options: { size: 'lg', trigger: 'S3-A1 작업 카드 클릭' },
                    interactions: [{ type: 'smooth-transition' }],
                  },
                ],
              },
              {
                name: '작업 2',
                desktop: { x: 6, y: 0, w: 3, h: 1 },
                interactions: [{ type: 'hover' }],
                components: [
                  {
                    type: 'modal',
                    options: { size: 'lg', trigger: 'S3-A2 작업 카드 클릭' },
                    interactions: [{ type: 'smooth-transition' }],
                  },
                ],
              },
              {
                name: '작업 3',
                desktop: { x: 9, y: 0, w: 3, h: 1 },
                interactions: [{ type: 'hover' }],
                components: [
                  {
                    type: 'modal',
                    options: { size: 'lg', trigger: 'S3-A3 작업 카드 클릭' },
                    interactions: [{ type: 'smooth-transition' }],
                  },
                ],
              },
              {
                name: '작업 4',
                desktop: { x: 6, y: 1, w: 6, h: 1 },
                interactions: [{ type: 'hover' }],
                components: [
                  {
                    type: 'modal',
                    options: { size: 'lg', trigger: 'S3-A4 작업 카드 클릭' },
                    interactions: [{ type: 'smooth-transition' }],
                  },
                ],
              },
              {
                name: '작업 5',
                desktop: { x: 0, y: 2, w: 12, h: 1 },
                interactions: [{ type: 'hover' }],
                components: [
                  {
                    type: 'modal',
                    options: { size: 'lg', trigger: 'S3-A5 작업 카드 클릭' },
                    interactions: [{ type: 'smooth-transition' }],
                  },
                ],
              },
            ],
          },
          {
            label: '나에 대해',
            layout: 'split',
            options: { ratio: '5:5', mobileStackOrder: 'left-first' },
            interactions: [{ type: 'scroll-reveal' }],
            slots: [
              { name: '소개글', desktop: { x: 0, y: 0, w: 6, h: 3 } },
              {
                name: '경력',
                desktop: { x: 6, y: 0, w: 6, h: 3 },
                components: [{ type: 'accordion', options: { itemCount: 4, singleOpen: true } }],
              },
            ],
          },
          {
            label: '서비스',
            layout: 'card',
            options: { columnsDesktop: 3, columnsTablet: 2, columnsMobile: 1, gap: 16 },
            interactions: [{ type: 'stagger' }],
            slots: [
              { name: '서비스 1', desktop: { x: 0, y: 0, w: 4, h: 2 }, interactions: [{ type: 'hover' }] },
              { name: '서비스 2', desktop: { x: 4, y: 0, w: 4, h: 2 }, interactions: [{ type: 'hover' }] },
              { name: '서비스 3', desktop: { x: 8, y: 0, w: 4, h: 2 }, interactions: [{ type: 'hover' }] },
            ],
          },
          {
            label: '연락하기',
            layout: 'split',
            options: { ratio: '5:5', mobileStackOrder: 'left-first' },
            slots: [
              { name: '안내 문구', desktop: { x: 0, y: 0, w: 6, h: 2 } },
              {
                name: '연락 양식 (전송 버튼)',
                desktop: { x: 6, y: 0, w: 6, h: 3 },
                interactions: [{ type: 'micro-interaction' }],
                components: [
                  {
                    type: 'toast',
                    options: { position: 'bottom-right', variant: 'success', trigger: 'S6-A2의 전송 버튼' },
                  },
                ],
              },
            ],
          },
          {
            label: '푸터',
            layout: 'footer',
            options: { linkGroupCount: 2, showBottomBar: true, mobileLayout: '1col' },
            slots: [
              { name: '링크 묶음 1', desktop: { x: 0, y: 0, w: 6, h: 2 } },
              { name: '링크 묶음 2', desktop: { x: 6, y: 0, w: 6, h: 2 } },
              { name: '하단 줄', desktop: { x: 0, y: 2, w: 12, h: 1 } },
            ],
          },
        ]
      ),
  },
  {
    id: 'product-detail',
    code: 'T4',
    name: '상품 상세 페이지',
    purpose: '쇼핑몰 상품 하나의 구매 화면',
    preset: 'smooth',
    build: () =>
      buildDocFromSpecs(
        'product-detail',
        '상품 상세 페이지',
        '상품 이미지·옵션·후기를 확인하고 장바구니 담기 및 구매 전환',
        'smooth',
        [
          {
            label: '상단 메뉴',
            layout: 'sticky-header',
            options: { height: 72, shrinkOnScroll: false, transparentToOpaque: false },
            slots: [
              { name: '로고', desktop: { x: 0, y: 0, w: 3, h: 1 }, tablet: { x: 0, y: 0, w: 3, h: 1 }, mobile: { x: 0, y: 0, w: 5, h: 1 } },
              {
                name: '카테고리',
                desktop: { x: 3, y: 0, w: 6, h: 1 },
                tablet: { x: 3, y: 0, w: 6, h: 1 },
                mobile: { x: 0, y: 1, w: 12, h: 1 },
                hidden: { mobile: true },
                components: [{ type: 'dropdown', options: { openMethod: 'hover', itemCount: 6 } }],
              },
              { name: '검색·장바구니', desktop: { x: 9, y: 0, w: 3, h: 1 }, tablet: { x: 9, y: 0, w: 3, h: 1 }, mobile: { x: 5, y: 0, w: 7, h: 1 } },
            ],
          },
          {
            label: '구매 영역',
            layout: 'split',
            options: { ratio: '5:5', mobileStackOrder: 'left-first' },
            slots: [
              {
                name: '이미지 갤러리',
                desktop: { x: 0, y: 0, w: 6, h: 4 },
                components: [
                  {
                    type: 'carousel',
                    options: { visibleDesktop: 1, visibleTablet: 1, visibleMobile: 1, showArrows: true, showDots: true },
                  },
                ],
              },
              {
                name: '상품 정보 (제목·가격·옵션·구매 버튼)',
                desktop: { x: 6, y: 0, w: 6, h: 4 },
                interactions: [{ type: 'micro-interaction' }],
                components: [
                  { type: 'dropdown', options: { openMethod: 'click', itemCount: 4 } },
                  {
                    type: 'snackbar',
                    options: {
                      position: 'bottom-center',
                      hasAction: true,
                      actionLabel: '장바구니 보기',
                      trigger: 'S2-A2의 장바구니 담기 버튼',
                    },
                  },
                ],
              },
            ],
          },
          {
            label: '상세 정보',
            layout: 'single',
            options: { maxWidth: '960px', align: 'left', showTitle: false },
            slots: [
              {
                name: '본문',
                desktop: { x: 0, y: 0, w: 12, h: 4 },
                components: [
                  {
                    type: 'tabs',
                    options: {
                      tabCount: 3,
                      tabNames: '상세 설명, 사양, 배송·반품',
                      orientation: 'horizontal',
                      mobileFallback: 'accordion',
                    },
                    interactions: [{ type: 'smooth-transition' }],
                  },
                ],
              },
            ],
          },
          {
            label: '후기',
            layout: 'single',
            options: { maxWidth: '960px', align: 'left', showTitle: true },
            interactions: [{ type: 'scroll-reveal' }],
            slots: [
              { name: '제목', desktop: { x: 0, y: 0, w: 12, h: 1 } },
              {
                name: '후기 목록',
                desktop: { x: 0, y: 1, w: 12, h: 3 },
                components: [{ type: 'skeleton', options: { shape: 'card', lines: 3 } }],
              },
            ],
          },
          {
            label: '관련 상품',
            layout: 'single',
            options: { maxWidth: 'full', align: 'left', showTitle: true },
            slots: [
              { name: '제목', desktop: { x: 0, y: 0, w: 12, h: 1 } },
              {
                name: '추천',
                desktop: { x: 0, y: 1, w: 12, h: 3 },
                interactions: [{ type: 'hover' }],
                components: [
                  {
                    type: 'carousel',
                    options: { visibleDesktop: 4, visibleTablet: 2, visibleMobile: 2, showArrows: true, showDots: false },
                  },
                ],
              },
            ],
          },
          {
            label: '푸터',
            layout: 'footer',
            options: { linkGroupCount: 4, showBottomBar: true, mobileLayout: 'accordion' },
            slots: [
              { name: '링크 묶음 1', desktop: { x: 0, y: 0, w: 3, h: 2 } },
              { name: '링크 묶음 2', desktop: { x: 3, y: 0, w: 3, h: 2 } },
              { name: '링크 묶음 3', desktop: { x: 6, y: 0, w: 3, h: 2 } },
              { name: '링크 묶음 4', desktop: { x: 9, y: 0, w: 3, h: 2 } },
              { name: '하단 줄', desktop: { x: 0, y: 2, w: 12, h: 1 } },
            ],
          },
        ]
      ),
  },
  {
    id: 'blog-article',
    code: 'T5',
    name: '블로그·아티클 글 페이지',
    purpose: '긴 글 읽기 중심 레이아웃',
    preset: 'subtle',
    build: () =>
      buildDocFromSpecs(
        'blog-article',
        '블로그 아티클 페이지',
        '긴 글을 편안하게 읽고 목차와 관련 글을 탐색',
        'subtle',
        [
          {
            label: '상단 메뉴',
            layout: 'sticky-header',
            options: { height: 64, shrinkOnScroll: true, shrinkHeight: 52, transparentToOpaque: false },
            slots: [
              { name: '로고', desktop: { x: 0, y: 0, w: 3, h: 1 }, tablet: { x: 0, y: 0, w: 4, h: 1 }, mobile: { x: 0, y: 0, w: 6, h: 1 } },
              {
                name: '메뉴',
                desktop: { x: 3, y: 0, w: 9, h: 1 },
                tablet: { x: 4, y: 0, w: 8, h: 1 },
                mobile: { x: 6, y: 0, w: 6, h: 1 },
                components: [
                  {
                    type: 'drawer',
                    options: { direction: 'right', width: '280px', trigger: 'S1-A2의 햄버거 버튼(mobile만)' },
                  },
                ],
              },
            ],
          },
          {
            label: '글 머리',
            layout: 'hero',
            options: { heightMode: 'fixed', align: 'left', mediaPosition: 'bottom' },
            slots: [
              { name: '제목', desktop: { x: 0, y: 0, w: 12, h: 1 } },
              { name: '작성자·날짜', desktop: { x: 0, y: 1, w: 12, h: 1 } },
              { name: '대표 이미지', desktop: { x: 0, y: 2, w: 12, h: 2 } },
            ],
          },
          {
            label: '본문',
            layout: 'sidebar',
            options: { position: 'right', stickyInSection: true, mobileDrawer: true },
            slots: [
              {
                name: '본문',
                desktop: { x: 0, y: 0, w: 8, h: 6 },
                tablet: { x: 0, y: 0, w: 8, h: 6 },
                mobile: { x: 0, y: 0, w: 12, h: 6 },
                components: [{ type: 'tooltip', options: { placement: 'top' } }],
              },
              {
                name: '목차',
                desktop: { x: 8, y: 0, w: 4, h: 4 },
                tablet: { x: 8, y: 0, w: 4, h: 4 },
                mobile: { x: 0, y: 6, w: 12, h: 1 },
                hidden: { mobile: true },
                note: '모바일에서 S3-A2-C1 Drawer로 대체',
                components: [
                  {
                    type: 'drawer',
                    options: { direction: 'bottom', width: '100%', trigger: 'S3-A1의 목차 버튼(mobile만)' },
                    interactions: [{ type: 'smooth-transition' }],
                  },
                ],
              },
            ],
          },
          {
            label: '관련 글',
            layout: 'card',
            options: { columnsDesktop: 3, columnsTablet: 2, columnsMobile: 1, gap: 16 },
            interactions: [{ type: 'stagger' }],
            slots: [
              { name: '관련 글 1', desktop: { x: 0, y: 0, w: 4, h: 2 }, interactions: [{ type: 'hover' }], components: [{ type: 'skeleton', options: { shape: 'card', lines: 2 } }] },
              { name: '관련 글 2', desktop: { x: 4, y: 0, w: 4, h: 2 }, interactions: [{ type: 'hover' }], components: [{ type: 'skeleton', options: { shape: 'card', lines: 2 } }] },
              { name: '관련 글 3', desktop: { x: 8, y: 0, w: 4, h: 2 }, interactions: [{ type: 'hover' }], components: [{ type: 'skeleton', options: { shape: 'card', lines: 2 } }] },
            ],
          },
          {
            label: '푸터',
            layout: 'footer',
            options: { linkGroupCount: 3, showBottomBar: true, mobileLayout: 'accordion' },
            slots: [
              { name: '링크 묶음 1', desktop: { x: 0, y: 0, w: 4, h: 2 } },
              { name: '링크 묶음 2', desktop: { x: 4, y: 0, w: 4, h: 2 } },
              { name: '링크 묶음 3', desktop: { x: 8, y: 0, w: 4, h: 2 } },
              { name: '하단 줄', desktop: { x: 0, y: 2, w: 12, h: 1 } },
            ],
          },
        ]
      ),
  },
];

export const TEMPLATE_MAP = Object.fromEntries(
  TEMPLATES.map((t) => [t.id, t])
) as Record<TemplateId, TemplateMeta>;
