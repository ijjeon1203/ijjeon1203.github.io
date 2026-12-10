# JJunney's Blog

Hugo(Extended) 로 만든 개인 사이트 — `https://ijjeon1203.github.io/`

## 구성

| 경로 | 설명 |
| --- | --- |
| `content/` | 글 사본. 공개할 글만 발행 도구가 원본에서 복사해 넣는다 — 여기서 직접 고치지 않는다 |
| `pages/` | 사이트 자체 페이지(검색 등). `config.toml` 이 `content/` 와 함께 마운트한다 |
| `layouts/` | 화면 템플릿 (`baseof` · `index` · `list` · `single` · `terms` · `search` · `404`) |
| `static/` | 그대로 복사되는 파일 — 스타일 `css/site.css`, 그림 `images/` |
| `archetypes/` | `hugo new` 기본 양식 |
| `.github/workflows/hugo.yml` | 빌드·검색 색인·배포 |

## 미리 보기

```bash
hugo server -D --port 1313 --disableFastRender
```

검색(`/search/`)은 배포 때 만드는 색인을 쓰므로 로컬 서버에서는 「검색 색인이 없습니다」가 보인다. 로컬에서 시험하려면:

```bash
hugo --minify && npx -y pagefind@1.3.0 --site public && python3 -m http.server -d public 8000
```

## 배포

`master` 에 push 하면 GitHub Actions 가 Hugo 빌드 → Pagefind 색인 → GitHub Pages 배포를 한다.
빌드 결과(`public/`)는 커밋하지 않는다. 저장소 Settings → Pages → Source 는 「GitHub Actions」.
