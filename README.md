# 반응형 프론트엔드 컴포넌트 조합기 (Frontend Composer)

화면에서 **레이아웃 → 컴포넌트 → 인터랙션**을 마우스로 조립하면, 그 구조를 AI 코딩 도구에 그대로 넣을 수 있는 **구축 설계 프롬프트(Markdown)** 로 바꿔 주는 로컬 웹앱입니다. 코드를 만들지는 않고, "설계서"를 만듭니다.

- 데스크톱·태블릿·모바일 기준폭별 배치 지정 (12열 그리드)
- 레이아웃 8종 · 컴포넌트 51종 · 인터랙션 42종을 골라 조립
- 시작 템플릿 11종 (빈 페이지, 일반 5종, 공공 5종)
- 모든 요소에 고유 ID를 붙여 프롬프트에 표기
- 웹 접근성(KWCAG 2.2 · WCAG 2.2 AA) 기준과 KRDS(대한민국 정부 디자인 시스템) **공공 모드**
- 디자인 스타일 35종(frontend-slides 34종 + KRDS) 중 하나를 골라 프롬프트에 포함

자세한 설계는 [frontend-composer-spec.md](frontend-composer-spec.md)를 보세요.

## 실행 방법

```powershell
npm ci          # 의존성 설치
npm run dev     # 개발 서버 (http://localhost:5173)
npm test        # 테스트 (vitest)
npm run build   # dist/index.html 한 파일로 빌드
```

`npm run build` 결과물인 `dist/index.html`은 서버 없이 **더블클릭으로 열 수 있습니다.**
작업 내용은 브라우저의 `localStorage`에 저장됩니다.

> **브라우저 주의:** 닫았다 다시 열었을 때 작업이 남는 것은 **Microsoft Edge**에서 확인했습니다.
> Chrome은 더블클릭으로 다시 열면 `file://`의 저장소 접근을 거부해서 이전 작업을 불러오지 못합니다.
> 작업은 HTML 파일이 아니라 그 PC의 브라우저에 저장되므로, 파일을 다른 PC로 옮기면 작업은 따라가지 않습니다.

## 폴더·파일 구조

각 폴더에도 그 폴더의 파일 설명을 담은 `README.md`가 있습니다.

```
frontend_composer/
├─ .claude/                     Claude Code 설정
│  └─ launch.json               개발 서버 실행 설정 (이름 composer, 5173 포트)
├─ public/                      빌드 때 그대로 복사되는 정적 파일
│  └─ favicon.svg               브라우저 탭 아이콘
├─ scripts/                     데이터 동기화용 Node 스크립트 (npm run sync:*)
│  ├─ sync-design-styles.mjs    frontend-slides 디자인 스타일 34종을 src/data/design-styles/로 복사
│  └─ sync-krds.mjs             KRDS 공식 토큰 CSS로 krds.md 디자인 스타일 문서 생성
├─ src/                         앱 소스 (React + TypeScript)
│  ├─ __tests__/                테스트 (vitest)
│  ├─ components/               화면 구성 요소 (React 컴포넌트)
│  ├─ data/                     카탈로그·템플릿·접근성 규칙 등 정적 데이터
│  │  └─ design-styles/         디자인 스타일 문서 35종 (Markdown) + 목록
│  ├─ store/                    전역 상태 (zustand) — 문서 편집·되돌리기·저장
│  ├─ types/                    문서 구조 타입 정의
│  ├─ utils/                    그리드 계산·검증·프롬프트 생성 로직
│  ├─ App.tsx                   최상위 화면 조립, 드래그 앤 드롭, 단축키
│  ├─ main.tsx                  React 진입점
│  └─ index.css                 전역 스타일 (Tailwind 불러오기)
├─ .gitignore                   Git 제외 목록 (node_modules, dist, .env 등)
├─ frontend-composer-spec.md    설계 명세서 (목적·화면 구성·데이터 구조·템플릿·출력 형식)
├─ index.html                   Vite HTML 진입점
├─ package.json                 의존성과 npm 스크립트
├─ package-lock.json            의존성 버전 고정 파일
├─ tsconfig.json                TypeScript 설정
├─ vite.config.ts               Vite 빌드 설정 (React, Tailwind, 한 파일 빌드)
└─ README.md                    이 문서
```

### 루트 파일

| 파일 | 설명 |
|---|---|
| [frontend-composer-spec.md](frontend-composer-spec.md) | 설계 명세서. 목적, 가정, 화면 구성, 데이터 구조, 요소 ID 규칙, 시작 템플릿, 단계별 기능, 프롬프트 출력 형식, 결정 기록 |
| [index.html](index.html) | Vite가 읽는 HTML 진입점. `#root`에 앱을 띄우고 `src/main.tsx`를 불러옴 |
| [package.json](package.json) | 의존성과 스크립트 (`dev`, `build`, `preview`, `test`, `test:watch`, `sync:styles`, `sync:krds`) |
| [package-lock.json](package-lock.json) | 설치되는 의존성 버전 고정 (`npm ci`가 사용) |
| [tsconfig.json](tsconfig.json) | TypeScript 설정 (strict, ES2022, `src`만 대상) |
| [vite.config.ts](vite.config.ts) | Vite 설정. React·Tailwind 플러그인, `vite-plugin-singlefile`로 결과물을 HTML 한 파일로 묶음 |
| [.gitignore](.gitignore) | Git 제외 목록 |

