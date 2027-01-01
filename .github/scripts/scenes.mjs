// 소개 구역의 그림. 프로젝트 장면 틀 네 가지(spring, morph, spread, refine), 디자인 원칙, 구역을 잇는 새싹이다.
// 프로젝트 내용은 여기가 아니라 저장소 맨 위의 projects.json 에서 고친다.
// 짧게 움직이고 오래 쉬며, 움직임을 줄인 환경에서는 다 펼쳐진 모습으로 멈춘다.

import { EASE, SPRING, measure, svg, text } from "./sans.mjs";
import { outline } from "./scene.mjs";

const W = 1000;
const muted = { fill: "var(--muted)" };
const bold = { weight: "bold" };
// 글이 길면 자리에 맞게 줄인다.
const fit = (size, width, max) => (width > max ? Math.floor((size * max) / width) : size);
const label = (value, x, y, size, max, options) => text(value, x, y, fit(size, measure(value, size), max), options);
const jua = (value, y, size) => `<g fill="var(--title)">${outline(value, 500, y, fit(size, outline(value, 500, y, size).width, 880)).svg}</g>`;

// 헤더와 같은 곡률의 카드. 아래쪽 언덕이 헤더와 정원의 풍경을 이어받는다.
const panel = (H) => `<clipPath id="frame"><rect width="${W}" height="${H}" rx="20"/></clipPath><g clip-path="url(#frame)"><rect width="${W}" height="${H}" fill="var(--surface)"/>
  <path transform="translate(0 ${H - 320})" d="M0 156C140 106 270 116 410 150S720 182 1000 110V320H0z" fill="var(--hill)"/><path transform="translate(0 ${H - 320})" d="M0 236C180 266 330 200 520 214S830 260 1000 210V320H0z" fill="var(--hill2)"/></g>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="19" fill="none" stroke="var(--line)" stroke-width="2"/>`;

// 장면 아래 한 줄: 원칙 이름과 설명.
function principle(name, line, y) {
  const gap = 20;
  const left = 500 - (measure(name, 30, "bold") + gap + measure(line, 30)) / 2;
  return text(name, left, y, 30, { weight: "bold", align: "start", fill: "var(--accent)" })
    + text(line, left + measure(name, 30, "bold") + gap, y, 30, { align: "start", fill: "var(--muted)" });
}
const heading = (name, line) => `${jua(name, 112, 68)}${label(line, 500, 172, 35, 880, muted)}`;
const titleOf = ({ name, line, items }) => `${name}. ${line}. ${items.join(", ")}.`;

// 구역 사이의 새싹. 씨앗에서 줄기와 잎이 자라며 다음 구역의 제목을 연다.
export function stem(mode, title, line, petal) {
  const H = line ? 270 : 214;
  return svg({
    W, H, mode, title: [title, line].filter(Boolean).join(" "),
    css: `.grow { stroke-dasharray: 1 1.2; animation: grow 1.1s .25s ${EASE} backwards; }
    .leaf { animation: leaf .7s ${SPRING} backwards; }
    .l { transform-box: fill-box; transform-origin: 100% 100%; } .r { transform-box: fill-box; transform-origin: 0 100%; }
    @keyframes grow { from { stroke-dashoffset: 1.1; } }
    @keyframes leaf { from { transform: scale(0); } }`,
    body: `<path class="grow" pathLength="1" d="M500 104Q492 46 500 6" fill="none" stroke="var(--accent)" stroke-width="5" stroke-linecap="round"/>
  <path class="leaf l" style="animation-delay:.75s" d="M496 62q-34 0-42-32q36-2 42 32z" fill="var(--accent)" opacity=".8"/>
  <path class="leaf r" style="animation-delay:.6s" d="M498 82q30 0 38-28q-34-2-38 28z" fill="var(--accent)" opacity=".8"/>
  <circle class="leaf o" style="animation-delay:0s" cx="500" cy="108" r="10" fill="var(--${petal})"/>
  ${jua(title, 192, 62)}${line ? text(line, 500, 248, 34, muted) : ""}`,
  });
}

