// 팔레트 항목의 작은 움직이는 미리보기 그림
import React from 'react';
import { ComponentType, InteractionType, LayoutType } from '../types/spec';
import './itemPreview.css';

export type PreviewType = LayoutType | ComponentType | InteractionType;

const boxes = (n: number, cls = 'pv-box') =>
  Array.from({ length: n }, (_, i) => <i key={i} className={cls} />);

// 절대 위치 조각. 위치·색은 인라인, 움직임은 itemPreview.css의 keyframes 이름으로 지정
type Style = React.CSSProperties & { [k: `--${string}`]: string };
const A = (style: Style, anim?: string) => (
  <i className="pv-a" style={anim ? { animationName: anim, ...style } : style} />
);
const many = (n: number, f: (i: number) => Style, anim?: string) =>
  Array.from({ length: n }, (_, i) => (
    <i key={i} className="pv-a" style={anim ? { animationName: anim, ...f(i) } : f(i)} />
  ));
const G = '#cbd5e1', B = '#3b82f6', L = '#bfdbfe', D = '#475569', W = '#fff';
const ROWS = (n: number, h: number) =>
  Array.from({ length: n }, (_, i) => <i key={i} style={{ height: h, background: i % 2 ? L : G }} />);
const column: Style = { display: 'flex', flexDirection: 'column', gap: 8, background: 'none' };

const toggleScene = (<><i className="pv-toggle" /><i className="pv-cursor" /></>);
const dropdownScene = (<><i className="pv-select" /><div className="pv-menu">{boxes(3, 'pv-line')}</div></>);
const optionLabels = many(3, (i) => ({ left: 64, top: 25 + i * 26, width: 70, height: 6 }));
// 숫자 띠를 steps()로 끊어 올려 0 → 최종값까지 세는 효과
const digitStrip = (n: number) => (
  <span style={{ display: 'flex', flexDirection: 'column', animationName: 'pv-digits', animationTimingFunction: `steps(${n})`, ['--dy' as string]: `${-n * 36}px` }}>
    {Array.from({ length: n + 1 }, (_, i) => <span key={i}>{i}</span>)}
  </span>
);
const CONFETTI = ['#f472b6', '#60a5fa', '#fbbf24', '#34d399', '#a78bfa'];

