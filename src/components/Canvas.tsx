// 가운데 캔버스 — 현재 기준폭으로 섹션을 쌓아 보여 줌
import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { LayoutGrid } from 'lucide-react';
import { VIEW_WIDTHS } from '../data/catalog';
import { useDocStore } from '../store/useDocStore';
import { SectionCanvasCard } from './SectionCanvasCard';

export const Canvas: React.FC = () => {
  const doc = useDocStore((s) => s.doc);
  const breakpoint = useDocStore((s) => s.breakpoint);
  const viewWidth = useDocStore((s) => s.viewWidth);
  const setSelection = useDocStore((s) => s.setSelection);
  const setShowTemplateModal = useDocStore((s) => s.setShowTemplateModal);

  const { setNodeRef, isOver } = useDroppable({
    id: 'canvas-drop-zone',
    data: { kind: 'canvas' },
  });

  const view = VIEW_WIDTHS.find((v) => v.width === viewWidth) ?? VIEW_WIDTHS[1];
  const frameMaxWidth = view.frameWidth;
  const frameMinWidth = breakpoint === 'desktop' ? '720px' : undefined;

  return (
    <main
      onClick={() => setSelection({ kind: 'none' })}
      className="flex-1 overflow-auto bg-slate-100/90 p-5 flex flex-col items-center"
    >
      {/* Breakpoint width ruler */}
      <div
        style={{ width: '100%', maxWidth: frameMaxWidth, minWidth: frameMinWidth }}
        className="mb-2 flex items-center justify-between gap-2 text-[11px] text-slate-500 px-1 transition-all duration-200"
      >
        <span className="font-semibold text-slate-700 shrink-0">
          {view.label} ({view.width}px) · 12열 그리드
        </span>
        <span className="truncate">
          Shift+클릭으로 영역 다중 선택(병합) · 우클릭으로 분할/복제/이동
        </span>
      </div>

      {/* Responsive page frame */}
      <div
        ref={setNodeRef}
        style={{ width: '100%', maxWidth: frameMaxWidth, minWidth: frameMinWidth }}
        className={`min-h-[600px] rounded-xl border-2 p-4 space-y-3 transition-all duration-200 ${
          isOver
            ? 'border-blue-500 bg-blue-50/40 border-dashed'
            : 'border-slate-300/80 bg-slate-50/80 border-solid'
        }`}
      >
        {doc.sections.length === 0 ? (
          <div className="h-[480px] flex flex-col items-center justify-center text-center px-6">
            <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center mb-3 shadow-2xs">
              <LayoutGrid className="w-6 h-6 text-slate-500" />
            </div>
            <p className="text-sm font-semibold text-slate-700 mb-1">
              왼쪽 사이드바에서 레이아웃을 드래그하거나 + 버튼으로 추가하세요
            </p>
            <p className="text-xs text-slate-500 mb-4">
              또는 시작 템플릿 5종 중 하나를 불러와 빠르게 수정할 수 있습니다.
            </p>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowTemplateModal(true);
              }}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              시작 템플릿 선택하기
            </button>
          </div>
        ) : (
          <SortableContext
            items={doc.sections.map((s) => `section-${s.id}`)}
            strategy={verticalListSortingStrategy}
          >
            {doc.sections.map((section) => (
              <SectionCanvasCard key={section.id} section={section} />
            ))}
          </SortableContext>
        )}

        {/* Bottom drop hint when dragging */}
        {doc.sections.length > 0 && isOver && (
          <div className="h-14 rounded-lg border-2 border-dashed border-blue-400 bg-blue-50/60 flex items-center justify-center text-xs font-semibold text-blue-600">
            여기에 놓아 새 섹션 추가
          </div>
        )}
      </div>
    </main>
  );
};
