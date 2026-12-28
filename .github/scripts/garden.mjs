// 기여 정원. 기여한 날마다 꽃 한 송이가 피고, 그날 기여가 많을수록 크게 핀다.
// 자리는 날짜 순서로 정해지므로 새 꽃이 피어도 먼저 핀 꽃은 움직이지 않는다.
// 계절이 바뀌면 같은 자리에서 그 계절의 꽃으로 바뀐다.

import { falling, n, random, skyDefs } from "./scene.mjs";

const W = 1000;
const H = 210;
const MAX_FLOWERS = 240; // 그림이 무거워지지 않도록 최근 것만 심는다.

const seedOf = (text) => [...text].reduce((h, ch) => Math.imul(h ^ ch.charCodeAt(0), 16777619), 2166136261);

// 후보 자리 여럿 중 이미 핀 꽃에서 가장 먼 곳을 고른다. 깊이(y) 차이는 가로보다 크게 친다.
export function plant(days) {
  const flowers = [];
  for (const [date, count] of days.filter(([, c]) => c > 0).slice(-MAX_FLOWERS)) {
    const r = random(seedOf(date));
    let best = null;
    for (let i = 0; i < 24; i++) {
      const x = 36 + r() * (W - 72);
      const y = 132 + r() * 62;
      const gap = Math.min(Infinity, ...flowers.map((f) => Math.hypot(f.x - x, (f.y - y) * 2.2)));
      if (!best || gap > best.gap) best = { x, y, gap };
    }
    flowers.push({
      date, count, x: best.x, y: best.y,
      kind: Math.floor(r() * 3), color: Math.floor(r() * 4), sway: Math.floor(r() * 4), flip: r() < 0.5 ? -1 : 1,
    });
  }
  return flowers;
}

const ring = (count, petal) =>
  Array.from({ length: count }, (_, i) => petal.replace("/>", ` transform="rotate(${n((360 / count) * i)})"/>`)).join("");
const head = (petals, color, core, r) =>
  `<g transform="translate(0 -44)"><g fill="${color}">${petals}</g><circle r="${r}" fill="${core}"/></g>`;

const daisy = (c, p) => head(ring(6, `<ellipse cy="-7" rx="4.2" ry="6.5"/>`), c, p.core, 4);
const tulip = (c) => `<path d="M-9-54q4 3 5 7q1-7 4-10q3 3 4 10q1-4 5-7q3 17-9 18q-12-1-9-18z" fill="${c}"/>`;
const cluster = (c) =>
  `<g fill="${c}"><circle cy="-54" r="4"/><circle cx="-5" cy="-47" r="4.5"/><circle cx="5" cy="-46" r="4.5"/><circle cy="-40" r="4.5"/></g>`;
const sunflower = (_, p) => head(ring(12, `<ellipse cy="-10" rx="2.8" ry="6"/>`), p.petals[0], p.trunk, 7);
const cosmos = (c, p) => head(ring(8, `<path d="M0-1L-3.8-12L-1.3-11L0-13L1.3-11L3.8-12z"/>`), c, p.petals[1], 3);
const camellia = (c, p) =>
  head(ring(5, `<circle cy="-6" r="6"/>`), c === p.petals[2] ? p.petals[0] : c, "#f2c65a", 3.6);
const snowdrop = (c, p) =>
  `<path d="M0-40q1-12 9-11" fill="none" stroke="${p.stem}" stroke-width="2"/><path d="M9-52q-7 6-5 15q4-1 5-5q1 4 5 5q2-9-5-15z" fill="${p.petals[2]}"/>`;

const KINDS = {
  spring: [daisy, tulip, cluster],
  summer: [sunflower, daisy, cluster],
  autumn: [cosmos, daisy, cluster],
  winter: [camellia, snowdrop, cluster],
};

function flower(f, season, p) {
  const s = (0.62 + ((f.y - 132) / 62) * 0.38) * (1 + Math.min(f.count - 1, 8) * 0.06);
  const bloom = KINDS[season][f.kind](p.petals[f.color], p);
  return `<g transform="translate(${n(f.x)} ${n(f.y)}) scale(${(s * f.flip).toFixed(2)} ${s.toFixed(2)})"><g class="w w${f.sway}"><path d="M0 0Q3-20 0-40" stroke="${p.stem}" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M1-14q11-2 13-12q-11 0-13 12z" fill="${p.leaf}"/>${bloom}</g></g>`;
}

function grass(p) {
  const r = random(7);
  return Array.from({ length: 70 }, () => {
    const x = n(r() * W);
    const y = n(128 + r() * 74);
    return `M${x} ${y}q-1-6-5-9M${x} ${y}q0-8 1-12M${x} ${y}q1-6 5-8`;
  }).join("");
}

function fireflies() {
  const r = random(21);
  return Array.from({ length: 14 }, (_, i) =>
    `<circle class="fly w${i % 4}" cx="${n(50 + r() * 900)}" cy="${n(40 + r() * 110)}" r="2.2"/>`).join("");
}

export function renderGarden(days, mode, season, p) {
  const flowers = plant(days).sort((a, b) => a.y - b.y);
  const fall = falling(W, H, season, p, 5);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t">
  <title id="t">기여한 날마다 한 송이씩 핀 꽃 ${flowers.length}송이</title>
  ${skyDefs(W, H, p)}
  <style>
    .w { animation: sway 5s ease-in-out infinite alternate; }
    .fly { fill: ${p.petals[0]}; animation: glow 6s ease-in-out infinite; }
    .w1 { animation-delay: -1.4s; } .w2 { animation-delay: -2.9s; } .w3 { animation-delay: -4.1s; }
    @keyframes sway { from { transform: rotate(-3deg); } to { transform: rotate(4deg); } }
    @keyframes glow { 0%, 100% { opacity: .15; transform: translate(0, 0); } 50% { opacity: .9; transform: translate(8px, -10px); } }
    @media (prefers-reduced-motion: reduce) { .w, .fly { animation: none; } }
    ${fall.css}
  </style>
  <g clip-path="url(#frame)">
  <rect width="${W}" height="${H}" fill="url(#sky)"/>
  <path d="M0 96C160 60 330 78 520 100S840 112 1000 72V210H0z" fill="${p.hills[0]}"/>
  <path d="M0 122C220 98 420 128 620 118S880 102 1000 124V210H0z" fill="${p.hills[1]}"/>
  <path d="${grass(p)}" stroke="${p.hills[2]}" stroke-width="2" fill="none" stroke-linecap="round"/>
  ${flowers.map((f) => flower(f, season, p)).join("\n  ")}
  ${fall.svg}
  ${mode === "dark" && season === "summer" ? fireflies() : ""}
  </g>
</svg>
`;
}
