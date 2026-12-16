// 디자인 스타일 드롭다운 — 색 견본·글꼴 미리보기
import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { DESIGN_STYLES, DesignStyleMeta } from '../data/designStyles';

const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
};
const sat = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255];
  return Math.max(...c) - Math.min(...c);
};

// ponytail: 배경=팔레트 첫 색, 글자=배경과 명도 차가 가장 큰 색, 포인트=채도가 가장 높은 색. 원본 디자인과 다를 수 있는 근사치
function MiniCard({ s }: { s: DesignStyleMeta }) {
  const bg = s.palette[0] ?? '#FFFFFF';
  const ink = [...s.palette].sort((a, b) => Math.abs(lum(b) - lum(bg)) - Math.abs(lum(a) - lum(bg)))[0] ?? '#000000';
  const accent = [...s.palette].sort((a, b) => sat(b) - sat(a))[0] ?? ink;
  return (
    <div className="rounded border border-slate-200 p-2.5 h-[88px] flex flex-col justify-between" style={{ background: bg, color: ink }}>
      <div className="h-1 w-8" style={{ background: accent }} />
      <div className="text-[17px] font-bold leading-none truncate" style={{ fontFamily: `'${s.fonts[0]}', sans-serif` }}>
        {s.name}
      </div>
      <div className="flex items-end justify-between gap-2">
        <span className="text-[9px] opacity-70 truncate" style={{ fontFamily: `'${s.fonts[1] ?? s.fonts[0]}', sans-serif` }}>
          {s.fonts.join(' · ')}
        </span>
        <Swatches colors={s.palette} />
      </div>
    </div>
  );
}

const Swatches = ({ colors }: { colors: string[] }) => (
  <span className="inline-flex shrink-0 rounded-sm overflow-hidden ring-1 ring-black/10">
    {colors.map((c, i) => (
      <span key={i}className="w-2.5 h-3" style={{ background: c }} />
    ))}
  </span>
);

export const DesignStylePicker: React.FC<{ value?: string; onChange: (slug?: string) => void }> = ({ value, onChange }) => {
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState<DesignStyleMeta | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const current = DESIGN_STYLES.find((s) => s.slug === value);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  const pick = (slug?: string) => {
    onChange(slug);
    setOpen(false);
  };
  const shown = hover ?? current;

  return (
    <div ref={ref} className="relative mt-1">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center gap-2 rounded-md border border-slate-200 bg-white px-2 py-1.5 text-xs text-left focus:border-blue-500 focus:outline-none"
      >
        {current && <Swatches colors={current.palette} />}
        <span className="flex-1 truncate">{current ? current.name : '선택 안 함'}</span>
        <ChevronDown size={14} className="text-slate-500" />
      </button>
      {open && (
        <div className="absolute z-30 left-0 right-0 mt-1 rounded-md border border-slate-200 bg-white shadow-lg">
          <div className="p-1.5 border-b border-slate-100">
            {shown ? <MiniCard s={shown} /> : <div className="h-[88px] grid place-items-center text-[11px] text-slate-500">항목에 마우스를 올리면 미리보기</div>}
          </div>
          <ul role="listbox" className="max-h-64 overflow-y-auto py-1" onMouseLeave={() => setHover(null)}>
            <li role="option" aria-selected={!current} onClick={() => pick(undefined)} className="px-2 py-1 text-xs text-slate-500 cursor-pointer hover:bg-slate-100">
              선택 안 함
            </li>
            {DESIGN_STYLES.map((s) => (
              <li
                key={s.slug}
                role="option"
                aria-selected={s.slug === value}
                onMouseEnter={() => setHover(s)}
                onClick={() => pick(s.slug)}
                className={`flex items-center gap-2 px-2 py-1 text-xs cursor-pointer hover:bg-slate-100 ${s.slug === value ? 'bg-blue-50 font-semibold text-blue-700' : 'text-slate-700'}`}
              >
                <span className="w-[50px] shrink-0">
                  <Swatches colors={s.palette.slice(0, 5)} />
                </span>
                <span className="flex-1 truncate">{s.name}</span>
                <span className="text-[10px] text-slate-500">{s.scheme}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