// 상자가 튀어나왔다가 물러난다. items: 상자 이름 1~4개.
function spring(project, mode) {
  const H = 726;
  const { items } = project;
  const icons = [5, 3, 4, 5];
  const rows = Math.ceil(items.length / 2);
  const box = (name, i) => {
    const alone = i === items.length - 1 && i % 2 === 0;
    const x = alone ? 356 : 206 + (i % 2) * 300;
    const y = (rows === 1 ? 332 : 262) + Math.floor(i / 2) * 140;
    return `<g class="o pop" style="animation-delay:${i * 0.07}s">
    <rect x="${x}" y="${y}" width="288" height="126" rx="18" fill="var(--surface)"/>
    ${label(name, x + 22, y + 40, 25, 244, { align: "start" })}
    ${Array.from({ length: icons[i] }, (_, k) => `<rect x="${x + 22 + k * 50}" y="${y + 64}" width="38" height="38" rx="10" fill="${k === 0 ? `var(--p${i})` : "var(--dot)"}"/>`).join("")}
  </g>`;
  };
  return svg({
    W, H, mode, title: titleOf(project),
    css: `.pop { animation: pop 10s infinite backwards; }
    .key { animation: key 10s infinite; }
    @keyframes pop {
      0%, 9% { opacity: 0; transform: translateY(26px) scale(.7); animation-timing-function: ${SPRING}; }
      16%, 74% { opacity: 1; transform: none; animation-timing-function: ${EASE}; }
      78%, 100% { opacity: 0; transform: scale(.94); }
    }
    @keyframes key { 0%, 5%, 11%, 69%, 75%, 100% { transform: none; } 8%, 72% { transform: translateY(5px) scale(.94); } }`,
    body: `${panel(H)}
  ${heading(project.name, project.line)}
  <rect x="180" y="226" width="640" height="332" rx="30" fill="var(--raised)"/>
  ${items.map(box).join("\n  ")}
  <g class="o key"><rect x="452" y="584" width="44" height="40" rx="11" fill="var(--raised)" stroke="var(--line)" stroke-width="2"/><rect x="504" y="584" width="44" height="40" rx="11" fill="var(--raised)" stroke="var(--line)" stroke-width="2"/><path d="M468 610l6-10 6 10M520 604h12" fill="none" stroke="var(--muted)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>
  ${principle("스프링", "부르면 튀어나오고, 끝나면 조용히 물러납니다", 682)}`,
  });
}

