// 프로필 헤더. 낮(라이트)과 밤(다크), 네 계절의 풍경이다.

import { falling, outline, skyDefs, tree } from "./scene.mjs";

const W = 1000;
const H = 320;

const STARS = [
  [70, 60, 1.6], [130, 128, 1.2], [205, 44, 2], [268, 96, 1.3], [342, 34, 1.5], [418, 62, 1.1], [505, 28, 1.8],
  [588, 58, 1.2], [655, 36, 1.6], [712, 104, 1.2], [905, 40, 1.4], [945, 118, 1.8], [745, 170, 1.3], [52, 178, 1.4],
  [245, 168, 1.1], [872, 176, 1.2],
];

const cloud = (cls, x, y, s) => `
  <g transform="translate(${x} ${y}) scale(${s})"><path class="cloud ${cls}" d="M12 40a18 18 0 0 1 4-35.5a28 28 0 0 1 50-6a22 22 0 0 1 34 14a14 14 0 0 1 2 27.5z"/></g>`;

function sky(mode, p) {
  if (mode === "light") {
    return `<circle cx="820" cy="88" r="38" fill="${p.orb}"/>${cloud("a", 110, 66, 1.15)}${cloud("b", 720, 112, 0.95)}${cloud("a", 560, 30, 0.6)}`;
  }
  const stars = STARS.map(([x, y, r], i) => `<circle class="star s${i % 4}" cx="${x}" cy="${y}" r="${r}"/>`).join("");
  return `${stars}
  <path d="M836 52a38 38 0 1 0 22 60a31 31 0 0 1-22-60z" fill="${p.orb}"/>${cloud("a", 96, 84, 0.9)}${cloud("b", 700, 130, 0.8)}`;
}

export function renderHeader(mode, season, p) {
  const fall = falling(W, H, season, p, 11);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t">
  <title id="t">안녕, 세상</title>
  ${skyDefs(W, H, p)}
  <style>
    .cloud { fill: ${p.cloud}; }
    .a { animation: drift 26s ease-in-out infinite alternate; }
    .b { animation: drift 34s ease-in-out infinite alternate-reverse; }
    .star { fill: ${p.title}; animation: twinkle 5s ease-in-out infinite; }
    .s1 { animation-delay: -1.3s; } .s2 { animation-delay: -2.6s; } .s3 { animation-delay: -3.8s; }
    @keyframes drift { from { transform: translateX(-24px); } to { transform: translateX(46px); } }
    @keyframes twinkle { 0%, 100% { opacity: .9; } 50% { opacity: .3; } }
    @media (prefers-reduced-motion: reduce) { .cloud, .star { animation: none; } }
    ${fall.css}
  </style>
  <g clip-path="url(#frame)">
  <rect width="${W}" height="${H}" fill="url(#sky)"/>
  ${sky(mode, p)}
  <path d="M0 236C140 186 270 196 410 230S720 262 1000 190V320H0z" fill="${p.hills[0]}"/>
  ${tree(168, 212, 0.62, season, p)}
  ${tree(912, 220, 0.7, season, p)}
  <path d="M0 262C180 292 330 226 520 240S830 286 1000 236V320H0z" fill="${p.hills[1]}"/>
  ${tree(78, 280, 1.08, season, p)}
  ${tree(846, 274, 0.95, season, p)}
  <path d="M0 296C210 256 380 294 580 284S860 268 1000 290V320H0z" fill="${p.hills[2]}"/>
  ${fall.svg}
  <g fill="${p.title}">${outline("안녕, 세상", W / 2, 172, 108).svg}</g>
  </g>
</svg>
`;
}
