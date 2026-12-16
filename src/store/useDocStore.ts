// zustand 전역 상태 — 문서 편집 동작·되돌리기(80단계)·localStorage 자동 저장
import { create } from 'zustand';
import {
  canAttachInteraction,
  COMPONENT_MAP,
  LAYOUT_MAP,
} from '../data/catalog';
import { PUBLIC_OFF_BY_DEFAULT } from '../data/a11y';
import { TEMPLATE_MAP } from '../data/templates';
import {
  Breakpoint,
  ComponentItem,
  ComponentType,
  Doc,
  DocMeta,
  GridRect,
  Interaction,
  InteractionType,
  LayoutType,
  MotionPreset,
  Section,
  SelectionTarget,
  Slot,
  Step,
  TemplateId,
} from '../types/spec';
import {
  autoGenerateResponsiveRects,
  canMergeRects,
  splitRect,
  syncAutoResponsiveSlots,
} from '../utils/grid';

const STORAGE_KEY = 'frontend-composer-doc-v1';
const MAX_HISTORY = 80;

export type InteractionTargetRef =
  | { kind: 'section'; sectionId: string }
  | { kind: 'slot'; sectionId: string; slotId: string }
  | { kind: 'component'; sectionId: string; slotId: string; componentId: string };

function cloneDoc(doc: Doc): Doc {
  return JSON.parse(JSON.stringify(doc)) as Doc;
}

function loadSavedDoc(): Doc | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Doc;
    if (!parsed || !parsed.meta || !Array.isArray(parsed.sections)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function saveDoc(doc: Doc): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(doc));
    }
  } catch {
    // ignore storage quota errors
  }
}

function createInitialState() {
  const saved = loadSavedDoc();
  if (saved) {
    return {
      doc: saved,
      showTemplateModal: false,
    };
  }
  return {
    doc: TEMPLATE_MAP['blank'].build(),
    showTemplateModal: true,
  };
}

function getInteractionsArray(doc: Doc, target: InteractionTargetRef): Interaction[] | null {
  const sec = doc.sections.find((s) => s.id === target.sectionId);
  if (!sec) return null;
  if (target.kind === 'section') return sec.interactions;
  const slot = sec.slots.find((sl) => sl.id === target.slotId);
  if (!slot) return null;
  if (target.kind === 'slot') return slot.interactions;
  const comp = slot.components.find((c) => c.id === target.componentId);
  if (!comp) return null;
  return comp.interactions;
}

export interface DocStore {
  doc: Doc;
  step: Step;
  breakpoint: Breakpoint;
  viewWidth: number; // 화면 크기 버튼의 폭(px). 1024·1920은 데스크톱 배치를 그대로 쓰는 미리보기 폭
  selection: SelectionTarget;
  past: Doc[];
  future: Doc[];
  showTemplateModal: boolean;
  showExportModal: boolean;
  toastMessage: string | null;

  // UI controls
  setStep: (step: Step) => void;
  setViewWidth: (width: number, bp: Breakpoint) => void;
  setSelection: (sel: SelectionTarget) => void;
  toggleSlotSelection: (sectionId: string, slotId: string, isShift: boolean) => void;
  setShowTemplateModal: (open: boolean) => void;
  setShowExportModal: (open: boolean) => void;
  showToast: (msg: string) => void;
  clearToast: () => void;

  // History
  undo: () => void;
  redo: () => void;

  // Document-level
  loadTemplate: (templateId: TemplateId) => void;
  updateMeta: (patch: Partial<DocMeta>) => void;
  setMotionPreset: (preset: MotionPreset) => void;
  /** 공공 모드 켜기/끄기. 켜면 KRDS 스타일·절제 프리셋을 적용하고 기본 끔 인터랙션을 뺀다. 뺀 개수를 돌려줌 */
  setPublicMode: (on: boolean) => number;