### `.claude/`

| 파일 | 설명 |
|---|---|
| [launch.json](.claude/launch.json) | Claude Code가 개발 서버를 띄울 때 쓰는 실행 설정 (`npm run dev`, 5173 포트) |

### `public/`

| 파일 | 설명 |
|---|---|
| [favicon.svg](public/favicon.svg) | 브라우저 탭 아이콘. 빌드 때 `dist/`로 그대로 복사됨 |

### `scripts/`

| 파일 | 설명 |
|---|---|
| [sync-design-styles.mjs](scripts/sync-design-styles.mjs) | `npm run sync:styles`. frontend-slides(MIT)의 디자인 스타일 34종 `design.md`를 `src/data/design-styles/`로 복사하고, 미리보기용 색·글꼴을 `index.json`에 붙임 |
| [sync-krds.mjs](scripts/sync-krds.mjs) | `npm run sync:krds`. KRDS 공식 저장소의 `krds_tokens.css`를 읽어 `krds.md`를 생성. KRDS가 개정되면 다시 실행만 하면 됨 |

### `src/` 최상위

| 파일 | 설명 |
|---|---|
| [main.tsx](src/main.tsx) | React 진입점. `App`을 `#root`에 렌더링 |
| [App.tsx](src/App.tsx) | 전체 화면 배치(상단 바·왼쪽 사이드바·캔버스·오른쪽 속성 패널·모달), dnd-kit 드래그 앤 드롭 처리, 전역 단축키(Ctrl+Z, Ctrl+Shift+Z, Delete, 화살표 이동) |
| [index.css](src/index.css) | 전역 CSS. Tailwind 불러오기와 공통 스타일 |

### `src/components/` — 화면 구성 요소

| 파일 | 설명 |
|---|---|
| [TopBar.tsx](src/components/TopBar.tsx) | 상단 바. 새로 만들기, 문서 제목, 공공 모드 전환, 되돌리기/다시 실행, ①②③ 단계 전환, 기준폭(1920/1280/1024/768/375px) 전환, 프롬프트 출력 버튼 |
| [LeftSidebar.tsx](src/components/LeftSidebar.tsx) | 왼쪽 사이드바. 레이아웃·컴포넌트·인터랙션 목록(팔레트), 마우스를 올리면 미리보기 카드 표시 |
| [StructureTree.tsx](src/components/StructureTree.tsx) | 구조 목록(섹션 → 영역 → 컴포넌트). 키보드·화면낭독기 사용자가 마우스 없이 요소를 고르는 길 |
| [Canvas.tsx](src/components/Canvas.tsx) | 가운데 캔버스. 현재 기준폭으로 섹션들을 세로로 쌓아 보여 줌 |
| [SectionCanvasCard.tsx](src/components/SectionCanvasCard.tsx) | 캔버스의 섹션 한 개. react-grid-layout 12열 그리드로 영역 배치·크기 조절, 우클릭 메뉴(분할·복제·이동), Shift+클릭 다중 선택·병합 |
| [RightInspector.tsx](src/components/RightInspector.tsx) | 오른쪽 속성 패널. 선택한 대상(문서 정보·섹션·영역·컴포넌트)에 맞는 편집 항목 표시 |
| [InteractionListEditor.tsx](src/components/InteractionListEditor.tsx) | 섹션·영역·컴포넌트에 붙인 인터랙션 목록 편집 (트리거, 대상 ID, 옵션, 프리셋) |
| [TemplateModal.tsx](src/components/TemplateModal.tsx) | 시작 템플릿 선택 대화상자 (일반·공공 템플릿) |
| [ExportModal.tsx](src/components/ExportModal.tsx) | 프롬프트 출력 대화상자. 검증 경고 표시, 디자인 스타일 선택, Markdown 미리보기·복사·다운로드, 생성 코드 점검 요청서(두 번째 프롬프트) |
| [DesignStylePicker.tsx](src/components/DesignStylePicker.tsx) | 디자인 스타일 고르기 드롭다운. 색 견본·글꼴 미리보기 |
| [ItemPreview.tsx](src/components/ItemPreview.tsx) | 팔레트 항목(레이아웃·컴포넌트·인터랙션)의 작은 움직이는 미리보기 그림 |
| [itemPreview.css](src/components/itemPreview.css) | `ItemPreview`의 미리보기 애니메이션(keyframes) |
| [IdBadge.tsx](src/components/IdBadge.tsx) | 요소 고유 ID 배지 (섹션·영역·컴포넌트). 캔버스에서는 끌어서 영역을 옮기는 손잡이 역할도 함 |

### `src/data/` — 정적 데이터

