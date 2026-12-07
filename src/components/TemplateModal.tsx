import React from 'react';
import { FileCode2, LayoutTemplate, X } from 'lucide-react';
import { MOTION_PRESETS } from '../data/presets';
import { TEMPLATES } from '../data/templates';
import { useDocStore } from '../store/useDocStore';

export const TemplateModal: React.FC = () => {
  const showTemplateModal = useDocStore((s) => s.showTemplateModal);
  const setShowTemplateModal = useDocStore((s) => s.setShowTemplateModal);
  const loadTemplate = useDocStore((s) => s.loadTemplate);
  const showToast = useDocStore((s) => s.showToast);

  if (!showTemplateModal) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4"
      onClick={() => setShowTemplateModal(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl rounded-xl bg-white border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <LayoutTemplate className="w-4.5 h-4.5 text-blue-600" />
              시작 템플릿 선택
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              자주 쓰는 페이지 골격을 한 번에 불러온 뒤 자유롭게 수정하거나, 빈 페이지로 시작하세요.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowTemplateModal(false)}
            className="p-1.5 rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Template Grid */}
        <div className="p-5 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-3">
          {TEMPLATES.map((tpl) => {
            const previewDoc = tpl.build();
            const presetName = MOTION_PRESETS[tpl.preset].name;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => {
                  loadTemplate(tpl.id);
                  showToast(`"${tpl.name}" 템플릿을 불러왔습니다.`);
                }}
                className="group text-left rounded-lg border border-slate-200 bg-white p-4 hover:border-blue-500 hover:ring-2 hover:ring-blue-500/20 transition-all cursor-pointer flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="rounded bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                        {tpl.code}
                      </span>
                      <span className="text-sm font-bold text-slate-900 group-hover:text-blue-700">
                        {tpl.name}
                      </span>
                    </span>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                      프리셋: {presetName}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">{tpl.purpose}</p>
                </div>

                <div className="flex flex-wrap items-center gap-1 pt-2 border-t border-slate-100">
                  {previewDoc.sections.length === 0 ? (
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                      <FileCode2 className="w-3 h-3" /> 빈 캔버스에서 시작
                    </span>
                  ) : (
                    <>
                      {previewDoc.sections.slice(0, 5).map((s) => (
                        <span
                          key={s.id}
                          className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600"
                        >
                          {s.label}
                        </span>
                      ))}
                      {previewDoc.sections.length > 5 && (
                        <span className="text-[10px] text-slate-400">
                          +{previewDoc.sections.length - 5}개 섹션
                        </span>
                      )}
                    </>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
