# src

앱 소스입니다 (React 18 + TypeScript, Vite, Tailwind CSS 4).

| 폴더·파일 | 설명 |
|---|---|
| `__tests__/` | 테스트 (vitest) |
| `components/` | 화면 구성 요소 (React 컴포넌트) |
| `data/` | 카탈로그(레이아웃 8·컴포넌트 51·인터랙션 42)·템플릿·프리셋·접근성 규칙·디자인 스타일 등 정적 데이터 |
| `store/` | 전역 상태 (zustand). 문서 편집·되돌리기·자동 저장 |
| `types/` | 문서 데이터 구조 타입 |
| `utils/` | 그리드 계산·출력 전 검증·프롬프트 생성 |
| `App.tsx` | 전체 화면 배치, 드래그 앤 드롭 처리, 전역 단축키 |
| `main.tsx` | React 진입점 |
| `index.css` | 전역 CSS (Tailwind 불러오기) |

데이터 흐름: 사용자가 `components/`에서 조작 → `store/useDocStore.ts`가 문서를 바꾸고 저장 → 출력할 때 `utils/validation.ts`로 검사하고 `utils/promptGenerator.ts`로 Markdown 프롬프트를 만듭니다.

각 파일 맨 위 주석과 GitHub 파일 목록에도 같은 설명이 있습니다.
