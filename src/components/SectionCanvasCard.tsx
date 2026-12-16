// 캔버스의 섹션 하나 — 12열 그리드 배치·크기 조절·우클릭 메뉴·병합
import React, { useEffect, useMemo, useRef, useState } from 'react';
import GridLayout, { Layout } from 'react-grid-layout';
import { useDroppable } from '@dnd-kit/core';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  AlertTriangle,
  Combine,
  Copy,
  EyeOff,
  GripVertical,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { COMPONENT_MAP, INTERACTION_MAP, LAYOUT_MAP } from '../data/catalog';
import { useDocStore } from '../store/useDocStore';
import { Section, Slot } from '../types/spec';
import { canMergeRects } from '../utils/grid';
import { IdBadge } from './IdBadge';

interface SlotContextMenuState {
  x: number;
  y: number;
  slotId: string;
}

interface SlotDropWrapperProps {
  sectionId: string;
  slot: Slot;
  isSelected: boolean;
  onSelect: (e: React.MouseEvent) => void;
  onContextMenu: (e: React.MouseEvent) => void;
}

const SlotBoxContent: React.FC<SlotDropWrapperProps> = ({
  sectionId,
  slot,
  isSelected,
  onSelect,
  onContextMenu,
}) => {
  const breakpoint = useDocStore((s) => s.breakpoint);
  const selection = useDocStore((s) => s.selection);
  const setSelection = useDocStore((s) => s.setSelection);

  const { setNodeRef, isOver } = useDroppable({
    id: `drop-slot-${sectionId}-${slot.id}`,
    data: { kind: 'slot', sectionId, slotId: slot.id },
  });

  const isHidden = Boolean(slot.hidden?.[breakpoint]);
  const isCustomBp = breakpoint !== 'desktop' && Boolean(slot.customRect?.[breakpoint]);

  return (
    <div
      ref={setNodeRef}
      onMouseDown={(e) => {
        if (e.button === 0) {
          onSelect(e);
        }
      }}
      onClick={(e) => {
        e.stopPropagation();
      }}
      onContextMenu={onContextMenu}
      className={`h-full w-full rounded-md border p-1.5 flex flex-col gap-1 overflow-hidden transition-colors select-none ${
        isOver
          ? 'border-blue-500 bg-blue-50/80 ring-2 ring-blue-300'
          : isSelected
          ? 'border-blue-600 bg-blue-50/40 ring-2 ring-blue-500/40'
          : 'border-slate-300 bg-white hover:border-slate-400'
      } ${isHidden ? 'opacity-45 border-dashed bg-slate-100' : ''}`}
    >
      {/* Slot header */}
      <div className="flex items-center justify-between gap-1 min-w-0">
        <div className="flex items-center gap-1 min-w-0">
          <IdBadge id={slot.id} variant="slot" dragHandle />
          <span className="text-[11px] font-semibold text-slate-700 truncate">
            {slot.name}
          </span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {isCustomBp && (
            <span
              title="현재 기준폭에서 개별 배치됨"
              className="rounded bg-amber-100 px-1 py-0.2 text-[9px] font-semibold text-amber-800"
            >
              개별
            </span>
          )}
          {isHidden && (
            <span title="현재 기준폭에서 숨김" className="text-slate-500">
              <EyeOff className="w-3 h-3" />
            </span>
          )}
        </div>
      </div>

      {/* Slot-level interaction pills */}
      {slot.interactions.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {slot.interactions.map((inter) => (
            <span
              key={inter.type}
              className="inline-flex items-center gap-0.5 rounded bg-violet-100 px-1 py-0.2 text-[9px] font-medium text-violet-700"
            >
              <Sparkles className="w-2.5 h-2.5" />
              {INTERACTION_MAP[inter.type].name}
              {inter.custom && '*'}
            </span>
          ))}
        </div>
      )}

      {/* Components inside slot */}
      {slot.components.length > 0 && (
        <div className="flex-1 min-h-0 overflow-y-auto space-y-1 pt-0.5">
          {slot.components.map((comp) => {
            const meta = COMPONENT_MAP[comp.type];
            const compSelected =
              selection.kind === 'component' &&
              selection.sectionId === sectionId &&
              selection.slotId === slot.id &&
              selection.componentId === comp.id;
            const missingTrigger =
              meta.requiresTrigger && !String(comp.options.trigger ?? '').trim();

            return (
              <ComponentDropPill
                key={comp.id}
                sectionId={sectionId}
                slotId={slot.id}
                compId={comp.id}
                name={meta.name}
                isSelected={compSelected}
                missingTrigger={missingTrigger}
                interactionCount={comp.interactions.length}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelection({
                    kind: 'component',
                    sectionId,
                    slotId: slot.id,
                    componentId: comp.id,
                  });
                }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};

interface ComponentDropPillProps {
  sectionId: string;
  slotId: string;
  compId: string;
  name: string;
  isSelected: boolean;
  missingTrigger: boolean;
  interactionCount: number;
  onClick: (e: React.MouseEvent) => void;
}

const ComponentDropPill: React.FC<ComponentDropPillProps> = ({
  sectionId,
  slotId,
  compId,
  name,
  isSelected,
  missingTrigger,
  interactionCount,
  onClick,
}) => {
  const { setNodeRef, isOver } = useDroppable({
    id: `drop-component-${sectionId}-${slotId}-${compId}`,
    data: { kind: 'component', sectionId, slotId, componentId: compId },
  });

  return (
    <div
      ref={setNodeRef}
      onClick={onClick}
      onMouseDown={(e) => e.stopPropagation()}
      className={`flex items-center justify-between gap-1 rounded border px-1.5 py-1 text-[10px] cursor-pointer transition-colors ${
        isOver
          ? 'border-violet-500 bg-violet-50 ring-1 ring-violet-400'
          : isSelected
          ? 'border-emerald-600 bg-emerald-50 ring-1 ring-emerald-500/40'
          : 'border-slate-200 bg-slate-50 hover:border-emerald-400'
      }`}
    >
      <div className="flex items-center gap-1 min-w-0">
        <IdBadge id={compId} variant="component" />
        <span className="font-medium text-slate-700 truncate">{name}</span>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        {missingTrigger && (
          <span title="트리거 미지정" className="text-amber-600">
            <AlertTriangle className="w-3 h-3" />
          </span>
        )}
        {interactionCount > 0 && (
          <span className="rounded bg-violet-100 px-1 text-[9px] font-semibold text-violet-700">
            ⚡{interactionCount}
          </span>
        )}
      </div>
    </div>
  );
};

interface SectionCanvasCardProps {
  section: Section;
}

export const SectionCanvasCard: React.FC<SectionCanvasCardProps> = ({ section }) => {
  const doc = useDocStore((s) => s.doc);
  const breakpoint = useDocStore((s) => s.breakpoint);
  const selection = useDocStore((s) => s.selection);
  const setSelection = useDocStore((s) => s.setSelection);
  const toggleSlotSelection = useDocStore((s) => s.toggleSlotSelection);
  const updateSectionSlotRects = useDocStore((s) => s.updateSectionSlotRects);
  const duplicateSection = useDocStore((s) => s.duplicateSection);
  const deleteSection = useDocStore((s) => s.deleteSection);
  const splitSlot = useDocStore((s) => s.splitSlot);
  const mergeSlots = useDocStore((s) => s.mergeSlots);
  const duplicateSlot = useDocStore((s) => s.duplicateSlot);
  const deleteSlot = useDocStore((s) => s.deleteSlot);
  const moveSlotToSection = useDocStore((s) => s.moveSlotToSection);
  const showToast = useDocStore((s) => s.showToast);

  const [ctxMenu, setCtxMenu] = useState<SlotContextMenuState | null>(null);
  const gridContainerRef = useRef<HTMLDivElement | null>(null);
  const [gridWidth, setGridWidth] = useState(800);

  // Measure actual container width for react-grid-layout
  useEffect(() => {
    const el = gridContainerRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      if (w > 100) setGridWidth(w);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Close context menu on outside click
  useEffect(() => {
    if (!ctxMenu) return;
    const close = () => setCtxMenu(null);
    window.addEventListener('click', close);
    return () => window.removeEventListener('click', close);
  }, [ctxMenu]);

  const {
    attributes,
    listeners,
    setNodeRef: setSortableRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: `section-${section.id}`,
    data: { kind: 'section-sort', sectionId: section.id },
  });

  const { setNodeRef: setDropSectionRef, isOver: isOverSection } = useDroppable({
    id: `drop-section-${section.id}`,
    data: { kind: 'section', sectionId: section.id },
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const isSectionSelected =
    selection.kind === 'section' && selection.sectionId === section.id;

  const selectedSlotIds =
    selection.kind === 'slots' && selection.sectionId === section.id
      ? selection.slotIds
      : [];

  const mergeCheck = useMemo(() => {
    if (selectedSlotIds.length < 2) return null;
    const rects = selectedSlotIds
      .map((id) => section.slots.find((sl) => sl.id === id)?.rect[breakpoint])
      .filter((r): r is NonNullable<typeof r> => Boolean(r));
    return canMergeRects(rects);
  }, [selectedSlotIds, section.slots, breakpoint]);

  const layoutItems: Layout[] = section.slots.map((slot) => {
    const r = slot.rect[breakpoint];
    return {
      i: slot.id,
      x: r.x,
      y: r.y,
      w: r.w,
      h: r.h,
      minW: 1,
      minH: 1,
    };
  });

  const handleLayoutCommit = (newLayout: Layout[]) => {
    const updates = newLayout.map((item) => ({
      slotId: item.i,
      rect: { x: item.x, y: item.y, w: item.w, h: item.h },
    }));
    updateSectionSlotRects(section.id, breakpoint, updates);
  };

  const handleMerge = () => {
    const res = mergeSlots(section.id, selectedSlotIds);
    if (!res.ok && res.reason) {
      showToast(res.reason);
    } else {
      showToast('선택한 영역이 병합되었습니다.');
    }
  };

  const handleSplit = (
    slotId: string,
    mode: 'horizontal' | 'vertical' | 'n-parts',
    parts?: number
  ) => {
    const res = splitSlot(section.id, slotId, mode, parts);
    if (!res.ok && res.reason) {
      showToast(res.reason);
    }
    setCtxMenu(null);
  };

  const otherSections = doc.sections.filter((s) => s.id !== section.id);
  const layoutMeta = LAYOUT_MAP[section.layout];

  return (
    <div
      ref={setSortableRef}
      style={style}
      onClick={(e) => {
        e.stopPropagation();
        setSelection({ kind: 'section', sectionId: section.id });
      }}
      className={`rounded-lg border bg-white shadow-2xs transition-colors ${
        isSectionSelected
          ? 'border-slate-800 ring-2 ring-slate-800/20'
          : isOverSection
          ? 'border-violet-500 ring-2 ring-violet-300'
          : 'border-slate-200 hover:border-slate-300'
      }`}
    >
      {/* Section Header */}
      <div
        ref={setDropSectionRef}
        className="px-2.5 py-1.5 border-b border-slate-100 bg-slate-50/90 rounded-t-lg space-y-1"
      >
        <div className="flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-1.5 min-w-0 flex-1">
            <button
              type="button"
              {...attributes}
              {...listeners}
              onClick={(e) => e.stopPropagation()}
              title="드래그하여 섹션 순서 이동"
              className="p-0.5 text-slate-500 hover:text-slate-700 cursor-grab active:cursor-grabbing shrink-0"
            >
              <GripVertical className="w-4 h-4" />
            </button>
            <IdBadge id={section.id} variant="section" className="shrink-0" />
            <span className="text-xs font-bold text-slate-800 truncate min-w-0">
              {section.label}
            </span>
            <span className="rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 shrink-0">
              {layoutMeta.name}
            </span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {/* Multi-slot Merge Action (§7.2) */}
            {selectedSlotIds.length >= 2 && mergeCheck && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleMerge();
                }}
                disabled={!mergeCheck.ok}
                title={mergeCheck.ok ? '선택한 영역 병합' : mergeCheck.reason}
                className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold transition-colors ${
                  mergeCheck.ok
                    ? 'bg-blue-600 text-white hover:bg-blue-700 cursor-pointer'
                    : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                }`}
              >
                <Combine className="w-3 h-3" />
                병합 ({selectedSlotIds.length})
              </button>
            )}

            <button
              type="button"
              disabled={section.layout === 'footer'}
              onClick={(e) => {
                e.stopPropagation();
                const res = duplicateSection(section.id);
                if (!res.ok && res.reason) showToast(res.reason);
                else if (res.newId) showToast(`섹션 ${res.newId} 복제됨`);
              }}
              title={
                section.layout === 'footer' ? '푸터는 복제할 수 없습니다' : '섹션 복제'
              }
              className="p-1 rounded text-slate-500 hover:bg-slate-200 hover:text-slate-800 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                deleteSection(section.id);
              }}
              title="섹션 삭제"
              className="p-1 rounded text-slate-500 hover:bg-red-100 hover:text-red-600 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Section-level interaction pills (wrapped cleanly so they never overlap actions) */}
        {section.interactions.length > 0 && (
          <div className="flex flex-wrap items-center gap-1 pl-6">
            {section.interactions.map((inter) => (
              <span
                key={inter.type}
                className="inline-flex items-center gap-0.5 rounded bg-violet-100 px-1.5 py-0.5 text-[10px] font-medium text-violet-700"
              >
                <Sparkles className="w-2.5 h-2.5" />
                {INTERACTION_MAP[inter.type].name}
                {inter.custom && '*'}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Merge error explanation bar if 2+ non-rectangular slots selected */}
      {selectedSlotIds.length >= 2 && mergeCheck && !mergeCheck.ok && (
        <div className="px-3 py-1 bg-amber-50 border-b border-amber-200 text-[11px] text-amber-800 flex items-center gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span>병합 불가: {mergeCheck.reason}</span>
        </div>
      )}

      {/* 12-column Grid Canvas */}
      <div
        ref={gridContainerRef}
        className="relative min-h-[68px] p-1 rounded-b-lg"
      >
        {/* 배경 점선 격자: react-grid-layout 셀 간격(열 너비+6, 행 66+6)에 맞춤. 셀 시작점 = 패딩 4 + containerPadding 2 */}
        <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
          <defs>
            <pattern
              id={`cell-grid-${section.id}`}
              patternUnits="userSpaceOnUse"
              x={6}
              y={6}
              width={(gridWidth - 8 - 6 * 11 - 4) / 12 + 6}
              height={72}
            >
              <path d="M0 0.5H9999M0.5 0V9999" stroke="rgba(148, 163, 184, 0.14)" strokeDasharray="4 4" fill="none" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#cell-grid-${section.id})`} />
        </svg>
        {section.slots.length === 0 ? (
          <div className="h-16 flex items-center justify-center text-xs text-slate-500">
            영역이 없습니다.
          </div>
        ) : (
          <GridLayout
            className="layout"
            layout={layoutItems}
            cols={12}
            rowHeight={66}
            width={gridWidth - 8}
            margin={[6, 6]}
            containerPadding={[2, 2]}
            compactType={null}
            preventCollision
            onDragStop={(layout) => handleLayoutCommit(layout)}
            onResizeStop={(layout) => handleLayoutCommit(layout)}
            draggableCancel="button, input, select, textarea"
          >
            {section.slots.map((slot) => (
              <div key={slot.id}>
                <SlotBoxContent
                  sectionId={section.id}
                  slot={slot}
                  isSelected={selectedSlotIds.includes(slot.id)}
                  onSelect={(e) => {
                    // mousedown 전파를 막으면 react-grid-layout이 드래그를 시작하지 못함
                    toggleSlotSelection(section.id, slot.id, e.shiftKey);
                  }}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    toggleSlotSelection(section.id, slot.id, false);
                    setCtxMenu({ x: e.clientX, y: e.clientY, slotId: slot.id });
                  }}
                />
              </div>
            ))}
          </GridLayout>
        )}
      </div>

      {/* Right-click Slot Context Menu (§7.2) */}
      {ctxMenu && (
        <div
          style={{ top: ctxMenu.y, left: ctxMenu.x }}
          onClick={(e) => e.stopPropagation()}
          className="fixed z-50 w-48 rounded-lg border border-slate-200 bg-white py-1 shadow-lg text-xs text-slate-700"
        >
          <div className="px-2.5 py-1 text-[10px] font-semibold text-slate-500 border-b border-slate-100">
            영역 {ctxMenu.slotId}
          </div>
          <button
            type="button"
            onClick={() => handleSplit(ctxMenu.slotId, 'vertical')}
            className="w-full px-3 py-1.5 text-left hover:bg-slate-100 cursor-pointer"
          >
            세로 분할 (좌/우 2등분)
          </button>
          <button
            type="button"
            onClick={() => handleSplit(ctxMenu.slotId, 'horizontal')}
            className="w-full px-3 py-1.5 text-left hover:bg-slate-100 cursor-pointer"
          >
            가로 분할 (상/하 2등분)
          </button>
          <button
            type="button"
            onClick={() => handleSplit(ctxMenu.slotId, 'n-parts', 3)}
            className="w-full px-3 py-1.5 text-left hover:bg-slate-100 cursor-pointer"
          >
            3등분 (열 분할)
          </button>
          <button
            type="button"
            onClick={() => handleSplit(ctxMenu.slotId, 'n-parts', 4)}
            className="w-full px-3 py-1.5 text-left hover:bg-slate-100 cursor-pointer"
          >
            4등분 (열 분할)
          </button>
          <div className="my-1 border-t border-slate-100" />
          <button
            type="button"
            onClick={() => {
              duplicateSlot(section.id, ctxMenu.slotId);
              setCtxMenu(null);
            }}
            className="w-full px-3 py-1.5 text-left hover:bg-slate-100 cursor-pointer"
          >
            영역 복제
          </button>
          {otherSections.length > 0 && (
            <div className="border-t border-slate-100 mt-1 pt-1">
              <div className="px-3 py-0.5 text-[10px] text-slate-500">
                다른 섹션으로 이동
              </div>
              {otherSections.slice(0, 5).map((targetSec) => (
                <button
                  key={targetSec.id}
                  type="button"
                  onClick={() => {
                    moveSlotToSection(section.id, ctxMenu.slotId, targetSec.id);
                    showToast(`${targetSec.id}(으)로 이동됨 (새 ID 발급)`);
                    setCtxMenu(null);
                  }}
                  className="w-full px-3 py-1 text-left hover:bg-slate-100 truncate cursor-pointer"
                >
                  → {targetSec.id} {targetSec.label}
                </button>
              ))}
            </div>
          )}
          <div className="my-1 border-t border-slate-100" />
          <button
            type="button"
            onClick={() => {
              deleteSlot(section.id, ctxMenu.slotId);
              setCtxMenu(null);
            }}
            className="w-full px-3 py-1.5 text-left text-red-600 hover:bg-red-50 cursor-pointer"
          >
            영역 삭제
          </button>
        </div>
      )}
    </div>
  );
};
