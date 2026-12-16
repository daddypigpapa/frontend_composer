// 디자인 스타일 목록·불러오기·웹/슬라이드 부분 나누기
/// <reference types="vite/client" />
// frontend-slides(MIT, zarazhangrui/frontend-slides)의 디자인 스타일 34종.
// 파일은 scripts/sync-design-styles.mjs로 복사한다. 본문(design.md)은 선택했을 때만 불러온다.
import index from './design-styles/index.json';

export interface DesignStyleMeta {
  slug: string;
  name: string;
  tagline: string;
  mood: string[];
  tone: string[];
  formality: string;
  density: string;
  scheme: string;
  best_for: string;
  avoid_for: string;
  palette: string[]; // 미리보기용 (sync 스크립트가 preview.md에서 추출)
  fonts: string[];
  source?: string; // frontend-slides 이외 출처 (예: KRDS). 없으면 DESIGN_STYLE_SOURCE
}

export const DESIGN_STYLES = (index.templates as DesignStyleMeta[])
  .slice()
  // KRDS는 공공 표준이라 목록 맨 위에 고정 (제안서 6.4 ①)
  .sort((a, b) => Number(b.slug === 'krds') - Number(a.slug === 'krds') || a.name.localeCompare(b.name));

export const DESIGN_STYLE_SOURCE = 'zarazhangrui/frontend-slides (MIT License, Copyright (c) 2025 Zara Zhang)';

// 폴더 안내용 README.md는 디자인 스타일이 아니므로 뺀다
const loaders = import.meta.glob<string>(['./design-styles/*.md', '!./design-styles/README.md'], {
  query: '?raw',
  import: 'default',
});

export function loadDesignStyle(slug: string): Promise<string> | null {
  return loaders[`./design-styles/${slug}.md`]?.() ?? null;
}

// 원래 16:9 발표 슬라이드 전용인 장. 나머지 장은 웹페이지에도 그대로 적용된다
const SLIDE_ONLY = /^(Frontend Slides Fixed-Stage Policy|Layout|Responsive Behavior|Iteration Guide)\b/;

export interface DesignDocParts {
  tokens: string; // 앞머리 YAML(색·글꼴·컴포넌트 토큰)
  web: string[]; // "## 제목\n본문" 단위
  slide: string[];
}

// design.md를 YAML 토큰 / 웹 공통 장 / 슬라이드 전용 장으로 나눈다. 내용은 빼지 않는다
export function splitDesignDoc(md: string): DesignDocParts {
  const text = md.replace(/\r\n/g, '\n');
  const fm = text.match(/^---\n([\s\S]*?)\n---\n/);
  const body = fm ? text.slice(fm[0].length) : text;
  const parts: DesignDocParts = { tokens: fm ? fm[1] : '', web: [], slide: [] };
  for (const chunk of body.split(/\n(?=## )/)) {
    const trimmed = chunk.trim();
    if (!trimmed.startsWith('## ')) continue;
    (SLIDE_ONLY.test(trimmed.slice(3)) ? parts.slide : parts.web).push(trimmed);
  }
  return parts;
}
