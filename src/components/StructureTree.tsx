// 구조 목록 — 키보드·화면낭독기로 섹션·영역·컴포넌트 선택
import React from 'react';
import { COMPONENT_MAP, LAYOUT_MAP } from '../data/catalog';
import { useDocStore } from '../store/useDocStore';

// 캔버스와 같은 내용을 목록(섹션 → 영역 → 컴포넌트)으로 보여 준다.
// 화면낭독기·키보드 사용자가 마우스 없이 요소를 고르는 길 (제안서 6.5).
// 고른 뒤: 화살표 = 영역 이동, Shift+화살표 = 크기, Alt+↑/↓ = 섹션 순서, Delete = 삭제
export const StructureTree: React.FC = () => {
  const sections = useDocStore((s) => s.doc.sections);
  const selection = useDocStore((s) => s.selection);
  const setSelection = useDocStore((s) => s.setSelection);

  const isSel = (kind: string, id: string) =>
    (kind === 'section' && selection.kind === 'section' && selection.sectionId === id) ||
    (kind === 'slot' && selection.kind === 'slots' && selection.slotIds.includes(id)) ||
    (kind === 'component' && selection.kind === 'component' && selection.componentId === id);

  const item = (kind: string, id: string, label: string, onClick: () => void) => (
    <button
      type="button"
      onClick={onClick}
      aria-current={isSel(kind, id) ? 'true' : undefined}
      className={`w-full text-left rounded px-1.5 py-0.5 text-[11px] cursor-pointer ${
        isSel(kind, id) ? 'bg-blue-100 text-blue-900 font-semibold' : 'text-slate-700 hover:bg-slate-100'
      }`}
    >
      <span className="font-mono">{id}</span> {label}
    </button>
  );

  if (sections.length === 0) {
    return <p className="px-3 pb-3 text-[11px] text-slate-500">섹션이 없습니다. 레이아웃에서 Enter로 추가하세요.</p>;
  }

  return (
    <nav aria-label="페이지 구조 목록" className="px-2.5 pb-3">
      <p className="mb-1.5 text-[11px] leading-snug text-slate-600">
        고른 뒤 화살표: 영역 이동 · Shift+화살표: 크기 · Alt+↑↓: 섹션 순서 · Delete: 삭제
      </p>
      <ul className="space-y-0.5">
        {sections.map((sec) => (
          <li key={sec.id}>
            {item('section', sec.id, `${sec.label} (${LAYOUT_MAP[sec.layout].name})`, () =>
              setSelection({ kind: 'section', sectionId: sec.id })
            )}
            <ul className="ml-3 border-l border-slate-200 pl-1.5">
              {sec.slots.map((sl) => (
                <li key={sl.id}>
                  {item('slot', sl.id, sl.name, () =>
                    setSelection({ kind: 'slots', sectionId: sec.id, slotIds: [sl.id] })
                  )}
                  {sl.components.length > 0 && (
                    <ul className="ml-3 border-l border-slate-200 pl-1.5">
                      {sl.components.map((c) => (
                        <li key={c.id}>
                          {item('component', c.id, COMPONENT_MAP[c.type].name, () =>
                            setSelection({ kind: 'component', sectionId: sec.id, slotId: sl.id, componentId: c.id })
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </nav>
  );
};