  // Sections
  addSection: (layout: LayoutType, insertIndex?: number) => string;
  reorderSections: (fromIndex: number, toIndex: number) => void;
  updateSectionLabel: (sectionId: string, label: string) => void;
  updateSectionOptions: (sectionId: string, patch: Record<string, unknown>) => void;
  duplicateSection: (sectionId: string) => { ok: boolean; reason?: string; newId?: string };
  deleteSection: (sectionId: string) => void;

  // Slots
  updateSectionSlotRects: (
    sectionId: string,
    bp: Breakpoint,
    updates: Array<{ slotId: string; rect: GridRect }>
  ) => void;
  resetSlotCustomRect: (sectionId: string, slotId: string, bp: Breakpoint) => void;
  updateSlot: (
    sectionId: string,
    slotId: string,
    patch: Partial<Pick<Slot, 'name' | 'note' | 'hidden' | 'alt'>>
  ) => void;
  splitSlot: (
    sectionId: string,
    slotId: string,
    mode: 'horizontal' | 'vertical' | 'n-parts',
    parts?: number
  ) => { ok: boolean; reason?: string };
  mergeSlots: (sectionId: string, slotIds: string[]) => { ok: boolean; reason?: string };
  duplicateSlot: (sectionId: string, slotId: string) => void;
  deleteSlot: (sectionId: string, slotId: string) => void;
  moveSlotToSection: (fromSectionId: string, slotId: string, toSectionId: string) => void;

  // Components
  addComponent: (sectionId: string, slotId: string, type: ComponentType) => string | null;
  updateComponentOptions: (
    sectionId: string,
    slotId: string,
    componentId: string,
    patch: Record<string, unknown>
  ) => void;
  reorderComponents: (sectionId: string, slotId: string, fromIdx: number, toIdx: number) => void;
  deleteComponent: (sectionId: string, slotId: string, componentId: string) => void;

  // Interactions
  addInteraction: (
    target: InteractionTargetRef,
    type: InteractionType
  ) => { ok: boolean; reason?: string };
  updateInteractionOptions: (
    target: InteractionTargetRef,
    type: InteractionType,
    patch: Record<string, unknown>
  ) => void;
  resetInteractionToPreset: (target: InteractionTargetRef, type: InteractionType) => void;
  removeInteraction: (target: InteractionTargetRef, type: InteractionType) => void;
  applyRecommendedInteractions: () => number;
}

const initial = createInitialState();

