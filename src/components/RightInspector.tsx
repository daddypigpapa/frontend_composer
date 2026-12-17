// 오른쪽 속성 패널 — 선택한 문서·섹션·영역·컴포넌트 편집
import React, { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Combine,
  Minus,
  Plus,
  RotateCcw,
  SplitSquareHorizontal,
  SplitSquareVertical,
  Trash2,
} from 'lucide-react';
import {
  BREAKPOINT_CONFIG,
  COMPONENT_CATALOG,
  COMPONENT_MAP,
  LAYOUT_MAP,
} from '../data/catalog';
import { MOTION_PRESETS } from '../data/presets';
import { useDocStore } from '../store/useDocStore';
import { Breakpoint, ComponentItem, ComponentType, Section, Slot } from '../types/spec';
import { canMergeRects, checkSlotRect } from '../utils/grid';
import { KRDS_IMPLS, KRDS_LEVELS } from '../data/a11y';
import { KrdsImpl, KrdsLevel } from '../types/spec';
import { DESIGN_STYLES } from '../data/designStyles';
import { DesignStylePicker } from './DesignStylePicker';
import { IdBadge } from './IdBadge';
import { InteractionListEditor } from './InteractionListEditor';

export const RightInspector: React.FC = () => {
  const doc = useDocStore((s) => s.doc);
  const breakpoint = useDocStore((s) => s.breakpoint);
  const selection = useDocStore((s) => s.selection);
  const setSelection = useDocStore((s) => s.setSelection);
  const updateMeta = useDocStore((s) => s.updateMeta);
  const updateSectionLabel = useDocStore((s) => s.updateSectionLabel);
  const updateSectionOptions = useDocStore((s) => s.updateSectionOptions);
  const updateSlot = useDocStore((s) => s.updateSlot);
  const resetSlotCustomRect = useDocStore((s) => s.resetSlotCustomRect);
  const updateSectionSlotRects = useDocStore((s) => s.updateSectionSlotRects);
  const splitSlot = useDocStore((s) => s.splitSlot);
  const mergeSlots = useDocStore((s) => s.mergeSlots);
  const deleteSlot = useDocStore((s) => s.deleteSlot);
  const addComponent = useDocStore((s) => s.addComponent);
  const updateComponentOptions = useDocStore((s) => s.updateComponentOptions);
  const reorderComponents = useDocStore((s) => s.reorderComponents);
  const deleteComponent = useDocStore((s) => s.deleteComponent);
  const showToast = useDocStore((s) => s.showToast);
  const reorderSections = useDocStore((s) => s.reorderSections);

  // Collect all element IDs for trigger autocomplete suggestions
  const allElementIds = useMemo(() => {
    const ids: string[] = [];
    for (const sec of doc.sections) {
      ids.push(`${sec.id} (${sec.label})`);
      for (const sl of sec.slots) {
        ids.push(`${sl.id} (${sl.name})`);
        for (const c of sl.components) {
          ids.push(`${c.id} (${COMPONENT_MAP[c.type].name})`);
        }
      }
    }
    return ids;
  }, [doc.sections]);

  // 1. Document Meta Inspector (when nothing selected)
  if (selection.kind === 'none') {
    const totalSlots = doc.sections.reduce((acc, s) => acc + s.slots.length, 0);
    const totalComps = doc.sections.reduce(
      (acc, s) => acc + s.slots.reduce((a, sl) => a + sl.components.length, 0),
      0
    );

    return (
      <aside className="w-76 shrink-0 border-l border-slate-200 bg-white overflow-y-auto p-4 space-y-4">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            문서 정보
          </h2>
          <p className="text-[11px] text-slate-500 mt-0.5">
            캔버스 요소를 선택하면 해당 요소의 속성이 표시됩니다.
          </p>
        </div>

        <div className="space-y-3">
          <label className="block">
            <span className="text-xs font-semibold text-slate-700">페이지 제목</span>
            <input
              type="text"
              value={doc.meta.title}
              onChange={(e) => updateMeta({ title: e.target.value })}
              placeholder="예: SaaS 랜딩 페이지"
              className="mt-1 w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs focus:border-blue-500 focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-slate-700">페이지 목적</span>
            <textarea
              rows={3}
              value={doc.meta.purpose ?? ''}
              onChange={(e) => updateMeta({ purpose: e.target.value })}
              placeholder="방문자가 이 화면에서 달성해야 할 목표를 간단히 적으세요."
              className="mt-1 w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs focus:border-blue-500 focus:outline-none resize-none"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-slate-700">
              레퍼런스 메모 (문서 전체 1개)
            </span>
            <textarea
              rows={3}
              value={doc.meta.reference ?? ''}
              onChange={(e) => updateMeta({ reference: e.target.value })}
              placeholder="참고 URL이나 분위기 메모 (예: linear.app 스타일의 정돈된 다크 SaaS)"
              className="mt-1 w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs focus:border-blue-500 focus:outline-none resize-none"
            />
          </label>

          {doc.meta.publicMode && (
            <fieldset className="rounded-md border border-blue-200 bg-blue-50/60 p-2.5 space-y-2">
              <legend className="px-1 text-xs font-bold text-blue-900">공공 모드 (KRDS)</legend>
              <label className="block">
                <span className="text-[11px] font-semibold text-slate-700">적용 수준</span>
                <select
                  value={doc.meta.krdsLevel ?? 'recommended'}
                  onChange={(e) => updateMeta({ krdsLevel: e.target.value as KrdsLevel })}
                  className="mt-0.5 w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                >
                  {(Object.keys(KRDS_LEVELS) as KrdsLevel[]).map((k) => (
                    <option key={k} value={k}>
                      {KRDS_LEVELS[k].label} — {KRDS_LEVELS[k].line}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-[11px] font-semibold text-slate-700">구현 방식</span>
                <select
                  value={doc.meta.krdsImpl ?? 'tokens'}
                  onChange={(e) => updateMeta({ krdsImpl: e.target.value as KrdsImpl })}
                  className="mt-0.5 w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                >
                  {(Object.keys(KRDS_IMPLS) as KrdsImpl[]).map((k) => (
                    <option key={k} value={k}>
                      {KRDS_IMPLS[k].label}
                    </option>
                  ))}
                </select>
              </label>
              <p className="text-[11px] leading-snug text-slate-600">
                내부 업무 화면은 필수, 국민이 쓰는 누리집은 권장 이상을 고르세요. {KRDS_IMPLS[doc.meta.krdsImpl ?? 'tokens'].line}
              </p>
            </fieldset>
          )}

          <div>
            <span className="text-xs font-semibold text-slate-700">
              디자인 스타일 ({DESIGN_STYLES.length}종)
            </span>
            <DesignStylePicker
              value={doc.meta.designStyle}
              onChange={(slug) => updateMeta({ designStyle: slug })}
            />
            {(() => {
              const st = DESIGN_STYLES.find((s) => s.slug === doc.meta.designStyle);
              return st ? (
                <div className="mt-1.5 space-y-1 rounded-md bg-slate-50 border border-slate-200 p-2 text-[11px] leading-snug text-slate-600">
                  <div className="font-medium text-slate-800">{st.tagline}</div>
                  <div>분위기: {[...st.mood, ...st.tone].join(', ')}</div>
                  <div>어울림: {st.best_for}</div>
                  <div className="text-slate-500">프롬프트 출력 §5에 이 스타일 문서 전체가 들어갑니다.</div>
                </div>
              ) : null;
            })()}
          </div>
        </div>

        <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 space-y-1.5 text-xs">
          <div className="font-semibold text-slate-700">현재 문서 요약</div>
          <div className="flex justify-between text-slate-600">
            <span>섹션 / 영역 / 컴포넌트</span>
            <span className="font-mono font-semibold">
              {doc.sections.length} / {totalSlots} / {totalComps}
            </span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>인터랙션 프리셋</span>
            <span className="font-semibold text-blue-600">
              {MOTION_PRESETS[doc.motionPreset].name}
            </span>
          </div>
        </div>
      </aside>
    );
  }

  const section: Section | undefined = doc.sections.find(
    (s) => s.id === selection.sectionId
  );
  if (!section) {
    return (
      <aside className="w-76 shrink-0 border-l border-slate-200 bg-white p-4 text-xs text-slate-500">
        선택한 요소를 찾을 수 없습니다.
      </aside>
    );
  }

  // 2. Section Inspector
  if (selection.kind === 'section') {
    const o = section.options;
    return (
      <aside className="w-76 shrink-0 border-l border-slate-200 bg-white overflow-y-auto p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <IdBadge id={section.id} variant="section" />
            <span className="text-xs font-bold text-slate-800">
              {LAYOUT_MAP[section.layout].name}
            </span>
          </div>
          {/* 드래그 대안: 버튼으로 순서 바꾸기 (Alt+↑/↓와 같음) */}
          <div className="flex items-center gap-1">
            {([-1, 1] as const).map((d) => {
              const idx = doc.sections.findIndex((s) => s.id === section.id);
              const to = idx + d;
              const Icon = d < 0 ? ArrowUp : ArrowDown;
              return (
                <button
                  key={d}
                  type="button"
                  disabled={to < 0 || to >= doc.sections.length}
                  onClick={() => {
                    reorderSections(idx, to);
                    showToast(`${section.id} ${d < 0 ? '위로' : '아래로'} 이동됨 (ID 유지)`);
                  }}
                  aria-label={d < 0 ? '섹션 위로 이동' : '섹션 아래로 이동'}
                  title={d < 0 ? '위로 (Alt+↑)' : '아래로 (Alt+↓)'}
                  className="p-1 rounded border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
                >
                  <Icon className="w-3.5 h-3.5" />
                </button>
              );
            })}
          </div>
        </div>

        <label className="block">
          <span className="text-xs font-semibold text-slate-700">섹션 이름</span>
          <input
            type="text"
            value={section.label}
            onChange={(e) => updateSectionLabel(section.id, e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs focus:border-blue-500 focus:outline-none"
          />
        </label>

        {/* Layout-specific options (§7.1) */}
        <div className="space-y-2.5 pt-2 border-t border-slate-200">
          <div className="text-xs font-bold text-slate-700">레이아웃 옵션</div>

          {section.layout === 'sticky-header' && (
            <>
              <label className="block">
                <span className="text-[11px] text-slate-600">기본 높이 (px)</span>
                <input
                  type="number"
                  min={40}
                  max={140}
                  value={Number(o.height ?? 72)}
                  onChange={(e) =>
                    updateSectionOptions(section.id, { height: Number(e.target.value) })
                  }
                  className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-xs"
                />
              </label>
              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(o.shrinkOnScroll)}
                  onChange={(e) =>
                    updateSectionOptions(section.id, { shrinkOnScroll: e.target.checked })
                  }
                />
                <span>스크롤 시 높이 축소</span>
              </label>
              {Boolean(o.shrinkOnScroll) && (
                <label className="block pl-5">
                  <span className="text-[11px] text-slate-600">축소 높이 (px)</span>
                  <input
                    type="number"
                    min={36}
                    max={100}
                    value={Number(o.shrinkHeight ?? 56)}
                    onChange={(e) =>
                      updateSectionOptions(section.id, {
                        shrinkHeight: Number(e.target.value),
                      })
                    }
                    className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-xs"
                  />
                </label>
              )}
              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(o.transparentToOpaque)}
                  onChange={(e) =>
                    updateSectionOptions(section.id, {
                      transparentToOpaque: e.target.checked,
                    })
                  }
                />
                <span>배경 투명 → 불투명 전환</span>
              </label>
              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(o.publicType)}
                  onChange={(e) =>
                    updateSectionOptions(section.id, { publicType: e.target.checked })
                  }
                />
                <span>공공형 (누리집 배너·본문 바로가기·통합검색·글자 크기·고대비)</span>
              </label>
            </>
          )}

          {section.layout === 'hero' && (
            <>
              <label className="block">
                <span className="text-[11px] text-slate-600">높이</span>
                <select
                  value={String(o.heightMode ?? 'fixed')}
                  onChange={(e) =>
                    updateSectionOptions(section.id, { heightMode: e.target.value })
                  }
                  className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-xs"
                >
                  <option value="full">화면 전체 (100vh)</option>
                  <option value="fixed">고정 높이</option>
                  <option value="compact">낮음</option>
                </select>
              </label>
              <label className="block">
                <span className="text-[11px] text-slate-600">정렬</span>
                <select
                  value={String(o.align ?? 'left')}
                  onChange={(e) =>
                    updateSectionOptions(section.id, { align: e.target.value })
                  }
                  className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-xs"
                >
                  <option value="left">좌측</option>
                  <option value="center">중앙</option>
                </select>
              </label>
              <label className="block">
                <span className="text-[11px] text-slate-600">미디어 위치</span>
                <select
                  value={String(o.mediaPosition ?? 'right')}
                  onChange={(e) =>
                    updateSectionOptions(section.id, { mediaPosition: e.target.value })
                  }
                  className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-xs"
                >
                  <option value="right">우측</option>
                  <option value="bottom">하단</option>
                  <option value="background">배경</option>
                  <option value="none">없음</option>
                </select>
              </label>
            </>
          )}

          {section.layout === 'single' && (
            <>
              <label className="block">
                <span className="text-[11px] text-slate-600">내용 최대 폭</span>
                <select
                  value={String(o.maxWidth ?? '960px')}
                  onChange={(e) =>
                    updateSectionOptions(section.id, { maxWidth: e.target.value })
                  }
                  className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-xs"
                >
                  <option value="full">전체</option>
                  <option value="960px">본문 (960px)</option>
                  <option value="720px">좁게 (720px)</option>
                </select>
              </label>
              <label className="block">
                <span className="text-[11px] text-slate-600">정렬</span>
                <select
                  value={String(o.align ?? 'left')}
                  onChange={(e) =>
                    updateSectionOptions(section.id, { align: e.target.value })
                  }
                  className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-xs"
                >
                  <option value="left">좌측</option>
                  <option value="center">중앙</option>
                </select>
              </label>
              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={o.showTitle !== false}
                  onChange={(e) =>
                    updateSectionOptions(section.id, { showTitle: e.target.checked })
                  }
                />
                <span>제목 표시</span>
              </label>
            </>
          )}

          {section.layout === 'card' && (
            <>
              <div className="grid grid-cols-3 gap-1.5">
                <label className="block">
                  <span className="text-[11px] text-slate-600">데스크톱 열</span>
                  <input
                    type="number"
                    min={2}
                    max={6}
                    value={Number(o.columnsDesktop ?? 3)}
                    onChange={(e) =>
                      updateSectionOptions(section.id, {
                        columnsDesktop: Math.max(2, Math.min(6, Number(e.target.value))),
                      })
                    }
                    className="mt-0.5 w-full rounded border border-slate-200 px-1.5 py-1 text-xs"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] text-slate-600">태블릿 열</span>
                  <input
                    type="number"
                    min={1}
                    max={4}
                    value={Number(o.columnsTablet ?? 2)}
                    onChange={(e) =>
                      updateSectionOptions(section.id, {
                        columnsTablet: Math.max(1, Math.min(4, Number(e.target.value))),
                      })
                    }
                    className="mt-0.5 w-full rounded border border-slate-200 px-1.5 py-1 text-xs"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] text-slate-600">모바일 열</span>
                  <input
                    type="number"
                    min={1}
                    max={2}
                    value={Number(o.columnsMobile ?? 1)}
                    onChange={(e) =>
                      updateSectionOptions(section.id, {
                        columnsMobile: Math.max(1, Math.min(2, Number(e.target.value))),
                      })
                    }
                    className="mt-0.5 w-full rounded border border-slate-200 px-1.5 py-1 text-xs"
                  />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <label className="block">
                  <span className="text-[11px] text-slate-600">카드 간격(px)</span>
                  <input
                    type="number"
                    min={0}
                    max={48}
                    value={Number(o.gap ?? 16)}
                    onChange={(e) =>
                      updateSectionOptions(section.id, { gap: Number(e.target.value) })
                    }
                    className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-xs"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] text-slate-600">카드 비율</span>
                  <select
                    value={String(o.aspectRatio ?? 'auto')}
                    onChange={(e) =>
                      updateSectionOptions(section.id, { aspectRatio: e.target.value })
                    }
                    className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-xs"
                  >
                    <option value="auto">자동</option>
                    <option value="1:1">1:1</option>
                    <option value="4:3">4:3</option>
                    <option value="16:9">16:9</option>
                  </select>
                </label>
              </div>
            </>
          )}

          {section.layout === 'bento' && (
            <div className="grid grid-cols-2 gap-1.5">
              <label className="block">
                <span className="text-[11px] text-slate-600">셀 간격(px)</span>
                <input
                  type="number"
                  min={0}
                  max={40}
                  value={Number(o.gap ?? 16)}
                  onChange={(e) =>
                    updateSectionOptions(section.id, { gap: Number(e.target.value) })
                  }
                  className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-xs"
                />
              </label>
              <label className="block">
                <span className="text-[11px] text-slate-600">모서리 둥글기(px)</span>
                <input
                  type="number"
                  min={0}
                  max={32}
                  value={Number(o.borderRadius ?? 16)}
                  onChange={(e) =>
                    updateSectionOptions(section.id, {
                      borderRadius: Number(e.target.value),
                    })
                  }
                  className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-xs"
                />
              </label>
            </div>
          )}

          {section.layout === 'sidebar' && (
            <>
              <label className="block">
                <span className="text-[11px] text-slate-600">사이드바 위치</span>
                <select
                  value={String(o.position ?? 'left')}
                  onChange={(e) =>
                    updateSectionOptions(section.id, { position: e.target.value })
                  }
                  className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-xs"
                >
                  <option value="left">좌측</option>
                  <option value="right">우측</option>
                </select>
              </label>
              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(o.stickyInSection)}
                  onChange={(e) =>
                    updateSectionOptions(section.id, { stickyInSection: e.target.checked })
                  }
                />
                <span>섹션 안에서 고정 (sticky)</span>
              </label>
              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(o.mobileDrawer)}
                  onChange={(e) =>
                    updateSectionOptions(section.id, { mobileDrawer: e.target.checked })
                  }
                />
                <span>모바일에서 서랍(Drawer)으로 전환</span>
              </label>
            </>
          )}

          {section.layout === 'split' && (
            <>
              <label className="block">
                <span className="text-[11px] text-slate-600">비율</span>
                <select
                  value={String(o.ratio ?? '5:5')}
                  onChange={(e) =>
                    updateSectionOptions(section.id, { ratio: e.target.value })
                  }
                  className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-xs"
                >
                  <option value="5:5">5:5</option>
                  <option value="4:6">4:6</option>
                  <option value="3:7">3:7</option>
                </select>
              </label>
              <label className="block">
                <span className="text-[11px] text-slate-600">모바일 쌓는 순서</span>
                <select
                  value={String(o.mobileStackOrder ?? 'left-first')}
                  onChange={(e) =>
                    updateSectionOptions(section.id, {
                      mobileStackOrder: e.target.value,
                    })
                  }
                  className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-xs"
                >
                  <option value="left-first">좌측 먼저</option>
                  <option value="right-first">우측 먼저</option>
                </select>
              </label>
            </>
          )}

          {section.layout === 'footer' && (
            <>
              <label className="block">
                <span className="text-[11px] text-slate-600">링크 묶음 수 (1~4)</span>
                <input
                  type="number"
                  min={1}
                  max={4}
                  value={Number(o.linkGroupCount ?? 4)}
                  onChange={(e) =>
                    updateSectionOptions(section.id, {
                      linkGroupCount: Math.max(1, Math.min(4, Number(e.target.value))),
                    })
                  }
                  className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-xs"
                />
              </label>
              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={o.showBottomBar !== false}
                  onChange={(e) =>
                    updateSectionOptions(section.id, { showBottomBar: e.target.checked })
                  }
                />
                <span>하단 줄(저작권·정책 링크) 표시</span>
              </label>
              <label className="block">
                <span className="text-[11px] text-slate-600">모바일 배치</span>
                <select
                  value={String(o.mobileLayout ?? 'accordion')}
                  onChange={(e) =>
                    updateSectionOptions(section.id, { mobileLayout: e.target.value })
                  }
                  className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-xs"
                >
                  <option value="1col">1열</option>
                  <option value="2col">2열</option>
                  <option value="accordion">링크 묶음 접기 (Accordion)</option>
                </select>
              </label>
              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(o.publicType)}
                  onChange={(e) =>
                    updateSectionOptions(section.id, { publicType: e.target.checked })
                  }
                />
                <span>공공형 (기관 정보·개인정보처리방침·저작권·접근성 안내)</span>
              </label>
            </>
          )}
        </div>

        <InteractionListEditor
          target={{ kind: 'section', sectionId: section.id }}
          targetKind="section"
          interactions={section.interactions}
        />
      </aside>
    );
  }

  // 3. Slots Inspector (multi or single)
  if (selection.kind === 'slots') {
    if (selection.slotIds.length > 1) {
      const selectedSlots = selection.slotIds
        .map((id) => section.slots.find((sl) => sl.id === id))
        .filter((sl): sl is Slot => Boolean(sl));
      const check = canMergeRects(selectedSlots.map((sl) => sl.rect[breakpoint]));

      return (
        <aside className="w-76 shrink-0 border-l border-slate-200 bg-white overflow-y-auto p-4 space-y-4">
          <div className="text-xs font-bold text-slate-800">
            영역 {selectedSlots.length}개 선택됨
          </div>
          <div className="flex flex-wrap gap-1">
            {selectedSlots.map((sl) => (
              <IdBadge key={sl.id} id={sl.id} variant="slot" />
            ))}
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-200">
            <button
              type="button"
              disabled={!check.ok}
              onClick={() => {
                const res = mergeSlots(section.id, selection.slotIds);
                if (!res.ok && res.reason) showToast(res.reason);
                else showToast('선택한 영역이 병합되었습니다.');
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-md bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed cursor-pointer"
            >
              <Combine className="w-3.5 h-3.5" />
              선택 영역 병합 (첫 번째 ID 유지)
            </button>
            {!check.ok && (
              <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded p-2">
                {check.reason}
              </p>
            )}
          </div>
        </aside>
      );
    }

    const slot = section.slots.find((sl) => sl.id === selection.slotIds[0]);
    if (!slot) return null;

    const activeRect = slot.rect[breakpoint];
    const isCustomBp = breakpoint !== 'desktop' && Boolean(slot.customRect?.[breakpoint]);

    // 아래쪽 높이만 한 칸씩 조절. 늘릴 때 다른 영역과 겹치면 막음(캔버스의 preventCollision과 동일 규칙)
    const resizeHeight = (delta: 1 | -1) => {
      const h = activeRect.h + delta;
      if (h < 1) return;
      if (delta > 0) {
        const hit = section.slots.some((o) => {
          if (o.id === slot.id || o.hidden?.[breakpoint]) return false;
          const r = o.rect[breakpoint];
          return (
            r.x < activeRect.x + activeRect.w &&
            activeRect.x < r.x + r.w &&
            r.y < activeRect.y + h &&
            activeRect.y < r.y + r.h
          );
        });
        if (hit) {
          showToast('아래 칸에 다른 영역이 있어 더 늘릴 수 없습니다.');
          return;
        }
      }
      updateSectionSlotRects(section.id, breakpoint, [
        { slotId: slot.id, rect: { ...activeRect, h } },
      ]);
    };

    return (
      <aside className="w-76 shrink-0 border-l border-slate-200 bg-white overflow-y-auto p-4 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <IdBadge id={slot.id} variant="slot" />
            <span className="text-xs font-bold text-slate-800">영역</span>
          </div>
          <button
            type="button"
            onClick={() => deleteSlot(section.id, slot.id)}
            title="영역 삭제"
            className="p-1 rounded text-slate-500 hover:bg-red-100 hover:text-red-600 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* §5.1 Previous ID notice if moved across sections */}
        {slot.previousId && (
          <div className="rounded bg-slate-100 border border-slate-200 px-2 py-1 text-[11px] text-slate-600">
            이전 ID: <span className="font-mono font-semibold">{slot.previousId}</span>
          </div>
        )}

        <label className="block">
          <span className="text-xs font-semibold text-slate-700">영역 이름</span>
          <input
            type="text"
            value={slot.name}
            onChange={(e) => updateSlot(section.id, slot.id, { name: e.target.value })}
            className="mt-1 w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs focus:border-blue-500 focus:outline-none"
          />
        </label>

        {/* Responsive rect & custom badge (§7.3) */}
        <div className="rounded-md border border-slate-200 bg-slate-50 p-2.5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-700">
              {BREAKPOINT_CONFIG[breakpoint].label} 좌표 (12열)
            </span>
            {isCustomBp ? (
              <button
                type="button"
                onClick={() => resetSlotCustomRect(section.id, slot.id, breakpoint)}
                className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-700 hover:underline cursor-pointer"
                title="자동 배치로 되돌리기"
              >
                <RotateCcw className="w-2.5 h-2.5" />
                개별 지정됨 (초기화)
              </button>
            ) : (
              <span className="text-[10px] text-slate-500">
                {breakpoint === 'desktop' ? '기본 배치' : '자동 배치'}
              </span>
            )}
          </div>
          {/* 드래그 대안: 좌표 직접 입력 (선택 후 화살표·Shift+화살표와 같은 규칙) */}
          <div className="grid grid-cols-4 gap-1 text-center font-mono text-[11px]">
            {(['x', 'y', 'w', 'h'] as const).map((k) => (
              <label key={k} className="flex items-center gap-0.5 rounded bg-white border border-slate-200 px-1">
                <span aria-hidden="true">{k}:</span>
                <input
                  type="number"
                  min={k === 'w' || k === 'h' ? 1 : 0}
                  max={k === 'x' ? 11 : k === 'w' ? 12 : undefined}
                  value={activeRect[k]}
                  aria-label={`${BREAKPOINT_CONFIG[breakpoint].label} ${{ x: '가로 위치', y: '세로 위치', w: '폭', h: '높이' }[k]} (칸)`}
                  onChange={(e) => {
                    if (e.target.value === '') return; // 지우는 중에는 0으로 저장하지 않음
                    const next = { ...activeRect, [k]: Number(e.target.value) };
                    const err = checkSlotRect(section, slot.id, breakpoint, next);
                    if (err) showToast(err);
                    else updateSectionSlotRects(section.id, breakpoint, [{ slotId: slot.id, rect: next }]);
                  }}
                  className="w-full min-w-0 py-1 text-center bg-transparent"
                />
              </label>
            ))}
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-slate-600">아래 높이 (1칸씩)</span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => resizeHeight(-1)}
                disabled={activeRect.h <= 1}
                title="높이 1칸 줄이기"
                className="p-1 rounded border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => resizeHeight(1)}
                title="높이 1칸 늘리기"
                className="p-1 rounded border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Breakpoint visibility (§7.3) */}
          <div className="pt-1 border-t border-slate-200">
            <div className="text-[11px] font-medium text-slate-600 mb-1">
              기준폭별 숨기기
            </div>
            <div className="flex items-center gap-3 text-[11px]">
              {(['desktop', 'tablet', 'mobile'] as Breakpoint[]).map((bp) => (
                <label key={bp} className="flex items-center gap-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(slot.hidden?.[bp])}
                    onChange={(e) =>
                      updateSlot(section.id, slot.id, {
                        hidden: { [bp]: e.target.checked },
                      })
                    }
                  />
                  <span>{BREAKPOINT_CONFIG[bp].label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Split controls (§7.2) */}
        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-slate-700">영역 분할</div>
          <div className="grid grid-cols-3 gap-1">
            <button
              type="button"
              onClick={() => {
                const r = splitSlot(section.id, slot.id, 'vertical');
                if (!r.ok && r.reason) showToast(r.reason);
              }}
              className="inline-flex items-center justify-center gap-1 rounded border border-slate-200 bg-white py-1.5 text-[11px] font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <SplitSquareHorizontal className="w-3 h-3" />
              좌우
            </button>
            <button
              type="button"
              onClick={() => {
                const r = splitSlot(section.id, slot.id, 'horizontal');
                if (!r.ok && r.reason) showToast(r.reason);
              }}
              className="inline-flex items-center justify-center gap-1 rounded border border-slate-200 bg-white py-1.5 text-[11px] font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <SplitSquareVertical className="w-3 h-3" />
              상하
            </button>
            <button
              type="button"
              onClick={() => {
                const r = splitSlot(section.id, slot.id, 'n-parts', 3);
                if (!r.ok && r.reason) showToast(r.reason);
              }}
              className="inline-flex items-center justify-center rounded border border-slate-200 bg-white py-1.5 text-[11px] font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              3등분
            </button>
          </div>
        </div>

        {/* 대체 텍스트 (KWCAG 1.1.1) */}
        <label className="block">
          <span className="text-xs font-semibold text-slate-700">대체 텍스트 메모 (이미지 영역)</span>
          <input
            type="text"
            value={slot.alt ?? ''}
            onChange={(e) => updateSlot(section.id, slot.id, { alt: e.target.value })}
            placeholder='예: 2026 시민 공모전 포스터 / 장식이면 "장식"'
            className="mt-1 w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs focus:border-blue-500 focus:outline-none"
          />
        </label>

        {/* Optional behavior note */}
        <label className="block">
          <span className="text-xs font-semibold text-slate-700">동작 메모 (선택)</span>
          <input
            type="text"
            value={slot.note ?? ''}
            onChange={(e) => updateSlot(section.id, slot.id, { note: e.target.value })}
            placeholder="예: 모바일에서는 카드 목록으로 전환"
            className="mt-1 w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs focus:border-blue-500 focus:outline-none"
          />
        </label>

        {/* Components inside slot */}
        <div className="space-y-2 pt-2 border-t border-slate-200">
          <div className="text-xs font-bold text-slate-700">
            포함된 컴포넌트 ({slot.components.length})
          </div>
          <select
            value=""
            onChange={(e) => {
              if (e.target.value) {
                addComponent(section.id, slot.id, e.target.value as ComponentType);
              }
            }}
            className="w-full rounded-md border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-700"
          >
            <option value="">+ 컴포넌트 추가...</option>
            {COMPONENT_CATALOG.map((c) => (
              <option key={c.type} value={c.type}>
                {c.name} — {c.description}
              </option>
            ))}
          </select>

          {slot.components.length > 0 && (
            <div className="space-y-1">
              {slot.components.map((comp, idx) => (
                <div
                  key={comp.id}
                  onClick={() =>
                    setSelection({
                      kind: 'component',
                      sectionId: section.id,
                      slotId: slot.id,
                      componentId: comp.id,
                    })
                  }
                  className="flex items-center justify-between gap-1 rounded border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs hover:border-emerald-400 cursor-pointer"
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <IdBadge id={comp.id} variant="component" />
                    <span className="font-medium text-slate-700 truncate">
                      {COMPONENT_MAP[comp.type].name}
                    </span>
                  </div>
                  <div
                    className="flex items-center gap-0.5 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => reorderComponents(section.id, slot.id, idx, idx - 1)}
                      className="p-0.5 text-slate-500 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === slot.components.length - 1}
                      onClick={() => reorderComponents(section.id, slot.id, idx, idx + 1)}
                      className="p-0.5 text-slate-500 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteComponent(section.id, slot.id, comp.id)}
                      className="p-0.5 text-slate-500 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <InteractionListEditor
          target={{ kind: 'slot', sectionId: section.id, slotId: slot.id }}
          targetKind="slot"
          interactions={slot.interactions}
        />
      </aside>
    );
  }

  // 4. Component Inspector (§8)
  const slot = section.slots.find((sl) => sl.id === selection.slotId);
  const comp: ComponentItem | undefined = slot?.components.find(
    (c) => c.id === selection.componentId
  );
  if (!slot || !comp) return null;

  const meta = COMPONENT_MAP[comp.type];
  const o = comp.options;
  const updateOpt = (patch: Record<string, unknown>) =>
    updateComponentOptions(section.id, slot.id, comp.id, patch);

  return (
    <aside className="w-76 shrink-0 border-l border-slate-200 bg-white overflow-y-auto p-4 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <IdBadge id={comp.id} variant="component" />
          <span className="text-xs font-bold text-slate-800 truncate">{meta.name}</span>
        </div>
        <button
          type="button"
          onClick={() => deleteComponent(section.id, slot.id, comp.id)}
          title="컴포넌트 삭제"
          className="p-1 rounded text-slate-500 hover:bg-red-100 hover:text-red-600 cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Required Trigger Field for Overlay Components (§8) */}
      {meta.requiresTrigger && (
        <div className="rounded-md border border-amber-200 bg-amber-50/70 p-2.5 space-y-1.5">
          <label className="block">
            <span className="flex items-center gap-1 text-xs font-bold text-amber-900">
              {!String(o.trigger ?? '').trim() && (
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
              )}
              여는 위치 (트리거 ID) *필수
            </span>
            <input
              type="text"
              list="spec-element-ids"
              value={String(o.trigger ?? '')}
              onChange={(e) => updateOpt({ trigger: e.target.value })}
              placeholder="예: S1-A3의 햄버거 버튼"
              className="mt-1 w-full rounded border border-amber-300 bg-white px-2 py-1.5 text-xs focus:border-blue-500 focus:outline-none"
            />
            <datalist id="spec-element-ids">
              {allElementIds.map((item) => (
                <option key={item} value={item} />
              ))}
            </datalist>
          </label>
          <p className="text-[10px] text-amber-800">
            화면 위에 뜨는 요소(Modal·Drawer·Toast·Snackbar·Popover·Command Palette)는 여는 요소의 ID를 지정해야 합니다.
          </p>
        </div>
      )}

      {/* Component-specific options */}
      <div className="space-y-2.5">
        <div className="text-xs font-bold text-slate-700">컴포넌트 옵션</div>

        {comp.type === 'tabs' && (
          <>
            <label className="block">
              <span className="text-[11px] text-slate-600">탭 개수</span>
              <input
                type="number"
                min={2}
                max={10}
                value={Number(o.tabCount ?? 3)}
                onChange={(e) => updateOpt({ tabCount: Number(e.target.value) })}
                className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-xs"
              />
            </label>
            <label className="block">
              <span className="text-[11px] text-slate-600">탭 이름 (쉼표 구분)</span>
              <input
                type="text"
                value={String(o.tabNames ?? '')}
                onChange={(e) => updateOpt({ tabNames: e.target.value })}
                className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-xs"
              />
            </label>
            <label className="block">
              <span className="text-[11px] text-slate-600">방향</span>
              <select
                value={String(o.orientation ?? 'horizontal')}
                onChange={(e) => updateOpt({ orientation: e.target.value })}
                className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-xs"
              >
                <option value="horizontal">가로</option>
                <option value="vertical">세로</option>
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] text-slate-600">모바일 전환</span>
              <select
                value={String(o.mobileFallback ?? 'accordion')}
                onChange={(e) => updateOpt({ mobileFallback: e.target.value })}
                className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-xs"
              >
                <option value="none">유지</option>
                <option value="accordion">아코디언으로 전환</option>
                <option value="dropdown">드롭다운으로 전환</option>
              </select>
            </label>
          </>
        )}

        {comp.type === 'accordion' && (
          <>
            <label className="block">
              <span className="text-[11px] text-slate-600">항목 수</span>
              <input
                type="number"
                min={1}
                max={20}
                value={Number(o.itemCount ?? 4)}
                onChange={(e) => updateOpt({ itemCount: Number(e.target.value) })}
                className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-xs"
              />
            </label>
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(o.singleOpen ?? true)}
                onChange={(e) => updateOpt({ singleOpen: e.target.checked })}
              />
              <span>한 번에 하나만 열기</span>
            </label>
            <label className="block">
              <span className="text-[11px] text-slate-600">처음 열린 항목 (0이면 모두 닫힘)</span>
              <input
                type="number"
                min={0}
                max={20}
                value={Number(o.defaultOpenIndex ?? 1)}
                onChange={(e) => updateOpt({ defaultOpenIndex: Number(e.target.value) })}
                className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-xs"
              />
            </label>
          </>
        )}

        {comp.type === 'modal' && (
          <>
            <label className="block">
              <span className="text-[11px] text-slate-600">여는 방법</span>
              <select
                value={String(o.openMethod ?? 'button')}
                onChange={(e) => updateOpt({ openMethod: e.target.value })}
                className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-xs"
              >
                <option value="button">버튼 클릭</option>
                <option value="auto">자동 열림</option>
                <option value="exit-intent">종료 의도 감지</option>
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] text-slate-600">크기</span>
              <select
                value={String(o.size ?? 'md')}
                onChange={(e) => updateOpt({ size: e.target.value })}
                className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-xs"
              >
                <option value="sm">작게 (sm)</option>
                <option value="md">보통 (md)</option>
                <option value="lg">크게 (lg)</option>
                <option value="full">전체 화면</option>
              </select>
            </label>
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(o.closeOnBackdrop ?? true)}
                onChange={(e) => updateOpt({ closeOnBackdrop: e.target.checked })}
              />
              <span>바깥 클릭 시 닫기</span>
            </label>
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(o.closeOnEsc ?? true)}
                onChange={(e) => updateOpt({ closeOnEsc: e.target.checked })}
              />
              <span>ESC 키로 닫기</span>
            </label>
          </>
        )}

        {comp.type === 'drawer' && (
          <>
            <label className="block">
              <span className="text-[11px] text-slate-600">나오는 방향</span>
              <select
                value={String(o.direction ?? 'right')}
                onChange={(e) => updateOpt({ direction: e.target.value })}
                className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-xs"
              >
                <option value="left">좌측</option>
                <option value="right">우측</option>
                <option value="bottom">하단</option>
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] text-slate-600">폭</span>
              <input
                type="text"
                value={String(o.width ?? '320px')}
                onChange={(e) => updateOpt({ width: e.target.value })}
                className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-xs"
              />
            </label>
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(o.dimBackdrop ?? true)}
                onChange={(e) => updateOpt({ dimBackdrop: e.target.checked })}
              />
              <span>배경 어둡게</span>
            </label>
          </>
        )}

        {comp.type === 'dropdown' && (
          <>
            <label className="block">
              <span className="text-[11px] text-slate-600">여는 방법</span>
              <select
                value={String(o.openMethod ?? 'click')}
                onChange={(e) => updateOpt({ openMethod: e.target.value })}
                className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-xs"
              >
                <option value="click">클릭</option>
                <option value="hover">호버</option>
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] text-slate-600">항목 수</span>
              <input
                type="number"
                min={1}
                max={30}
                value={Number(o.itemCount ?? 5)}
                onChange={(e) => updateOpt({ itemCount: Number(e.target.value) })}
                className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-xs"
              />
            </label>
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(o.searchable)}
                onChange={(e) => updateOpt({ searchable: e.target.checked })}
              />
              <span>검색 입력 포함</span>
            </label>
          </>
        )}

        {comp.type === 'tooltip' && (
          <>
            <label className="block">
              <span className="text-[11px] text-slate-600">위치</span>
              <select
                value={String(o.placement ?? 'top')}
                onChange={(e) => updateOpt({ placement: e.target.value })}
                className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-xs"
              >
                <option value="top">상</option>
                <option value="bottom">하</option>
                <option value="left">좌</option>
                <option value="right">우</option>
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] text-slate-600">지연 시간 (ms)</span>
              <input
                type="number"
                min={0}
                max={2000}
                step={50}
                value={Number(o.delayMs ?? 200)}
                onChange={(e) => updateOpt({ delayMs: Number(e.target.value) })}
                className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-xs"
              />
            </label>
          </>
        )}

        {comp.type === 'toast' && (
          <>
            <label className="block">
              <span className="text-[11px] text-slate-600">위치</span>
              <select
                value={String(o.position ?? 'top-right')}
                onChange={(e) => updateOpt({ position: e.target.value })}
                className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-xs"
              >
                <option value="top-right">우측 상단</option>
                <option value="top-left">좌측 상단</option>
                <option value="bottom-right">우측 하단</option>
                <option value="bottom-left">좌측 하단</option>
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] text-slate-600">종류</span>
              <select
                value={String(o.variant ?? 'info')}
                onChange={(e) => updateOpt({ variant: e.target.value })}
                className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-xs"
              >
                <option value="success">성공</option>
                <option value="error">오류</option>
                <option value="info">정보</option>
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] text-slate-600">자동 닫힘 (ms)</span>
              <input
                type="number"
                min={1000}
                max={10000}
                step={500}
                value={Number(o.durationMs ?? 3000)}
                onChange={(e) => updateOpt({ durationMs: Number(e.target.value) })}
                className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-xs"
              />
            </label>
          </>
        )}

        {comp.type === 'snackbar' && (
          <>
            <label className="block">
              <span className="text-[11px] text-slate-600">위치</span>
              <select
                value={String(o.position ?? 'bottom-center')}
                onChange={(e) => updateOpt({ position: e.target.value })}
                className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-xs"
              >
                <option value="bottom-center">하단 중앙</option>
                <option value="bottom-left">하단 좌측</option>
              </select>
            </label>
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(o.hasAction ?? true)}
                onChange={(e) => updateOpt({ hasAction: e.target.checked })}
              />
              <span>액션 버튼 포함</span>
            </label>
            {Boolean(o.hasAction ?? true) && (
              <label className="block pl-5">
                <span className="text-[11px] text-slate-600">액션 버튼 문구</span>
                <input
                  type="text"
                  value={String(o.actionLabel ?? '실행 취소')}
                  onChange={(e) => updateOpt({ actionLabel: e.target.value })}
                  className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-xs"
                />
              </label>
            )}
            <label className="block">
              <span className="text-[11px] text-slate-600">자동 닫힘 (ms)</span>
              <input
                type="number"
                min={1000}
                max={10000}
                step={500}
                value={Number(o.durationMs ?? 4000)}
                onChange={(e) => updateOpt({ durationMs: Number(e.target.value) })}
                className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-xs"
              />
            </label>
          </>
        )}

        {comp.type === 'carousel' && (
          <>
            <div className="grid grid-cols-3 gap-1.5">
              <label className="block">
                <span className="text-[11px] text-slate-600">데스크톱</span>
                <input
                  type="number"
                  min={1}
                  max={6}
                  value={Number(o.visibleDesktop ?? 3)}
                  onChange={(e) => updateOpt({ visibleDesktop: Number(e.target.value) })}
                  className="mt-0.5 w-full rounded border border-slate-200 px-1.5 py-1 text-xs"
                />
              </label>
              <label className="block">
                <span className="text-[11px] text-slate-600">태블릿</span>
                <input
                  type="number"
                  min={1}
                  max={4}
                  value={Number(o.visibleTablet ?? 2)}
                  onChange={(e) => updateOpt({ visibleTablet: Number(e.target.value) })}
                  className="mt-0.5 w-full rounded border border-slate-200 px-1.5 py-1 text-xs"
                />
              </label>
              <label className="block">
                <span className="text-[11px] text-slate-600">모바일</span>
                <input
                  type="number"
                  min={1}
                  max={3}
                  value={Number(o.visibleMobile ?? 1)}
                  onChange={(e) => updateOpt({ visibleMobile: Number(e.target.value) })}
                  className="mt-0.5 w-full rounded border border-slate-200 px-1.5 py-1 text-xs"
                />
              </label>
            </div>
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(o.autoplay)}
                onChange={(e) => updateOpt({ autoplay: e.target.checked })}
              />
              <span>자동 재생</span>
            </label>
            {Boolean(o.autoplay) && (
              <label className="flex items-center gap-2 text-xs cursor-pointer pl-5">
                <input
                  type="checkbox"
                  checked={Boolean(o.pauseButton)}
                  onChange={(e) => updateOpt({ pauseButton: e.target.checked })}
                />
                <span>정지·재생 버튼 (접근성 필수)</span>
              </label>
            )}
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(o.showArrows ?? true)}
                onChange={(e) => updateOpt({ showArrows: e.target.checked })}
              />
              <span>화살표 표시</span>
            </label>
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(o.showDots ?? true)}
                onChange={(e) => updateOpt({ showDots: e.target.checked })}
              />
              <span>점 인디케이터 표시</span>
            </label>
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(o.infinite ?? true)}
                onChange={(e) => updateOpt({ infinite: e.target.checked })}
              />
              <span>무한 반복</span>
            </label>
          </>
        )}

        {comp.type === 'skeleton' && (
          <>
            <label className="block">
              <span className="text-[11px] text-slate-600">모양</span>
              <select
                value={String(o.shape ?? 'card')}
                onChange={(e) => updateOpt({ shape: e.target.value })}
                className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-xs"
              >
                <option value="text">텍스트 줄</option>
                <option value="card">카드</option>
                <option value="image">이미지</option>
                <option value="table-row">표 행</option>
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] text-slate-600">줄 수</span>
              <input
                type="number"
                min={1}
                max={12}
                value={Number(o.lines ?? 3)}
                onChange={(e) => updateOpt({ lines: Number(e.target.value) })}
                className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-xs"
              />
            </label>
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(o.shimmer ?? true)}
                onChange={(e) => updateOpt({ shimmer: e.target.checked })}
              />
              <span>반짝임 효과 (Shimmer)</span>
            </label>
          </>
        )}

        {/* catalog의 fields로 정의된 옵션 칸 (새 컴포넌트 20종 + Drawer 열리는 방식) */}
        {meta.fields?.map((f) => {
          const value = o[f.key] ?? meta.defaultOptions[f.key];
          if (f.kind === 'checkbox') {
            return (
              <label key={f.key} className="flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(value)}
                  onChange={(e) => updateOpt({ [f.key]: e.target.checked })}
                />
                <span>{f.label}</span>
              </label>
            );
          }
          return (
            <label key={f.key} className="block">
              <span className="text-[11px] text-slate-600">{f.label}</span>
              {f.kind === 'select' ? (
                <select
                  value={String(value ?? '')}
                  onChange={(e) => updateOpt({ [f.key]: e.target.value })}
                  className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-xs"
                >
                  {f.choices.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type={f.kind}
                  min={f.kind === 'number' ? f.min : undefined}
                  max={f.kind === 'number' ? f.max : undefined}
                  value={f.kind === 'number' ? Number(value ?? 0) : String(value ?? '')}
                  onChange={(e) =>
                    updateOpt({
                      [f.key]: f.kind === 'number' ? Number(e.target.value) : e.target.value,
                    })
                  }
                  className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-xs"
                />
              )}
            </label>
          );
        })}
      </div>

      <InteractionListEditor
        target={{
          kind: 'component',
          sectionId: section.id,
          slotId: slot.id,
          componentId: comp.id,
        }}
        targetKind="component"
        componentType={comp.type}
        interactions={comp.interactions}
      />
    </aside>
  );
};
