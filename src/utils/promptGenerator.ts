import { COMPONENT_MAP, INTERACTION_MAP, LAYOUT_MAP } from '../data/catalog';
import { DESIGN_STYLE_SOURCE, DESIGN_STYLES, splitDesignDoc } from '../data/designStyles';
import { MOTION_PRESETS } from '../data/presets';
import {
  ComponentItem,
  Doc,
  GridRect,
  Interaction,
  LayoutType,
  Section,
  ValidationWarning,
} from '../types/spec';

function fmtRect(r: GridRect): string {
  return `${r.x},${r.y},${r.w},${r.h}`;
}

function formatSectionOptions(layout: LayoutType, opts: Record<string, unknown>): string {
  const parts: string[] = [];
  switch (layout) {
    case 'sticky-header':
      parts.push(`높이 ${opts.height ?? 72}px`);
      if (opts.shrinkOnScroll) {
        parts.push(`스크롤 시 ${opts.shrinkHeight ?? 56}px로 축소`);
      }
      if (opts.transparentToOpaque) {
        parts.push('배경 투명 → 불투명 전환');
      }
      break;
    case 'hero': {
      const hMap: Record<string, string> = {
        full: '화면 전체(100vh)',
        fixed: '고정 높이',
        compact: '낮은 높이',
      };
      const aMap: Record<string, string> = { center: '중앙 정렬', left: '좌측 정렬' };
      const mMap: Record<string, string> = {
        right: '미디어 우측',
        bottom: '미디어 하단',
        background: '미디어 배경',
        none: '미디어 없음',
      };
      parts.push(`높이 ${hMap[String(opts.heightMode ?? 'fixed')] ?? opts.heightMode}`);
      parts.push(aMap[String(opts.align ?? 'left')] ?? String(opts.align));
      parts.push(mMap[String(opts.mediaPosition ?? 'right')] ?? String(opts.mediaPosition));
      break;
    }
    case 'single': {
      const wMap: Record<string, string> = {
        full: '전체 폭',
        '960px': '본문 최대 폭 960px',
        '720px': '좁은 폭 720px',
      };
      parts.push(wMap[String(opts.maxWidth ?? '960px')] ?? String(opts.maxWidth));
      parts.push(opts.align === 'center' ? '중앙 정렬' : '좌측 정렬');
      parts.push(opts.showTitle === false ? '제목 숨김' : '제목 표시');
      break;
    }
    case 'card':
      parts.push(
        `열 수 desktop ${opts.columnsDesktop ?? 3}열 / tablet ${opts.columnsTablet ?? 2}열 / mobile ${opts.columnsMobile ?? 1}열`
      );
      parts.push(`카드 간격 ${opts.gap ?? 16}px`);
      if (opts.aspectRatio && opts.aspectRatio !== 'auto') {
        parts.push(`비율 ${opts.aspectRatio}`);
      }
      break;
    case 'bento':
      parts.push(`셀 간격 ${opts.gap ?? 16}px`);
      parts.push(`모서리 둥글기 ${opts.borderRadius ?? 16}px`);
      break;
    case 'sidebar':
      parts.push(`사이드바 위치 ${opts.position === 'right' ? '우측' : '좌측'}`);
      if (opts.stickyInSection) parts.push('섹션 안에서 고정');
      if (opts.mobileDrawer) parts.push('모바일에서 Drawer로 전환');
      break;
    case 'split':
      parts.push(`비율 ${opts.ratio ?? '5:5'}`);
      parts.push(
        `모바일 쌓는 순서 ${opts.mobileStackOrder === 'right-first' ? '우측 먼저' : '좌측 먼저'}`
      );
      break;
    case 'footer': {
      parts.push(`링크 묶음 ${opts.linkGroupCount ?? 4}개`);
      parts.push(opts.showBottomBar === false ? '하단 줄 숨김' : '하단 줄 표시');
      const mLayout = String(opts.mobileLayout ?? 'accordion');
      if (mLayout === 'accordion') {
        parts.push('모바일에서 링크 묶음을 Accordion으로 접기');
      } else if (mLayout === '2col') {
        parts.push('모바일 2열 배치');
      } else {
        parts.push('모바일 1열 배치');
      }
      break;
    }
  }
  return parts.join(', ');
}