export const useDocStore = create<DocStore>((set, get) => {
  const commit = (mutator: (draft: Doc) => void, nextSelection?: SelectionTarget) => {
    const current = get().doc;
    const draft = cloneDoc(current);
    mutator(draft);
    saveDoc(draft);
    set((state) => {
      const past = [...state.past, current];
      if (past.length > MAX_HISTORY) {
        past.splice(0, past.length - MAX_HISTORY);
      }
      return {
        doc: draft,
        past,
        future: [],
        selection: nextSelection !== undefined ? nextSelection : state.selection,
      };
    });
  };

  let toastTimer: ReturnType<typeof setTimeout> | null = null;

  return {
    doc: initial.doc,
    step: 1,
    breakpoint: 'desktop',
    viewWidth: 1280,
    selection: { kind: 'none' },
    past: [],
    future: [],
    showTemplateModal: initial.showTemplateModal,
    showExportModal: false,
    toastMessage: null,

    setStep: (step) => set({ step }),
    setViewWidth: (viewWidth, breakpoint) => set({ viewWidth, breakpoint }),
    setSelection: (selection) => set({ selection }),
    toggleSlotSelection: (sectionId, slotId, isShift) => {
      const sel = get().selection;
      if (!isShift) {
        set({ selection: { kind: 'slots', sectionId, slotIds: [slotId] } });
        return;
      }
      if (sel.kind === 'slots' && sel.sectionId === sectionId) {
        const exists = sel.slotIds.includes(slotId);
        const nextIds = exists
          ? sel.slotIds.filter((id) => id !== slotId)
          : [...sel.slotIds, slotId];
        if (nextIds.length === 0) {
          set({ selection: { kind: 'section', sectionId } });
        } else {
          set({ selection: { kind: 'slots', sectionId, slotIds: nextIds } });
        }
      } else {
        set({ selection: { kind: 'slots', sectionId, slotIds: [slotId] } });
      }
    },
    setShowTemplateModal: (open) => set({ showTemplateModal: open }),
    setShowExportModal: (open) => set({ showExportModal: open }),
    showToast: (msg) => {
      if (toastTimer) clearTimeout(toastTimer);
      set({ toastMessage: msg });
      toastTimer = setTimeout(() => {
        set({ toastMessage: null });
      }, 2800);
    },
    clearToast: () => set({ toastMessage: null }),

    undo: () => {
      const { past, doc, future } = get();
      if (past.length === 0) return;
      const previous = past[past.length - 1];
      saveDoc(previous);
      set({
        doc: previous,
        past: past.slice(0, -1),
        future: [doc, ...future].slice(0, MAX_HISTORY),
        selection: { kind: 'none' },
      });
    },

    redo: () => {
      const { past, doc, future } = get();
      if (future.length === 0) return;
      const next = future[0];
      saveDoc(next);
      set({
        doc: next,
        past: [...past, doc].slice(-MAX_HISTORY),
        future: future.slice(1),
        selection: { kind: 'none' },
      });
    },

    loadTemplate: (templateId) => {
      const built = TEMPLATE_MAP[templateId].build();
      commit(() => {}, { kind: 'none' });
      saveDoc(built);
      set((state) => ({
        doc: built,
        past: [...state.past.slice(0, -1), state.doc].slice(-MAX_HISTORY),
        future: [],
        step: 1,
        breakpoint: 'desktop',
    viewWidth: 1280,
        selection: { kind: 'none' },
        showTemplateModal: false,
      }));
    },

    updateMeta: (patch) => {
      commit((draft) => {
        draft.meta = { ...draft.meta, ...patch };
      });
    },

    setMotionPreset: (preset) => {
      commit((draft) => {
        draft.motionPreset = preset;
      });
    },

    setPublicMode: (on) => {
      let removed = 0;
      commit((draft) => {
        draft.meta.publicMode = on;
        if (!on) return;
        // 제안서 6.6 ③: 켜면 KRDS·절제·제한 인터랙션이 한 번에 적용
        draft.meta.designStyle = 'krds';
        draft.meta.krdsLevel ??= 'recommended';
        draft.meta.krdsImpl ??= 'tokens';
        draft.motionPreset = 'subtle';
        const strip = (list: Interaction[]) => {
          const kept = list.filter((i) => !PUBLIC_OFF_BY_DEFAULT.includes(i.type));
          removed += list.length - kept.length;
          return kept;
        };
        for (const sec of draft.sections) {
          sec.interactions = strip(sec.interactions);
          for (const sl of sec.slots) {
            sl.interactions = strip(sl.interactions);
            for (const c of sl.components) c.interactions = strip(c.interactions);
          }
        }
      });
      return removed;
    },

    addSection: (layout, insertIndex) => {
      const meta = LAYOUT_MAP[layout];
      let createdId = '';
      commit((draft) => {
        draft.counters.section += 1;
        const secNum = draft.counters.section;
        createdId = `S${secNum}`;

        const rawSlots = meta.createDefaultSlots();
        const autoRects = autoGenerateResponsiveRects(rawSlots.map((s) => s.desktop));
        const slots: Slot[] = rawSlots.map((raw, idx) => ({
          id: `${createdId}-A${idx + 1}`,
          name: raw.name,
          rect: {
            desktop: { ...raw.desktop },
            tablet: raw.tablet ? { ...raw.tablet } : { ...autoRects[idx].tablet },
            mobile: raw.mobile ? { ...raw.mobile } : { ...autoRects[idx].mobile },
          },
          customRect: {
            tablet: Boolean(raw.tablet),
            mobile: Boolean(raw.mobile),
          },
          hidden: raw.hidden ? { ...raw.hidden } : undefined,
          components: [],
          interactions: [],
          counters: { component: 0 },
        }));

        const section: Section = {
          id: createdId,
          label: meta.defaultLabel,
          layout,
          options: { ...meta.defaultOptions },
          slots,
          interactions: [],
          counters: { slot: slots.length },
        };

        if (
          insertIndex !== undefined &&
          insertIndex >= 0 &&
          insertIndex <= draft.sections.length
        ) {
          draft.sections.splice(insertIndex, 0, section);
        } else {
          draft.sections.push(section);
        }
      });
      set({ selection: { kind: 'section', sectionId: createdId } });
      return createdId;
    },

    reorderSections: (fromIndex, toIndex) => {
      if (fromIndex === toIndex) return;
      commit((draft) => {
        if (
          fromIndex < 0 ||
          fromIndex >= draft.sections.length ||
          toIndex < 0 ||
          toIndex >= draft.sections.length
        ) {
          return;
        }
        const [moved] = draft.sections.splice(fromIndex, 1);
        draft.sections.splice(toIndex, 0, moved);
      });
    },

    updateSectionLabel: (sectionId, label) => {
      commit((draft) => {
        const sec = draft.sections.find((s) => s.id === sectionId);
        if (sec) sec.label = label;
      });
    },

    updateSectionOptions: (sectionId, patch) => {
      commit((draft) => {
        const sec = draft.sections.find((s) => s.id === sectionId);
        if (!sec) return;
        sec.options = { ...sec.options, ...patch };
      });
    },

    duplicateSection: (sectionId) => {
      const target = get().doc.sections.find((s) => s.id === sectionId);
      if (!target) return { ok: false, reason: '섹션을 찾을 수 없습니다.' };
      if (target.layout === 'footer') {
        return { ok: false, reason: '푸터는 복제할 수 없습니다.' };
      }
      let newId = '';
      commit((draft) => {
        const idx = draft.sections.findIndex((s) => s.id === sectionId);
        if (idx === -1) return;
        const orig = draft.sections[idx];
        draft.counters.section += 1;
        newId = `S${draft.counters.section}`;
        let slotCounter = 0;
        const clonedSlots: Slot[] = orig.slots.map((sl) => {
          slotCounter += 1;
          const newSlotId = `${newId}-A${slotCounter}`;
          let compCounter = 0;
          const clonedComps: ComponentItem[] = sl.components.map((c) => {
            compCounter += 1;
            return {
              ...JSON.parse(JSON.stringify(c)),
              id: `${newSlotId}-C${compCounter}`,
            };
          });
          return {
            ...JSON.parse(JSON.stringify(sl)),
            id: newSlotId,
            previousId: undefined,
            components: clonedComps,
            counters: { component: compCounter },
          };
        });

        const clonedSection: Section = {
          ...JSON.parse(JSON.stringify(orig)),
          id: newId,
          label: `${orig.label} (복사)`,
          slots: clonedSlots,
          counters: { slot: slotCounter },
        };
        draft.sections.splice(idx + 1, 0, clonedSection);
      });
      set({ selection: { kind: 'section', sectionId: newId } });
      return { ok: true, newId };
    },

    deleteSection: (sectionId) => {
      commit((draft) => {
        draft.sections = draft.sections.filter((s) => s.id !== sectionId);
      }, { kind: 'none' });
    },

    updateSectionSlotRects: (sectionId, bp, updates) => {
      const currentSec = get().doc.sections.find((s) => s.id === sectionId);
      if (!currentSec) return;
      // Check if any rect actually changed to avoid noisy undo entries
      let changed = false;
      for (const u of updates) {
        const sl = currentSec.slots.find((s) => s.id === u.slotId);
        if (!sl) continue;
        const prev = sl.rect[bp];
        if (
          prev.x !== u.rect.x ||
          prev.y !== u.rect.y ||
          prev.w !== u.rect.w ||
          prev.h !== u.rect.h
        ) {
          changed = true;
          break;
        }
      }
      if (!changed) return;

      commit((draft) => {
        const sec = draft.sections.find((s) => s.id === sectionId);
        if (!sec) return;
        for (const u of updates) {
          const sl = sec.slots.find((s) => s.id === u.slotId);
          if (!sl) continue;
          const prev = sl.rect[bp];
          const didMove =
            prev.x !== u.rect.x ||
            prev.y !== u.rect.y ||
            prev.w !== u.rect.w ||
            prev.h !== u.rect.h;
          sl.rect[bp] = {
            x: Math.max(0, Math.min(11, u.rect.x)),
            y: Math.max(0, u.rect.y),
            w: Math.max(1, Math.min(12, u.rect.w)),
            h: Math.max(1, u.rect.h),
          };
          if (didMove && bp !== 'desktop') {
            sl.customRect = { ...(sl.customRect ?? {}), [bp]: true };
          }
        }
        if (bp === 'desktop') {
          sec.slots = syncAutoResponsiveSlots(sec.slots);
        }
      });
    },

    resetSlotCustomRect: (sectionId, slotId, bp) => {
      if (bp === 'desktop') return;
      commit((draft) => {
        const sec = draft.sections.find((s) => s.id === sectionId);
        if (!sec) return;
        const sl = sec.slots.find((s) => s.id === slotId);
        if (!sl) return;
        sl.customRect = { ...(sl.customRect ?? {}), [bp]: false };
        sec.slots = syncAutoResponsiveSlots(sec.slots);
      });
    },

    updateSlot: (sectionId, slotId, patch) => {
      commit((draft) => {
        const sec = draft.sections.find((s) => s.id === sectionId);
        if (!sec) return;
        const sl = sec.slots.find((s) => s.id === slotId);
        if (!sl) return;
        if (patch.name !== undefined) sl.name = patch.name;
        if (patch.note !== undefined) sl.note = patch.note;
        if (patch.alt !== undefined) sl.alt = patch.alt;
        if (patch.hidden !== undefined) {
          sl.hidden = { ...(sl.hidden ?? {}), ...patch.hidden };
        }
      });
    },

    splitSlot: (sectionId, slotId, mode, parts = 2) => {
      const bp = get().breakpoint;
      const sec = get().doc.sections.find((s) => s.id === sectionId);
      const slot = sec?.slots.find((sl) => sl.id === slotId);
      if (!sec || !slot) return { ok: false, reason: '영역을 찾을 수 없습니다.' };

      const result = splitRect(slot.rect[bp], mode, parts);
      if (!result.ok || !result.rects) {
        return { ok: false, reason: result.reason };
      }

      const newRects = result.rects;
      commit((draft) => {
        const dSec = draft.sections.find((s) => s.id === sectionId);
        if (!dSec) return;
        const idx = dSec.slots.findIndex((sl) => sl.id === slotId);
        if (idx === -1) return;
        const orig = dSec.slots[idx];

        // Original keeps its ID and components (§5.1 & §7.2)
        orig.rect[bp] = { ...newRects[0] };
        if (bp !== 'desktop') {
          orig.customRect = { ...(orig.customRect ?? {}), [bp]: true };
        }

        const inserted: Slot[] = [];
        for (let i = 1; i < newRects.length; i++) {
          dSec.counters.slot += 1;
          const newId = `${dSec.id}-A${dSec.counters.slot}`;
          const r = newRects[i];
          const newSlot: Slot = {
            id: newId,
            name: `${orig.name} (${i + 1})`,
            rect: {
              desktop: { ...r },
              tablet: { ...r },
              mobile: { x: 0, y: r.y, w: 12, h: r.h },
            },
            customRect: bp !== 'desktop' ? { [bp]: true } : {},
            components: [],
            interactions: [],
            counters: { component: 0 },
          };
          inserted.push(newSlot);
        }

        dSec.slots.splice(idx + 1, 0, ...inserted);
        if (bp === 'desktop') {
          dSec.slots = syncAutoResponsiveSlots(dSec.slots);
        }
      });

      return { ok: true };
    },

    mergeSlots: (sectionId, slotIds) => {
      const bp = get().breakpoint;
      const sec = get().doc.sections.find((s) => s.id === sectionId);
      if (!sec) return { ok: false, reason: '섹션을 찾을 수 없습니다.' };

      const selectedSlots = slotIds
        .map((id) => sec.slots.find((sl) => sl.id === id))
        .filter((sl): sl is Slot => Boolean(sl));

      const check = canMergeRects(selectedSlots.map((sl) => sl.rect[bp]));
      if (!check.ok || !check.merged) {
        return { ok: false, reason: check.reason };
      }

      const mergedRect = check.merged;
      // §5.1: First selected slot keeps its ID
      const primaryId = selectedSlots[0].id;
      const removedIds = new Set(selectedSlots.slice(1).map((sl) => sl.id));

      commit(
        (draft) => {
          const dSec = draft.sections.find((s) => s.id === sectionId);
          if (!dSec) return;
          const primary = dSec.slots.find((sl) => sl.id === primaryId);
          if (!primary) return;

          // Move components from merged slots into primary (re-IDing moved components under primary)
          for (const sl of dSec.slots) {
            if (!removedIds.has(sl.id)) continue;
            for (const comp of sl.components) {
              primary.counters.component += 1;
              primary.components.push({
                ...comp,
                id: `${primary.id}-C${primary.counters.component}`,
              });
            }
          }

          primary.rect[bp] = { ...mergedRect };
          if (bp !== 'desktop') {
            primary.customRect = { ...(primary.customRect ?? {}), [bp]: true };
          }
          dSec.slots = dSec.slots.filter((sl) => !removedIds.has(sl.id));
          if (bp === 'desktop') {
            dSec.slots = syncAutoResponsiveSlots(dSec.slots);
          }
        },
        { kind: 'slots', sectionId, slotIds: [primaryId] }
      );

      return { ok: true };
    },

    duplicateSlot: (sectionId, slotId) => {
      let newSlotId = '';
      commit((draft) => {
        const sec = draft.sections.find((s) => s.id === sectionId);
        if (!sec) return;
        const orig = sec.slots.find((sl) => sl.id === slotId);
        if (!orig) return;
        sec.counters.slot += 1;
        newSlotId = `${sec.id}-A${sec.counters.slot}`;

        const maxBottom = sec.slots.reduce(
          (acc, s) => Math.max(acc, s.rect.desktop.y + s.rect.desktop.h),
          0
        );
        let compCounter = 0;
        const clonedComps: ComponentItem[] = orig.components.map((c) => {
          compCounter += 1;
          return {
            ...JSON.parse(JSON.stringify(c)),
            id: `${newSlotId}-C${compCounter}`,
          };
        });

        const clone: Slot = {
          ...JSON.parse(JSON.stringify(orig)),
          id: newSlotId,
          previousId: undefined,
          name: `${orig.name} (복사)`,
          rect: {
            desktop: { ...orig.rect.desktop, y: maxBottom },
            tablet: { ...orig.rect.tablet, y: maxBottom },
            mobile: { ...orig.rect.mobile, y: maxBottom },
          },
          customRect: {},
          components: clonedComps,
          counters: { component: compCounter },
        };
        sec.slots.push(clone);
        sec.slots = syncAutoResponsiveSlots(sec.slots);
      });
      if (newSlotId) {
        set({ selection: { kind: 'slots', sectionId, slotIds: [newSlotId] } });
      }
    },

    deleteSlot: (sectionId, slotId) => {
      commit(
        (draft) => {
          const sec = draft.sections.find((s) => s.id === sectionId);
          if (!sec) return;
          sec.slots = sec.slots.filter((sl) => sl.id !== slotId);
          sec.slots = syncAutoResponsiveSlots(sec.slots);
        },
        { kind: 'section', sectionId }
      );
    },

    moveSlotToSection: (fromSectionId, slotId, toSectionId) => {
      if (fromSectionId === toSectionId) return;
      let newSlotId = '';
      commit((draft) => {
        const fromSec = draft.sections.find((s) => s.id === fromSectionId);
        const toSec = draft.sections.find((s) => s.id === toSectionId);
        if (!fromSec || !toSec) return;
        const idx = fromSec.slots.findIndex((sl) => sl.id === slotId);
        if (idx === -1) return;

        const [moved] = fromSec.slots.splice(idx, 1);
        const oldId = moved.id;

        toSec.counters.slot += 1;
        newSlotId = `${toSec.id}-A${toSec.counters.slot}`;
        const maxBottom = toSec.slots.reduce(
          (acc, s) => Math.max(acc, s.rect.desktop.y + s.rect.desktop.h),
          0
        );

        let compCounter = 0;
        const reIdComps: ComponentItem[] = moved.components.map((c) => {
          compCounter += 1;
          return {
            ...c,
            id: `${newSlotId}-C${compCounter}`,
          };
        });

        const updatedSlot: Slot = {
          ...moved,
          id: newSlotId,
          previousId: oldId,
          rect: {
            desktop: { ...moved.rect.desktop, x: 0, y: maxBottom },
            tablet: { ...moved.rect.tablet, x: 0, y: maxBottom },
            mobile: { x: 0, y: maxBottom, w: 12, h: moved.rect.desktop.h },
          },
          customRect: {},
          components: reIdComps,
          counters: { component: compCounter },
        };

        toSec.slots.push(updatedSlot);
        toSec.slots = syncAutoResponsiveSlots(toSec.slots);
        fromSec.slots = syncAutoResponsiveSlots(fromSec.slots);
      });
      if (newSlotId) {
        set({ selection: { kind: 'slots', sectionId: toSectionId, slotIds: [newSlotId] } });
      }
    },

    addComponent: (sectionId, slotId, type) => {
      let createdId: string | null = null;
      const meta = COMPONENT_MAP[type];
      commit((draft) => {
        const sec = draft.sections.find((s) => s.id === sectionId);
        const slot = sec?.slots.find((sl) => sl.id === slotId);
        if (!slot) return;
        slot.counters.component += 1;
        createdId = `${slot.id}-C${slot.counters.component}`;
        slot.components.push({
          id: createdId,
          type,
          options: { ...meta.defaultOptions },
          interactions: [],
        });
      });
      if (createdId) {
        set({
          selection: { kind: 'component', sectionId, slotId, componentId: createdId },
        });
      }
      return createdId;
    },

    updateComponentOptions: (sectionId, slotId, componentId, patch) => {
      commit((draft) => {
        const sec = draft.sections.find((s) => s.id === sectionId);
        const slot = sec?.slots.find((sl) => sl.id === slotId);
        const comp = slot?.components.find((c) => c.id === componentId);
        if (!comp) return;
        comp.options = { ...comp.options, ...patch };
      });
    },

    reorderComponents: (sectionId, slotId, fromIdx, toIdx) => {
      if (fromIdx === toIdx) return;
      commit((draft) => {
        const sec = draft.sections.find((s) => s.id === sectionId);
        const slot = sec?.slots.find((sl) => sl.id === slotId);
        if (!slot) return;
        if (
          fromIdx < 0 ||
          fromIdx >= slot.components.length ||
          toIdx < 0 ||
          toIdx >= slot.components.length
        ) {
          return;
        }
        const [moved] = slot.components.splice(fromIdx, 1);
        slot.components.splice(toIdx, 0, moved);
      });
    },

    deleteComponent: (sectionId, slotId, componentId) => {
      commit(
        (draft) => {
          const sec = draft.sections.find((s) => s.id === sectionId);
          const slot = sec?.slots.find((sl) => sl.id === slotId);
          if (!slot) return;
          slot.components = slot.components.filter((c) => c.id !== componentId);
        },
        { kind: 'slots', sectionId, slotIds: [slotId] }
      );
    },

    addInteraction: (target, type) => {
      const doc = get().doc;
      let compType: ComponentType | undefined;
      if (target.kind === 'component') {
        const sec = doc.sections.find((s) => s.id === target.sectionId);
        const slot = sec?.slots.find((sl) => sl.id === target.slotId);
        compType = slot?.components.find((c) => c.id === target.componentId)?.type;
      }

      const check = canAttachInteraction(type, target.kind, compType);
      if (!check.allowed) {
        return { ok: false, reason: check.reason };
      }

      const existing = getInteractionsArray(doc, target);
      if (!existing) return { ok: false, reason: '대상을 찾을 수 없습니다.' };
      if (existing.some((i) => i.type === type)) {
        return { ok: false, reason: '이미 같은 인터랙션이 적용되어 있습니다.' };
      }

      commit((draft) => {
        const arr = getInteractionsArray(draft, target);
        if (!arr) return;
        arr.push({ type, options: {}, custom: false });
      });
      return { ok: true };
    },

    updateInteractionOptions: (target, type, patch) => {
      commit((draft) => {
        const arr = getInteractionsArray(draft, target);
        if (!arr) return;
        const inter = arr.find((i) => i.type === type);
        if (!inter) return;
        inter.options = { ...inter.options, ...patch };
        inter.custom = true;
      });
    },

    resetInteractionToPreset: (target, type) => {
      commit((draft) => {
        const arr = getInteractionsArray(draft, target);
        if (!arr) return;
        const inter = arr.find((i) => i.type === type);
        if (!inter) return;
        inter.options = {};
        inter.custom = false;
      });
    },

    removeInteraction: (target, type) => {
      commit((draft) => {
        const arr = getInteractionsArray(draft, target);
        if (!arr) return;
        const idx = arr.findIndex((i) => i.type === type);
        if (idx !== -1) arr.splice(idx, 1);
      });
    },

    applyRecommendedInteractions: () => {
      let appliedCount = 0;
      commit((draft) => {
        const isLively = draft.motionPreset === 'lively';
        draft.sections.forEach((sec, secIdx) => {
          // Section-level recommendations (only if section has 0 interactions)
          if (sec.interactions.length === 0) {
            if (sec.layout === 'sticky-header') {
              sec.interactions.push({ type: 'glassmorphism', options: {}, custom: false });
              appliedCount += 1;
            } else if (
              (sec.layout === 'card' || sec.layout === 'bento') &&
              sec.slots.length >= 2
            ) {
              sec.interactions.push({ type: 'scroll-reveal', options: {}, custom: false });
              sec.interactions.push({ type: 'stagger', options: {}, custom: false });
              appliedCount += 2;
            } else if (
              (sec.layout === 'single' || sec.layout === 'split' || sec.layout === 'sidebar') &&
              secIdx > 0
            ) {
              sec.interactions.push({ type: 'scroll-reveal', options: {}, custom: false });
              appliedCount += 1;
            }
          }

          // Slot-level recommendations (only if slot has 0 interactions)
          for (const slot of sec.slots) {
            if (slot.interactions.length === 0) {
              if ((sec.layout === 'card' || sec.layout === 'bento') && sec.slots.length >= 2) {
                slot.interactions.push({ type: 'hover', options: {}, custom: false });
                appliedCount += 1;
              } else if (
                sec.layout === 'hero' &&
                isLively &&
                (slot.name.includes('미디어') || slot.name.includes('이미지'))
              ) {
                slot.interactions.push({ type: 'parallax', options: {}, custom: false });
                appliedCount += 1;
              } else if (slot.name.includes('CTA') || slot.name.includes('버튼')) {
                slot.interactions.push({ type: 'micro-interaction', options: {}, custom: false });
                appliedCount += 1;
              }
            }

            // Component-level recommendations (only if component has 0 interactions)
            for (const comp of slot.components) {
              if (
                comp.interactions.length === 0 &&
                ['tabs', 'accordion', 'modal', 'drawer'].includes(comp.type)
              ) {
                comp.interactions.push({
                  type: 'smooth-transition',
                  options: {},
                  custom: false,
                });
                appliedCount += 1;
              }
            }
          }
        });
      });
      return appliedCount;
    },
  };
});
