// 소개 장면이 함께 쓰는 색과 글자. 색과 곡률은 포트폴리오 사이트(src/style.css)의 값과 맞춘다.

import { readFileSync } from "node:fs";

const glyphs = JSON.parse(readFileSync(new URL("./glyphs-sans.json", import.meta.url), "utf8"));

export const tokens = {
  light: { surface: "#f5f5f7", raised: "#ffffff", text: "#1d1d1f", muted: "#6e6e73", line: "#d2d2d7", accent: "#0066cc", soft: "#e3eefa" },
  dark: { surface: "#161618", raised: "#232326", text: "#f5f5f7", muted: "#98989d", line: "#3a3a3d", accent: "#4da3ff", soft: "#1d3147" },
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
  if (!g) throw new Error(`glyphs-sans.json(${weight})에 '${ch}' 글자가 없습니다. glyphs.py 를 다시 실행하세요.`);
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
  <title id="t">${title}</title>
  <style>
    svg { ${Object.entries(tokens[mode]).map(([k, v]) => `--${k}: ${v};`).join(" ")} }
    .o { transform-box: fill-box; transform-origin: center; }
    ${css}
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
  </style>
  ${body}
</svg>
`;