// 작은 버튼이 창으로 커진다. items: 막대로 보여 줄 값, 순서로 보여 줄 값의 이름 2개.
function morph(project, mode) {
  const [amount, order] = project.items;
  const H = 706;
  const open = "x: 530px; y: 262px; width: 262px; height: 250px; rx: 28px;";
  const shut = "x: 720px; y: 440px; width: 72px; height: 72px; rx: 36px;";
  const bar = (y, w, delay) => `<rect x="556" y="${y}" width="210" height="14" rx="7" fill="var(--line)"/><rect class="bar" style="animation-delay:${delay}s" x="556" y="${y}" width="${w}" height="14" rx="7" fill="var(--accent)"/>`;
  return svg({
    W, H, mode, title: titleOf(project),
    css: `.win { ${open} animation: win 10s infinite; }
    .in { animation: in 10s infinite; }
    .dot { opacity: 0; animation: dot 10s infinite; }
    .bar { transform-box: fill-box; transform-origin: left; animation: bar 10s infinite backwards; }
    @keyframes win { 0%, 10% { ${shut} animation-timing-function: ${SPRING}; } 17%, 76% { ${open} animation-timing-function: ${EASE}; } 81%, 100% { ${shut} } }
    @keyframes in { 0%, 14% { opacity: 0; } 18%, 75% { opacity: 1; } 77%, 100% { opacity: 0; } }
    @keyframes dot { 0%, 10% { opacity: 1; } 12%, 79% { opacity: 0; } 82%, 100% { opacity: 1; } }
    @keyframes bar { 0%, 17% { transform: scaleX(0); animation-timing-function: ${EASE}; } 26%, 100% { transform: none; } }`,
    body: `${panel(H)}
  ${heading(project.name, project.line)}
  <rect x="180" y="226" width="640" height="366" rx="36" fill="${mode === "dark" ? "var(--dot)" : "var(--text)"}"/>
  <rect x="194" y="240" width="612" height="338" rx="24" fill="var(--raised)"/>
  <ellipse cx="330" cy="520" rx="96" ry="16" fill="var(--surface)"/><circle cx="330" cy="462" r="52" fill="var(--p0)"/>
  <ellipse cx="452" cy="372" rx="68" ry="11" fill="var(--surface)"/><circle cx="452" cy="332" r="37" fill="var(--p3)"/>
  <rect x="228" y="272" width="130" height="12" rx="6" fill="var(--dot)"/><rect x="228" y="272" width="84" height="12" rx="6" fill="var(--muted)"/>
  <rect class="win" fill="var(--surface)" stroke="var(--line)" stroke-width="2"/>
  <g class="dot"><path d="M744 468h24M744 484h24" stroke="var(--accent)" stroke-width="5" stroke-linecap="round"/></g>
  <g class="in">${label(amount, 556, 312, 26, 210, { align: "start" })}${bar(332, 150, 0)}${bar(358, 92, 0.12)}
  ${label(order, 556, 422, 26, 210, { align: "start" })}
  <circle cx="576" cy="460" r="20" fill="var(--accent)"/>${text("1", 576, 469, 25, { ...bold, fill: "var(--surface)" })}<circle cx="628" cy="460" r="20" fill="var(--line)"/>${text("2", 628, 469, 25, bold)}</g>
  ${principle("모핑", "작은 버튼이 그 자리에서 창으로 이어집니다", 658)}`,
  });
}

// 쌓인 카드가 순서대로 펼쳐진다. items: 카드 이름 2~4개.
function spread(project, mode) {
  const { items } = project;
  const middle = (items.length - 1) / 2;
  const H = 596;
  const art = [
    `<path d="M34 40h92M34 64h92M34 88h58" stroke="var(--dot)" stroke-width="10" stroke-linecap="round"/>`,
    `<circle cx="80" cy="66" r="36" fill="none" stroke="var(--dot)" stroke-width="11"/><path d="M80 30a36 36 0 1 1-34 24" fill="none" stroke="var(--accent)" stroke-width="11" stroke-linecap="round"/>`,
    `<rect x="44" y="30" width="72" height="72" rx="20" fill="none" stroke="var(--dot)" stroke-width="10"/><path d="M66 52l28 28M94 52L66 80" stroke="var(--p0)" stroke-width="9" stroke-linecap="round"/>`,
    `<path d="M80 36L44 92M80 36l36 56M44 92h72" stroke="var(--dot)" stroke-width="8"/><circle cx="80" cy="38" r="15" fill="var(--p1)"/><circle cx="44" cy="92" r="13" fill="var(--p2)"/><circle cx="116" cy="92" r="13" fill="var(--p3)"/>`,
  ];
  const cards = items.map((name, i) => {
    const x = 420 + (i - middle) * 196;
    return `<g class="card c${i}"><rect x="${x}" y="250" width="160" height="226" rx="26" fill="var(--raised)" stroke="var(--line)" stroke-width="1.5"/><g transform="translate(${x} 272)">${art[i]}</g>${label(name, x + 80, 440, 29, 140)}</g>`;
  });
  const stack = items.map((_, i) => `
    .c${i} { animation: c${i} 10s infinite backwards; }
    @keyframes c${i} { 0%, 9% { transform: translate(${(middle - i) * 196}px, ${(middle - i) * 13}px); animation-timing-function: ${SPRING}; } 18%, 78% { transform: none; animation-timing-function: ${EASE}; } 84%, 100% { transform: translate(${(middle - i) * 196}px, ${(middle - i) * 13}px); } }`);
  return svg({
    W, H, mode, title: titleOf(project),
    css: stack.join(""),
    body: `${panel(H)}
  ${heading(project.name, project.line)}
  ${cards.reverse().join("\n  ")}
  ${principle("배열", "펼쳐져도 쌓인 순서는 그대로입니다", 548)}`,
  });
}

