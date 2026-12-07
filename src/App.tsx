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
  }, [selection, undo, redo, deleteSection, deleteSlot, deleteComponent]);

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

      {toastMessage && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white shadow-lg">
          {toastMessage}
        </div>
      )}
    </DndContext>
  );
}

export default App;
