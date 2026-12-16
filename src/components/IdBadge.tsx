// 요소 고유 ID 배지 — 캔버스에서는 영역 이동 손잡이
import React, { useRef } from 'react';
import { GripVertical } from 'lucide-react';
import { useDocStore } from '../store/useDocStore';

interface IdBadgeProps {
  id: string;
  variant?: 'section' | 'slot' | 'component';
  className?: string;
  dragHandle?: boolean; // 캔버스 영역 배지: 끌어서 영역 이동
}

const VARIANT_CLASSES: Record<NonNullable<IdBadgeProps['variant']>, string> = {
  section: 'bg-slate-800 text-white hover:bg-slate-700',
  slot: 'bg-blue-600 text-white hover:bg-blue-700',
  component: 'bg-emerald-700 text-white hover:bg-emerald-800',
};

export const IdBadge: React.FC<IdBadgeProps> = ({
  id,
  variant = 'slot',
  className = '',
  dragHandle: isDragHandle = false,
}) => {
  const showToast = useDocStore((s) => s.showToast);

  // 영역 배지는 드래그 손잡이를 겸함: 끌었다 놓은 경우에는 복사하지 않음
  const pressedAt = useRef({ x: 0, y: 0 });

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    // detail 0 = 키보드 실행
    const moved = Math.hypot(e.clientX - pressedAt.current.x, e.clientY - pressedAt.current.y);
    if (isDragHandle && e.detail !== 0 && moved > 4) return;
    copy();
  };

  const copy = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(id).catch(() => {});
    }
    showToast(`ID "${id}" 클립보드에 복사됨`);
  };

  // 그리드의 draggableCancel이 button을 제외하므로 손잡이는 span으로 렌더링
  const Tag = isDragHandle ? 'span' : 'button';

  return (
    <Tag
      {...(isDragHandle
        ? {
            role: 'button',
            tabIndex: 0,
            onKeyDown: (e: React.KeyboardEvent) => {
              if (e.key !== 'Enter' && e.key !== ' ') return;
              e.preventDefault();
              copy();
            },
          }
        : { type: 'button' as const })}
      onClick={handleClick}
      onMouseDown={(e: React.MouseEvent) => {
        if (isDragHandle) pressedAt.current = { x: e.clientX, y: e.clientY };
        else e.stopPropagation();
      }}
      title={isDragHandle ? `드래그하여 이동 · 클릭하여 ID(${id}) 복사` : `클릭하여 ID(${id}) 복사`}
      className={`inline-flex items-center gap-0.5 rounded font-mono text-[11px] font-semibold tracking-tight transition-colors select-none ${
        isDragHandle ? 'px-2 py-1 cursor-grab active:cursor-grabbing' : 'px-1.5 py-0.5 cursor-pointer'
      } ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {isDragHandle && <GripVertical className="w-3 h-3 opacity-70" />}
      {id}
    </Tag>
  );
};
