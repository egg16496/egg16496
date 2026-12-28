"""그림에 쓰는 글자를 윤곽선으로 바꿔 glyphs.json 을 만든다.

SVG 이미지 안에서는 웹 글꼴을 쓸 수 없어 글자를 미리 도형으로 바꿔 둔다.
phrase.mjs 의 문구에 새 글자를 쓰면 이 파일을 다시 실행해야 한다.

준비: pip install fonttools brotli
      npm pack @fontsource/jua 로 받은 꾸러미를 풀어 files 폴더 경로를 넘긴다. (Jua, SIL OFL 1.1)
사용: python3 .github/scripts/glyphs.py <files 폴더>
"""
import json
import pathlib
import re
import sys

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

here = pathlib.Path(__file__).parent
source = (here / "phrase.mjs").read_text() + "안녕, 세상"
chars = sorted(set(re.findall(r"[가-힣 .,!?~]", source)))
fonts = [TTFont(f) for f in sorted(pathlib.Path(sys.argv[1]).glob("*400-normal.woff2"))]


def short(v):
    return f"{v:.1f}".rstrip("0").rstrip(".")


glyphs = {}
for ch in chars:
    font = next(f for f in fonts if ord(ch) in f.getBestCmap())
    name, glyph_set, scale = font.getBestCmap()[ord(ch)], font.getGlyphSet(), 100 / font["head"].unitsPerEm
    pen = SVGPathPen(glyph_set, ntos=short)
    glyph_set[name].draw(TransformPen(pen, (scale, 0, 0, -scale, 0, 0)))
    glyphs[ch] = [round(glyph_set[name].width * scale, 1), pen.getCommands()]
(here / "glyphs.json").write_text(json.dumps(glyphs, ensure_ascii=False, indent=0) + "\n")
print(len(glyphs), "글자")
