// 핵심 명세 테스트 — 템플릿·ID 규칙·분할·병합·되돌리기·프롬프트 출력
import { beforeEach, describe, expect, it } from 'vitest';
import {
  canAttachInteraction,
  COMPONENT_CATALOG,
  INTERACTION_CATALOG,
  LAYOUT_CATALOG,
} from '../data/catalog';
import { getEffectiveInteractionOptions } from '../data/presets';
import { TEMPLATES } from '../data/templates';
import { useDocStore } from '../store/useDocStore';
import { canMergeRects } from '../utils/grid';
import { generatePromptMarkdown } from '../utils/promptGenerator';
import { validateDoc } from '../utils/validation';
import { DESIGN_STYLES, loadDesignStyle, splitDesignDoc } from '../data/designStyles';

describe('Frontend Composer Core Specification', () => {
  beforeEach(() => {
    useDocStore.getState().loadTemplate('blank');
  });

  it('§6: all 5 start templates build cleanly with 0 warnings and valid 12-col rects', () => {
    const nonBlank = TEMPLATES.filter((t) => t.id !== 'blank' && t.group !== 'public');
    expect(nonBlank).toHaveLength(5);

    for (const tpl of nonBlank) {
      const doc = tpl.build();
      expect(doc.sections.length).toBeGreaterThan(0);

      // T2 and T5 default to subtle preset
      if (tpl.id === 'admin-dashboard' || tpl.id === 'blog-article') {
        expect(doc.motionPreset).toBe('subtle');
      } else {
        expect(doc.motionPreset).toBe('smooth');
      }

      // Every slot rect fits within 12 cols on all 3 breakpoints
      for (const sec of doc.sections) {
        for (const sl of sec.slots) {
          for (const bp of ['desktop', 'tablet', 'mobile'] as const) {
            const r = sl.rect[bp];
            expect(r.x).toBeGreaterThanOrEqual(0);
            expect(r.w).toBeGreaterThanOrEqual(1);
            expect(r.x + r.w).toBeLessThanOrEqual(12);
            expect(r.h).toBeGreaterThanOrEqual(1);
          }
        }
      }

      // Immediate export has 0 warnings
      const warnings = validateDoc(doc);
      expect(warnings).toEqual([]);
    }
  });

  it('§5.1 & §7: IDs persist on reorder, deleted IDs never reused, footer cannot be duplicated', () => {
    const store = useDocStore.getState();
    const s1 = store.addSection('sticky-header');
    const s2 = store.addSection('hero');
    const s3 = store.addSection('footer');
    expect([s1, s2, s3]).toEqual(['S1', 'S2', 'S3']);

    // Reorder S1 and S2 -> IDs stay S2, S1, S3
    store.reorderSections(0, 1);
    expect(useDocStore.getState().doc.sections.map((s) => s.id)).toEqual([
      'S2',
      'S1',
      'S3',
    ]);

    // Delete S1 and add new -> gets S4, never reuses S1
    store.deleteSection('S1');
    const s4 = store.addSection('single');
    expect(s4).toBe('S4');

    // Footer cannot be duplicated
    const dupFooter = store.duplicateSection('S3');
    expect(dupFooter.ok).toBe(false);
  });

  it('§7: all 8 layouts add cleanly, split/merge enforce rectangular rule and ID rules', () => {
    const store = useDocStore.getState();
    for (const layout of LAYOUT_CATALOG) {
      const id = store.addSection(layout.type);
      expect(id).toMatch(/^S\d+$/);
    }
    expect(useDocStore.getState().doc.sections).toHaveLength(8);

    // Split a single section's body slot (12x3) vertically into 2 slots
    const singleSec = useDocStore
      .getState()
      .doc.sections.find((s) => s.layout === 'single')!;
    const bodySlot = singleSec.slots[1];
    store.addComponent(singleSec.id, bodySlot.id, 'tabs');

    const splitRes = store.splitSlot(singleSec.id, bodySlot.id, 'vertical');
    expect(splitRes.ok).toBe(true);

    const updatedSec = useDocStore
      .getState()
      .doc.sections.find((s) => s.id === singleSec.id)!;
    // Original slot kept ID and component
    const origAfter = updatedSec.slots.find((sl) => sl.id === bodySlot.id)!;
    expect(origAfter.components).toHaveLength(1);
    expect(origAfter.rect.desktop.w).toBe(6);

    // Rectangular merge succeeds and keeps FIRST selected ID
    const newPiece = updatedSec.slots.find(
      (sl) => sl.id !== singleSec.slots[0].id && sl.id !== bodySlot.id
    )!;
    const mergeRes = store.mergeSlots(singleSec.id, [newPiece.id, origAfter.id]);
    expect(mergeRes.ok).toBe(true);
    const mergedSec = useDocStore
      .getState()
      .doc.sections.find((s) => s.id === singleSec.id)!;
    expect(mergedSec.slots.some((sl) => sl.id === newPiece.id)).toBe(true);
    expect(mergedSec.slots.some((sl) => sl.id === origAfter.id)).toBe(false);

    // Non-rectangular (L-shape) merge is rejected
    const lShape = canMergeRects([
      { x: 0, y: 0, w: 6, h: 1 },
      { x: 0, y: 1, w: 3, h: 1 },
    ]);
    expect(lShape.ok).toBe(false);
    expect(lShape.reason).toContain('직사각형');
  });

  it('§5.1: moving a slot to another section issues a new ID and stores previousId', () => {
    const store = useDocStore.getState();
    const s1 = store.addSection('single');
    const s2 = store.addSection('single');
    const slotToMove = useDocStore.getState().doc.sections[0].slots[0].id; // S1-A1

    store.moveSlotToSection(s1, slotToMove, s2);
    const targetSec = useDocStore.getState().doc.sections.find((s) => s.id === s2)!;
    const moved = targetSec.slots.find((sl) => sl.previousId === slotToMove);
    expect(moved).toBeDefined();
    expect(moved!.id).toMatch(/^S2-A\d+$/);
  });

  it('§7.2 & §7.3: supports 50+ undo steps and per-breakpoint custom rects', () => {
    const store = useDocStore.getState();
    const s1 = store.addSection('split');
    const slotId = useDocStore.getState().doc.sections[0].slots[0].id;

    // 55 edits
    for (let i = 1; i <= 55; i++) {
      store.updateSectionLabel(s1, `Label ${i}`);
    }
    expect(useDocStore.getState().doc.sections[0].label).toBe('Label 55');
    for (let i = 0; i < 50; i++) {
      useDocStore.getState().undo();
    }
    expect(useDocStore.getState().doc.sections[0].label).toBe('Label 5');

    // Breakpoint-specific edit marks customRect
    store.updateSectionSlotRects(s1, 'mobile', [
      { slotId, rect: { x: 0, y: 0, w: 6, h: 2 } },
    ]);
    const sl = useDocStore.getState().doc.sections[0].slots[0];
    expect(sl.rect.mobile.w).toBe(6);
    expect(sl.rect.desktop.w).toBe(6);
    expect(sl.customRect?.mobile).toBe(true);
  });

  it('§8: all 10 components attach and missing overlay triggers produce warnings', () => {
    const store = useDocStore.getState();
    const s1 = store.addSection('single');
    const slotId = useDocStore.getState().doc.sections[0].slots[0].id;

    for (const c of COMPONENT_CATALOG) {
      const cid = store.addComponent(s1, slotId, c.type);
      expect(cid).toMatch(/^S1-A1-C\d+$/);
    }

    const warnings = validateDoc(useDocStore.getState().doc);
    // modal, drawer, toast, snackbar, popover, command-palette = 6 missing triggers
    const triggerWarnings = warnings.filter((w) => w.category === 'trigger');
    expect(triggerWarnings).toHaveLength(6);
  });

  it('§9: interaction target rules, preset vs custom override, batch apply, and conflict warnings', () => {
    expect(canAttachInteraction('hover', 'section').allowed).toBe(false);
    expect(canAttachInteraction('hover', 'slot').allowed).toBe(true);
    expect(canAttachInteraction('smooth-transition', 'slot').allowed).toBe(false);
    expect(
      canAttachInteraction('smooth-transition', 'component', 'tabs').allowed
    ).toBe(true);

    const store = useDocStore.getState();
    const s1 = store.addSection('sticky-header');
    const s2 = store.addSection('card');
    const slot1 = useDocStore.getState().doc.sections[1].slots[0].id;

    // Batch apply recommended interactions
    const applied = store.applyRecommendedInteractions();
    expect(applied).toBeGreaterThan(0);

    // Customize hover on slot1
    store.updateInteractionOptions(
      { kind: 'slot', sectionId: s2, slotId: slot1 },
      'hover',
      { effect: '색 변화', intensity: '강하게' }
    );

    // Switch preset to lively
    store.setMotionPreset('lively');
    const sec2 = useDocStore.getState().doc.sections.find((s) => s.id === s2)!;
    const customHover = sec2.slots[0].interactions.find((i) => i.type === 'hover')!;
    const presetHover = sec2.slots[1].interactions.find((i) => i.type === 'hover')!;

    expect(customHover.custom).toBe(true);
    expect(
      getEffectiveInteractionOptions('lively', 'hover', customHover.options, customHover.custom)
        .effect
    ).toBe('색 변화');
    expect(
      getEffectiveInteractionOptions('lively', 'hover', presetHover.options, presetHover.custom)
        .effect
    ).toBe('확대+그림자');

    // Conflict warnings: Parallax + Scroll Snap, Glassmorphism on plain section, 2 footers
    const s3 = store.addSection('single');
    store.addInteraction({ kind: 'section', sectionId: s3 }, 'parallax');
    store.addInteraction({ kind: 'section', sectionId: s3 }, 'scroll-snap');
    store.addInteraction({ kind: 'section', sectionId: s3 }, 'glassmorphism');
    store.addSection('footer');
    store.addSection('footer');

    const warnings = validateDoc(useDocStore.getState().doc);
    expect(warnings.some((w) => w.message.includes('Parallax'))).toBe(true);
    expect(warnings.some((w) => w.message.includes('Glassmorphism'))).toBe(true);
    expect(warnings.some((w) => w.category === 'footer')).toBe(true);
    expect(s1).toBe('S1');
  });

  it('§10: prompt generator outputs structured Markdown with data-spec-id and custom markers', () => {
    const store = useDocStore.getState();
    store.loadTemplate('saas-landing');
    store.updateMeta({
      title: '테스트 랜딩',
      purpose: '가입 전환',
      reference: 'https://example.com',
    });

    // Customize one interaction
    const s4 = useDocStore.getState().doc.sections.find((s) => s.id === 'S4')!;
    store.updateInteractionOptions(
      { kind: 'slot', sectionId: s4.id, slotId: s4.slots[0].id },
      'hover',
      { intensity: '8px' }
    );

    const doc = useDocStore.getState().doc;
    const md = generatePromptMarkdown(doc, validateDoc(doc));
    expect(md).toContain('# 프론트엔드 구축 설계서: 테스트 랜딩');
    expect(md).toContain('data-spec-id');
    expect(md).toContain('prefers-reduced-motion');
    expect(md).toContain('| 1 | S1 | 상단 메뉴 | 스티키 헤더 |');
    expect(md).toContain('(직접 지정)');
    expect(md).toContain('프리셋 값');
  });

  it('모션·텍스트·스크린 카테고리: 개수, 모션 듀레이션·딜레이 프리셋 기본값, 영역에 적용', () => {
    const count = (c: string) => INTERACTION_CATALOG.filter((i) => i.category === c).length;
    expect([count('interaction'), count('motion'), count('text'), count('screen')]).toEqual([16, 6, 8, 12]);

    expect(getEffectiveInteractionOptions('subtle', 'slide', {}, false)).toEqual({ durationMs: 150, delayMs: 0 });
    expect(getEffectiveInteractionOptions('lively', 'spring', {}, false)).toEqual({ durationMs: 450, delayMs: 0 });
    expect(getEffectiveInteractionOptions('smooth', 'typewriter', {}, false)).toEqual({});

    const store = useDocStore.getState();
    const sid = store.addSection('single');
    const slotId = useDocStore.getState().doc.sections.find((s) => s.id === sid)!.slots[0].id;
    const target = { kind: 'slot' as const, sectionId: sid, slotId };
    expect(store.addInteraction(target, 'slide').ok).toBe(true);
    store.updateInteractionOptions(target, 'slide', { durationMs: 600, delayMs: 100 });
    const slide = useDocStore.getState().doc.sections.find((s) => s.id === sid)!.slots[0].interactions[0];
    expect(getEffectiveInteractionOptions('smooth', 'slide', slide.options, slide.custom)).toEqual({ durationMs: 600, delayMs: 100 });
    // 텍스트 계열은 섹션에 붙일 수 없음
    expect(canAttachInteraction('typewriter', 'section').allowed).toBe(false);
  });

  it('입력·내비게이션·피드백·미디어 컴포넌트: 개수, 기본 옵션, 프롬프트 출력', () => {
    const count = (c: string) => COMPONENT_CATALOG.filter((i) => i.category === c).length;
    expect([count('component'), count('input'), count('navigation'), count('feedback'), count('media')]).toEqual([14, 11, 10, 12, 4]);
    // fields가 있으면 모든 칸에 기본값이 있어야 함
    for (const m of COMPONENT_CATALOG) {
      for (const f of m.fields ?? []) expect(m.defaultOptions).toHaveProperty(f.key);
    }

    const store = useDocStore.getState();
    const sid = store.addSection('single');
    const slotId = useDocStore.getState().doc.sections.find((s) => s.id === sid)!.slots[0].id;
    const inputId = store.addComponent(sid, slotId, 'text-input')!;
    store.addComponent(sid, slotId, 'drawer');
    store.updateComponentOptions(sid, slotId, inputId, { placeholder: '이메일 주소', required: true });

    const md = generatePromptMarkdown(useDocStore.getState().doc);
    expect(md).toContain(`${inputId} Text Input — 입력 종류 텍스트, 라벨 이름, 플레이스홀더 이메일 주소, 필수 입력`);
    expect(md).toContain('열리는 방식 위에 덮기');
  });

  it('디자인 스타일: 34종 로드, 웹/슬라이드 장 구분, 원문 전체가 프롬프트 §5에 포함', async () => {
    // frontend-slides 34종 + KRDS
    expect(DESIGN_STYLES).toHaveLength(35);
    for (const st of DESIGN_STYLES.filter((x) => x.slug !== 'krds')) {
      const md = await loadDesignStyle(st.slug)!;
      const parts = splitDesignDoc(md);
      expect(parts.tokens).toContain('colors:');
      expect(parts.slide.some((c) => c.startsWith('## Frontend Slides Fixed-Stage Policy'))).toBe(true);
      expect(parts.web.some((c) => c.startsWith('## Colors'))).toBe(true);
    }

    const md = await loadDesignStyle('coral')!;
    const store = useDocStore.getState();
    store.updateMeta({ designStyle: 'coral' });
    const out = generatePromptMarkdown(useDocStore.getState().doc, [], md);
    expect(out).toContain('## 5. 디자인 스타일: Coral');
    expect(out).toContain('MIT License');
    // 원문의 모든 장 제목이 빠짐없이 들어감 (두 단계 내려서)
    const headings = md.replace(/\r\n/g, '\n').match(/^## .+$/gm)!;
    for (const h of headings) expect(out).toContain('#' + '#'.repeat(2) + h.slice(2));
    expect(out.indexOf('### A.')).toBeLessThan(out.indexOf('#### Colors'));
    expect(out.indexOf('### B.')).toBeLessThan(out.indexOf('#### Frontend Slides Fixed-Stage Policy'));
    // 스타일을 고르지 않으면 §5가 없음
    store.updateMeta({ designStyle: undefined });
    expect(generatePromptMarkdown(useDocStore.getState().doc)).not.toContain('## 5. 디자인 스타일');
  });
});
