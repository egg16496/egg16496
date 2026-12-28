// 헤더 아래에서 타이핑되듯 번갈아 나오는 문구. 마지막 줄은 계절에 따라 바뀐다.
// 새 글자를 쓰면 build-showcase.sh 로 글자 도형을 다시 만든다.

import { n, outline } from "./scene.mjs";

const LINES = ["반갑습니다.", "그대의 코드는 그대의 지식보다 더 많은 지혜를 품고 있다."];
const SEASON_LINES = {
  spring: "벚꽃이 흩날리는 정원입니다.",
  summer: "해바라기가 한창인 정원입니다.",
  autumn: "단풍이 물드는 정원입니다.",
  winter: "눈이 소복이 쌓인 정원입니다.",
};

const W = 1000;
const H = 70;
const TYPE = 0.1; // 글자당 초
const ERASE = 0.035;
const HOLD = 3;
const GAP = 0.5;

export function renderPhrase(season, p) {
  const lines = [...LINES, SEASON_LINES[season]].map((text) => ({ text, ...outline(text, W / 2, 48, 38) }));
  let clock = 0;
  for (const line of lines) {
    // [시각, 보이는 오른쪽 끝] 목록. 한 글자씩 늘어났다가 빠르게 지워진다.
    line.steps = [[clock, line.start]];
    for (const edge of line.edges) line.steps.push([(clock += TYPE), edge]);
    clock += HOLD;
    for (const edge of [line.start, ...line.edges.slice(0, -1)].reverse()) line.steps.push([(clock += ERASE), edge]);
    line.end = clock += GAP;
  }
  const total = clock;
  const animate = (name, steps) => {
    const all = steps[0][0] === 0 ? steps : [[0, steps[0][1]], ...steps];
    return `<animate attributeName="${name}" calcMode="discrete" dur="${n(total)}s" repeatCount="indefinite" keyTimes="${all.map(([t]) => (t / total).toFixed(4)).join(";")}" values="${all.map(([, v]) => v).join(";")}"/>`;
  };
  const clips = lines.map((l, i) =>
    `<clipPath id="c${i}"><rect x="${l.start}" y="0" width="0" height="${H}">${animate("width", l.steps.map(([t, x]) => [t, n(x - l.start)]))}</rect></clipPath>`).join("");
  const caret = animate("x", lines.flatMap((l) => l.steps).map(([t, x]) => [t, n(x + 3)]));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t">
  <title id="t">${lines.map((l) => l.text).join(" ")}</title>
  <defs>${clips}${lines.map((l, i) => `<g id="l${i}">${l.svg}</g>`).join("")}</defs>
  <style>
    .still { display: none; }
    .caret { animation: blink 1s steps(1) infinite; }
    @keyframes blink { 50% { opacity: 0; } }
    @media (prefers-reduced-motion: reduce) { .still { display: inline; } .typing { display: none; } }
  </style>
  <g fill="${p.title}">
  <g class="typing">${lines.map((l, i) => `<g clip-path="url(#c${i})"><use href="#l${i}"/></g>`).join("\n  ")}
  <rect class="caret" x="${n(lines[0].start + 3)}" y="16" width="3" height="38" rx="1.5">${caret}</rect></g>
  <g class="still"><use href="#l1"/></g>
  </g>
</svg>
`;
}
