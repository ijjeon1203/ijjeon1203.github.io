# CLAUDE.md

이 문서는 Claude Code와 Codex가 함께 따르는 저장소 작업 지침이다. Codex는 `AGENTS.md`를 입구로 이 파일을 실제로 읽는다.

## 개요

Hugo(Extended)로 만든 개인 사이트 "JJunney's Blog" (리눅스 · 임베디드 · MLOps · Python 공부 기록).
GitHub Pages 사용자 사이트(`https://ijjeon1203.github.io/`)이고, `master` push 때 GitHub Actions 가 빌드·배포한다.
글·커밋 메시지·주석은 모두 한국어로 작성한다. 이 저장소는 공개 저장소다 — 개인 정보·비공개 경로를 적지 않는다.
설계 문서·티켓은 이 저장소 밖(작성자의 비공개 문서 저장소)에서 관리한다.

## 명령어

```bash
hugo server -D --port 1313 --disableFastRender   # 로컬 미리보기 (.claude/launch.json의 "hugo" 설정과 동일)
hugo --minify                                     # public/ 에 빌드 (커밋하지 않는다)
npx -y pagefind@1.3.0 --site public               # 검색 색인 (Actions 와 같은 버전)
```

테스트·린트 도구는 없다. 변경 확인은 `hugo` 빌드가 에러 없이 끝나는지와 로컬 서버 화면으로 한다.

## 배포 방식 (중요)

- `.github/workflows/hugo.yml`: `master` push → Hugo 0.166.0 빌드 → Pagefind 색인 → Pages 배포. 저장소 Settings → Pages → Source 는 「GitHub Actions」.
- 빌드 산출물(`public/`, 루트 HTML)은 커밋하지 않는다. 화면은 `layouts/`·`static/` 을 고치고 push 한다.
- 과거 커밋은 고치지 않고 강제 push 하지 않는다.
- 2026-12 이전에는 손으로 빌드해 루트에 복사·커밋했다. 그 산출물과 ananke 테마는 삭제했다.

## 아키텍처

### 테마와 레이아웃
- 테마는 쓰지 않는다. 화면은 모두 `layouts/` 의 커스텀 템플릿이다 (`baseof`, `index`, `list`, `single`, `terms`, `search`, `404`).
- 스타일은 Hugo 파이프라인 없이 `static/css/site.css` 한 파일(블랙 & 레드 테마)이며 `baseof.html`에서 직접 링크한다. 폰트는 CDN(Pretendard, JetBrains Mono).
- 코드 하이라이트 스타일은 `config.toml`의 `markup.highlight.style = "github-dark"`.
- 검색은 Pagefind: 머리 줄 돋보기 → `/search/`(`layouts/_default/search.html`, 페이지 원본 `pages/search.md`). 색인 범위는 `single.html` 의 `data-pagefind-body`(글 본문·제목) — 경로·날짜·목차·이전/다음은 `data-pagefind-ignore`.

### 콘텐츠 규칙
- `content/` 는 **발행 사본**이다. 작성자가 원본 폴더에서 `publish: true` 글만 발행 도구로 복사해 넣는다 — 여기서 직접 고치지 않는다(다음 발행 때 덮어쓴다). 지금은 비어 있을 수 있다.
- 사이트 자체 페이지(검색 등)는 `pages/` 에 둔다. `config.toml` `[module.mounts]` 가 `content/` 와 `pages/` 를 함께 content 로 마운트한다.
- `content/` 아래 최상위 디렉토리가 곧 섹션이다. 상단 메뉴(`partials/site-header.html`)와 홈의 섹션 카드는 `site.Sections`에서 **자동 생성**되므로 메뉴 설정이 따로 없다. 섹션 URL은 소문자로 변환된다.
- front matter 가 없는 글도 그린다:
  - 제목: `partials/func/title.html`이 `.Title`이 비어 있으면 파일명(`ContentBaseName`)을 쓴다. 템플릿에서 제목을 출력할 때는 `.Title` 대신 항상 `partial "func/title.html" .`을 사용한다.
  - 날짜: `date` 가 없으면 git 커밋 날짜(`enableGitInfo = true`). 사본은 발행 시점 커밋 날짜가 되므로 원본 frontmatter 에 `date` 를 적는다.
- `developer.md`, `tennis.md`, `book.md`, `movie.md`는 홈의 "Life" 칩으로 `layouts/index.html`에 이름이 들어 있다(없으면 칩이 안 보인다).
- `content/_index.md`가 `draft: true`면 홈 페이지가 빌드에서 빠진다(과거에 실제로 발생).
- 홈 히어로는 격언과 출처가 두 열 전체를 쓰고, 그 아래 버튼·통계와 이미지가 놓인다. GitHub 저장소 카드는 출력하지 않는다.
- 푸터는 저작권 한 줄만 표시하고, RSS 출력은 `config.toml`의 `disableKinds`로 끈다.
