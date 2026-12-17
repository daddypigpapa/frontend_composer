// 왼쪽 사이드바 — 레이아웃·컴포넌트·인터랙션 목록과 미리보기 카드
import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ItemPreview, PreviewType } from './ItemPreview';
import { useDraggable } from '@dnd-kit/core';
import {
  ChevronDown,
  ChevronRight,
  GripVertical,
  Clapperboard,
  Compass,
  FormInput,
  Image,
  MessageSquareWarning,
  Layers,
  LayoutGrid,
  ListTree,
  Monitor,
  Plus,
  Sparkles,
  Type,
  Wand2,
} from 'lucide-react';
import {
  COMPONENT_CATALOG,
  COMPONENT_CATEGORIES,
  ComponentCategory,
  INTERACTION_CATALOG,
  INTERACTION_CATEGORIES,
  InteractionCategory,
  LAYOUT_CATALOG,
} from '../data/catalog';
import { MOTION_PRESETS } from '../data/presets';
import { KRDS_COMPONENT, PUBLIC_OFF_BY_DEFAULT, PUBLIC_RESTRICTED } from '../data/a11y';
import { StructureTree } from './StructureTree';
import { useDocStore } from '../store/useDocStore';
import {
  ComponentType,
  InteractionType,
  LayoutType,
  MotionPreset,
  Step,
} from '../types/spec';

type TreeKey = 'layout' | ComponentCategory | InteractionCategory;

const STEP_OF_TREE: Record<TreeKey, Step> = {
  layout: 1,
  component: 2,
  input: 2,
  navigation: 2,
  feedback: 2,
  media: 2,
  interaction: 3,
  motion: 3,
  text: 3,
  screen: 3,
};
const TREE_OF_STEP: Record<Step, TreeKey> = { 1: 'layout', 2: 'component', 3: 'interaction' };
const CATEGORY_ICON: Record<ComponentCategory | InteractionCategory, React.ElementType> = {
  component: Layers,
  input: FormInput,
  navigation: Compass,
  feedback: MessageSquareWarning,
  media: Image,
  interaction: Sparkles,
  motion: Clapperboard,
  text: Type,
  screen: Monitor,
};

const TreeHeader: React.FC<{
  open: boolean;
  onClick: () => void;
  icon: React.ElementType;
  label: string;
}> = ({ open, onClick, icon: Icon, label }) => (
  <button
    type="button"
    onClick={onClick}
    aria-expanded={open}
    className="w-full flex items-center justify-between px-3 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
  >
    <span className="flex items-center gap-1.5">
      {open ? (
        <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
      ) : (
        <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
      )}
      <Icon className="w-3.5 h-3.5 text-slate-500" />
      {label}
    </span>
  </button>
);

interface DraggablePaletteItemProps {
  id: string;
  dragData: Record<string, unknown>;
  name: string;
  description: string;
  onQuickAdd: () => void;
  preview?: PreviewType;
  badge?: string; // 공공 모드 표시 (KRDS 미수록·기본 끔·제한)
}

const DraggablePaletteItem: React.FC<DraggablePaletteItemProps> = ({
  id,
  dragData,
  name,
  description,
  onQuickAdd,
  preview,
  badge,
}) => {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id,
    data: dragData,
  });

  // 미리보기 카드 위치 (null이면 숨김). 사이드바가 overflow-hidden이라 body에 포털로 띄움
  const [anchor, setAnchor] = useState<{ left: number; top: number } | null>(null);
  const showPreview = (e: React.SyntheticEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    // 188 = 카드 높이 여유값: 화면 아래로 잘리지 않게 올림
    setAnchor({ left: rect.right + 10, top: Math.max(8, Math.min(rect.top, window.innerHeight - 188)) });
  };
  const hidePreview = () => setAnchor(null);

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      onMouseEnter={showPreview}
      onMouseLeave={hidePreview}
      onFocus={showPreview}
      onBlur={hidePreview}
      onPointerDownCapture={hidePreview}
      // 드래그 대안: Enter로 선택된 곳에 바로 추가 (제안서 6.5)
      onKeyDown={(e) => {
        if (e.key === 'Enter' && e.target === e.currentTarget) {
          e.preventDefault();
          onQuickAdd();
        }
      }}
      aria-label={`${name} — ${description}${badge ? ` (${badge})` : ''}. Enter로 추가`}
      className={`group flex items-center justify-between gap-1.5 rounded-md border border-slate-200 bg-white px-2 py-1.5 text-left transition-colors hover:border-blue-300 hover:bg-blue-50/40 cursor-grab active:cursor-grabbing ${
        isDragging ? 'opacity-40 ring-2 ring-blue-400' : ''
      }`}
    >
      <div className="flex items-start gap-1.5 min-w-0">
        <GripVertical className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-500 mt-0.5 shrink-0" />
        <div className="min-w-0">
          <div className="text-xs font-medium text-slate-800 truncate">
            {name}
            {badge && (
              <span className="ml-1 rounded bg-amber-100 px-1 py-px text-[10px] font-semibold text-amber-900">
                {badge}
              </span>
            )}
          </div>
          <div className="text-[11px] text-slate-500 truncate">{description}</div>
        </div>
      </div>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onQuickAdd();
        }}
        onPointerDown={(e) => e.stopPropagation()}
        title="클릭하여 바로 추가"
        aria-label={`${name} 바로 추가`}
        tabIndex={-1}
        className="opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 p-1 rounded hover:bg-blue-100 text-blue-600 transition-opacity cursor-pointer shrink-0"
      >
        <Plus className="w-3.5 h-3.5" />
      </button>
      {preview &&
        anchor &&
        !isDragging &&
        createPortal(
          <div
            role="tooltip"
            style={anchor}
            className="item-preview-card pointer-events-none fixed z-50 w-[218px] rounded-lg border border-slate-200 bg-white p-2 shadow-xl"
          >
            <ItemPreview type={preview} />
            <div className="mt-1.5 text-xs font-semibold text-slate-800">{name}</div>
            <div className="text-[11px] leading-snug text-slate-500">{description}</div>
          </div>,
          document.body
        )}
    </div>
  );
};

