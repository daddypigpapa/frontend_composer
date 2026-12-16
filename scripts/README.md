# scripts

디자인 스타일 데이터를 원본에서 가져와 `src/data/design-styles/`를 갱신하는 Node 스크립트입니다. 앱 실행에는 필요 없고, 원본이 바뀌었을 때만 실행합니다.

| 파일 | 실행 | 설명 |
|---|---|---|
| `sync-design-styles.mjs` | `npm run sync:styles [-- <경로>]` | frontend-slides(MIT)의 디자인 스타일 34종 `design.md`를 복사하고, 미리보기용 색·글꼴을 `index.json`에 붙입니다. 기본 원본 경로는 `~/.claude/skills/frontend-slides/bold-template-pack` |
| `sync-krds.mjs` | `npm run sync:krds [-- <경로 또는 URL>]` | KRDS 공식 저장소의 `krds_tokens.css`를 읽어 `krds.md`를 만듭니다. 값을 손으로 옮기지 않으므로 KRDS가 개정되면 다시 실행만 하면 됩니다 |

각 파일 맨 위 주석과 GitHub 파일 목록에도 같은 설명이 있습니다.