// 와이어프레임 조각만 그리고, 움직임은 itemPreview.css의 keyframes가 담당
const SCENES: Record<PreviewType, React.ReactNode> = {
  // 레이아웃
  'sticky-header': (
    <>
      <div className="pv-a" style={{ ...column, left: 16, right: 16, top: 28, animationName: 'pv-scrollup' }}>{boxes(6, 'pv-bar')}</div>
      {A({ left: 0, right: 0, top: 0, height: 20, background: D, borderRadius: 0 })}
      {A({ left: 10, top: 6, width: 30, height: 8, background: '#94a3b8' })}
    </>
  ),
  hero: (
    <>
      {A({ left: 16, top: 16, width: 100, height: 12, background: D })}
      {A({ left: 16, top: 34, width: 70, height: 12, background: D })}
      {A({ left: 16, top: 54, width: 90, height: 6 })}
      {A({ left: 16, top: 74, width: 44, height: 16, background: B }, 'pv-press')}
      {A({ left: 128, top: 16, width: 56, height: 76, background: L }, 'pv-pop')}
    </>
  ),
  single: (
    <>
      {A({ left: 50, top: 16, width: 100, height: 12, background: D })}
      {many(3, (i) => ({ left: 30, top: 38 + i * 12, width: 140, height: 6, animationDelay: `${i * 0.15}s` }), 'pv-stagger')}
      {A({ left: 76, top: 80, width: 48, height: 16, background: B }, 'pv-press')}
    </>
  ),
  card: many(3, (i) => ({ left: 14 + i * 60, top: 20, width: 52, height: 70, background: i === 1 ? L : G, animationDelay: `${i * 0.15}s` }), 'pv-stagger'),
  bento: [[12, 10, 84, 52], [100, 10, 88, 24], [100, 38, 40, 24], [144, 38, 44, 24], [12, 66, 176, 34]].map(([left, top, width, height], i) => (
    <i key={i} className="pv-a" style={{ left, top, width, height, background: i % 2 ? L : G, animationName: 'pv-stagger', animationDelay: `${i * 0.12}s` }} />
  )),
  sidebar: (
    <>
      {A({ left: 10, top: 10, width: 42, height: 90, background: D })}
      {many(3, (i) => ({ left: 60, top: 10 + i * 31, width: 130, height: 26, background: i === 0 ? L : G, animationDelay: `${i * 0.15}s` }), 'pv-stagger')}
    </>
  ),
  split: (
    <>
      {A({ left: 14, top: 30, width: 76, height: 12, background: D }, 'pv-in-left')}
      {A({ left: 14, top: 50, width: 60, height: 6 }, 'pv-in-left')}
      {A({ left: 14, top: 66, width: 40, height: 14, background: B }, 'pv-in-left')}
      {A({ left: 104, top: 10, width: 84, height: 90, background: L }, 'pv-in-right')}
    </>
  ),
  footer: (
    <>
      {many(3, (i) => ({ left: 16, top: 10 + i * 18, width: 168 - i * 40, height: 10 }))}
      <div className="pv-a" style={{ left: 0, right: 0, bottom: 0, height: 40, background: D, borderRadius: 0, display: 'flex', gap: 20, padding: '14px 16px', animationName: 'pv-rise' }}>
        {[0, 1, 2].map((i) => <i key={i} style={{ width: 40, height: 6, background: '#94a3b8' }} />)}
      </div>
    </>
  ),

  // 컴포넌트
  tabs: (
    <>
      <div className="pv-tabbar">{boxes(3, 'pv-tab')}<b /></div>
      <div className="pv-slide">{boxes(3, 'pv-page')}</div>
    </>
  ),
  accordion: (
    <div className="pv-col">
      <i className="pv-bar" /><i className="pv-bar" />
      <i className="pv-panel" />
      <i className="pv-bar" />
    </div>
  ),
  modal: (<><i className="pv-btn" /><i className="pv-dim" /><i className="pv-dialog" /></>),
  drawer: (<><i className="pv-btn" /><i className="pv-dim" /><i className="pv-drawer" /></>),
  dropdown: dropdownScene,
  tooltip: (<><i className="pv-btn pv-center" /><i className="pv-tip" /><i className="pv-cursor" /></>),
  toast: (<><i className="pv-btn" /><i className="pv-toast" /></>),
  snackbar: (<><i className="pv-btn" /><div className="pv-snack"><i /><b /></div></>),
  carousel: (<><div className="pv-track">{boxes(5)}</div><div className="pv-dots">{boxes(3, 'pv-dot')}</div></>),
  skeleton: (
    <div className="pv-col">
      <i className="pv-skel pv-skel-img" /><i className="pv-skel" /><i className="pv-skel pv-skel-short" />
    </div>
  ),
  button: (
    <>
      {A({ left: 60, top: 40, width: 80, height: 30, background: B, borderRadius: 6 }, 'pv-press')}
      {A({ left: 78, top: 52, width: 44, height: 6, background: W })}
      <i className="pv-cursor" />
    </>
  ),
  popover: (
    <>
      {A({ left: 20, top: 14, width: 52, height: 18, background: B }, 'pv-press')}
      {A({ left: 20, top: 38, width: 110, height: 60, background: W, boxShadow: '0 4px 12px #0f172a30', transformOrigin: 'top left' }, 'pv-pop')}
      {many(3, (i) => ({ left: 30, top: 48 + i * 14, width: 80 - i * 15, height: 6, animationDelay: '0.1s' }), 'pv-pop')}
    </>
  ),
  'command-palette': (
    <>
      <i className="pv-dim" />
      {A({ left: 30, top: 14, width: 140, height: 82, background: W, boxShadow: '0 6px 16px #0f172a40' }, 'pv-pop')}
      {A({ left: 40, top: 22, width: 70, height: 8, background: D, transformOrigin: 'left', animationTimingFunction: 'steps(5)' }, 'pv-type')}
      {many(3, (i) => ({ left: 40, top: 42 + i * 16, width: 120, height: 10, background: i === 0 ? L : '#e2e8f0' }), 'pv-pop')}
    </>
  ),
  'coach-mark': (
    <>
      {many(3, (i) => ({ left: 16 + i * 62, top: 70, width: 50, height: 26 }))}
      <i className="pv-dim" />
      {A({ left: 16, top: 70, width: 50, height: 26, background: W, boxShadow: `0 0 0 3px ${B}` }, 'pv-pop')}
      {A({ left: 16, top: 14, width: 110, height: 42, background: '#1e293b' }, 'pv-tip')}
    </>
  ),
  // 입력
  'text-input': (
    <>
      {A({ left: 30, top: 28, width: 40, height: 6, background: '#94a3b8' })}
      {A({ left: 30, top: 40, width: 140, height: 26, background: W, border: `1.5px solid ${B}` })}
      {A({ left: 38, top: 50, width: 90, height: 6, background: D, transformOrigin: 'left', animationTimingFunction: 'steps(8)' }, 'pv-type')}
    </>
  ),
  radio: (
    <>
      {many(3, (i) => ({ left: 40, top: 20 + i * 26, width: 20, height: 20, borderRadius: '50%', background: W, border: '2px solid #94a3b8' }))}
      {optionLabels}
      {A({ left: 46, top: 26, width: 8, height: 8, borderRadius: '50%', background: B }, 'pv-radio')}
    </>
  ),
  checkbox: (
    <>
      {many(3, (i) => ({ left: 40, top: 20 + i * 26, width: 18, height: 18, animationDelay: `${i * 0.3}s` }), 'pv-check')}
      {optionLabels}
    </>
  ),
  toggle: toggleScene,
  'select-box': dropdownScene,
  combobox: (
    <>
      {A({ left: 45, top: 10, width: 110, height: 20, background: W, border: `1px solid ${B}` })}
      {A({ left: 52, top: 17, width: 40, height: 6, background: D, transformOrigin: 'left', animationTimingFunction: 'steps(4)' }, 'pv-type')}
      <div className="pv-menu">{boxes(2, 'pv-line')}</div>
    </>
  ),
  slider: (
    <>
      {A({ left: 24, top: 52, width: 152, height: 6 })}
      {A({ left: 24, top: 52, width: 152, height: 6, background: B, transformOrigin: 'left' }, 'pv-slide-fill')}
      {A({ left: 18, top: 46, width: 18, height: 18, borderRadius: '50%', background: W, border: `2px solid ${B}` }, 'pv-thumb')}
    </>
  ),
  'date-picker': (
    <>
      {A({ left: 40, top: 6, width: 120, height: 18, background: W, border: `1px solid ${B}` })}
      <div className="pv-a" style={{ left: 40, top: 30, width: 120, padding: 6, display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 3, background: W, boxShadow: '0 4px 12px #0f172a30', transformOrigin: 'top', animationName: 'pv-unfold' }}>
        {Array.from({ length: 21 }, (_, i) => <i key={i} style={{ height: 10, borderRadius: 2, background: i === 10 ? B : i === 4 ? L : '#e2e8f0' }} />)}
      </div>
    </>
  ),
  'file-upload': (
    <>
      {A({ left: 24, top: 10, width: 152, height: 60, background: '#f8fafc', border: `2px dashed ${B}` })}
      {A({ left: 90, top: -20, width: 20, height: 24, background: L, '--dy': '50px' }, 'pv-move')}
      {A({ left: 24, top: 80, width: 152, height: 8, borderRadius: 4 })}
      {A({ left: 24, top: 80, width: 152, height: 8, borderRadius: 4, background: '#16a34a', transformOrigin: 'left' }, 'pv-fill')}
    </>
  ),
  segmented: (
    <>
      {A({ left: 40, top: 40, width: 120, height: 28, background: '#e2e8f0', borderRadius: 8 })}
      {A({ left: 43, top: 43, width: 57, height: 22, background: W, borderRadius: 6, boxShadow: '0 1px 3px #0f172a30', '--dx': '57px' }, 'pv-move')}
    </>
  ),
  rating: many(5, (i) => ({ left: 34 + i * 28, top: 42, width: 24, height: 24, borderRadius: 0, clipPath: 'polygon(50% 0, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)', background: '#fbbf24', animationDelay: `${i * 0.15}s` }), 'pv-pop'),
  // 내비게이션
  breadcrumb: (
    <>
      {many(3, (i) => ({ left: 20 + i * 58, top: 48, width: 42, height: 10, background: i === 2 ? B : '#94a3b8', animationDelay: `${i * 0.2}s` }), 'pv-stagger')}
      {many(2, (i) => ({ left: 66 + i * 58, top: 49, width: 6, height: 6, borderRadius: 0, background: 'none', borderTop: '2px solid #94a3b8', borderRight: '2px solid #94a3b8', transform: 'rotate(45deg)' }))}
    </>
  ),
  pagination: many(5, (i) => ({ left: 30 + i * 29, top: 44, width: 22, height: 22, background: W, border: `1px solid ${G}`, animationDelay: `${i * 0.48}s`, animationFillMode: 'none' }), 'pv-page-on'),
  'infinite-scroll': (
    <>
      <div className="pv-a" style={{ ...column, left: 30, right: 30, top: 10, gap: 6, animationName: 'pv-scrollup' }}>{boxes(5, 'pv-bar')}</div>
      {A({ left: 90, top: 84, width: 20, height: 20, borderRadius: '50%', background: '#f1f5f9', border: `3px solid ${G}`, borderTopColor: B, animationTimingFunction: 'linear', animationDuration: '0.8s' }, 'pv-spin')}
    </>
  ),
  'bottom-nav': (
    <>
      {A({ left: 70, top: 4, width: 60, height: 102, background: W, border: '2px solid #94a3b8', borderRadius: 8 })}
      {many(3, (i) => ({ left: 78, top: 14 + i * 16, width: 44, height: 10 }))}
      {A({ left: 72, top: 86, width: 56, height: 18, background: '#e2e8f0', borderRadius: '0 0 6px 6px' })}
      {many(4, (i) => ({ left: 77 + i * 13, top: 91, width: 8, height: 8, background: '#94a3b8' }))}
      {A({ left: 77, top: 91, width: 8, height: 8, background: B }, 'pv-nav')}
    </>
  ),
  hamburger: (
    <>
      {many(3, (i) => ({ left: 12, top: 12 + i * 6, width: 20, height: 3, background: D }))}
      <i className="pv-dim" />
      {A({ left: 0, top: 0, width: 80, height: 110, background: W, borderRight: `4px solid ${B}`, borderRadius: 0 }, 'pv-from-left')}
    </>
  ),
  fab: (
    <>
      {many(3, (i) => ({ left: 16, top: 14 + i * 18, width: 120 - i * 20, height: 10 }))}
      {many(2, (i) => ({ left: 161, top: 50 - i * 24, width: 18, height: 18, borderRadius: '50%', background: L, animationDelay: `${i * 0.1}s` }), 'pv-pop')}
      {A({ left: 154, top: 72, width: 32, height: 32, borderRadius: '50%', background: B, boxShadow: '0 4px 10px #0f172a40' }, 'pv-press')}
    </>
  ),
  stepper: (
    <>
      {A({ left: 40, top: 53, width: 120, height: 4 })}
      {A({ left: 40, top: 53, width: 120, height: 4, background: B, transformOrigin: 'left' }, 'pv-fill')}
      {many(3, (i) => ({ left: 28 + i * 60, top: 43, width: 24, height: 24, borderRadius: '50%', background: B, border: `3px solid ${W}`, animationDelay: `${i * 0.5}s` }), 'pv-pop')}
    </>
  ),
  'mega-menu': (
    <>
      {A({ left: 0, top: 0, width: 200, height: 18, background: D, borderRadius: 0 })}
      {many(4, (i) => ({ left: 12 + i * 34, top: 6, width: 26, height: 6, background: i === 1 ? '#93c5fd' : '#94a3b8' }))}
      <div className="pv-a" style={{ left: 8, top: 22, width: 184, height: 80, padding: 8, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, background: W, boxShadow: '0 4px 12px #0f172a30', transformOrigin: 'top', animationName: 'pv-unfold' }}>
        {Array.from({ length: 12 }, (_, i) => <i key={i} style={{ height: 8, background: i < 4 ? D : '#e2e8f0' }} />)}
      </div>
    </>
  ),
  toc: (
    <>
      <div className="pv-a" style={{ ...column, left: 14, top: 10, width: 110, gap: 7, animationName: 'pv-scrollup' }}>{ROWS(7, 12)}</div>
      {many(4, (i) => ({ left: 140, top: 18 + i * 16, width: 46, height: 6, background: '#94a3b8' }))}
      {A({ left: 136, top: 15, width: 3, height: 12, background: B, borderRadius: 0, '--dy': '32px' }, 'pv-move')}
    </>
  ),
  'language-switcher': (
    <>
      {A({ left: 120, top: 10, width: 66, height: 18, background: W, border: `1px solid ${G}` }, 'pv-press')}
      {A({ left: 128, top: 16, width: 30, height: 6, background: D })}
      <div className="pv-menu" style={{ left: 120, top: 32, width: 66 }}>{boxes(3, 'pv-line')}</div>
      {A({ left: 16, top: 40, width: 90, height: 10 })}
      {A({ left: 16, top: 58, width: 70, height: 10 })}
    </>
  ),
  // 피드백·데이터
  spinner: A({ left: 78, top: 33, width: 44, height: 44, borderRadius: '50%', background: 'none', border: `5px solid ${G}`, borderTopColor: B, animationTimingFunction: 'linear', animationDuration: '0.9s' }, 'pv-spin'),
  'progress-bar': (
    <>
      {A({ left: 24, top: 50, width: 152, height: 10, borderRadius: 5 })}
      {A({ left: 24, top: 50, width: 152, height: 10, borderRadius: 5, background: B, transformOrigin: 'left' }, 'pv-fill')}
    </>
  ),
  badge: (
    <>
      {A({ left: 84, top: 38, width: 32, height: 32, background: '#94a3b8', borderRadius: 8 })}
      {A({ left: 106, top: 30, width: 16, height: 16, borderRadius: '50%', background: '#ef4444', border: '2px solid #f1f5f9' }, 'pv-pop')}
    </>
  ),
  alert: (
    <>
      {A({ left: 16, top: 16, width: 168, height: 34, background: '#fef3c7', borderLeft: '4px solid #f59e0b', transformOrigin: 'top' }, 'pv-unfold')}
      {A({ left: 28, top: 30, width: 100, height: 6, background: '#f59e0b', transformOrigin: 'top' }, 'pv-unfold')}
      {A({ left: 16, top: 62, width: 168, height: 10 })}
      {A({ left: 16, top: 80, width: 120, height: 10 })}
    </>
  ),
  'empty-state': (
    <>
      {A({ left: 84, top: 12, width: 32, height: 32, borderRadius: '50%' }, 'pv-float')}
      {A({ left: 60, top: 52, width: 80, height: 8, background: '#94a3b8' })}
      {A({ left: 70, top: 66, width: 60, height: 6 })}
      {A({ left: 76, top: 82, width: 48, height: 16, background: B }, 'pv-press')}
    </>
  ),
  'data-table': (
    <>
      {A({ left: 14, top: 12, width: 172, height: 14, background: D, borderRadius: 0 })}
      {many(4, (i) => ({ left: 14, top: 30 + i * 18, width: 172, height: 14, borderRadius: 0, background: i % 2 ? '#e2e8f0' : W }))}
      {A({ left: 14, top: 30, width: 172, height: 14, borderRadius: 0, background: '#93c5fd99' }, 'pv-row-hl')}
    </>
  ),
  divider: (
    <>
      {A({ left: 30, top: 20, width: 140, height: 22 })}
      {A({ left: 30, top: 68, width: 140, height: 22 })}
      {A({ left: 20, top: 54, width: 160, height: 2, background: '#64748b', transformOrigin: 'center' }, 'pv-fill')}
    </>
  ),
  list: (
    <>
      {many(4, (i) => ({ left: 20, top: 10 + i * 24, width: 16, height: 16, borderRadius: '50%', background: L, animationDelay: `${i * 0.12}s` }), 'pv-stagger')}
      {many(4, (i) => ({ left: 44, top: 12 + i * 24, width: 100, height: 6, background: D, animationDelay: `${i * 0.12}s` }), 'pv-stagger')}
      {many(4, (i) => ({ left: 44, top: 21 + i * 24, width: 70, height: 4, animationDelay: `${i * 0.12}s` }), 'pv-stagger')}
      {many(4, (i) => ({ left: 166, top: 14 + i * 24, width: 14, height: 8 }))}
    </>
  ),
  timeline: (
    <>
      {A({ left: 38, top: 10, width: 3, height: 90, background: G })}
      {A({ left: 38, top: 10, width: 3, height: 90, background: B, transformOrigin: 'top', transform: 'scaleY(0)' }, 'pv-unfold')}
      {many(4, (i) => ({ left: 33, top: 10 + i * 26, width: 13, height: 13, borderRadius: '50%', background: i === 2 ? B : W, border: `2px solid ${B}` }))}
      {many(4, (i) => ({ left: 58, top: 13 + i * 26, width: 110 - i * 12, height: 7, animationDelay: `${i * 0.15}s` }), 'pv-stagger')}
    </>
  ),
  avatar: (
    <>
      {many(4, (i) => ({ left: 46 + i * 24, top: 36, width: 36, height: 36, borderRadius: '50%', background: ['#93c5fd', '#fda4af', '#86efac', D][i], border: '3px solid #f1f5f9', animationDelay: `${i * 0.12}s` }), 'pv-pop')}
      {A({ left: 70, top: 64, width: 10, height: 10, borderRadius: '50%', background: '#16a34a', border: '2px solid #f1f5f9' }, 'pv-pulse')}
    </>
  ),
  stat: (
    <>
      {A({ left: 30, top: 14, width: 70, height: 7, background: '#94a3b8' })}
      <div className="pv-a" style={{ left: 30, top: 28, width: 84, height: 36, overflow: 'hidden', background: 'none', display: 'flex', font: '700 30px/36px ui-monospace, monospace', color: '#1e293b' }}>
        {digitStrip(1)}{digitStrip(2)}{digitStrip(4)}
      </div>
      {A({ left: 30, top: 74, width: 46, height: 14, background: '#dcfce7' }, 'pv-pop')}
      <svg className="pv-a" style={{ left: 120, top: 40, width: 60, height: 40, background: 'none' }} viewBox="0 0 60 40">
        <path d="M2 34 L15 26 L27 30 L40 14 L58 6" fill="none" stroke="#16a34a" strokeWidth="3" pathLength={1} strokeDasharray="1" style={{ animationName: 'pv-dash' }} />
      </svg>
    </>
  ),
  'code-block': (
    <>
      {A({ left: 16, top: 12, width: 168, height: 86, background: '#1e293b' })}
      {many(5, (i) => ({ left: 28 + (i % 2) * 12, top: 24 + i * 14, width: 60 + ((i * 37) % 70), height: 6, background: ['#93c5fd', '#fda4af', '#86efac', '#fde68a', '#c4b5fd'][i], animationDelay: `${i * 0.1}s` }), 'pv-stagger')}
      {A({ left: 160, top: 18, width: 16, height: 16, background: '#475569' }, 'pv-press')}
    </>
  ),
  // 미디어
  video: (
    <>
      {A({ left: 20, top: 8, width: 160, height: 90, background: D })}
      {A({ left: 88, top: 38, width: 0, height: 0, borderRadius: 0, background: 'none', borderLeft: '22px solid #fff', borderTop: '13px solid transparent', borderBottom: '13px solid transparent' }, 'pv-press')}
      {A({ left: 28, top: 86, width: 144, height: 4, background: '#64748b' })}
      {A({ left: 28, top: 86, width: 144, height: 4, background: '#ef4444', transformOrigin: 'left' }, 'pv-fill')}
    </>
  ),
  chart: (
    <>
      {A({ left: 24, top: 96, width: 152, height: 2, background: '#94a3b8' })}
      {many(6, (i) => ({ left: 32 + i * 24, top: 26 + ((i * 29) % 50), width: 16, height: 70 - ((i * 29) % 50), borderRadius: '3px 3px 0 0', background: i === 3 ? B : L, transformOrigin: 'bottom', animationName: 'pv-unfold', animationDelay: `${i * 0.08}s` }))}
    </>
  ),
  map: (
    <>
      {A({ left: 0, top: 0, width: 200, height: 110, background: '#dcfce7', borderRadius: 0 })}
      {A({ left: 0, top: 60, width: 200, height: 8, background: W, borderRadius: 0, transform: 'rotate(-12deg)' })}
      {A({ left: 70, top: 0, width: 8, height: 110, background: W, borderRadius: 0 })}
      {A({ left: 116, top: 34, width: 20, height: 20, borderRadius: '50% 50% 50% 0', background: '#ef4444', transform: 'rotate(-45deg)' }, 'pv-bounce')}
    </>
  ),
  'before-after': (
    <>
      {A({ left: 20, top: 10, width: 160, height: 90, background: L })}
      {A({ left: 20, top: 10, width: 160, height: 90, background: '#94a3b8', transformOrigin: 'left' }, 'pv-slide-fill')}
      {A({ left: 30, top: 10, width: 3, height: 90, background: W }, 'pv-thumb')}
      {A({ left: 24, top: 46, width: 16, height: 16, borderRadius: '50%', background: W, boxShadow: '0 1px 4px #0f172a50' }, 'pv-thumb')}
    </>
  ),
  // 인터랙션
  hover: (<><div className="pv-row">{boxes(1)}<i className="pv-box pv-lift" />{boxes(1)}</div><i className="pv-cursor" /></>),
  'scroll-reveal': (<div className="pv-scroll"><i className="pv-bar" /><i className="pv-bar" /><i className="pv-panel pv-reveal" /></div>),
  stagger: (<div className="pv-row">{boxes(4, 'pv-box pv-stagger')}</div>),
  'smooth-transition': (<><i className="pv-morph" /></>),
  glassmorphism: (<><i className="pv-blob" /><i className="pv-glass" /></>),
  parallax: (<><div className="pv-far">{boxes(4, 'pv-circle')}</div><div className="pv-near">{boxes(6, 'pv-bar')}</div></>),
  'scroll-snap': (<><i className="pv-guide" /><div className="pv-snaptrack">{boxes(4)}</div></>),
  'micro-interaction': toggleScene,
  ripple: (
    <>
      <div className="pv-a" style={{ left: 50, top: 35, width: 100, height: 40, overflow: 'hidden', background: B, borderRadius: 8 }}>
        <i className="pv-a" style={{ left: 30, top: -10, width: 60, height: 60, borderRadius: '50%', background: '#ffffffcc', animationName: 'pv-pulse' }} />
      </div>
    </>
  ),
  shake: (
    <>
      {A({ left: 30, top: 28, width: 40, height: 6, background: '#94a3b8' })}
      {A({ left: 30, top: 40, width: 140, height: 26, background: W, border: '1.5px solid #ef4444' }, 'pv-shake')}
      {A({ left: 30, top: 74, width: 90, height: 6, background: '#ef4444' }, 'pv-pop')}
    </>
  ),
  spotlight: (
    <>
      {A({ left: 30, top: 15, width: 140, height: 80, background: '#1e293b' })}
      <div className="pv-a" style={{ left: 30, top: 15, width: 140, height: 80, overflow: 'hidden', background: 'none' }}>
        <i className="pv-a" style={{ left: 0, top: 0, width: 80, height: 80, borderRadius: '50%', background: 'radial-gradient(circle, #93c5fd, #60a5fa66 35%, transparent 70%)', animationName: 'pv-cc' }} />
      </div>
    </>
  ),
  'drag-sort': (
    <>
      {many(4, (i) => ({ left: 40, top: 10 + i * 24, width: 120, height: 18, background: '#e2e8f0' }))}
      {A({ left: 40, top: 10, width: 120, height: 18, background: L, boxShadow: '0 4px 10px #0f172a30', '--dy': '48px' }, 'pv-move')}
    </>
  ),
  swipe: (
    <>
      {A({ left: 30, top: 40, width: 140, height: 30, background: '#ef4444' })}
      {A({ left: 30, top: 40, width: 140, height: 30, background: W, border: `1px solid ${G}`, '--dx': '-70px' }, 'pv-move')}
      {A({ left: 44, top: 52, width: 70, height: 6, background: D, '--dx': '-70px' }, 'pv-move')}
    </>
  ),
  hotspot: (
    <>
      {A({ left: 30, top: 10, width: 140, height: 90, background: L })}
      {A({ left: 70, top: 50, width: 14, height: 14, borderRadius: '50%', background: B, border: '3px solid #fff' })}
      {A({ left: 64, top: 44, width: 26, height: 26, borderRadius: '50%', background: 'none', border: `2px solid ${B}` }, 'pv-pulse')}
      {A({ left: 92, top: 20, width: 70, height: 26, background: W, boxShadow: '0 4px 10px #0f172a30' }, 'pv-tip')}
    </>
  ),
  'zoom-lens': (
    <>
      {A({ left: 20, top: 10, width: 90, height: 90, background: `repeating-linear-gradient(45deg, ${L} 0 6px, ${G} 6px 12px)` })}
      {A({ left: 120, top: 10, width: 64, height: 64, background: `repeating-linear-gradient(45deg, ${L} 0 18px, ${G} 18px 36px)` }, 'pv-pop')}
      {A({ left: 30, top: 20, width: 28, height: 28, borderRadius: '50%', background: '#ffffff55', border: `2px solid ${D}` }, 'pv-cc')}
    </>
  ),
  'ambient-gradient': A({ left: -100, top: -60, width: 400, height: 230, borderRadius: 0, background: 'radial-gradient(circle at 30% 40%, #a78bfa, transparent 45%), radial-gradient(circle at 70% 60%, #60a5fa, transparent 45%), radial-gradient(circle at 50% 30%, #f472b6, transparent 40%)', animationName: 'pv-drift', animationDuration: '6s' }),
  // 모션
  slide: A({ left: 20, top: 35, width: 40, height: 40, background: B, '--dx': '120px' }, 'pv-move'),
  scale: A({ left: 76, top: 31, width: 48, height: 48, background: B }, 'pv-scale'),
  easing: (
    <>
      {A({ left: 20, top: 40, width: 160, height: 2 })}
      {A({ left: 20, top: 76, width: 160, height: 2 })}
      {A({ left: 14, top: 34, width: 14, height: 14, borderRadius: '50%', background: '#94a3b8', animationTimingFunction: 'linear', '--dx': '160px' }, 'pv-move')}
      {A({ left: 14, top: 70, width: 14, height: 14, borderRadius: '50%', background: B, animationTimingFunction: 'cubic-bezier(0.7, 0, 0.3, 1)', '--dx': '160px' }, 'pv-move')}
    </>
  ),
  spring: A({ left: 20, top: 35, width: 40, height: 40, background: B }, 'pv-spring'),
  bounce: (
    <>
      {A({ left: 20, top: 96, width: 160, height: 3, background: '#94a3b8' })}
      {A({ left: 90, top: 10, width: 20, height: 20, borderRadius: '50%', background: B }, 'pv-bounce')}
    </>
  ),
  loop: (
    <>
      {A({ left: 80, top: 35, width: 40, height: 40, background: B, animationTimingFunction: 'linear' }, 'pv-spin')}
      {A({ left: 70, top: 25, width: 60, height: 60, borderRadius: '50%', background: 'none', border: `2px solid ${L}` }, 'pv-pulse')}
    </>
  ),
  // 텍스트
  typewriter: (
    <>
      {A({ left: 20, top: 40, width: 150, height: 14, background: D, transformOrigin: 'left', animationTimingFunction: 'steps(10)' }, 'pv-type')}
      {A({ left: 20, top: 37, width: 3, height: 20, background: B, animationTimingFunction: 'steps(10)', '--dx': '152px' }, 'pv-caret')}
    </>
  ),
  'text-scramble': many(8, (i) => ({ left: 22 + i * 20, top: 44, width: 14, height: 20, background: D, animationDelay: `${i * 0.1}s` }), 'pv-scramble'),
  'split-text': many(6, (i) => ({ left: 28 + i * 25, top: 40, width: 20, height: 28, background: D, animationDelay: `${i * 0.1}s` }), 'pv-stagger'),
  'count-up': (
    <>
      <div className="pv-a" style={{ left: 64, top: 30, width: 72, height: 36, overflow: 'hidden', background: 'none', display: 'flex', justifyContent: 'center', font: '700 30px/36px ui-monospace, monospace', color: '#1e293b' }}>
        {digitStrip(1)}{digitStrip(2)}{digitStrip(8)}
      </div>
      {A({ left: 70, top: 74, width: 60, height: 6 })}
    </>
  ),
  'line-drawing': (
    <svg className="pv-a" style={{ left: 20, top: 15, width: 160, height: 80, background: 'none' }} viewBox="0 0 160 80">
      <path d="M5 70 L40 20 L75 55 L110 10 L155 40" fill="none" stroke={B} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" style={{ animationName: 'pv-dash' }} />
    </svg>
  ),
  morphing: A({ left: 76, top: 31, width: 48, height: 48, background: '#8b5cf6' }, 'pv-morph-shape'),
  marquee: (
    <div className="pv-a" style={{ left: 0, top: 45, display: 'flex', gap: 10, background: 'none', animationName: 'pv-marquee', animationTimingFunction: 'linear' }}>
      {Array.from({ length: 12 }, (_, i) => <i key={i} style={{ width: 40, height: 18, flex: 'none', background: [D, B, '#94a3b8'][i % 3] }} />)}
    </div>
  ),
  'motion-path': (
    <>
      <svg className="pv-a" style={{ left: 0, top: 0, width: 200, height: 110, background: 'none' }} viewBox="0 0 200 110">
        <path d="M20 80 C 60 0, 140 110, 180 30" fill="none" stroke="#94a3b8" strokeWidth="2" strokeDasharray="4 4" />
      </svg>
      {A({ left: 0, top: 0, width: 14, height: 14, borderRadius: '50%', background: B, offsetPath: "path('M20 80 C 60 0, 140 110, 180 30')" }, 'pv-path')}
    </>
  ),
  // 스크린
  'page-transition': (
    <>
      {A({ left: 20, top: 18, width: 100, height: 14, background: B }, 'pv-swap')}
      {A({ left: 20, top: 42, width: 160, height: 50, background: L }, 'pv-swap')}
      {A({ left: 0, top: 0, width: 200, height: 110, background: D, borderRadius: 0 }, 'pv-wipe')}
    </>
  ),
  'shared-element': (
    <>
      {many(4, (i) => ({ left: 20 + i * 42, top: 70, width: 34, height: 28 }))}
      {A({ left: 20, top: 70, width: 34, height: 28, background: B }, 'pv-share')}
    </>
  ),
  'pin-scrollytelling': (
    <>
      <div className="pv-a" style={{ ...column, left: 106, top: 10, width: 80, gap: 10, animationName: 'pv-scroll-long', animationTimingFunction: 'linear' }}>{ROWS(6, 26)}</div>
      {A({ left: 14, top: 15, width: 80, height: 80 }, 'pv-pin-color')}
    </>
  ),
  'horizontal-scroll': (
    <>
      <div className="pv-a" style={{ left: 14, top: 25, display: 'flex', gap: 8, background: 'none', animationName: 'pv-move', '--dx': '-180px' } as Style}>
        {Array.from({ length: 6 }, (_, i) => <i key={i} style={{ width: 52, height: 60, flex: 'none', background: i % 2 ? L : G }} />)}
      </div>
      {A({ left: 190, top: 8, width: 4, height: 94, background: '#e2e8f0' })}
      {A({ left: 190, top: 8, width: 4, height: 24, background: '#64748b', '--dy': '70px' }, 'pv-move')}
    </>
  ),
  'magnetic-button': (
    <>
      {A({ left: 70, top: 44, width: 60, height: 22, background: B, '--dx': '7px', '--dy': '4px' }, 'pv-move')}
      <i className="pv-cursor" />
    </>
  ),
  'custom-cursor': (
    <>
      {A({ left: 60, top: 40, width: 8, height: 8, borderRadius: '50%', background: D }, 'pv-cc')}
      {A({ left: 52, top: 32, width: 24, height: 24, borderRadius: '50%', background: 'none', border: `2px solid ${B}`, animationDelay: '0.12s' }, 'pv-cc')}
    </>
  ),
  'tilt-3d': (
    <div className="pv-a" style={{ inset: 0, background: 'none', perspective: 300 }}>
      {A({ left: 55, top: 20, width: 90, height: 70, background: `linear-gradient(135deg, ${L}, ${B})`, boxShadow: '0 8px 16px #0f172a30' }, 'pv-tilt')}
    </div>
  ),
  confetti: (
    <>
      {many(14, (i) => ({ left: 20 + ((i * 37) % 160), top: -10, width: 6, height: 10, borderRadius: 1, background: CONFETTI[i % 5], animationDelay: `${(i % 7) * 0.12}s`, '--dx': `${(i % 2 ? 1 : -1) * (10 + (i % 3) * 8)}px` }), 'pv-fall')}
      {A({ left: 76, top: 86, width: 48, height: 16, background: B }, 'pv-press')}
    </>
  ),
  'sticky-stack': many(3, (i) => ({ left: 40 + i * 6, top: 10 + i * 8, width: 120 - i * 12, height: 70, background: [L, '#c4b5fd', '#fbcfe8'][i], boxShadow: '0 -2px 8px #0f172a20', animationDelay: `${i * 0.35}s` }), 'pv-rise'),
  'scroll-progress': (
    <>
      {A({ left: 0, top: 0, width: 200, height: 4, background: B, borderRadius: 0, transformOrigin: 'left' }, 'pv-fill')}
      <div className="pv-a" style={{ ...column, left: 30, right: 30, top: 16, gap: 8, animationName: 'pv-scrollup' }}>{ROWS(6, 14)}</div>
    </>
  ),
  'smooth-scroll': <div className="pv-a" style={{ ...column, left: 40, right: 40, top: 10, gap: 8, animationName: 'pv-scroll-long', animationTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)' }}>{ROWS(8, 18)}</div>,
  preloader: (
    <>
      {A({ left: 30, top: 30, width: 140, height: 50, background: L })}
      {A({ left: 0, top: 0, width: 200, height: 110, background: D, borderRadius: 0, transformOrigin: 'top', animationName: 'pv-preload' })}
      {A({ left: 60, top: 52, width: 80, height: 4, background: B, transformOrigin: 'left', animationName: 'pv-preload-bar' })}
    </>
  ),
};

export const ItemPreview: React.FC<{ type: PreviewType }> = ({ type }) => (
  <div className={`pv-stage pv-t-${type}`} aria-hidden="true">
    {SCENES[type]}
  </div>
);
