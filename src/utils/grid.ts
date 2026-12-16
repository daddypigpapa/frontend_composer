// 12열 그리드 계산 — 태블릿·모바일 배치 자동 생성·병합·분할·위치 검사
import { Breakpoint, GridRect, Slot } from '../types/spec';

export const GRID_COLS = 12;

/**
 * Generates responsive rects for tablet & mobile from a list of desktop rects.
 * Mobile defaults to 1-column vertical stacking (w: 12).
 * Tablet keeps 2-column friendly widths where sensible.
 */
export function autoGenerateResponsiveRects(
  desktopRects: GridRect[]
): Array<Record<Breakpoint, GridRect>> {
  // Sort indices by y then x to determine reading order
  const order = desktopRects
    .map((r, idx) => ({ r, idx }))
    .sort((a, b) => (a.r.y !== b.r.y ? a.r.y - b.r.y : a.r.x - b.r.x));

  const mobileMap = new Map<number, GridRect>();
  let mobileY = 0;
  for (const { r, idx } of order) {
    const h = Math.max(1, r.h);
    mobileMap.set(idx, { x: 0, y: mobileY, w: GRID_COLS, h });
    mobileY += h;
  }

  const tabletMap = new Map<number, GridRect>();
  let tabX = 0;
  let tabY = 0;
  let rowMaxH = 0;
  for (const { r, idx } of order) {
    const h = Math.max(1, r.h);
    // Items <= 4 cols on desktop become 6 cols on tablet (2-up); wider items become full 12 cols
    const w = r.w <= 4 ? 6 : r.w <= 6 ? 6 : 12;
    if (tabX + w > GRID_COLS) {
      tabX = 0;
      tabY += rowMaxH || 1;
      rowMaxH = 0;
    }
    tabletMap.set(idx, { x: tabX, y: tabY, w, h });
    tabX += w;
    rowMaxH = Math.max(rowMaxH, h);
    if (tabX >= GRID_COLS) {
      tabX = 0;
      tabY += rowMaxH;
      rowMaxH = 0;
    }
  }

  return desktopRects.map((desktop, idx) => ({
    desktop: { ...desktop },
    tablet: tabletMap.get(idx) ?? { ...desktop },
    mobile: mobileMap.get(idx) ?? { x: 0, y: idx, w: GRID_COLS, h: desktop.h },
  }));
}

/**
 * Checks if a set of 2+ rects forms a single exact rectangle with no gaps and no overlaps.
 * Required by §7.2: "합친 모양이 직사각형일 때만 허용. 아니면 버튼 비활성 + 이유 표시"
 */