// 왼쪽 원본이 오른쪽에서 손질한 결과로 나온다. 첫 줄은 여백을 잘라 낸 그림이다.
// items: 기호를 지울 글, 바꾸기 전 이름, 바꾼 뒤 이름 3개.
function refine(project, mode) {
  const H = 690;
  const [memo, before, after] = project.items;
  const from = 334;
  const to = 666;
  const word = (value, x) => label(value, x, 57, 29, 228);
  const photo = (x, scale, id) => `<g transform="translate(${x} 46) scale(${scale})"><clipPath id="${id}"><rect x="-46" y="-34" width="92" height="68" rx="9"/></clipPath><g clip-path="url(#${id})"><rect x="-46" y="-34" width="92" height="68" fill="var(--p3)" opacity=".45"/><circle cx="22" cy="-12" r="9" fill="var(--p1)"/><path d="M-46 22L-18-8 6 18 20 6 46 28V34H-46z" fill="var(--accent)" opacity=".8"/></g></g>`;
  const size = fit(29, measure(`**${memo}**`, 29), 228);
  const side = (measure(memo, size) + measure("**", size)) / 2 + 2;
  const mark = (x) => text("**", x, 57, size, { fill: "var(--p0)" });
  const rows = [
    [`<rect x="${from - 62}" y="8" width="124" height="76" rx="10" fill="${mode === "dark" ? "var(--text)" : "var(--raised)"}" stroke="var(--line)" stroke-width="2"/>${photo(from, 0.55, "raw")}`, photo(to, 1.1, "cut")],
    [`${mark(from - side)}${text(memo, from, 57, size)}${mark(from + side)}`, text(memo, to, 57, size)],
    [word(before, from), word(after, to)],
  ];
  const row = ([left, right], i) => `<g transform="translate(0 ${250 + i * 104})"><rect x="204" width="260" height="92" rx="18" fill="var(--surface)"/><rect x="536" width="260" height="92" rx="18" fill="var(--surface)"/>${left}
    <g class="o go" style="animation-delay:${i * 0.5}s"><circle cx="500" cy="46" r="20" fill="var(--accent)"/><path d="M491 46h17M501 38.5l7.5 7.5-7.5 7.5" fill="none" stroke="var(--raised)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></g>
    <g class="out" style="animation-delay:${i * 0.5}s">${right}</g></g>`;
  return svg({
    W, H, mode, title: `${project.name}. ${project.line}. 그림의 여백을 잘라 내고, ${memo}에서 기호를 지우고, ${before}를 ${after}로 바꿉니다.`,
    css: `.out { animation: out 10s infinite backwards; }
    .go { animation: go 10s infinite backwards; }
    @keyframes out { 0%, 9% { opacity: 0; transform: translateX(-56px); animation-timing-function: ${SPRING}; } 16%, 82% { opacity: 1; transform: none; animation-timing-function: ${EASE}; } 87%, 100% { opacity: 0; transform: none; } }
    @keyframes go { 0%, 5% { transform: none; } 8% { transform: scale(.86); } 12%, 100% { transform: none; } }`,
    body: `${panel(H)}
  ${heading(project.name, project.line)}
  <rect x="180" y="226" width="640" height="348" rx="30" fill="var(--raised)"/>
  ${rows.map(row).join("\n  ")}
  ${principle("변환", "손질한 것은 따로, 원본은 그대로 둡니다", 642)}`,
  });
}

