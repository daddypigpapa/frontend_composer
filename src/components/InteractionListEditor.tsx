// 인터랙션 목록 편집 — 트리거·대상 ID·옵션·프리셋
import React from 'react';
import { RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  canAttachInteraction,
  INTERACTION_CATALOG,
  INTERACTION_MAP,
  TargetKind,
} from '../data/catalog';
import { getEffectiveInteractionOptions, MOTION_PRESETS } from '../data/presets';
import { InteractionTargetRef, useDocStore } from '../store/useDocStore';
import { ComponentType, Interaction, InteractionType } from '../types/spec';

interface InteractionListEditorProps {
  target: InteractionTargetRef;
  targetKind: TargetKind;
  componentType?: ComponentType;
  interactions: Interaction[];
}

export const InteractionListEditor: React.FC<InteractionListEditorProps> = ({
  target,
  targetKind,
  componentType,
  interactions,
}) => {
  const motionPreset = useDocStore((s) => s.doc.motionPreset);
  const addInteraction = useDocStore((s) => s.addInteraction);
  const updateInteractionOptions = useDocStore((s) => s.updateInteractionOptions);
  const resetInteractionToPreset = useDocStore((s) => s.resetInteractionToPreset);
  const removeInteraction = useDocStore((s) => s.removeInteraction);
  const showToast = useDocStore((s) => s.showToast);

  const attachedSet = new Set(interactions.map((i) => i.type));
  const availableToAdd = INTERACTION_CATALOG.filter(
    (item) =>
      !attachedSet.has(item.type) &&
      canAttachInteraction(item.type, targetKind, componentType).allowed
  );

  const handleAdd = (type: InteractionType) => {
    if (!type) return;
    const res = addInteraction(target, type);
    if (!res.ok && res.reason) showToast(res.reason);
  };

  return (
    <div className="space-y-2.5 pt-3 border-t border-slate-200">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 text-xs font-bold text-slate-700">
          <Sparkles className="w-3.5 h-3.5 text-violet-600" />
          인터랙션 ({interactions.length})
        </div>
        <span className="text-[10px] text-slate-500">
          프리셋: {MOTION_PRESETS[motionPreset].name}
        </span>
      </div>

      {/* Add selector */}
      {availableToAdd.length > 0 && (
        <select
          value=""
          onChange={(e) => {
            if (e.target.value) {
              handleAdd(e.target.value as InteractionType);
            }
          }}
          className="w-full rounded-md border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-700 focus:border-blue-500 focus:outline-none"
        >
          <option value="">+ 인터랙션 추가...</option>
          {availableToAdd.map((item) => (
            <option key={item.type} value={item.type}>
              {item.name} — {item.description}
            </option>
          ))}
        </select>
      )}

      {/* Attached interactions */}
      {interactions.length === 0 ? (
        <p className="text-[11px] text-slate-500">적용된 인터랙션이 없습니다.</p>
      ) : (
        <div className="space-y-2">
          {interactions.map((inter) => {
            const meta = INTERACTION_MAP[inter.type];
            const effective = getEffectiveInteractionOptions(
              motionPreset,
              inter.type,
              inter.options,
              inter.custom
            );

            return (
              <div
                key={inter.type}
                className="rounded-md border border-slate-200 bg-slate-50/80 p-2 space-y-2"
              >
                <div className="flex items-center justify-between gap-1">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-xs font-semibold text-slate-800 truncate">
                      {meta.name}
                    </span>
                    {inter.custom ? (
                      <span className="rounded bg-amber-100 px-1 py-0.2 text-[9px] font-semibold text-amber-800">
                        직접 지정
                      </span>
                    ) : (
                      <span className="rounded bg-slate-200 px-1 py-0.2 text-[9px] font-medium text-slate-600">
                        프리셋
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0">
                    {inter.custom && (
                      <button
                        type="button"
                        onClick={() => resetInteractionToPreset(target, inter.type)}
                        title="프리셋으로 되돌리기"
                        className="p-1 rounded text-slate-500 hover:bg-slate-200 hover:text-slate-800 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => removeInteraction(target, inter.type)}
                      title="인터랙션 제거"
                      className="p-1 rounded text-slate-500 hover:bg-red-100 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Option fields per interaction type */}
                <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                  {inter.type === 'hover' && (
                    <>
                      <label className="block">
                        <span className="text-slate-500">효과</span>
                        <select
                          value={String(effective.effect ?? '떠오름+그림자')}
                          onChange={(e) =>
                            updateInteractionOptions(target, inter.type, {
                              effect: e.target.value,
                            })
                          }
                          className="mt-0.5 w-full rounded border border-slate-200 bg-white px-1.5 py-1 text-[11px]"
                        >
                          <option value="그림자만">그림자만</option>
                          <option value="떠오름+그림자">떠오름+그림자</option>
                          <option value="확대+그림자">확대+그림자</option>
                          <option value="색 변화">색 변화</option>
                        </select>
                      </label>
                      <label className="block">
                        <span className="text-slate-500">강도</span>
                        <input
                          type="text"
                          value={String(effective.intensity ?? '')}
                          onChange={(e) =>
                            updateInteractionOptions(target, inter.type, {
                              intensity: e.target.value,
                            })
                          }
                          className="mt-0.5 w-full rounded border border-slate-200 bg-white px-1.5 py-1 text-[11px]"
                        />
                      </label>
                    </>
                  )}

                  {inter.type === 'scroll-reveal' && (
                    <>
                      <label className="block">
                        <span className="text-slate-500">등장 방식</span>
                        <select
                          value={String(effective.style ?? '페이드+위로')}
                          onChange={(e) =>
                            updateInteractionOptions(target, inter.type, {
                              style: e.target.value,
                            })
                          }
                          className="mt-0.5 w-full rounded border border-slate-200 bg-white px-1.5 py-1 text-[11px]"
                        >
                          <option value="페이드만">페이드만</option>
                          <option value="페이드+위로">페이드+위로</option>
                          <option value="페이드+옆으로">페이드+옆으로</option>
                        </select>
                      </label>
                      <label className="block">
                        <span className="text-slate-500">이동 거리(px)</span>
                        <input
                          type="number"
                          value={Number(effective.distance ?? 16)}
                          onChange={(e) =>
                            updateInteractionOptions(target, inter.type, {
                              distance: Number(e.target.value),
                            })
                          }
                          className="mt-0.5 w-full rounded border border-slate-200 bg-white px-1.5 py-1 text-[11px]"
                        />
                      </label>
                      <label className="block">
                        <span className="text-slate-500">시작 임계값(%)</span>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={Number(effective.threshold ?? 20)}
                          onChange={(e) =>
                            updateInteractionOptions(target, inter.type, {
                              threshold: Number(e.target.value),
                            })
                          }
                          className="mt-0.5 w-full rounded border border-slate-200 bg-white px-1.5 py-1 text-[11px]"
                        />
                      </label>
                      <label className="flex items-center gap-1.5 pt-4 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(effective.once ?? true)}
                          onChange={(e) =>
                            updateInteractionOptions(target, inter.type, {
                              once: e.target.checked,
                            })
                          }
                        />
                        <span className="text-slate-600">한 번만 실행</span>
                      </label>
                    </>
                  )}

                  {inter.type === 'stagger' && (
                    <>
                      <label className="block">
                        <span className="text-slate-500">시간 차(ms)</span>
                        <input
                          type="number"
                          min={10}
                          max={500}
                          step={10}
                          value={Number(effective.delayMs ?? 60)}
                          onChange={(e) =>
                            updateInteractionOptions(target, inter.type, {
                              delayMs: Number(e.target.value),
                            })
                          }
                          className="mt-0.5 w-full rounded border border-slate-200 bg-white px-1.5 py-1 text-[11px]"
                        />
                      </label>
                      <label className="block">
                        <span className="text-slate-500">순서</span>
                        <select
                          value={String(effective.order ?? '앞→뒤')}
                          onChange={(e) =>
                            updateInteractionOptions(target, inter.type, {
                              order: e.target.value,
                            })
                          }
                          className="mt-0.5 w-full rounded border border-slate-200 bg-white px-1.5 py-1 text-[11px]"
                        >
                          <option value="앞→뒤">앞→뒤</option>
                          <option value="가운데부터">가운데부터</option>
                        </select>
                      </label>
                    </>
                  )}

                  {inter.type === 'smooth-transition' && (
                    <>
                      <label className="block">
                        <span className="text-slate-500">지속 시간</span>
                        <input
                          type="text"
                          value={String(effective.duration ?? '250ms')}
                          onChange={(e) =>
                            updateInteractionOptions(target, inter.type, {
                              duration: e.target.value,
                            })
                          }
                          className="mt-0.5 w-full rounded border border-slate-200 bg-white px-1.5 py-1 text-[11px]"
                        />
                      </label>
                      <label className="block">
                        <span className="text-slate-500">가속 곡선</span>
                        <select
                          value={String(effective.easing ?? 'ease-in-out')}
                          onChange={(e) =>
                            updateInteractionOptions(target, inter.type, {
                              easing: e.target.value,
                            })
                          }
                          className="mt-0.5 w-full rounded border border-slate-200 bg-white px-1.5 py-1 text-[11px]"
                        >
                          <option value="ease-out">ease-out</option>
                          <option value="ease-in-out">ease-in-out</option>
                          <option value="spring">spring</option>
                        </select>
                      </label>
                    </>
                  )}

                  {inter.type === 'glassmorphism' && (
                    <>
                      <label className="block">
                        <span className="text-slate-500">흐림(px)</span>
                        <input
                          type="number"
                          min={0}
                          max={40}
                          value={Number(effective.blurPx ?? 12)}
                          onChange={(e) =>
                            updateInteractionOptions(target, inter.type, {
                              blurPx: Number(e.target.value),
                            })
                          }
                          className="mt-0.5 w-full rounded border border-slate-200 bg-white px-1.5 py-1 text-[11px]"
                        />
                      </label>
                      <label className="block">
                        <span className="text-slate-500">불투명도(%)</span>
                        <input
                          type="number"
                          min={10}
                          max={100}
                          value={Number(effective.opacity ?? 70)}
                          onChange={(e) =>
                            updateInteractionOptions(target, inter.type, {
                              opacity: Number(e.target.value),
                            })
                          }
                          className="mt-0.5 w-full rounded border border-slate-200 bg-white px-1.5 py-1 text-[11px]"
                        />
                      </label>
                      <label className="col-span-2 flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(effective.border ?? true)}
                          onChange={(e) =>
                            updateInteractionOptions(target, inter.type, {
                              border: e.target.checked,
                            })
                          }
                        />
                        <span className="text-slate-600">반투명 테두리 표시</span>
                      </label>
                    </>
                  )}

                  {inter.type === 'parallax' && (
                    <>
                      <label className="block">
                        <span className="text-slate-500">속도 비율</span>
                        <input
                          type="number"
                          step={0.1}
                          min={0}
                          max={1}
                          value={Number(effective.speed ?? 0.2)}
                          onChange={(e) =>
                            updateInteractionOptions(target, inter.type, {
                              speed: Number(e.target.value),
                              enabled: true,
                            })
                          }
                          className="mt-0.5 w-full rounded border border-slate-200 bg-white px-1.5 py-1 text-[11px]"
                        />
                      </label>
                      <label className="flex items-center gap-1.5 pt-4 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(effective.disableMobile ?? true)}
                          onChange={(e) =>
                            updateInteractionOptions(target, inter.type, {
                              disableMobile: e.target.checked,
                            })
                          }
                        />
                        <span className="text-slate-600">모바일 끄기</span>
                      </label>
                    </>
                  )}

                  {inter.type === 'scroll-snap' && (
                    <>
                      <label className="block">
                        <span className="text-slate-500">축</span>
                        <select
                          value={String(effective.axis ?? '세로')}
                          onChange={(e) =>
                            updateInteractionOptions(target, inter.type, {
                              axis: e.target.value,
                            })
                          }
                          className="mt-0.5 w-full rounded border border-slate-200 bg-white px-1.5 py-1 text-[11px]"
                        >
                          <option value="세로">세로</option>
                          <option value="가로">가로</option>
                        </select>
                      </label>
                      <label className="block">
                        <span className="text-slate-500">강도</span>
                        <select
                          value={String(effective.strictness ?? '근접')}
                          onChange={(e) =>
                            updateInteractionOptions(target, inter.type, {
                              strictness: e.target.value,
                            })
                          }
                          className="mt-0.5 w-full rounded border border-slate-200 bg-white px-1.5 py-1 text-[11px]"
                        >
                          <option value="근접">근접 (proximity)</option>
                          <option value="필수">필수 (mandatory)</option>
                        </select>
                      </label>
                    </>
                  )}

                  {meta.category === 'motion' && (
                    <>
                      <label className="block">
                        <span className="text-slate-500">듀레이션(ms)</span>
                        <input
                          type="number"
                          min={0}
                          max={5000}
                          step={50}
                          value={Number(effective.durationMs ?? 300)}
                          onChange={(e) =>
                            updateInteractionOptions(target, inter.type, {
                              durationMs: Number(e.target.value),
                            })
                          }
                          className="mt-0.5 w-full rounded border border-slate-200 bg-white px-1.5 py-1 text-[11px]"
                        />
                      </label>
                      <label className="block">
                        <span className="text-slate-500">딜레이(ms)</span>
                        <input
                          type="number"
                          min={0}
                          max={5000}
                          step={50}
                          value={Number(effective.delayMs ?? 0)}
                          onChange={(e) =>
                            updateInteractionOptions(target, inter.type, {
                              delayMs: Number(e.target.value),
                            })
                          }
                          className="mt-0.5 w-full rounded border border-slate-200 bg-white px-1.5 py-1 text-[11px]"
                        />
                      </label>
                    </>
                  )}

                  {inter.type === 'micro-interaction' && (
                    <>
                      <label className="block">
                        <span className="text-slate-500">종류</span>
                        <select
                          value={String(effective.kind ?? '눌림')}
                          onChange={(e) =>
                            updateInteractionOptions(target, inter.type, {
                              kind: e.target.value,
                            })
                          }
                          className="mt-0.5 w-full rounded border border-slate-200 bg-white px-1.5 py-1 text-[11px]"
                        >
                          <option value="눌림">눌림</option>
                          <option value="체크">체크</option>
                          <option value="좋아요">좋아요</option>
                          <option value="로딩">로딩</option>
                        </select>
                      </label>
                      <label className="block">
                        <span className="text-slate-500">설명 메모</span>
                        <input
                          type="text"
                          value={String(effective.memo ?? '')}
                          onChange={(e) =>
                            updateInteractionOptions(target, inter.type, {
                              memo: e.target.value,
                            })
                          }
                          className="mt-0.5 w-full rounded border border-slate-200 bg-white px-1.5 py-1 text-[11px]"
                        />
                      </label>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
