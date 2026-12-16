// Vite 빌드 설정 — React·Tailwind·HTML 한 파일 빌드
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// 빌드 결과를 dist/index.html 한 파일로 만든다 (JS·CSS·디자인 스타일 모두 인라인).
// 서버 없이 더블클릭으로 열 수 있고, 작업 내용은 localStorage에 남는다.
// 주의: 닫았다 다시 열었을 때 작업이 남는 것은 Edge에서 확인됨. Chrome은 더블클릭으로
// 다시 열면 file://의 localStorage 접근이 거부되어 이전 작업을 불러오지 못한다.
export default defineConfig({
  base: './', // favicon 등 public 파일을 상대 경로로 (file://에서 C:\ 루트를 가리키지 않게)
  plugins: [react(), tailwindcss(), viteSingleFile()],
});
