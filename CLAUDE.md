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
- `content/` 에는 두 종류의 글이 있다.
  - **발행 사본** — frontmatter `publish: true`. 작성자가 원본 폴더에서 발행 도구로 복사해 넣는다 — 여기서 직접 고치지 않는다(다음 발행 때 덮어쓴다).
  - **사이트에서 직접 쓴 글** — frontmatter `origin: github.io`(`publish` 없음). 원본 폴더 없이 이 저장소에서 쓰고 고친다. 발행 도구는 이 글을 지우지 않는다. 새 글을 직접 쓸 때는 `title`·`date`·`origin: github.io` 를 적는다(예: `content/코딩테스트/`, `content/지게차운전기능사/`).
- 사이트 자체 페이지(검색 등)는 `pages/` 에 둔다. `config.toml` `[module.mounts]` 가 `content/` 와 `pages/` 를 함께 content 로 마운트한다.
- `content/` 아래 최상위 디렉토리가 곧 섹션이다. 상단 메뉴(`partials/site-header.html`)와 홈의 섹션 카드는 `site.Sections`에서 **자동 생성**되므로 메뉴 설정이 따로 없다. 섹션 URL은 소문자로 변환된다.
- front matter 가 없는 글도 그린다:
  - 제목: `partials/func/title.html`이 `.Title`이 비어 있으면 파일명(`ContentBaseName`)을 쓴다. 템플릿에서 제목을 출력할 때는 `.Title` 대신 항상 `partial "func/title.html" .`을 사용한다.
  - 날짜: `date` 가 없으면 git 커밋 날짜(`enableGitInfo = true`). 사본은 발행 시점 커밋 날짜가 되므로 원본 frontmatter 에 `date` 를 적는다.
- `developer.md`, `tennis.md`, `book.md`, `movie.md`는 홈의 "Life" 칩으로 `layouts/index.html`에 이름이 들어 있다(없으면 칩이 안 보인다).
- `content/_index.md`가 `draft: true`면 홈 페이지가 빌드에서 빠진다(과거에 실제로 발생).
- 홈 히어로는 격언 2개를 위아래로 쌓아 두 열 전체에 두고, 그 아래 버튼·통계와 이미지가 놓인다. 격언 하나와 출처는 묶음(`.hero-quote`)이고 출처는 격언 바로 아래 왼쪽에 놓인다. 첫 격언만 `h1`이다. GitHub 저장소 카드는 출력하지 않는다.
- 푸터는 저작권 한 줄만 표시하고, RSS 출력은 `config.toml`의 `disableKinds`로 끈다.

### 섹션 트리
- 섹션 목록과 일반 글 화면은 `partials/section-tree.html`과 재귀 `section-tree-node.html`로 탐색 트리를 그린다. 홈·검색·태그·404에는 넣지 않는다.
- 섹션은 제목순, 글은 날짜 내림차순이며 현재 경로만 처음 펼친다. 트리 전체는 Pagefind 색인에서 제외한다.
- `static/js/section-tree.js`는 패널 표시와 사용자가 접은 경로를 기억한다. 폭 기준은 CSS의 `--tree-narrow`를 읽는다. 960px 미만은 겹치는 패널로 항상 닫혀 시작하고, JS가 없으면 본문 앞에 트리를 표시한다.
- 오른쪽 목차는 1200px 이상에서만 표시한다.

### 홈 Now 일정

- 홈 `03 Now`는 `layouts/partials/now-board.html`이 공개용 `data/schedule.yaml`을 읽어 그린다. 이 파일도 공개되므로 사이트에 공개할 제목과 일정 필드만 적는다.
- 사람이 파일을 직접 고친 뒤 push하면 Actions가 다시 빌드한다. 최초 내용은 `tasks: []`이며, 파일이 없거나 유효한 항목이 없으면 `공개한 일정이 없습니다`를 표시한다.
- 최상위 `updated: 'YYYY-MM-DD'`는 발행 기준일이다. 편집할 때 갱신하며 없으면 발행 기준 표시를 생략한다. `tasks` 항목은 필수 `title`, `status`(`todo`·`progress`·`done`)와 선택 `due`, `completed`, `done`, `total`만 쓴다. 날짜는 따옴표로 감싼 `'YYYY-MM-DD'` 문자열로 적고, 체크 진행은 `done`과 `total`을 함께 적는다(0도 표시).
- TODO·PROGRESS는 마감 가까운 순, 마감 없으면 뒤로 보인다. DONE은 완료일 최근순 5개와 완료 날짜를 표시한다. 제목이 없거나 지원하지 않는 status인 항목은 무시한다.
- `config.toml`의 `timeZone = "Asia/Seoul"`을 사용한다. D-n·D+n·D-Day는 서울 날짜의 자정끼리 비교한 빌드 날짜 기준이며 방문할 때 갱신되지 않는다. 날짜 표시를 갱신하려면 다시 빌드한다(수동 Actions 실행 또는 push).