export function principles(mode) {
  const H = 780;
  const tile = (x, y, line, art) => `<g transform="translate(${x} ${y})"><rect width="424" height="330" rx="28" fill="var(--raised)"/>${art}${text(line, 212, 284, 35, bold)}</g>`;
  const arc = (inset, r) => `<rect x="${112 + inset}" y="${50 + inset}" width="${200 - inset * 2}" height="${150 - inset * 2}" rx="${r}" fill="none"`;
  const dots = Array.from({ length: 15 }, (_, i) => {
    const cx = 112 + (i % 5) * 50;
    const cy = 76 + Math.floor(i / 5) * 50;
    return i === 7
      ? `<circle cx="${cx}" cy="${cy}" r="15" fill="var(--accent)"/>`
      : `<circle class="o quiet" style="--c:var(--p${i % 4});animation-delay:${((i * 7) % 15) * 0.03}s" cx="${cx}" cy="${cy}" r="15" fill="var(--dot)"/>`;
  }).join("");
  return svg({
    W, H, mode, title: "디자인 원칙. 실용성은 우선하고, 형태는 정교하게, 움직임은 자연스럽게, 표현은 절제한다.",
    css: `.knob { transform: translateX(64px); animation: knob 8s infinite; }
    .on { animation: on 8s infinite; }
    .draw { stroke-dasharray: 1 1.2; animation: draw 8s infinite; }
    .ball { transform: translateX(200px); animation: ball 8s infinite; }
    .quiet { transform: scale(.55); animation: quiet 8s infinite backwards; }
    @keyframes knob { 0%, 14% { transform: none; animation-timing-function: ${SPRING}; } 20%, 84% { transform: translateX(64px); animation-timing-function: ${EASE}; } 89%, 100% { transform: none; } }
    @keyframes on { 0%, 14% { opacity: 0; } 18%, 85% { opacity: 1; } 89%, 100% { opacity: 0; } }
    @keyframes draw { 0%, 18% { stroke-dashoffset: 1.1; animation-timing-function: ${EASE}; } 32%, 84% { stroke-dashoffset: 0; animation-timing-function: ${EASE}; } 92%, 100% { stroke-dashoffset: 1.1; } }
    @keyframes ball { 0%, 28% { transform: none; animation-timing-function: ${SPRING}; } 38%, 84% { transform: translateX(200px); animation-timing-function: ${SPRING}; } 94%, 100% { transform: none; } }
    @keyframes quiet { 0%, 38% { transform: none; fill: var(--c); animation-timing-function: ${EASE}; } 46%, 84% { transform: scale(.55); } 92%, 100% { transform: none; fill: var(--c); } }`,
    body: `${panel(H)}
  ${tile(64, 52, "실용성은 우선하고", `<rect x="140" y="85" width="144" height="80" rx="40" fill="var(--dot)"/><rect class="on" x="140" y="85" width="144" height="80" rx="40" fill="var(--accent)"/><circle class="knob" cx="180" cy="125" r="33" fill="#fff"/>`)}
  ${tile(512, 52, "형태는 정교하게", `${arc(0, 48)} stroke="var(--dot)" stroke-width="3"/>${arc(20, 28)} stroke="var(--dot)" stroke-width="3"/><g fill="none" stroke="var(--accent)" stroke-width="7" stroke-linecap="round"><path class="draw" pathLength="1" d="M264 50a48 48 0 0 1 48 48"/><path class="draw" pathLength="1" d="M264 70a28 28 0 0 1 28 28"/></g><circle cx="264" cy="98" r="5" fill="var(--accent)"/>`)}
  ${tile(64, 398, "움직임은 자연스럽게", `<path d="M112 125h200" stroke="var(--dot)" stroke-width="6" stroke-linecap="round"/><circle class="ball" cx="112" cy="125" r="32" fill="var(--accent)"/>`)}
  ${tile(512, 398, "표현은 절제한다", dots)}`,
  });
}

// 장면 이름, 그리는 함수, items 개수의 범위.
export const scenes = {
  spring: { render: spring, min: 1, max: 4 },
  morph: { render: morph, min: 2, max: 2 },
  spread: { render: spread, min: 2, max: 4 },
  refine: { render: refine, min: 3, max: 3 },
};
