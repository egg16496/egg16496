"""그림에 쓰는 글자를 윤곽선으로 바꿔 glyphs.json(Jua)과 glyphs-sans.json(Pretendard)을 만든다.

SVG 이미지 안에서는 웹 글꼴을 쓸 수 없어 글자를 미리 도형으로 바꿔 둔다.
phrase.mjs, showcase.mjs, streak-card.mjs 의 문구에 새 글자를 쓰면 이 파일을 다시 실행해야 한다.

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
jua, pretendard = map(pathlib.Path, sys.argv[1:3])


def short(v):
    return f"{v:.1f}".rstrip("0").rstrip(".")


def convert(fonts, chars):
    glyphs = {}
    for ch in sorted(chars):
        font = next(f for f in fonts if ord(ch) in f.getBestCmap())
        name, glyph_set, scale = font.getBestCmap()[ord(ch)], font.getGlyphSet(), 100 / font["head"].unitsPerEm
        pen = SVGPathPen(glyph_set, ntos=short)
        glyph_set[name].draw(TransformPen(pen, (scale, 0, 0, -scale, 0, 0)))
        glyphs[ch] = [round(glyph_set[name].width * scale, 1), pen.getCommands()]
    return glyphs


def save(name, data):
    (here / name).write_text(json.dumps(data, ensure_ascii=False, indent=0) + "\n")


def hangul(*names):
    return set(re.findall(r"[가-힣 .,!?~]", "".join((here / n).read_text() for n in names)))


save("glyphs.json", convert([TTFont(f) for f in sorted(jua.glob("*400-normal.woff2"))], hangul("phrase.mjs") | set("안녕, 세상")))

latin = {chr(c) for c in range(0x20, 0x7F)}
sans = hangul("showcase.mjs", "streak-card.mjs") | latin
save("glyphs-sans.json", {w: convert([TTFont(pretendard / f"Pretendard-{w.title()}.woff2")], sans) for w in ("bold", "medium")})