function formatComponentDetails(comp: ComponentItem): string {
  const meta = COMPONENT_MAP[comp.type];
  const o = comp.options;
  const parts: string[] = [];

  switch (comp.type) {
    case 'tabs':
      parts.push(`탭 ${o.tabCount ?? 3}개(${o.tabNames ?? '탭 1, 탭 2, 탭 3'})`);
      parts.push(o.orientation === 'vertical' ? '세로 방향' : '가로 방향');
      if (o.mobileFallback === 'accordion') parts.push('모바일에서 Accordion으로 전환');
      else if (o.mobileFallback === 'dropdown') parts.push('모바일에서 Dropdown으로 전환');
      break;
    case 'accordion':
      parts.push(`항목 ${o.itemCount ?? 4}개`);
      parts.push(o.singleOpen ? '한 번에 하나만 열기' : '다중 열기 허용');
      if (o.defaultOpenIndex) parts.push(`처음 열린 항목: ${o.defaultOpenIndex}번`);
      break;
    case 'modal': {
      const methodMap: Record<string, string> = {
        button: '버튼 클릭',
        auto: '자동 열림',
        'exit-intent': '종료 의도 감지',
      };
      parts.push(`열기: ${methodMap[String(o.openMethod ?? 'button')] ?? o.openMethod}`);
      parts.push(`크기 ${o.size ?? 'md'}`);
      if (o.closeOnBackdrop) parts.push('바깥 클릭 닫기');
      if (o.closeOnEsc) parts.push('ESC 닫기');
      if (o.trigger) parts.push(`트리거: ${o.trigger}`);
      break;
    }
    case 'drawer': {
      const dirMap: Record<string, string> = {
        left: '왼쪽에서 열림',
        right: '오른쪽에서 열림',
        bottom: '하단에서 열림',
      };
      parts.push(dirMap[String(o.direction ?? 'right')] ?? String(o.direction));
      parts.push(`폭 ${o.width ?? '320px'}`);
      if (o.dimBackdrop) parts.push('배경 어둡게');
      if (o.trigger) parts.push(`트리거: ${o.trigger}`);
      break;
    }
    case 'dropdown':
      parts.push(o.openMethod === 'hover' ? '호버로 열림' : '클릭으로 열림');
      parts.push(`항목 ${o.itemCount ?? 5}개`);
      if (o.searchable) parts.push('검색 포함');
      break;
    case 'tooltip':
      parts.push(`위치 ${o.placement ?? 'top'}`);
      parts.push(`지연 ${o.delayMs ?? 200}ms`);
      break;
    case 'toast':
      parts.push(`위치 ${o.position ?? 'top-right'}`);
      parts.push(`종류 ${o.variant ?? 'info'}`);
      parts.push(`자동 닫힘 ${o.durationMs ?? 3000}ms`);
      if (o.trigger) parts.push(`트리거: ${o.trigger}`);
      break;
    case 'snackbar':
      parts.push(`위치 ${o.position ?? 'bottom-center'}`);
      if (o.hasAction) parts.push(`액션 버튼(${o.actionLabel ?? '확인'})`);
      parts.push(`자동 닫힘 ${o.durationMs ?? 4000}ms`);
      if (o.trigger) parts.push(`트리거: ${o.trigger}`);
      break;
    case 'carousel':
      parts.push(
        `동시 표시 desktop ${o.visibleDesktop ?? 3}장 / tablet ${o.visibleTablet ?? 2}장 / mobile ${o.visibleMobile ?? 1}장`
      );
      if (o.autoplay) parts.push('자동 재생');
      if (o.showArrows) parts.push('화살표 표시');
      if (o.showDots) parts.push('점 인디케이터 표시');
      if (o.infinite) parts.push('무한 반복');
      break;
    case 'skeleton':
      parts.push(`모양 ${o.shape ?? 'card'}`);
      parts.push(`${o.lines ?? 3}줄`);
      if (o.shimmer) parts.push('반짝임 효과');
      break;
  }

  // catalog의 fields로 정의된 옵션 (새 컴포넌트 20종 + Drawer 열리는 방식)
  for (const f of meta.fields ?? []) {
    const v = o[f.key] ?? meta.defaultOptions[f.key];
    if (f.kind === 'checkbox') {
      if (v) parts.push(f.label);
    } else if (v !== undefined && v !== '') {
      parts.push(`${f.label} ${String(v)}`);
    }
  }

  return `${comp.id} ${meta.name} — ${parts.join(', ')}`;
}

