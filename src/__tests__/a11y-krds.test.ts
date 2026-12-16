// 웹 접근성·KRDS 공공 모드 테스트 — 규칙 누락·경고·공공 템플릿
import { beforeEach, describe, expect, it } from 'vitest';
import {
  A11Y_BASELINE,
  COMPONENT_A11Y,
  INTERACTION_A11Y,
  KRDS_COMPONENT,
  PUBLIC_FOOTER_ITEMS,
  PUBLIC_HEADER_ITEMS,
} from '../data/a11y';
import { COMPONENT_CATALOG, INTERACTION_CATALOG } from '../data/catalog';
import { DESIGN_STYLES, loadDesignStyle, splitDesignDoc } from '../data/designStyles';
import { TEMPLATES } from '../data/templates';
import { useDocStore } from '../store/useDocStore';
import { checkSlotRect } from '../utils/grid';
import { generateA11yAuditPrompt, generatePromptMarkdown } from '../utils/promptGenerator';
import { validateDoc } from '../utils/validation';

const doc = () => useDocStore.getState().doc;
const store = () => useDocStore.getState();

describe('제안서 6장: 웹 접근성·KRDS', () => {
  beforeEach(() => {
    store().loadTemplate('blank');
  });

  it('6.6-1: 모든 출력에 §0-1 접근성 기준 포함 (공공 모드 꺼도 유지)', () => {
    store().loadTemplate('saas-landing');
    const md = generatePromptMarkdown(doc());
    expect(doc().meta.publicMode).toBeFalsy();
    expect(md).toContain('## 0-1. 접근성 기준 (KWCAG 2.2 · WCAG 2.2 AA)');
    for (const rule of A11Y_BASELINE) expect(md).toContain(rule);
    expect(md).not.toContain('## 0-2. 공공 모드');
    expect(md).not.toContain('KRDS 대응');
  });

  it('6.6-2: 컴포넌트 30종·인터랙션 30종 모두 접근성 규칙 보유, 컴포넌트 줄 아래 출력', () => {
    expect(COMPONENT_CATALOG).toHaveLength(30);
    expect(INTERACTION_CATALOG).toHaveLength(30);
    for (const c of COMPONENT_CATALOG) expect(COMPONENT_A11Y[c.type]?.length).toBeGreaterThan(10);
    for (const i of INTERACTION_CATALOG) expect(INTERACTION_A11Y[i.type]?.length).toBeGreaterThan(5);

    const sid = store().addSection('single');
    const slotId = doc().sections[0].slots[0].id;
    const mid = store().addComponent(sid, slotId, 'modal')!;
    store().addInteraction({ kind: 'slot', sectionId: sid, slotId }, 'typewriter');
    const md = generatePromptMarkdown(doc());
    expect(md).toContain(`  - ${mid} Modal — `);
    expect(md).toContain(`    - 접근성: ${COMPONENT_A11Y.modal}`);
    expect(md).toContain(`- Typewriter — 접근성: ${INTERACTION_A11Y.typewriter}`);
  });

  it('6.6-3: 공공 모드 스위치 — KRDS·절제·기본 끔 인터랙션이 한 번에 적용', () => {
    const sid = store().addSection('card');
    const slotId = doc().sections[0].slots[0].id;
    store().addInteraction({ kind: 'slot', sectionId: sid, slotId }, 'tilt-3d');
    store().addInteraction({ kind: 'slot', sectionId: sid, slotId }, 'marquee');
    store().addInteraction({ kind: 'section', sectionId: sid }, 'custom-cursor');
    store().addComponent(sid, slotId, 'drawer');

    const removed = store().setPublicMode(true);
    expect(removed).toBe(2);
    const d = doc();
    expect(d.meta).toMatchObject({ publicMode: true, designStyle: 'krds', krdsLevel: 'recommended', krdsImpl: 'tokens' });
    expect(d.motionPreset).toBe('subtle');
    expect(d.sections[0].slots[0].interactions.map((i) => i.type)).toEqual(['marquee']);

    store().updateMeta({ krdsLevel: 'required', krdsImpl: 'kit' });
    const md = generatePromptMarkdown(doc());
    expect(md).toContain('## 0-2. 공공 모드');
    expect(md).toContain('적용 수준: 필수');
    expect(md).toContain('구현 방식: KRDS HTML 키트');
    expect(md).toContain('Pretendard GOV');
    expect(md).toContain('Marquee (프리셋 값) — 공공 모드: 정지 버튼 필수');
    expect(md).toContain('    - KRDS 미수록'); // Drawer

    // 되돌리기: updateMeta 1번 + 공공 모드 1번이면 원상태
    store().undo();
    store().undo();
    expect(doc().meta.publicMode).toBeFalsy();
    expect(doc().sections[0].slots[0].interactions).toHaveLength(2);
  });

  it('6.6-4: 접근성 경고 5종', () => {
    const sid = store().addSection('hero');
    const slots = doc().sections[0].slots;
    const media = slots.find((s) => s.name === '미디어')!;
    const a1 = slots[0].id;
    const car = store().addComponent(sid, a1, 'carousel')!;
    store().updateComponentOptions(sid, a1, car, { autoplay: true });
    const dd = store().addComponent(sid, a1, 'dropdown')!;
    store().updateComponentOptions(sid, a1, dd, { openMethod: 'hover' });
    const inp = store().addComponent(sid, a1, 'text-input')!;
    store().updateComponentOptions(sid, a1, inp, { label: '' });
    store().addInteraction({ kind: 'slot', sectionId: sid, slotId: a1 }, 'magnetic-button');

    const acc = () => validateDoc(doc()).filter((w) => w.category === 'accessibility');
    // 공공 모드 전: 캐러셀·호버 드롭다운·빈 라벨 3종
    expect(acc().map((w) => w.targetId).sort()).toEqual([car, dd, inp].sort());

    // 공공 모드 후: 이미지 대체 텍스트 + 제한 인터랙션까지 5종 (켤 때 magnetic은 빠지므로 다시 붙임)
    store().setPublicMode(true);
    store().addInteraction({ kind: 'slot', sectionId: sid, slotId: a1 }, 'magnetic-button');
    const msgs = acc().map((w) => w.message);
    expect(msgs).toHaveLength(5);
    expect(msgs.some((m) => m.includes(media.id) && m.includes('대체 텍스트'))).toBe(true);
    expect(msgs.some((m) => m.includes('Magnetic Button'))).toBe(true);

    // 고치면 사라짐
    store().updateComponentOptions(sid, a1, car, { pauseButton: true });
    store().updateComponentOptions(sid, a1, dd, { openMethod: 'click' });
    store().updateComponentOptions(sid, a1, inp, { label: '이름' });
    store().updateSlot(sid, media.id, { alt: '서비스 화면 예시' });
    store().removeInteraction({ kind: 'slot', sectionId: sid, slotId: a1 }, 'magnetic-button');
    expect(acc()).toEqual([]);
    expect(generatePromptMarkdown(doc())).toContain(`  - ${media.id} 미디어: "서비스 화면 예시"`);
    store().updateSlot(sid, media.id, { alt: '장식' });
    expect(generatePromptMarkdown(doc())).toContain(`  - ${media.id} 미디어: 장식 이미지 — alt=""`);
    expect(generateA11yAuditPrompt(doc())).toContain('장식 이미지: alt=""');
  });

  it('6.6-5: KRDS 스타일 — 목록 맨 위, 공식 토큰 값, 출처 표기', async () => {
    expect(DESIGN_STYLES[0].slug).toBe('krds');
    const md = await loadDesignStyle('krds')!;
    const parts = splitDesignDoc(md);
    // KRDS-uiux/krds-uiux krds_tokens.css: primary-50 #256ef4, gray-90 #1e2124
    expect(parts.tokens).toContain('primary: "#256ef4"');
    expect(parts.tokens).toContain('text-basic: "#1e2124"');
    expect(parts.tokens).toContain("Pretendard GOV");
    expect(parts.slide).toEqual([]);
    expect(parts.web.some((c) => c.startsWith('## High Contrast Mode'))).toBe(true);

    store().updateMeta({ designStyle: 'krds' });
    const out = generatePromptMarkdown(doc(), [], md);
    expect(out).toContain('## 5. 디자인 스타일: KRDS');
    expect(out).toContain('github.com/KRDS-uiux/krds-uiux');
    expect(out).not.toContain('### B. 슬라이드');
    expect(out).not.toContain('MIT License');
  });

  it('6.6-6: KRDS 컴포넌트 대응표 — 30종 모두 정의, 공공 모드 컴포넌트 줄에 표기', () => {
    for (const c of COMPONENT_CATALOG) expect(KRDS_COMPONENT).toHaveProperty(c.type);
    store().setPublicMode(true);
    const sid = store().addSection('single');
    const slotId = doc().sections[0].slots[0].id;
    store().addComponent(sid, slotId, 'tabs');
    expect(generatePromptMarkdown(doc())).toContain('    - KRDS 대응: 탭(Tab)');
  });

  it('6.6-7: 공공 템플릿 5종 — 경고 없이 출력, 12열 좌표 유효, 공공형 헤더·푸터', () => {
    const gov = TEMPLATES.filter((t) => t.group === 'public');
    expect(gov.map((t) => t.id)).toEqual(['gov-civil', 'gov-board', 'gov-dashboard', 'gov-event', 'gov-form']);
    for (const tpl of gov) {
      const d = tpl.build();
      expect(d.meta.publicMode).toBe(true);
      expect(d.meta.designStyle).toBe('krds');
      expect(d.motionPreset).toBe('subtle');
      for (const sec of d.sections) {
        for (const sl of sec.slots) {
          for (const bp of ['desktop', 'tablet', 'mobile'] as const) {
            const r = sl.rect[bp];
            expect(r.x).toBeGreaterThanOrEqual(0);
            expect(r.x + r.w).toBeLessThanOrEqual(12);
          }
        }
      }
      expect(validateDoc(d), tpl.id).toEqual([]);
      const md = generatePromptMarkdown(d);
      if (tpl.id === 'gov-dashboard') {
        expect(d.meta.krdsLevel).toBe('required'); // 내부 업무 화면
        expect(md).not.toContain(PUBLIC_HEADER_ITEMS);
      } else {
        expect(d.meta.krdsLevel).toBe('recommended'); // 국민이 쓰는 누리집
        expect(md).toContain(PUBLIC_HEADER_ITEMS);
        expect(md).toContain(PUBLIC_FOOTER_ITEMS);
      }
    }
  });

  it('6.6-8: 접근성 점검 요청서 — ID별 점검표와 수동 확인 항목', () => {
    store().loadTemplate('gov-form');
    const audit = generateA11yAuditPrompt(doc());
    expect(audit).toContain('# 접근성 점검 요청서: 온라인 접수');
    expect(audit).toContain('| 요소 ID | 항목 | 적합/부적합 | 수정안 |');
    expect(audit).toContain(`| S3-A3-C1 | Text Input | ${COMPONENT_A11Y['text-input']} |`);
    expect(audit).toContain('| S1 | 상단 메뉴 | 공공형 필수 요소:');
    expect(audit).toContain('- [ ] 키보드만으로');
  });

  it('6.6-9: 키보드 이동·크기 조절 규칙 — 12열 밖·겹침 거부', () => {
    store().addSection('split');
    const sec = doc().sections[0];
    const [left, right] = sec.slots;
    // 왼쪽 영역(0,0,6,3)을 오른쪽으로 1칸: 오른쪽 영역과 겹침
    expect(checkSlotRect(sec, left.id, 'desktop', { x: 1, y: 0, w: 6, h: 3 })).toMatch(/겹/);
    expect(checkSlotRect(sec, right.id, 'desktop', { x: 7, y: 0, w: 6, h: 3 })).toMatch(/12열/);
    expect(checkSlotRect(sec, left.id, 'desktop', { x: 0, y: 0, w: 6, h: 4 })).toBeNull();
    expect(checkSlotRect(sec, left.id, 'desktop', { x: 0, y: 0, w: 0, h: 3 })).toMatch(/1칸/);
  });
});
