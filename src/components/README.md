# src/components

화면을 이루는 React 컴포넌트입니다.

| 파일 | 설명 |
|---|---|
| `TopBar.tsx` | 상단 바. 새로 만들기, 문서 제목, 공공 모드, 되돌리기/다시 실행, ①②③ 단계, 기준폭 전환, 프롬프트 출력 |
| `LeftSidebar.tsx` | 왼쪽 사이드바. 레이아웃·컴포넌트·인터랙션 목록과 미리보기 카드 |
| `StructureTree.tsx` | 구조 목록(섹션 → 영역 → 컴포넌트). 키보드·화면낭독기로 요소를 고르는 길 |
| `Canvas.tsx` | 가운데 캔버스. 현재 기준폭으로 섹션을 세로로 쌓아 보여 줌 |
| `SectionCanvasCard.tsx` | 캔버스의 섹션 하나. 12열 그리드 배치·크기 조절, 우클릭 메뉴, 다중 선택·병합 |
| `RightInspector.tsx` | 오른쪽 속성 패널. 선택한 문서·섹션·영역·컴포넌트의 편집 항목 |
| `InteractionListEditor.tsx` | 붙인 인터랙션 목록 편집 (트리거, 대상 ID, 옵션, 프리셋) |
| `TemplateModal.tsx` | 시작 템플릿 선택 대화상자 |
| `ExportModal.tsx` | 프롬프트 출력 대화상자. 경고, 디자인 스타일, 미리보기·복사·다운로드, 점검 요청서 |
| `DesignStylePicker.tsx` | 디자인 스타일 드롭다운 (색 견본·글꼴 미리보기) |
| `ItemPreview.tsx` | 팔레트 항목(레이아웃 8·컴포넌트 51·인터랙션 42)의 작은 움직이는 미리보기 그림 |
| `itemPreview.css` | `ItemPreview`의 애니메이션(keyframes) |
| `IdBadge.tsx` | 요소 고유 ID 배지. 캔버스에서는 영역을 끌어 옮기는 손잡이 |

각 파일 맨 위 주석과 GitHub 파일 목록에도 같은 설명이 있습니다.
