// 인터랙션 프리셋 3종(subtle·smooth·lively)과 모션 기본값
import { INTERACTION_CATALOG } from './catalog';
import { InteractionType, MotionPreset } from '../types/spec';

// 모션 카테고리는 프리셋별 듀레이션(ms)·딜레이(ms) 기본값을 가짐. 텍스트·스크린은 기본값 없음
const motionDefaults = (durationMs: number) =>
  Object.fromEntries(
    INTERACTION_CATALOG.filter((i) => i.category === 'motion').map((i) => [
      i.type,
      { durationMs, delayMs: 0 },
    ])
  );

export interface PresetDefinition {
  id: MotionPreset;
  name: string;
  description: string;
  commonDuration: string;
  commonEasing: string;
  summaryLine: string;
  defaults: Partial<Record<InteractionType, Record<string, unknown>>>;
}

export const MOTION_PRESETS: Record<MotionPreset, PresetDefinition> = {
  subtle: {
    id: 'subtle',
    name: '절제',
    description: '읽기·관리 화면용 최소 움직임',
    commonDuration: '150ms',
    commonEasing: 'ease-out',
    summaryLine:
      '절제 — 지속 150ms, ease-out, Hover 그림자만, Scroll Reveal 페이드만(한 번만), Stagger 40ms, Smooth Transition 150ms, Glassmorphism 흐림 8px·불투명 85%, Parallax 끔, Scroll Snap 근접, Micro-interaction 눌림만, 모션 지속 150ms·딜레이 0',
    defaults: {
      hover: { effect: '그림자만', intensity: '약하게' },
      'scroll-reveal': { style: '페이드만', distance: 0, threshold: 20, once: true },
      stagger: { delayMs: 40, order: '앞→뒤' },
      'smooth-transition': { duration: '150ms', easing: 'ease-out' },
      glassmorphism: { blurPx: 8, opacity: 85, border: true },
      parallax: { enabled: false, speed: 0, disableMobile: true },
      'scroll-snap': { axis: '세로', strictness: '근접' },
      'micro-interaction': { kind: '눌림', memo: '눌림만' },
      ...motionDefaults(150),
    },
  },
  smooth: {
    id: 'smooth',
    name: '부드럽게',
    description: '대부분의 웹 서비스에 어울리는 균형감',
    commonDuration: '300ms',
    commonEasing: 'ease-in-out',
    summaryLine:
      '부드럽게 — 지속 300ms, ease-in-out, Hover 4px 떠오름+그림자, Scroll Reveal 페이드+위로 16px(한 번만), Stagger 60ms, Smooth Transition 250ms, Glassmorphism 흐림 12px·불투명 70%, Parallax 속도 0.2(모바일 끔), Scroll Snap 근접, Micro-interaction 눌림+결과 표시, 모션 지속 300ms·딜레이 0',
    defaults: {
      hover: { effect: '떠오름+그림자', intensity: '4px' },
      'scroll-reveal': { style: '페이드+위로', distance: 16, threshold: 20, once: true },
      stagger: { delayMs: 60, order: '앞→뒤' },
      'smooth-transition': { duration: '250ms', easing: 'ease-in-out' },
      glassmorphism: { blurPx: 12, opacity: 70, border: true },
      parallax: { enabled: true, speed: 0.2, disableMobile: true },
      'scroll-snap': { axis: '세로', strictness: '근접' },
      'micro-interaction': { kind: '눌림', memo: '눌림 + 결과 표시(체크 등)' },
      ...motionDefaults(300),
    },
  },
  lively: {
    id: 'lively',
    name: '경쾌하게',
    description: '탄성 있는 반응과 생동감 있는 연출',
    commonDuration: '450ms',
    commonEasing: 'spring (살짝 튐)',
    summaryLine:
      '경쾌하게 — 지속 450ms, spring(살짝 튐), Hover 1.03배 확대+그림자, Scroll Reveal 페이드+위로 32px(한 번만), Stagger 100ms, Smooth Transition 350ms spring, Glassmorphism 흐림 16px·불투명 60%, Parallax 속도 0.4(모바일 끔), Scroll Snap 필수, Micro-interaction 눌림+결과 표시+작은 튕김, 모션 지속 450ms·딜레이 0',
    defaults: {
      hover: { effect: '확대+그림자', intensity: '1.03배' },
      'scroll-reveal': { style: '페이드+위로', distance: 32, threshold: 15, once: true },
      stagger: { delayMs: 100, order: '앞→뒤' },
      'smooth-transition': { duration: '350ms', easing: 'spring' },
      glassmorphism: { blurPx: 16, opacity: 60, border: true },
      parallax: { enabled: true, speed: 0.4, disableMobile: true },
      'scroll-snap': { axis: '세로', strictness: '필수' },
      'micro-interaction': { kind: '눌림', memo: '눌림 + 결과 표시 + 작은 튕김' },
      ...motionDefaults(450),
    },
  },
};

export function getEffectiveInteractionOptions(
  preset: MotionPreset,
  type: InteractionType,
  options: Record<string, unknown>,
  custom?: boolean
): Record<string, unknown> {
  const base = MOTION_PRESETS[preset].defaults[type];
  if (!custom) {
    return { ...base };
  }
  return { ...base, ...options };
}