export function canMergeRects(rects: GridRect[]): {
  ok: boolean;
  merged?: GridRect;
  reason?: string;
} {
  if (rects.length < 2) {
    return { ok: false, reason: '병합하려면 2개 이상의 영역을 선택하세요.' };
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let areaSum = 0;

  for (const r of rects) {
    if (r.w <= 0 || r.h <= 0) {
      return { ok: false, reason: '크기가 올바르지 않은 영역이 있습니다.' };
    }
    minX = Math.min(minX, r.x);
    minY = Math.min(minY, r.y);
    maxX = Math.max(maxX, r.x + r.w);
    maxY = Math.max(maxY, r.y + r.h);
    areaSum += r.w * r.h;
  }

  // Check pairwise overlaps
  for (let i = 0; i < rects.length; i++) {
    for (let j = i + 1; j < rects.length; j++) {
      const a = rects[i];
      const b = rects[j];
      const overlapX = a.x < b.x + b.w && a.x + a.w > b.x;
      const overlapY = a.y < b.y + b.h && a.y + a.h > b.y;
      if (overlapX && overlapY) {
        return { ok: false, reason: '선택한 영역들이 서로 겹쳐 있어 병합할 수 없습니다.' };
      }
    }
  }

  const boundingW = maxX - minX;
  const boundingH = maxY - minY;
  const boundingArea = boundingW * boundingH;

  if (areaSum !== boundingArea) {
    return {
      ok: false,
      reason: '선택한 영역들을 합친 모양이 직사각형이 아닙니다 (빈 공간이 있거나 ㄴ자 형태).',
    };
  }

  return {
    ok: true,
    merged: { x: minX, y: minY, w: boundingW, h: boundingH },
  };
}

/**
 * Splits a GridRect horizontally (top/bottom), vertically (left/right), or into N equal horizontal parts.
 */
export function splitRect(
  rect: GridRect,
  mode: 'horizontal' | 'vertical' | 'n-parts',
  parts = 2
): { ok: boolean; rects?: GridRect[]; reason?: string } {
  if (mode === 'vertical') {
    // Left / Right split along width
    if (rect.w < 2) {
      return { ok: false, reason: '폭이 1열인 영역은 좌우로 분할할 수 없습니다.' };
    }
    const leftW = Math.floor(rect.w / 2);
    const rightW = rect.w - leftW;
    return {
      ok: true,
      rects: [
        { x: rect.x, y: rect.y, w: leftW, h: rect.h },
        { x: rect.x + leftW, y: rect.y, w: rightW, h: rect.h },
      ],
    };
  }

  if (mode === 'horizontal') {
    // Top / Bottom split along height
    if (rect.h >= 2) {
      const topH = Math.floor(rect.h / 2);
      const bottomH = rect.h - topH;
      return {
        ok: true,
        rects: [
          { x: rect.x, y: rect.y, w: rect.w, h: topH },
          { x: rect.x, y: rect.y + topH, w: rect.w, h: bottomH },
        ],
      };
    }
    // If height is 1, expand downwards by 1 row
    return {
      ok: true,
      rects: [
        { x: rect.x, y: rect.y, w: rect.w, h: 1 },
        { x: rect.x, y: rect.y + 1, w: rect.w, h: 1 },
      ],
    };
  }

  // n-parts vertical split (columns)
  const n = Math.max(2, Math.min(6, parts));
  if (rect.w < n) {
    return { ok: false, reason: `폭(${rect.w}열)이 ${n}등분하기에 너무 좁습니다.` };
  }
  const baseW = Math.floor(rect.w / n);
  let remainder = rect.w % n;
  const result: GridRect[] = [];
  let cursorX = rect.x;
  for (let i = 0; i < n; i++) {
    const w = baseW + (remainder > 0 ? 1 : 0);
    if (remainder > 0) remainder--;
    result.push({ x: cursorX, y: rect.y, w, h: rect.h });
    cursorX += w;
  }
  return { ok: true, rects: result };
}

/**
 * Recompute auto-generated tablet/mobile rects for slots in a section
 * that haven't been customized on those breakpoints.
 */
export function syncAutoResponsiveSlots(slots: Slot[]): Slot[] {
  const auto = autoGenerateResponsiveRects(slots.map((s) => s.rect.desktop));
  return slots.map((slot, idx) => ({
    ...slot,
    rect: {
      desktop: slot.rect.desktop,
      tablet: slot.customRect?.tablet ? slot.rect.tablet : auto[idx].tablet,
      mobile: slot.customRect?.mobile ? slot.rect.mobile : auto[idx].mobile,
    },
  }));
}

/**
 * 키보드·좌표 입력으로 영역을 옮기거나 늘릴 때의 규칙 (캔버스 드래그의 preventCollision과 같음).
 * 문제가 없으면 null, 있으면 사용자에게 보여 줄 이유를 돌려준다.
 */
export function checkSlotRect(
  section: { slots: Slot[] },
  slotId: string,
  bp: Breakpoint,
  r: GridRect
): string | null {
  if (r.w < 1 || r.h < 1) return '폭과 높이는 1칸 이상이어야 합니다.';
  if (r.x < 0 || r.y < 0 || r.x + r.w > GRID_COLS) return '12열 그리드 밖으로 나갈 수 없습니다.';
  const hit = section.slots.find((o) => {
    if (o.id === slotId || o.hidden?.[bp]) return false;
    const q = o.rect[bp];
    return q.x < r.x + r.w && r.x < q.x + q.w && q.y < r.y + r.h && r.y < q.y + q.h;
  });
  return hit ? `${hit.id}(${hit.name})와 겹쳐서 옮길 수 없습니다.` : null;
}
