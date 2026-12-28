// 헤더, 정원, 문구가 함께 쓰는 조각: 난수, 글자 윤곽선, 나무, 흩날리는 꽃잎·낙엽·눈.

import { readFileSync } from "node:fs";

const glyphs = JSON.parse(readFileSync(new URL("./glyphs.json", import.meta.url), "utf8"));

export const n = (v) => +v.toFixed(1);

export function random(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 글자를 가운데 정렬한 도형으로 바꾼다. edges 는 글자마다 오른쪽 끝의 x 좌표다.
export function outline(text, centerX, baseline, size) {
  const s = size / 100;
  const chars = [...text].map((ch) => {
    if (!glyphs[ch]) throw new Error(`glyphs.json 에 '${ch}' 글자가 없습니다. build-showcase.sh 를 실행하세요.`);
    return glyphs[ch];
  });
  const width = chars.reduce((w, [advance]) => w + advance * s, 0);
  let x = centerX - width / 2;
  const start = x;
  const edges = [];
  let svg = "";
  for (const [advance, d] of chars) {
    if (d) svg += `<path transform="translate(${n(x)} ${baseline}) scale(${n(s * 1000) / 1000})" d="${d}"/>`;
    x += advance * s;
    edges.push(n(x));
  }
  return { svg, start: n(start), width: n(width), edges };
}

export function tree(x, y, s, season, p) {
  const trunk = `<path d="M-5 0Q-2-30-3-52L3-52Q3-28 6 0z" fill="${p.trunk}"/>`;
  const at = `<g transform="translate(${x} ${y}) scale(${s})">`;
  if (season === "winter") {
    return `${at}${trunk}<g fill="none" stroke="${p.trunk}" stroke-width="3.6" stroke-linecap="round"><path d="M0-48Q-2-70-4-92M-1-52Q-14-64-24-82M1-54Q12-66 24-78M-12-64Q-22-66-32-66M12-66Q14-78 14-90"/></g><g fill="none" stroke="${p.crown[0]}" stroke-width="3" stroke-linecap="round"><path d="M-7-59Q-15-68-24-85M6-61Q14-70 24-81M-16-67Q-24-69-32-69M-5-80L-6-94"/></g></g>`;
  }
  return `${at}${trunk}<g fill="${p.crown[0]}"><circle cx="-20" cy="-60" r="19"/><circle cx="20" cy="-58" r="20"/><circle cx="0" cy="-78" r="26"/></g><g fill="${p.crown[1]}"><circle cx="-14" cy="-72" r="11"/><circle cx="8" cy="-86" r="13"/><circle cx="22" cy="-66" r="9"/></g></g>`;
}

const SHAPES = {
  spring: [26, 9, () => `<path d="M0-4.5q5 3 0 9q-5-6 0-9z"/>`],
  autumn: [22, 10, () => `<path d="M0-7q7 5 0 14q-7-9 0-14z"/>`],
  winter: [90, 12, (r) => `<circle r="${n(1.6 + r() * 2)}"/>`],
};

// 화면 위에서 아래로 끝없이 지나간다. 움직임을 줄인 환경에서는 제자리에 멈춰 보인다.
export function falling(W, H, season, p, seed) {
  if (!SHAPES[season]) return { css: "", svg: "" };
  const [count, seconds, shape] = SHAPES[season];
  const r = random(seed);
  const svg = Array.from({ length: count }, () => {
    const time = n(seconds * (0.8 + r() * 0.7) * (H / 210));
    const place = `translate(${n(r() * W)} ${n(r() * H)})`;
    const turn = `rotate(${n(r() * 360)})`;
    return `<g transform="${place}"><g class="fall" style="animation-duration:${time}s;animation-delay:-${n(r() * time)}s"><g transform="${turn}">${shape(r)}</g></g></g>`;
  }).join("");
  const drift = season === "winter" ? 14 : 60;
  return {
    css: `.fall { animation: fall linear infinite; }
    @keyframes fall { from { transform: translate(-${drift}px, -${H}px); } to { transform: translate(${drift}px, ${H}px); } }
    @media (prefers-reduced-motion: reduce) { .fall { animation: none; } }`,
    svg: `<g fill="${p.fall}" opacity=".9">${svg}</g>`,
  };
}

export const skyDefs = (W, H, p) => `<defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.sky[0]}"/><stop offset="1" stop-color="${p.sky[1]}"/></linearGradient>
    <clipPath id="frame"><rect width="${W}" height="${H}" rx="20"/></clipPath>
  </defs>`;
