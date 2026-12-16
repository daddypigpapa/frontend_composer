// frontend-slides 디자인 스타일 34종 복사 스크립트 (npm run sync:styles)
// frontend-slides(MIT)의 디자인 스타일 34종을 src/data/design-styles/로 복사한다.
// 사용: npm run sync:styles [-- <bold-template-pack 폴더 경로>]
// 기본 경로: ~/.claude/skills/frontend-slides/bold-template-pack (이 PC에 설치된 스킬)
// 원본: https://github.com/zarazhangrui/frontend-slides (LICENSE.txt는 이 스크립트가 건드리지 않음)
import { copyFileSync, mkdirSync, readdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const src =
  process.argv[2] ?? join(homedir(), '.claude', 'skills', 'frontend-slides', 'bold-template-pack');
const dest = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'data', 'design-styles');

if (!existsSync(join(src, 'selection-index.json'))) {
  console.error(`bold-template-pack을 찾지 못함: ${src}`);
  process.exit(1);
}

mkdirSync(dest, { recursive: true });
let n = 0;
for (const slug of readdirSync(join(src, 'templates'))) {
  const file = join(src, 'templates', slug, 'design.md');
  if (!existsSync(file)) continue;
  copyFileSync(file, join(dest, `${slug}.md`));
  n++;
}

// 드롭다운 미리보기용: preview.md의 Palette 줄(색)과 design.md의 fontFamily(글꼴)를 index.json에 붙인다
const index = JSON.parse(readFileSync(join(src, 'selection-index.json'), 'utf8'));
for (const t of index.templates) {
  const dir = join(src, 'templates', t.slug);
  const preview = existsSync(join(dir, 'preview.md')) ? readFileSync(join(dir, 'preview.md'), 'utf8') : '';
  t.palette = (preview.match(/^- Palette:(.*)$/m)?.[1].match(/#[0-9A-Fa-f]{6}\b/g) ?? []).slice(0, 8);
  const design = readFileSync(join(dir, 'design.md'), 'utf8');
  const families = [...design.matchAll(/fontFamily:\s*"?([^",\n]+)/g)].map((m) => m[1].replace(/'/g, '').trim());
  t.fonts = [...new Set(families)].slice(0, 2);
}
// 이 팩에 없는 항목(예: sync-krds.mjs가 넣은 KRDS)은 그대로 둔다
const destIndex = join(dest, 'index.json');
if (existsSync(destIndex)) {
  const packSlugs = new Set(index.templates.map((t) => t.slug));
  const kept = JSON.parse(readFileSync(destIndex, 'utf8')).templates.filter((t) => !packSlugs.has(t.slug));
  index.templates.push(...kept);
}
writeFileSync(join(dest, 'index.json'), JSON.stringify(index, null, 2) + '\n');
console.log(`디자인 스타일 ${n}개 복사 완료 → ${dest}`);
