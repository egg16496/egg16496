#!/usr/bin/env bash
# projects.json 을 고친 뒤 글자 도형, assets/ 그림, README 를 한 번에 다시 만든다.
# GitHub 에서는 Showcase 작업이 자동으로 실행한다. 필요한 것: Node 20 이상, Python 3, npm.
set -euo pipefail
cd "$(dirname "$0")/../.."
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

python3 -m venv "$work/venv"
"$work/venv/bin/pip" install --quiet fonttools==4.69.1 brotli==1.2.1
(cd "$work" && npm pack --silent @fontsource/jua@6.0.0 pretendard@1.3.9 >/dev/null)
mkdir "$work/jua" "$work/pretendard"
tar xzf "$work"/fontsource-jua-*.tgz -C "$work/jua" package/files
tar xzf "$work"/pretendard-*.tgz -C "$work/pretendard" package/dist/web/static/woff2

"$work/venv/bin/python" .github/scripts/glyphs.py "$work/jua/package/files" "$work/pretendard/package/dist/web/static/woff2"
node .github/scripts/build-showcase.mjs
