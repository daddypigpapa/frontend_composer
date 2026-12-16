// 상단 바 — 새로 만들기·공공 모드·되돌리기·단계·기준폭·프롬프트 출력
import React, { useMemo } from 'react';
import {
  AlertTriangle,
  FilePlus2,
  FileText,
  Landmark,
  Monitor,
  Redo2,
  Smartphone,
  Sparkles,
  Tablet,
  Undo2,
} from 'lucide-react';
import { VIEW_WIDTHS } from '../data/catalog';
import { useDocStore } from '../store/useDocStore';
import { Breakpoint, Step } from '../types/spec';
import { validateDoc } from '../utils/validation';

const STEPS: Array<{ step: Step; label: string }> = [
  { step: 1, label: '① 레이아웃' },
  { step: 2, label: '② 컴포넌트' },
  { step: 3, label: '③ 인터랙션' },
];

const VIEW_ICON: Record<Breakpoint, React.FC<{ className?: string }>> = {
  desktop: Monitor,
  tablet: Tablet,
  mobile: Smartphone,
};

export const TopBar: React.FC = () => {
  const doc = useDocStore((s) => s.doc);
  const step = useDocStore((s) => s.step);
  const viewWidth = useDocStore((s) => s.viewWidth);
  const pastLen = useDocStore((s) => s.past.length);
  const futureLen = useDocStore((s) => s.future.length);
  const setStep = useDocStore((s) => s.setStep);
  const setViewWidth = useDocStore((s) => s.setViewWidth);
  const setSelection = useDocStore((s) => s.setSelection);
  const setShowTemplateModal = useDocStore((s) => s.setShowTemplateModal);
  const setShowExportModal = useDocStore((s) => s.setShowExportModal);
  const setPublicMode = useDocStore((s) => s.setPublicMode);
  const showToast = useDocStore((s) => s.showToast);
  const undo = useDocStore((s) => s.undo);
  const redo = useDocStore((s) => s.redo);

  const warnings = useMemo(() => validateDoc(doc), [doc]);

  return (
    <header className="h-13 shrink-0 border-b border-slate-200 bg-white px-3 flex items-center justify-between gap-2 select-none z-30">
      {/* Left: New, Doc Info, Undo/Redo */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setShowTemplateModal(true)}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <FilePlus2 className="w-3.5 h-3.5 text-slate-500" />
          새로 만들기
        </button>

        <button
          type="button"
          onClick={() => setSelection({ kind: 'none' })}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer max-w-[180px]"
          title="문서 정보 편집"
        >
          <FileText className="w-3.5 h-3.5 text-slate-500 shrink-0" />
          <span className="truncate">{doc.meta.title || '문서 정보'}</span>
        </button>

        {/* 공공 모드 (제안서 6장): KWCAG·KRDS 규칙을 프롬프트에 넣음 */}
        <button
          type="button"
          aria-pressed={Boolean(doc.meta.publicMode)}
          onClick={() => {
            const on = !doc.meta.publicMode;
            const removed = setPublicMode(on);
            setSelection({ kind: 'none' });
            showToast(
              on
                ? `공공 모드 켜짐: KRDS 스타일·절제 프리셋 적용${removed ? `, 기본 끔 인터랙션 ${removed}건 제거` : ''}`
                : '공공 모드 꺼짐 (§0-1 접근성 기준은 그대로 출력)'
            );
          }}
          title="공공 모드: 웹 접근성(KWCAG 2.2)·KRDS 규칙을 프롬프트에 자동으로 넣습니다"
          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
            doc.meta.publicMode
              ? 'border-blue-700 bg-blue-700 text-white hover:bg-blue-800'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Landmark className="w-3.5 h-3.5" />
          공공 모드 {doc.meta.publicMode ? '켜짐' : '꺼짐'}
        </button>

        <div className="h-4 w-px bg-slate-200 mx-1" />

        <button
          type="button"
          onClick={undo}
          disabled={pastLen === 0}
          title="되돌리기 (Ctrl+Z)"
          aria-label="되돌리기"
          className="p-1.5 rounded hover:bg-slate-100 disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
        >
          <Undo2 className="w-4 h-4 text-slate-700" />
        </button>
        <button
          type="button"
          onClick={redo}
          disabled={futureLen === 0}
          title="다시 실행 (Ctrl+Shift+Z)"
          aria-label="다시 실행"
          className="p-1.5 rounded hover:bg-slate-100 disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
        >
          <Redo2 className="w-4 h-4 text-slate-700" />
        </button>
      </div>

      {/* Center: 3-Step Switcher */}
      <nav
        aria-label="조립 단계"
        className="flex items-center rounded-lg bg-slate-100 p-0.5 border border-slate-200"
      >
        {STEPS.map((item) => {
          const active = step === item.step;
          return (
            <button
              key={item.step}
              type="button"
              onClick={() => setStep(item.step)}
              aria-current={active ? 'step' : undefined}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                active
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Right: Breakpoints + Export */}
      <div className="flex items-center gap-2">
        <div
          role="group"
          aria-label="기준폭 전환"
          className="flex items-center rounded-lg bg-slate-100 p-0.5 border border-slate-200"
        >
          {VIEW_WIDTHS.map(({ width, bp, label }) => {
            const Icon = VIEW_ICON[bp];
            const widthText = String(width);
            const active = viewWidth === width;
            return (
              <button
                key={width}
                type="button"
                onClick={() => setViewWidth(width, bp)}
                title={`${label} (${widthText}px)`}
                aria-label={`${label} ${widthText}px 보기`}
                aria-pressed={active}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-white text-blue-600 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">{widthText}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setShowExportModal(true)}
          className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          프롬프트 출력
          {warnings.length > 0 && (
            <span className="ml-0.5 inline-flex items-center gap-0.5 rounded-full bg-amber-400 px-1.5 py-0.2 text-[10px] font-bold text-slate-900">
              <AlertTriangle className="w-2.5 h-2.5" />
              {warnings.length}
            </span>
          )}
        </button>
      </div>
    </header>
  );
};
