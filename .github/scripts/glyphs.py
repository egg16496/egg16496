"""그림에 쓰는 글자를 윤곽선으로 바꿔 glyphs.json(Jua)과 glyphs-sans.json(Pretendard)을 만든다.

SVG 이미지 안에서는 웹 글꼴을 쓸 수 없어 글자를 미리 도형으로 바꿔 둔다.
projects.json, phrase.mjs, scenes.mjs, build-showcase.mjs 의 문구에 쓰인 글자만 담는다. 보통은 build-showcase.sh 가 대신 실행한다.

준비: pip install fonttools brotli
      npm pack @fontsource/jua, npm pack pretendard 로 받은 꾸러미를 푼다. (둘 다 SIL OFL 1.1)
사용: python3 .github/scripts/glyphs.py <jua 의 files 폴더> <pretendard 의 static/woff2 폴더>
"""
import json
import pathlib
import re
import sys

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

here = pathlib.Path(__file__).parent
projects = (here / "../../projects.json").read_text()
jua, pretendard = map(pathlib.Path, sys.argv[1:3])


def short(v):
    return f"{v:.1f}".rstrip("0").rstrip(".")


def convert(fonts, chars):
    glyphs = {}
    for ch in sorted(chars):
        font = next((f for f in fonts if ord(ch) in f.getBestCmap()), None)
        if font is None:
            sys.exit(f"글꼴에 없는 글자입니다: {ch}")
        name, glyph_set, scale = font.getBestCmap()[ord(ch)], font.getGlyphSet(), 100 / font["head"].unitsPerEm
        pen = SVGPathPen(glyph_set, ntos=short)
        glyph_set[name].draw(TransformPen(pen, (scale, 0, 0, -scale, 0, 0)))
        glyphs[ch] = [round(glyph_set[name].width * scale, 1), pen.getCommands()]
    return glyphs


def save(name, data):
    (here / name).write_text(json.dumps(data, ensure_ascii=False, indent=0) + "\n")


def hangul(*names):
    return set(re.findall(r"[가-힣 .,!?~]", "".join((here / n).read_text() for n in names)))


shown = {ch for p in json.loads(projects) for ch in p["name"] + p["line"] + "".join(p["items"])}
latin = {chr(c) for c in range(0x20, 0x7F)}
save("glyphs.json", convert(
    [TTFont(f) for f in sorted(jua.glob("*400-normal.woff2"))],
    hangul("phrase.mjs", "scenes.mjs", "build-showcase.mjs") | set("안녕, 세상") | {ch for p in json.loads(projects) for ch in p["name"]},
))
sans = hangul("scenes.mjs", "build-showcase.mjs") | latin | shown
save("glyphs-sans.json", {w: convert([TTFont(pretendard / f"Pretendard-{w.title()}.woff2")], sans) for w in ("bold", "medium")})
