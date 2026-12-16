// 출력 전 검증 — 푸터·인터랙션·접근성·트리거 ID 경고
import { IMAGE_SLOT_PATTERN, PUBLIC_OFF_BY_DEFAULT } from '../data/a11y';
import { COMPONENT_MAP, INTERACTION_MAP } from '../data/catalog';
import { Doc, ValidationWarning } from '../types/spec';

export function validateDoc(doc: Doc): ValidationWarning[] {
  const warnings: ValidationWarning[] = [];
  const isPublic = Boolean(doc.meta.publicMode);
  let warnIdx = 1;
  const push = (
    category: ValidationWarning['category'],
    message: string,
    targetId?: string
  ) => {
    warnings.push({
      id: `W${warnIdx++}`,
      severity: 'warning',
      category,
      targetId,
      message,
    });
  };

  // 1. Footer rules (§7.1 & §9.3): max 1 footer, must be at bottom
  const footerIndices = doc.sections
    .map((s, idx) => (s.layout === 'footer' ? idx : -1))
    .filter((idx) => idx !== -1);

  if (footerIndices.length > 1) {
    push(
      'footer',
      `푸터 섹션이 ${footerIndices.length}개 있습니다. 푸터는 페이지 맨 아래에 하나만 둘 수 있습니다.`,
      doc.sections[footerIndices[1]].id
    );
  }
  if (footerIndices.length > 0) {
    const firstFooterIdx = footerIndices[0];
    if (firstFooterIdx < doc.sections.length - 1) {
      push(
        'footer',
        `푸터(${doc.sections[firstFooterIdx].id}) 아래에 다른 섹션이 있습니다. 푸터는 페이지 맨 아래에 두어야 합니다.`,
        doc.sections[firstFooterIdx].id
      );
    }
  }

  // 2. Per-section, slot, component checks
  for (const section of doc.sections) {
    const sectionHasParallax = section.interactions.some((i) => i.type === 'parallax');
    const sectionHasScrollSnap = section.interactions.some((i) => i.type === 'scroll-snap');
    const slotHasParallax = section.slots.some((slot) =>
      slot.interactions.some((i) => i.type === 'parallax')
    );
    const compHasScrollSnap = section.slots.some((slot) =>
      slot.components.some((c) => c.interactions.some((i) => i.type === 'scroll-snap'))
    );

    // Parallax + Scroll Snap conflict in same scroll area
    if (
      (sectionHasParallax || slotHasParallax) &&
      (sectionHasScrollSnap || compHasScrollSnap)
    ) {
      push(
        'interaction',
        `${section.id}(${section.label}): Parallax와 Scroll Snap이 같은 스크롤 영역에 함께 적용되어 스크롤 동작이 서로 간섭할 수 있습니다.`,
        section.id
      );
    }

    // Stagger on section with <= 1 slot
    if (
      section.interactions.some((i) => i.type === 'stagger') &&
      section.slots.length <= 1
    ) {
      push(
        'interaction',
        `${section.id}(${section.label}): 자식이 ${section.slots.length}개인 섹션에 Stagger가 적용되어 효과가 없습니다.`,
        section.id
      );
    }

    if (isPublic) {
      for (const i of section.interactions.filter((x) => PUBLIC_OFF_BY_DEFAULT.includes(x.type))) {
        push(
          'accessibility',
          `${section.id}(${section.label}): ${INTERACTION_MAP[i.type].name}은(는) 공공 모드에서 기본으로 끄는 인터랙션입니다.`,
          section.id
        );
      }
    }

    // Glassmorphism on a section without overlapping/background context
    // Sticky header floats over scrolled content, and hero with background media has backdrop.
    // Plain sections without background have nothing behind them to blur.
    const hasGlassOnSection = section.interactions.some((i) => i.type === 'glassmorphism');
    if (hasGlassOnSection) {
      const hasBackdropContext =
        section.layout === 'sticky-header' ||
        (section.layout === 'hero' && section.options.mediaPosition === 'background') ||
        Boolean(section.options.hasBackground);
      if (!hasBackdropContext) {
        push(
          'interaction',
          `${section.id}(${section.label}): 배경이나 겹치는 콘텐츠가 없는 섹션 위에 Glassmorphism이 적용되어 뒤에 비칠 내용이 없어 효과가 안 보입니다.`,
          section.id
        );
      }
    }

    for (const slot of section.slots) {
      // Stagger on slot with <= 1 component
      if (
        slot.interactions.some((i) => i.type === 'stagger') &&
        slot.components.length <= 1
      ) {
        push(
          'interaction',
          `${slot.id}(${slot.name}): 자식 컴포넌트가 ${slot.components.length}개인 영역에 Stagger가 적용되어 효과가 없습니다.`,
          slot.id
        );
      }

      // 접근성: 이미지 영역의 대체 텍스트 메모 (공공 모드만 — 일반 모드는 §0-1 지시로 충분)
      if (isPublic && IMAGE_SLOT_PATTERN.test(slot.name) && !slot.alt?.trim()) {
        push(
          'accessibility',
          `${slot.id}(${slot.name}): 이미지 영역에 대체 텍스트 메모가 없습니다. 장식 이미지면 "장식"이라고 적으세요.`,
          slot.id
        );
      }

      if (isPublic) {
        const restricted = [
          ...slot.interactions,
          ...slot.components.flatMap((c) => c.interactions),
        ].filter((i) => PUBLIC_OFF_BY_DEFAULT.includes(i.type));
        for (const i of restricted) {
          push(
            'accessibility',
            `${slot.id}(${slot.name}): ${INTERACTION_MAP[i.type].name}은(는) 공공 모드에서 기본으로 끄는 인터랙션입니다. 움직임·포인터에 민감한 사용자에게 불편할 수 있습니다.`,
            slot.id
          );
        }
      }

      for (const comp of slot.components) {
        const meta = COMPONENT_MAP[comp.type];
        const o = comp.options;
        // 접근성 (제안서 6.3 ④)
        if (comp.type === 'carousel' && o.autoplay && !o.pauseButton) {
          push(
            'accessibility',
            `${comp.id}(${meta.name}): 자동 재생 Carousel에 정지·재생 버튼이 없습니다.`,
            comp.id
          );
        }
        if (comp.type === 'dropdown' && o.openMethod === 'hover') {
          push(
            'accessibility',
            `${comp.id}(${meta.name}): 호버로만 열리는 Dropdown은 키보드·터치 사용자가 열 수 없습니다. 클릭으로 바꾸세요.`,
            comp.id
          );
        }
        if (
          (comp.type === 'text-input' || comp.type === 'toggle') &&
          !String(o.label ?? '').trim()
        ) {
          push('accessibility', `${comp.id}(${meta.name}): 라벨이 비어 있습니다.`, comp.id);
        }
        // Overlay trigger check (§8)
        if (meta.requiresTrigger) {
          const trigger = String(comp.options.trigger ?? '').trim();
          if (!trigger) {
            push(
              'trigger',
              `${comp.id}(${meta.name}): 화면 위에 뜨는 요소는 여는 위치(트리거 ID)를 반드시 지정해야 합니다.`,
              comp.id
            );
          }
        }
      }
    }
  }

  return warnings;
}
