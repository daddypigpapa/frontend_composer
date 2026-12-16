// 전체 화면 배치·드래그 앤 드롭 처리·전역 단축키
import React, { useEffect, useState } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { Canvas } from './components/Canvas';
import { ExportModal } from './components/ExportModal';
import { LeftSidebar } from './components/LeftSidebar';
import { RightInspector } from './components/RightInspector';
import { TemplateModal } from './components/TemplateModal';
import { TopBar } from './components/TopBar';
import { COMPONENT_MAP, INTERACTION_MAP, LAYOUT_MAP } from './data/catalog';
import { useDocStore } from './store/useDocStore';
import { ComponentType, InteractionType, LayoutType } from './types/spec';
import { checkSlotRect } from './utils/grid';

export function App() {
  const doc = useDocStore((s) => s.doc);
  const selection = useDocStore((s) => s.selection);
  const toastMessage = useDocStore((s) => s.toastMessage);
  const addSection = useDocStore((s) => s.addSection);
  const reorderSections = useDocStore((s) => s.reorderSections);
  const addComponent = useDocStore((s) => s.addComponent);
  const addInteraction = useDocStore((s) => s.addInteraction);
  const deleteSection = useDocStore((s) => s.deleteSection);
  const deleteSlot = useDocStore((s) => s.deleteSlot);
  const deleteComponent = useDocStore((s) => s.deleteComponent);
  const undo = useDocStore((s) => s.undo);
  const redo = useDocStore((s) => s.redo);
  const showToast = useDocStore((s) => s.showToast);
  const modalOpen = useDocStore((s) => s.showExportModal || s.showTemplateModal);
  const breakpoint = useDocStore((s) => s.breakpoint);
  const updateSectionSlotRects = useDocStore((s) => s.updateSectionSlotRects);

  const [dragLabel, setDragLabel] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    })
  );

  // Global keyboard shortcuts: Ctrl+Z, Ctrl+Shift+Z, Delete (§7.2)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditing =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        if (isEditing) return;
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        if (isEditing) return;
        e.preventDefault();
        redo();
        return;
      }

      // 드래그의 키보드 대안 (제안서 6.5): Alt+↑/↓ 섹션 순서, 화살표 영역 이동, Shift+화살표 크기
      const arrow = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      // 모달이 열려 있으면 화살표는 모달 스크롤용이므로 캔버스를 건드리지 않는다
      if (arrow && !isEditing && !modalOpen && selection.kind !== 'none') {
        const [dx, dy] = arrow;
        if (e.altKey) {
          if (dy === 0) return;
          e.preventDefault();
          const from = doc.sections.findIndex((s) => s.id === selection.sectionId);
          const to = from + dy;
          if (from === -1 || to < 0 || to >= doc.sections.length) return;
          reorderSections(from, to);
          showToast(`${selection.sectionId} ${dy < 0 ? '위로' : '아래로'} 이동됨 (ID 유지)`);
          return;
        }
        if (selection.kind !== 'slots' || selection.slotIds.length !== 1) return;
        e.preventDefault();
        const sec = doc.sections.find((s) => s.id === selection.sectionId);
        const slot = sec?.slots.find((sl) => sl.id === selection.slotIds[0]);
        if (!sec || !slot) return;
        const r = slot.rect[breakpoint];
        const next = e.shiftKey
          ? { ...r, w: r.w + dx, h: r.h + dy }
          : { ...r, x: r.x + dx, y: r.y + dy };
        const err = checkSlotRect(sec, slot.id, breakpoint, next);
        if (err) {
          showToast(err);
          return;
        }
        updateSectionSlotRects(sec.id, breakpoint, [{ slotId: slot.id, rect: next }]);
        showToast(`${slot.id} ${e.shiftKey ? '크기' : '위치'} ${next.x},${next.y},${next.w},${next.h}`);
        return;
      }

      if ((e.key === 'Delete' || e.key === 'Backspace') && !isEditing) {
        if (selection.kind === 'section') {
          e.preventDefault();
          deleteSection(selection.sectionId);
        } else if (selection.kind === 'slots' && selection.slotIds.length > 0) {
          e.preventDefault();
          for (const slId of selection.slotIds) {
            deleteSlot(selection.sectionId, slId);
          }
        } else if (selection.kind === 'component') {
          e.preventDefault();
          deleteComponent(
            selection.sectionId,
            selection.slotId,
            selection.componentId
          );
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selection, undo, redo, deleteSection, deleteSlot, deleteComponent, doc, breakpoint, reorderSections, updateSectionSlotRects, showToast, modalOpen]);

  const handleDragStart = (event: DragStartEvent) => {
    const data = event.active.data.current as Record<string, unknown> | undefined;
    if (!data) return;
    if (data.kind === 'palette-layout') {
      setDragLabel(LAYOUT_MAP[data.layout as LayoutType].name);
    } else if (data.kind === 'palette-component') {
      setDragLabel(COMPONENT_MAP[data.componentType as ComponentType].name);
    } else if (data.kind === 'palette-interaction') {
      setDragLabel(INTERACTION_MAP[data.interactionType as InteractionType].name);
    } else if (data.kind === 'section-sort') {
      const sec = doc.sections.find((s) => s.id === data.sectionId);
      setDragLabel(sec ? `${sec.id} ${sec.label}` : '섹션 이동');
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setDragLabel(null);
    const { active, over } = event;
    if (!over) return;

    const activeData = active.data.current as Record<string, unknown> | undefined;
    const overData = over.data.current as Record<string, unknown> | undefined;
    if (!activeData) return;

    // 1. Section reordering
    if (activeData.kind === 'section-sort') {
      const fromId = String(activeData.sectionId);
      let toId: string | null = null;
      if (overData?.kind === 'section-sort' || overData?.kind === 'section') {
        toId = String(overData.sectionId);
      } else if (String(over.id).startsWith('section-')) {
        toId = String(over.id).replace(/^section-/, '');
      }
      if (toId && fromId !== toId) {
        const fromIdx = doc.sections.findIndex((s) => s.id === fromId);
        const toIdx = doc.sections.findIndex((s) => s.id === toId);
        if (fromIdx !== -1 && toIdx !== -1) {
          reorderSections(fromIdx, toIdx);
          showToast(`${fromId} 순서 이동됨 (ID 유지)`);
        }
      }
      return;
    }

    // 2. Palette Layout -> Canvas / Section
    if (activeData.kind === 'palette-layout') {
      const layout = activeData.layout as LayoutType;
      let insertIndex: number | undefined;
      if (overData?.sectionId) {
        const idx = doc.sections.findIndex((s) => s.id === overData.sectionId);
        if (idx !== -1) insertIndex = idx + 1;
      }
      const newId = addSection(layout, insertIndex);
      showToast(`섹션 ${newId} 추가됨`);
      return;
    }

    // 3. Palette Component -> Slot
    if (activeData.kind === 'palette-component') {
      const compType = activeData.componentType as ComponentType;
      if (overData?.kind === 'slot' || overData?.kind === 'component') {
        const newId = addComponent(
          String(overData.sectionId),
          String(overData.slotId),
          compType
        );
        if (newId) showToast(`컴포넌트 ${newId} 추가됨`);
      } else {
        showToast('컴포넌트는 영역(Slot) 위에 놓아야 합니다.');
      }
      return;
    }

    // 4. Palette Interaction -> Section / Slot / Component
    if (activeData.kind === 'palette-interaction') {
      const interType = activeData.interactionType as InteractionType;
      let res: { ok: boolean; reason?: string } | null = null;
      if (overData?.kind === 'component') {
        res = addInteraction(
          {
            kind: 'component',
            sectionId: String(overData.sectionId),
            slotId: String(overData.slotId),
            componentId: String(overData.componentId),
          },
          interType
        );
      } else if (overData?.kind === 'slot') {
        res = addInteraction(
          {
            kind: 'slot',
            sectionId: String(overData.sectionId),
            slotId: String(overData.slotId),
          },
          interType
        );
      } else if (overData?.kind === 'section' || overData?.kind === 'section-sort') {
        res = addInteraction(
          {
            kind: 'section',
            sectionId: String(overData.sectionId),
          },
          interType
        );
      } else {
        showToast('인터랙션은 섹션·영역·컴포넌트 위에 놓으세요.');
        return;
      }

      if (res && !res.ok && res.reason) {
        showToast(res.reason);
      } else if (res?.ok) {
        showToast(`${INTERACTION_MAP[interType].name} 적용됨`);
      }
    }
  };

  return (
    <DndContext
      sensors={sensors}
      // 키보드 센서가 없으므로 dnd-kit 기본 안내("Space로 집기") 대신 실제 조작법을 읽어 준다
      accessibility={{
        screenReaderInstructions: {
          draggable: 'Enter로 선택한 곳에 추가합니다. 마우스로 끌어 놓을 수도 있습니다.',
        },
      }}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="h-screen w-screen flex flex-col overflow-hidden bg-slate-100">
        <TopBar />
        <div className="flex-1 flex min-h-0 overflow-hidden">
          <LeftSidebar />
          <Canvas />
          <RightInspector />
        </div>
      </div>

      <DragOverlay dropAnimation={null}>
        {dragLabel && (
          <div className="rounded-md border border-blue-500 bg-white px-3 py-1.5 text-xs font-bold text-blue-700 shadow-lg">
            {dragLabel}
          </div>
        )}
      </DragOverlay>

      <TemplateModal />
      <ExportModal />

      {/* 작업 결과 알림: 항상 있는 live 영역이라 화면낭독기가 읽어 준다 */}
      <div role="status" aria-live="polite" className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50">
        {toastMessage && (
          <div className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white shadow-lg">
            {toastMessage}
          </div>
        )}
      </div>
    </DndContext>
  );
}

export default App;
