# 프로필 그림

이 폴더의 그림은 모두 자동으로 만들어집니다. **직접 고치지 말고** 아래 원본을 고쳐 주세요.

| 폴더 | 내용 | 원본 |
|---|---|---|
| `projects/` | 프로젝트 장면. 파일 이름은 프로젝트의 `id` | [`projects.json`](../projects.json) |
| `sections/` | 구역을 잇는 새싹과 제목 | `.github/scripts/build-showcase.mjs` |
| `cards/` | 디자인 원칙, 기술 아이콘 | `.github/scripts/scenes.mjs`, `tech.mjs` |

그림마다 라이트(`-light`)와 다크(`-dark`)가 한 벌입니다. 계절 헤더, 문구, 정원, 연속 기여는 매일 바뀌므로 `output` 브랜치에 있습니다.

## 프로젝트 추가, 교체, 삭제

1. GitHub에서 [`projects.json`](../projects.json)을 열어 항목을 더하거나 고치거나 지웁니다. 적은 순서대로 나옵니다.
2. 저장할 때 **Create a new branch**를 고릅니다. 1분쯤 뒤 그림, README, "도구 세 가지"의 개수가 같은 브랜치에 자동으로 맞춰집니다.
3. PR에서 확인하고 병합합니다.

`main`에 바로 저장했다면 Actions 탭의 Showcase에서 **Run workflow**를 눌러야 반영됩니다.

| 항목 | 뜻 |
|---|---|
| `id` | 그림 파일 이름. 영문 소문자, 숫자, `-` |
| `name`, `line` | 이름과 한 줄 설명 |
| `platform`, `tech` | 그림 아래에 나오는 지원 환경과 기술 |
| `download` | 다운로드 주소. 없으면 줄을 지웁니다 |
| `scene` | 움직임의 종류(아래 표) |
| `items` | 장면 안에 들어갈 이름 |

| `scene` | 움직임 | `items` |
|---|---|---|
| `spring` | 상자가 튀어나왔다가 물러남 | 상자 이름 1~4개 |
| `morph` | 작은 버튼이 창으로 커짐 | 막대와 순서의 이름 2개 |
| `spread` | 쌓인 카드가 순서대로 펼쳐짐 | 카드 이름 2~4개. 카드 그림은 순서대로 글, 진행률, 오답, 연결 |

잘못 적으면 GitHub의 Actions 탭에 있는 Showcase 작업이 실패하고, 고칠 곳이 적혀 나옵니다. 그동안 프로필은 바뀌지 않습니다.