| 파일 | 설명 |
|---|---|
| [catalog.ts](src/data/catalog.ts) | 기준폭 설정, 레이아웃 8종·컴포넌트 51종(5분류)·인터랙션 42종(4분류) 카탈로그(이름, 설명, 기본 배치, 옵션 필드) |
| [templates.ts](src/data/templates.ts) | 시작 템플릿 11종: 빈 페이지, SaaS 랜딩, 관리자 대시보드, 포트폴리오, 상품 상세, 블로그 글, 공공 5종(민원 안내·신청, 공지·게시판, 업무 현황판, 행사·공모 홍보, 설문·접수 양식) |
| [presets.ts](src/data/presets.ts) | 인터랙션 프리셋 3종(subtle·smooth·lively)과 모션 기본값(지속 시간·지연) |
| [a11y.ts](src/data/a11y.ts) | 웹 접근성(KWCAG 2.2·WCAG 2.2 AA) 공통 전제, 컴포넌트·인터랙션별 접근성 규칙, 공공 모드 제한 항목, KRDS 컴포넌트 대응표 |
| [designStyles.ts](src/data/designStyles.ts) | 디자인 스타일 목록과 불러오기. 본문(`.md`)은 고를 때만 불러오고, 웹/슬라이드 부분을 나눔 |

### `src/data/design-styles/` — 디자인 스타일 문서

| 파일 | 설명 |
|---|---|
| `*.md` (34개) | [frontend-slides](https://github.com/zarazhangrui/frontend-slides)의 디자인 스타일 문서 원본 (색·글꼴·간격·구성 규칙). `scripts/sync-design-styles.mjs`로 복사함 |
| [krds.md](src/data/design-styles/krds.md) | KRDS 공식 토큰으로 생성한 디자인 스타일 문서. `scripts/sync-krds.mjs`로 생성 |
| [index.json](src/data/design-styles/index.json) | 디자인 스타일 35종 목록과 메타데이터(이름, 한 줄 소개, 분위기, 어울리는 용도, 미리보기 색·글꼴) |
| [LICENSE.txt](src/data/design-styles/LICENSE.txt) | frontend-slides 디자인 스타일의 MIT 라이선스 원문 |

### `src/store/`

| 파일 | 설명 |
|---|---|
| [useDocStore.ts](src/store/useDocStore.ts) | zustand 전역 상태. 문서(섹션·영역·컴포넌트·인터랙션) 편집 동작 전부, 되돌리기/다시 실행(최대 80단계), 선택 상태, 템플릿 불러오기, `localStorage` 자동 저장·복원 |

### `src/types/`

| 파일 | 설명 |
|---|---|
| [spec.ts](src/types/spec.ts) | 문서 데이터 구조 타입 (기준폭, 단계, 레이아웃·컴포넌트·인터랙션 종류, 섹션·영역·컴포넌트, 그리드 좌표, 문서 정보) |

### `src/utils/`

| 파일 | 설명 |
|---|---|
| [grid.ts](src/utils/grid.ts) | 12열 그리드 계산. 데스크톱 배치에서 태블릿·모바일 배치 자동 생성, 영역 병합 가능 여부, 분할, 위치 검사 |
| [validation.ts](src/utils/validation.ts) | 출력 전 검증. 경고 4종류: 푸터 규칙(1개만, 맨 아래), 인터랙션 충돌·대상 오류, 접근성(라벨·대체 텍스트 누락 등), 화면 위에 뜨는 요소의 트리거 ID 누락 |
| [promptGenerator.ts](src/utils/promptGenerator.ts) | 문서를 설계 프롬프트 Markdown으로 변환 (전제, 접근성 기준, KRDS, 페이지 구조, 섹션 상세, 인터랙션 요약, 주의사항, 디자인 스타일). 생성 코드 접근성 점검 요청서도 만듦 |

### `src/__tests__/`

| 파일 | 설명 |
|---|---|
| [composer.test.ts](src/__tests__/composer.test.ts) | 핵심 명세 테스트 11개: 시작 템플릿, ID 규칙(순서 변경·삭제·이동), 레이아웃 분할·병합, 되돌리기, 기준폭별 배치, 컴포넌트·인터랙션 규칙, 프롬프트 출력, 디자인 스타일 로드 |
| [a11y-krds.test.ts](src/__tests__/a11y-krds.test.ts) | 접근성·KRDS 공공 모드 테스트 9개: 접근성 기준 포함, 규칙 누락 여부, 공공 모드 전환, 접근성 경고, KRDS 스타일·대응표, 공공 템플릿, 점검 요청서, 키보드 이동 규칙 |

## 라이선스 고지

`src/data/design-styles/`의 디자인 스타일 문서 34종은 [zarazhangrui/frontend-slides](https://github.com/zarazhangrui/frontend-slides) (MIT License, Copyright (c) 2025 Zara Zhang)에서 가져왔습니다. 원문 라이선스는 [LICENSE.txt](src/data/design-styles/LICENSE.txt)에 있습니다.
