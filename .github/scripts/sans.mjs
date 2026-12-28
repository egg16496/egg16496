// 소개 장면이 함께 쓰는 색과 본문 글자(Pretendard). 제목은 헤더와 같은 Jua 로 scene.mjs 의 outline 을 쓴다.

import { readFileSync } from "node:fs";
import { cards } from "./palette.mjs";

const glyphs = JSON.parse(readFileSync(new URL("./glyphs-sans.json", import.meta.url), "utf8"));

// 카드 색은 통계·연속 기여 카드와 같고, petals 는 봄 정원의 꽃 색이다.
const mix = (mode, extra) => {
  const { bg, border, text, sub, accent } = cards[mode];
  return { surface: bg, line: border, text, muted: sub, accent, ...extra };
};
export const tokens = {
  light: mix("light", { title: "#2f5d50", raised: "#ffffff", hill: "#edf1e4", hill2: "#e2ead9", dot: "#c3d1c3", p0: "#f2a0b2", p1: "#f7d078", p2: "#b9a0dc", p3: "#8c9fe6" }),
  dark: mix("dark", { title: "#e8f1e6", raised: "#28403a", hill: "#192a26", hill2: "#1e322d", dot: "#48635a", p0: "#e596a8", p1: "#e8c46f", p2: "#ab97d2", p3: "#8494d6" }),
};
export const SPRING = "cubic-bezier(.34,1.4,.64,1)";
export const EASE = "cubic-bezier(.4,0,.2,1)";

const n = (v) => +v.toFixed(2);

export function measure(text, size, weight = "medium") {
  const tracking = weight === "bold" ? -2 : -1;
  return [...text].reduce((w, ch) => w + glyph(ch, weight)[0] + tracking, -tracking) * (size / 100);
}

function glyph(ch, weight) {
  const g = glyphs[weight][ch];
  if (!g) throw new Error(`glyphs-sans.json(${weight})에 '${ch}' 글자가 없습니다. build-showcase.sh 를 실행하세요.`);
  return g;
}

// 글자를 도형 하나로 그린다. align 은 start, middle, end.
export function text(value, x, y, size, { weight = "medium", align = "middle", fill = "var(--text)" } = {}) {
  const s = size / 100;
  const tracking = weight === "bold" ? -2 : -1;
  let at = 0;
  let body = "";
  for (const ch of value) {
    const [advance, d] = glyph(ch, weight);
    if (d) body += `<path transform="translate(${n(at)})" d="${d}"/>`;
    at += advance + tracking;
  }
  const shift = { start: 0, middle: (at - tracking) / 2, end: at - tracking }[align];
  return `<g transform="translate(${n(x - shift * s)} ${y}) scale(${n(s)})" fill="${fill}">${body}</g>`;
}

export const svg = ({ W, H, mode, title, css = "", body }) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t">
  <title id="t">${title.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</title>
  <style>
    svg { ${Object.entries(tokens[mode]).map(([k, v]) => `--${k}: ${v};`).join(" ")} }
    .o { transform-box: fill-box; transform-origin: center; }
    ${css}
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
  </style>
  ${body}
</svg>
`;