export const LeftSidebar: React.FC = () => {
  const step = useDocStore((s) => s.step);
  const setStep = useDocStore((s) => s.setStep);
  const motionPreset = useDocStore((s) => s.doc.motionPreset);
  const selection = useDocStore((s) => s.selection);
  const setMotionPreset = useDocStore((s) => s.setMotionPreset);
  const addSection = useDocStore((s) => s.addSection);
  const addComponent = useDocStore((s) => s.addComponent);
  const addInteraction = useDocStore((s) => s.addInteraction);
  const applyRecommendedInteractions = useDocStore((s) => s.applyRecommendedInteractions);
  const showToast = useDocStore((s) => s.showToast);
  const isPublic = useDocStore((s) => Boolean(s.doc.meta.publicMode));
  const [showTree, setShowTree] = useState(false);

  // §4: 현재 단계의 트리만 펼치고 나머지는 접힘. 열린 트리를 다시 누르면 접힘
  const [openTree, setOpenTree] = useState<TreeKey | null>(TREE_OF_STEP[step]);
  useEffect(() => {
    // 모션·텍스트·스크린은 3단계 소속이므로, 같은 단계의 트리가 열려 있으면 유지
    setOpenTree((cur) => (cur && STEP_OF_TREE[cur] === step ? cur : TREE_OF_STEP[step]));
  }, [step]);

  const handleQuickAddLayout = (layout: LayoutType) => {
    const id = addSection(layout);
    showToast(`섹션 ${id} 추가됨`);
  };

  const handleQuickAddComponent = (type: ComponentType) => {
    if (selection.kind === 'slots' && selection.slotIds.length >= 1) {
      const id = addComponent(selection.sectionId, selection.slotIds[0], type);
      if (id) showToast(`컴포넌트 ${id} 추가됨`);
      return;
    }
    if (selection.kind === 'component') {
      const id = addComponent(selection.sectionId, selection.slotId, type);
      if (id) showToast(`컴포넌트 ${id} 추가됨`);
      return;
    }
    showToast('컴포넌트를 넣을 영역을 먼저 선택하거나 캔버스로 드래그하세요.');
  };

  const handleQuickAddInteraction = (type: InteractionType) => {
    let target:
      | { kind: 'section'; sectionId: string }
      | { kind: 'slot'; sectionId: string; slotId: string }
      | { kind: 'component'; sectionId: string; slotId: string; componentId: string }
      | null = null;

    if (selection.kind === 'section') {
      target = { kind: 'section', sectionId: selection.sectionId };
    } else if (selection.kind === 'slots' && selection.slotIds.length >= 1) {
      target = {
        kind: 'slot',
        sectionId: selection.sectionId,
        slotId: selection.slotIds[0],
      };
    } else if (selection.kind === 'component') {
      target = {
        kind: 'component',
        sectionId: selection.sectionId,
        slotId: selection.slotId,
        componentId: selection.componentId,
      };
    }

    if (!target) {
      showToast('인터랙션을 붙일 요소를 먼저 선택하거나 캔버스로 드래그하세요.');
      return;
    }

    const res = addInteraction(target, type);
    if (!res.ok && res.reason) {
      showToast(res.reason);
    } else {
      showToast(`인터랙션 적용됨`);
    }
  };

  const handleApplyRecommended = () => {
    const count = applyRecommendedInteractions();
    if (count === 0) {
      showToast('새로 적용할 추천 인터랙션이 없습니다.');
    } else {
      showToast(`추천 인터랙션 ${count}건 일괄 적용됨`);
    }
  };

  const toggleTree = (key: TreeKey) => {
    if (openTree === key) {
      setOpenTree(null);
      return;
    }
    setOpenTree(key);
    setStep(STEP_OF_TREE[key]);
  };

  return (
    <aside className="w-64 shrink-0 border-r border-slate-200 bg-slate-50/70 flex flex-col overflow-hidden select-none">
      {/* Step 3 Preset Selector & Batch Apply (§4 & §9.2) */}
      {step === 3 && (
        <div className="p-3 border-b border-slate-200 bg-white space-y-2.5">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              인터랙션 프리셋
            </div>
            <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-0.5 border border-slate-200">
              {(['subtle', 'smooth', 'lively'] as MotionPreset[]).map((presetKey) => {
                const p = MOTION_PRESETS[presetKey];
                const active = motionPreset === presetKey;
                return (
                  <button
                    key={presetKey}
                    type="button"
                    onClick={() => {
                      setMotionPreset(presetKey);
                      showToast(`프리셋 "${p.name}" 적용됨`);
                    }}
                    className={`py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                      active
                        ? 'bg-white text-blue-600 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {p.name}
                  </button>
                );
              })}
            </div>
            <p className="mt-1 text-[11px] text-slate-500 leading-snug">
              {MOTION_PRESETS[motionPreset].description} (
              {MOTION_PRESETS[motionPreset].commonDuration},{' '}
              {MOTION_PRESETS[motionPreset].commonEasing})
            </p>
          </div>

          <button
            type="button"
            onClick={handleApplyRecommended}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-md bg-blue-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 transition-colors cursor-pointer"
          >
            <Wand2 className="w-3.5 h-3.5" />
            추천 인터랙션 일괄 적용
          </button>
        </div>
      )}

      {/* Accordion Trees: 레이아웃 · 컴포넌트 · 인터랙션 · 모션 · 텍스트 · 스크린 */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-200">
        <div>
          <TreeHeader
            open={showTree}
            onClick={() => setShowTree((v) => !v)}
            icon={ListTree}
            label="구조 목록 (키보드·화면낭독기)"
          />
          {showTree && <StructureTree />}
        </div>
        <div>
          <TreeHeader
            open={openTree === 'layout'}
            onClick={() => toggleTree('layout')}
            icon={LayoutGrid}
            label={`레이아웃 (${LAYOUT_CATALOG.length})`}
          />
          {openTree === 'layout' && (
            <div className="px-2.5 pb-3 space-y-1.5">
              {LAYOUT_CATALOG.map((item) => (
                <DraggablePaletteItem
                  key={item.type}
                  id={`palette-layout-${item.type}`}
                  dragData={{ kind: 'palette-layout', layout: item.type }}
                  preview={item.type}
                  name={item.name}
                  description={item.description}
                  onQuickAdd={() => handleQuickAddLayout(item.type)}
                />
              ))}
            </div>
          )}
        </div>

        {COMPONENT_CATEGORIES.map((cat) => {
          const items = COMPONENT_CATALOG.filter((i) => i.category === cat.key);
          return (
            <div key={cat.key}>
              <TreeHeader
                open={openTree === cat.key}
                onClick={() => toggleTree(cat.key)}
                icon={CATEGORY_ICON[cat.key]}
                label={`${cat.label} (${items.length})`}
              />
              {openTree === cat.key && (
                <div className="px-2.5 pb-3 space-y-1.5">
                  {items.map((item) => (
                    <DraggablePaletteItem
                      key={item.type}
                      id={`palette-component-${item.type}`}
                      dragData={{ kind: 'palette-component', componentType: item.type }}
                      preview={item.type}
                      name={item.name}
                      description={item.description}
                      onQuickAdd={() => handleQuickAddComponent(item.type)}
                      badge={isPublic && !KRDS_COMPONENT[item.type] ? 'KRDS 미수록' : undefined}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {INTERACTION_CATEGORIES.map((cat) => {
          const items = INTERACTION_CATALOG.filter((i) => i.category === cat.key);
          return (
            <div key={cat.key}>
              <TreeHeader
                open={openTree === cat.key}
                onClick={() => toggleTree(cat.key)}
                icon={CATEGORY_ICON[cat.key]}
                label={`${cat.label} (${items.length})`}
              />
              {openTree === cat.key && (
                <div className="px-2.5 pb-3 space-y-1.5">
                  {items.map((item) => (
                    <DraggablePaletteItem
                      key={item.type}
                      id={`palette-interaction-${item.type}`}
                      dragData={{ kind: 'palette-interaction', interactionType: item.type }}
                      preview={item.type}
                      name={item.name}
                      description={item.description}
                      onQuickAdd={() => handleQuickAddInteraction(item.type)}
                      badge={
                        !isPublic
                          ? undefined
                          : PUBLIC_OFF_BY_DEFAULT.includes(item.type)
                            ? '공공 모드 기본 끔'
                            : PUBLIC_RESTRICTED[item.type]
                              ? '공공 모드 제한'
                              : undefined
                      }
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
};