function formatInteractionOptions(inter: Interaction): string {
  if (!inter.custom) {
    return '프리셋 값';
  }
  const entries = Object.entries(inter.options)
    .filter(([, v]) => v !== undefined && v !== '')
    .map(([k, v]) => `${k}: ${String(v)}`);
  return entries.length > 0 ? `${entries.join(', ')} (직접 지정)` : '프리셋 값';
}

function formatLayoutSummary(section: Section): string {
  const baseName = LAYOUT_MAP[section.layout].name;
  if (section.layout === 'single' && section.options.maxWidth) {
    return `${baseName} (내용 최대 폭 ${section.options.maxWidth})`;
  }
  if (section.layout === 'card' && section.options.columnsDesktop) {
    return `${baseName} (${section.options.columnsDesktop}열)`;
  }
  if (section.layout === 'split' && section.options.ratio) {
    return `${baseName} (${section.options.ratio})`;
  }
  return baseName;
}

// 원문 제목(##, ###…)을 이 프롬프트의 소제목 아래로 내린다
const demote = (s: string) => s.replace(/^(#{1,4}) /gm, '$1## ');

function formatDesignStyle(slug: string, styleMd: string | undefined): string[] {
  const meta = DESIGN_STYLES.find((s) => s.slug === slug);
  const lines = [`## 5. 디자인 스타일: ${meta?.name ?? slug}`];
  if (!styleMd) {
    lines.push('(스타일 문서를 불러오는 중입니다. 잠시 뒤 다시 출력하세요.)', '');
    return lines;
  }
  const parts = splitDesignDoc(styleMd);
  lines.push(
    `- 출처: ${DESIGN_STYLE_SOURCE}. 아래는 원문 전체다.`,
    '- 페이지 구조(섹션·영역 배치·반응형)는 §1~§2를 따른다.',
    '- A는 이 웹페이지의 색·글꼴·깊이·모양·장식 규칙으로 그대로 적용한다.',
    '- B는 원래 16:9 발표 슬라이드용이다. 고정 1920×1080 무대·발표자 모드·슬라이드 배치는 적용하지 않고, 비율·간격 값만 참고한다.',
    '',
    '### A. 웹페이지에 적용할 규칙',
    '',
    '#### 디자인 토큰',
    '```yaml',
    parts.tokens,
    '```',
    '',
    ...parts.web.flatMap((c) => [demote(c), '']),
    '### B. 슬라이드 전용 규칙 (참고만)',
    '',
    ...parts.slide.flatMap((c) => [demote(c), ''])
  );
  return lines;
}

export function generatePromptMarkdown(
  doc: Doc,
  warnings: ValidationWarning[] = [],
  styleMd?: string
): string {
  const title = doc.meta.title.trim() || '제목 없는 페이지';
  const presetDef = MOTION_PRESETS[doc.motionPreset];
  const lines: string[] = [];

  lines.push(`# 프론트엔드 구축 설계서: ${title}`);
  lines.push('');

  // §0 전제
  lines.push('## 0. 전제');
  if (doc.meta.purpose?.trim()) {
    lines.push(`- 목적: ${doc.meta.purpose.trim()}`);
  }
  if (doc.meta.reference?.trim()) {
    lines.push(`- 레퍼런스: ${doc.meta.reference.trim()}`);
  }
  lines.push('- 그리드: 12열. 기준폭 desktop 1280px / tablet 768px / mobile 375px');
  lines.push(
    '- 요소 ID: 아래 표기된 ID(S1, S1-A2, S1-A2-C1 …)를 생성하는 코드의 해당 요소에 `data-spec-id` 속성으로 반드시 달 것. 이후 수정 요청은 이 ID로 지시함'
  );
  lines.push(
    `- 움직임 성격: ${presetDef.summaryLine}. 아래에 별도 값이 없는 인터랙션은 이 값을 따를 것`
  );
  lines.push(
    '- 움직임 줄이기 설정(prefers-reduced-motion) 시 모든 애니메이션 비활성화'
  );
  lines.push('- 아래 명세에 없는 요소는 추가하지 말 것');
  lines.push('');

  // §1 페이지 구조
  lines.push('## 1. 페이지 구조 (위→아래)');
  if (doc.sections.length === 0) {
    lines.push('(섹션 없음)');
  } else {
    lines.push('| 순서 | ID | 섹션 | 레이아웃 |');
    lines.push('|------|----|------|----------|');
    doc.sections.forEach((sec, idx) => {
      lines.push(`| ${idx + 1} | ${sec.id} | ${sec.label} | ${formatLayoutSummary(sec)} |`);
    });
  }
  lines.push('');

  // §2 섹션 상세
  lines.push('## 2. 섹션 상세');
  lines.push('');

  const interactionSummaryRows: Array<{
    targetId: string;
    name: string;
    optionText: string;
  }> = [];

  for (const sec of doc.sections) {
    const layoutName = LAYOUT_MAP[sec.layout].name;
    lines.push(`### ${sec.id} ${sec.label} (${layoutName})`);
    lines.push(`- 옵션: ${formatSectionOptions(sec.layout, sec.options)}`);

    // Slots table
    if (sec.slots.length > 0) {
      lines.push('- 영역 배치:');
      lines.push('  | ID | 영역 | desktop (x,y,w,h) | tablet | mobile |');
      lines.push('  |----|------|-------------------|--------|--------|');
      for (const slot of sec.slots) {
        const dCell = slot.hidden?.desktop ? '숨김' : fmtRect(slot.rect.desktop);
        const tCell = slot.hidden?.tablet ? '숨김' : fmtRect(slot.rect.tablet);
        let mCell = slot.hidden?.mobile ? '숨김' : fmtRect(slot.rect.mobile);
        if (slot.note?.trim()) {
          mCell = slot.hidden?.mobile
            ? `숨김 — ${slot.note.trim()}`
            : `${mCell} (${slot.note.trim()})`;
        }
        lines.push(`  | ${slot.id} | ${slot.name} | ${dCell} | ${tCell} | ${mCell} |`);
      }
    }

    // Components
    const allComps = sec.slots.flatMap((slot) => slot.components);
    if (allComps.length > 0) {
      lines.push('- 컴포넌트:');
      for (const comp of allComps) {
        lines.push(`  - ${formatComponentDetails(comp)}`);
      }
    }

    // Section-level & child interactions
    const secInterLines: string[] = [];
    if (sec.interactions.length > 0) {
      for (const inter of sec.interactions) {
        const name = INTERACTION_MAP[inter.type].name;
        const optText = formatInteractionOptions(inter);
        secInterLines.push(`  - ${sec.id} ${name} (${optText})`);
        interactionSummaryRows.push({ targetId: sec.id, name, optionText: optText });
      }
    }
    for (const slot of sec.slots) {
      for (const inter of slot.interactions) {
        const name = INTERACTION_MAP[inter.type].name;
        const optText = formatInteractionOptions(inter);
        secInterLines.push(`  - ${slot.id} ${name} (${optText})`);
        interactionSummaryRows.push({ targetId: slot.id, name, optionText: optText });
      }
      for (const comp of slot.components) {
        for (const inter of comp.interactions) {
          const name = INTERACTION_MAP[inter.type].name;
          const optText = formatInteractionOptions(inter);
          secInterLines.push(`  - ${comp.id} ${name} (${optText})`);
          interactionSummaryRows.push({ targetId: comp.id, name, optionText: optText });
        }
      }
    }

    if (secInterLines.length > 0) {
      lines.push('- 인터랙션:');
      lines.push(...secInterLines);
    }

    lines.push('');
  }

  // §3 인터랙션 요약
  lines.push('## 3. 인터랙션 요약');
  if (interactionSummaryRows.length === 0) {
    lines.push('(적용된 인터랙션 없음)');
  } else {
    lines.push('| 대상 ID | 인터랙션 | 옵션 |');
    lines.push('|---------|----------|------|');
    for (const row of interactionSummaryRows) {
      lines.push(`| ${row.targetId} | ${row.name} | ${row.optionText} |`);
    }
  }
  lines.push('');

  // §4 확인된 주의사항
  lines.push('## 4. 확인된 주의사항');
  if (warnings.length === 0) {
    lines.push('- 없음');
  } else {
    for (const w of warnings) {
      lines.push(`- [${w.category}] ${w.message}`);
    }
  }
  lines.push('');

  // §5 디자인 스타일 (선택한 경우만)
  if (doc.meta.designStyle) {
    lines.push(...formatDesignStyle(doc.meta.designStyle, styleMd));
  }

  return lines.join('\n');
}
