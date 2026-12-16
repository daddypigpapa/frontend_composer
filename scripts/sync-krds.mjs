// KRDS 공식 토큰으로 krds.md 생성 스크립트 (npm run sync:krds)
// KRDS(대한민국 정부 디자인 시스템) 공식 토큰으로 디자인 스타일 문서 krds.md를 만든다.
// 값은 손으로 옮기지 않는다. KRDS가 개정되면 이 스크립트를 다시 실행만 한다 (제안서 6.4 ①).
// 사용: npm run sync:krds [-- <krds_tokens.css 로컬 경로 또는 URL>]
// 기본 원본: github.com/KRDS-uiux/krds-uiux 의 resources/css/token/krds_tokens.css
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = 'https://github.com/KRDS-uiux/krds-uiux';
const DEFAULT_SRC =
  'https://raw.githubusercontent.com/KRDS-uiux/krds-uiux/main/resources/css/token/krds_tokens.css';
const src = process.argv[2] ?? DEFAULT_SRC;
const dest = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'data', 'design-styles');

const css = /^https?:/.test(src) ? await (await fetch(src)).text() : readFileSync(src, 'utf8');
const generated = css.match(/Generated on ([^*]+)\*/)?.[1].trim() ?? '날짜 미상';

// --krds-이름: 값; → Map. var() 참조는 끝까지 풀고, rem은 KRDS 기준(1rem = 10px)으로 px로 바꾼다
const raw = new Map([...css.matchAll(/--(krds-[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
if (raw.size < 500) {
  console.error(`KRDS 토큰을 읽지 못함(${raw.size}개): ${src}`);
  process.exit(1);
}
function v(name, depth = 0) {
  const val = raw.get(name);
  if (val === undefined) throw new Error(`KRDS 토큰 없음: --${name}`);
  const ref = val.match(/^var\(--(krds-[\w-]+)\)$/);
  if (ref && depth < 10) return v(ref[1], depth + 1);
  const rem = val.match(/^(-?[\d.]+)rem$/);
  return rem ? `${+(parseFloat(rem[1]) * 10).toFixed(2)}px` : val;
}
const c = (n) => v(`krds-light-color-${n}`);
const hc = (n) => v(`krds-high-contrast-color-${n}`);

const colors = {
  primary: c('button-primary-fill'),
  'primary-hover': c('button-primary-fill-hover'),
  'primary-pressed': c('button-primary-fill-pressed'),
  secondary: v('krds-color-light-secondary-70'),
  'text-bolder': c('text-bolder'),
  'text-basic': c('text-basic'),
  'text-subtle': c('text-subtle'),
  'text-disabled': c('text-disabled'),
  'text-primary': c('text-primary'),
  'background-white': c('background-white'),
  'background-gray-subtler': c('background-gray-subtler'),
  'background-inverse': c('background-inverse'),
  'surface-primary-subtler': c('surface-primary-subtler'),
  'border-gray-light': c('border-gray-light'),
  'border-gray': c('border-gray'),
  'border-gray-dark': c('border-gray-dark'),
  'border-primary': c('border-primary'),
  'link-default': c('link-default'),
  'link-hover': c('link-hover'),
  'link-visited': c('link-visited'),
  danger: c('text-danger'),
  warning: c('text-warning'),
  success: c('text-success'),
  information: c('text-information'),
  point: c('text-point'),
};
const highContrast = {
  'text-basic': hc('text-basic'),
  'background-white': hc('background-white'),
  'border-gray': hc('border-gray'),
  primary: hc('button-primary-fill'),
  'link-default': hc('link-default'),
};
const sizeKeys = [
  'display-large', 'display-medium', 'display-small',
  'heading-xlarge', 'heading-large', 'heading-medium', 'heading-small', 'heading-xsmall', 'heading-xxsmall',
  'body-large', 'body-medium', 'body-small', 'body-xsmall',
  'label-large', 'label-medium', 'label-small', 'label-xsmall',
];
const radius = Object.fromEntries(
  ['xsmall1', 'small1', 'medium1', 'medium3', 'large1', 'xlarge1', 'max'].map((k) => [k, v(`krds-radius-${k}`)])
);
const gap = Object.fromEntries(Array.from({ length: 12 }, (_, i) => [`gap-${i + 1}`, v(`krds-gap-${i + 1}`)]));
const fontFamily = v('krds-typo-font-type');

const yaml = (obj, indent = '  ') =>
  Object.entries(obj).map(([k, val]) => `${indent}${k}: "${val}"`).join('\n');

const md = `---
version: alpha
name: KRDS
description: 대한민국 정부 디자인 시스템(KRDS) 공식 디자인 토큰. 흰 바탕에 정부 파랑(${colors.primary}) 하나를 주 색으로 쓰고, 서체는 Pretendard GOV 하나로 통일한다. 모든 색은 W3C 웹 콘텐츠 접근성 지침 AA 이상을 기준으로 설계됐고, 고대비 모드 토큰을 함께 제공한다. 공공 누리집·행정 업무 화면용.
source: ${REPO} (resources/css/token/krds_tokens.css, ${generated} 생성본)

colors:
${yaml(colors)}

highContrast:
${yaml(highContrast)}

typography:
  fontFamily: "'${fontFamily}', 'Pretendard', -apple-system, 'Malgun Gothic', sans-serif"
  fontWeightRegular: 400
  fontWeightBold: 700
  sizes:
${sizeKeys.map((k) => `    ${k}: { pc: "${v(`krds-pc-font-size-${k}`)}", mobile: "${v(`krds-mobile-font-size-${k}`)}" }`).join('\n')}

rounded:
${yaml(radius)}

spacing:
${yaml(gap)}
  layout-h2-h2: { pc: "${v('krds-pc-gap-layout-h2-h2')}", mobile: "${v('krds-mobile-gap-layout-h2-h2')}" }
  layout-title-body: { pc: "${v('krds-pc-gap-layout-title-body-medium')}", mobile: "${v('krds-mobile-gap-layout-title-body-medium')}" }
  card-padding: { pc: "${v('krds-pc-padding-card-medium')}", mobile: "${v('krds-mobile-padding-card-medium')}" }
---

## Overview

KRDS는 행정안전부가 배포하는 범정부 UI/UX 디자인 시스템이다. 장애인·고령자·어린이·외국인 등 모든 사용자가 같은 노력으로 서비스를 쓰게 하는 것이 목표다. 이 문서의 값은 KRDS 공식 저장소의 토큰 파일에서 스크립트(scripts/sync-krds.mjs)로 그대로 읽었다. 화려한 장식보다 읽기 쉬움·예측 가능성·일관성을 우선한다.

## Colors

- 바탕은 흰색(${colors['background-white']}), 구역 구분은 연회색(${colors['background-gray-subtler']})을 쓴다.
- 주 색은 정부 파랑 ${colors.primary} 하나다. 주요 버튼 채움·선택 상태·초점에만 쓰고, 넓은 면을 칠하지 않는다. 마우스를 올리면 ${colors['primary-hover']}, 누르면 ${colors['primary-pressed']}.
- 본문 글자 ${colors['text-basic']}, 제목 ${colors['text-bolder']}, 보조 글자 ${colors['text-subtle']}. 비활성 글자(${colors['text-disabled']})는 정보 전달에 쓰지 않는다.
- 링크 ${colors['link-default']}(밑줄), 방문한 링크 ${colors['link-visited']}.
- 상태 색: 오류 ${colors.danger}, 경고 ${colors.warning}, 성공 ${colors.success}, 정보 ${colors.information}. 상태는 색만으로 알리지 않고 아이콘·글자를 함께 쓴다.
- 테두리: 기본 ${colors['border-gray']}, 연한 구분선 ${colors['border-gray-light']}, 입력창 ${colors['border-gray-dark']}, 선택 ${colors['border-primary']}.
- 구현 시 위 값을 CSS 변수(\`--krds-light-color-*\`)로 정의해 쓰고, 값을 코드 곳곳에 직접 적지 않는다.

## High Contrast Mode

- 헤더의 "고대비 보기"를 켜면 \`--krds-high-contrast-color-*\` 토큰으로 바꾼다: 글자 ${highContrast['text-basic']}, 바탕 ${highContrast['background-white']}, 테두리 ${highContrast['border-gray']}, 주 색 ${highContrast.primary}, 링크 ${highContrast['link-default']}.
- 운영체제 고대비(\`forced-colors: active\`)에서도 테두리·초점 표시가 사라지지 않게 한다.

## Typography

- 서체는 ${fontFamily} 하나. 굵기는 Regular(400)·Bold(700) 두 가지만 쓴다.
- 크기는 위 \`typography.sizes\`의 pc·mobile 값을 따른다(768px 미만이 mobile). 본문 기본은 body-medium(pc ${v('krds-pc-font-size-body-medium')}).
- 줄 간격은 본문 150% 이상, 제목 130% 안팎. 문단 폭은 한 줄 40~60자 안쪽.
- 글자 크기 조절 기능으로 키워도 레이아웃이 깨지지 않게 rem 단위로 구현한다(KRDS 원본은 html 글자 크기 62.5%, 1rem = 10px 기준).

## Spacing and Shapes

- 간격은 \`spacing.gap-1\`~\`gap-12\` 단계만 쓴다. 제목과 본문 사이 ${v('krds-pc-gap-layout-title-body-medium')}, 큰 구역(h2) 사이 ${v('krds-pc-gap-layout-h2-h2')}.
- 모서리: 입력창·버튼 ${radius.medium1}~${radius.medium3}, 카드 ${radius.large1}, 알약형 칩 ${radius.max}. 모서리를 과하게 둥글리지 않는다.
- 그림자는 쓰지 않거나 아주 옅게 쓴다. 구분은 테두리와 바탕색 차이로 한다.

## Components

- KRDS 컴포넌트 목록: 공식 누리집 표시(Masthead), 본문 바로가기(Skip link), 헤더, 메인 메뉴, 브레드크럼, 사이드 메뉴, 탭, 아코디언, 모달, 드롭다운, 툴팁, 캐러셀, 입력·셀렉트·체크·스위치, 페이지네이션, 표, 배지·태그, 스피너, 단계 표시기, 긴급 공지, 글자 크기 조절(Resize), 언어 전환, 푸터, 기관 식별자(Identifier).
- 버튼: 주 버튼은 파랑 채움+흰 글자, 보조 버튼은 연파랑 채움+파랑 테두리, 3차 버튼은 흰 바탕+회색 테두리. 높이는 최소 ${v('krds-size-height-5')}.
- 입력창: 라벨을 위에 두고, 테두리 ${colors['border-gray-dark']}, 오류 시 빨강 테두리와 오류 문구를 함께 표시.
- 초점 표시: 모든 조작 요소에 2px 이상 뚜렷한 초점 테두리.

## Do's and Don'ts

- Do: 공식 전자정부 누리집 표시 배너와 본문 바로가기를 맨 위에 둔다.
- Do: 같은 기능은 모든 화면에서 같은 위치·같은 모양으로 둔다.
- Do: 개인정보처리방침은 푸터에서 다른 링크보다 눈에 띄게 표시한다.
- Don't: 그라데이션·네온·유리 질감 같은 장식을 주 시각 요소로 쓰지 않는다.
- Don't: 자동으로 움직이는 콘텐츠를 정지 수단 없이 두지 않는다.
- Don't: KRDS 토큰에 없는 임의 색을 새로 만들지 않는다.

## Known Gaps

- 이 문서는 KRDS 토큰과 원칙 요약이다. 컴포넌트 마크업 세부는 KRDS HTML 키트(${REPO})와 KRDS 누리집(krds.go.kr)을 따른다.
- KRDS만 적용한다고 웹 접근성 준수가 보장되지 않는다. 지침은 계속 바뀌므로 최신 기준을 확인한다.
`;

writeFileSync(join(dest, 'krds.md'), md);

// index.json에 KRDS 항목을 넣거나 갱신한다 (다른 34종은 건드리지 않음)
const indexPath = join(dest, 'index.json');
const index = JSON.parse(readFileSync(indexPath, 'utf8'));
const entry = {
  slug: 'krds',
  name: 'KRDS',
  tagline: '대한민국 정부 디자인 시스템 — 공공 누리집·행정 화면 표준',
  mood: ['institutional', 'trustworthy', 'clear'],
  tone: ['public', 'accessible', 'neutral'],
  formality: 'high',
  density: 'medium',
  scheme: 'light',
  best_for: '공공 누리집, 민원 안내·신청, 공지·게시판, 행정 업무 현황판, 정부 서비스 화면',
  avoid_for: '브랜드 개성을 강하게 드러내야 하는 민간 마케팅 페이지',
  palette: [colors.primary, colors.secondary, colors['text-bolder'], colors['background-gray-subtler'], colors.danger, colors.success, colors['background-white']],
  fonts: [fontFamily],
  source: `KRDS 대한민국 정부 디자인 시스템 공식 토큰 (${REPO})`,
};
index.templates = [...index.templates.filter((t) => t.slug !== 'krds'), entry];
writeFileSync(indexPath, JSON.stringify(index, null, 2) + '\n');
console.log(`KRDS 토큰 ${raw.size}개 읽음(${generated}) → ${join(dest, 'krds.md')}`);
