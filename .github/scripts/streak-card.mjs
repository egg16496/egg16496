// 연속 기여(streak) 카드와 기여 정원 SVG를 라이트·다크 한 벌씩 만든다.
// 사용: GITHUB_TOKEN=... LOGIN=egg16496 node .github/scripts/streak-card.mjs out/
// 결과: streak.svg, streak-dark.svg, garden-light.svg, garden-dark.svg
// GitHub Actions의 기본 GITHUB_TOKEN으로 동작하며 별도 비밀값이 필요 없다.
// 날짜는 GitHub 기여 달력 기준(UTC 일자)이다.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { palettes } from "./palette.mjs";
import { renderGarden } from "./garden.mjs";

const token = process.env.GITHUB_TOKEN;
const login = process.env.LOGIN;
const outDir = process.argv[2] || "dist";

async function gql(query, variables) {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
  });
  const body = await res.json();
  if (!res.ok || body.errors) {
    throw new Error(`GraphQL 실패 (${res.status}): ${JSON.stringify(body.errors || body)}`);
  }
  return body.data;
}

const YEAR_QUERY = `query($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    createdAt
    contributionsCollection(from: $from, to: $to) {
      restrictedContributionsCount
      contributionCalendar { weeks { contributionDays { date contributionCount } } }
    }
  }
}`;

// 가입 연도부터 올해까지 1년 단위로 일별 기여 수를 모은다.
async function fetchDays() {
  const now = new Date();
  const first = await gql(YEAR_QUERY, {
    login,
    from: new Date(Date.UTC(now.getUTCFullYear(), 0, 1)).toISOString(),
    to: now.toISOString(),
  });
  if (!first.user) throw new Error(`사용자 ${login} 을(를) 찾지 못했습니다.`);
  const startYear = new Date(first.user.createdAt).getUTCFullYear();
  const collections = [first.user.contributionsCollection];
  for (let y = now.getUTCFullYear() - 1; y >= startYear; y--) {
    const d = await gql(YEAR_QUERY, {
      login,
      from: new Date(Date.UTC(y, 0, 1)).toISOString(),
      to: new Date(Date.UTC(y, 11, 31, 23, 59, 59)).toISOString(),
    });
    collections.push(d.user.contributionsCollection);
  }
  const byDate = new Map();
  let restricted = 0;
  for (const c of collections) {
    restricted += c.restrictedContributionsCount;
    for (const w of c.contributionCalendar.weeks) {
      for (const day of w.contributionDays) byDate.set(day.date, day.contributionCount);
    }
  }
  const today = now.toISOString().slice(0, 10);
  const days = [...byDate.entries()]
    .filter(([date]) => date <= today)
    .sort(([a], [b]) => (a < b ? -1 : 1));
  return { days, restricted, createdAt: first.user.createdAt };
}

export function computeStats(days) {
  let total = 0;
  let longest = { len: 0, start: null, end: null };
  let run = { len: 0, start: null, end: null };
  for (const [date, count] of days) {
    total += count;
    if (count > 0) {
      run = run.len === 0 ? { len: 1, start: date, end: date } : { ...run, len: run.len + 1, end: date };
      if (run.len > longest.len) longest = { ...run };
    } else {
      run = { len: 0, start: null, end: null };
    }
  }
  // 오늘 아직 기여가 없으면 어제까지 이어진 기록을 현재 연속 기록으로 본다.
  let current = { len: 0, start: null, end: null };
  let i = days.length - 1;
  if (i >= 0 && days[i][1] === 0) i--;
  for (; i >= 0 && days[i][1] > 0; i--) {
    current = current.len === 0
      ? { len: 1, start: days[i][0], end: days[i][0] }
      : { ...current, len: current.len + 1, start: days[i][0] };
  }
  const firstDate = days.length ? days.find(([, c]) => c > 0)?.[0] ?? days[0][0] : null;
  return { total, current, longest, firstDate, lastDate: days.length ? days[days.length - 1][0] : null };
}

function fmt(date) {
  if (!date) return "";
  const [y, m, d] = date.split("-");
  return `${y}.${m}.${d}`;
}
function range(r) {
  if (!r.len) return "-";
  return r.start === r.end ? fmt(r.start) : `${fmt(r.start)} - ${fmt(r.end)}`;
}
function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function renderSvg(stats, c) {
  const font = "'Segoe UI', Ubuntu, 'Helvetica Neue', Sans-Serif";
  const col = (x, value, label, sub, delay) => `
  <g transform="translate(${x}, 0)" class="fade" style="animation-delay:${delay}ms">
    <text x="0" y="78" text-anchor="middle" class="num">${esc(value)}</text>
    <text x="0" y="134" text-anchor="middle" class="label">${esc(label)}</text>
    <text x="0" y="156" text-anchor="middle" class="sub">${esc(sub)}</text>
  </g>`;
  const totalSub = stats.firstDate ? `${fmt(stats.firstDate)} - Present` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="495" height="195" viewBox="0 0 495 195" role="img" aria-labelledby="t d">
  <title id="t">GitHub Streak</title>
  <desc id="d">Total contributions ${stats.total}, current streak ${stats.current.len} days, longest streak ${stats.longest.len} days</desc>
  <style>
    .num { font: 700 28px ${font}; fill: ${c.text}; }
    .cur { font: 700 28px ${font}; fill: ${c.accent}; }
    .label { font: 600 14px ${font}; fill: ${c.text}; }
    .curlabel { font: 700 14px ${font}; fill: ${c.accent}; }
    .sub { font: 400 12px ${font}; fill: ${c.sub}; }
    .fade { opacity: 0; animation: fadeIn 0.5s ease-in-out forwards; }
    .ring { fill: none; stroke: ${c.accent}; stroke-width: 5; }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    @media (prefers-reduced-motion: reduce) { .fade { opacity: 1; animation: none; } }
  </style>
  <rect x="0.5" y="0.5" rx="4.5" width="494" height="194" fill="${c.bg}" stroke="${c.border}"/>
  <line x1="165" y1="28" x2="165" y2="167" stroke="${c.border}"/>
  <line x1="330" y1="28" x2="330" y2="167" stroke="${c.border}"/>
  ${col(82.5, stats.total, "Total Contributions", totalSub, 300)}
  <g transform="translate(247.5, 0)" class="fade" style="animation-delay:500ms">
    <circle cx="0" cy="68" r="40" class="ring"/>
    <text x="0" y="78" text-anchor="middle" class="cur">${esc(stats.current.len)}</text>
    <text x="0" y="134" text-anchor="middle" class="curlabel">Current Streak</text>
    <text x="0" y="156" text-anchor="middle" class="sub">${esc(range(stats.current))}</text>
  </g>
  ${col(412.5, stats.longest.len, "Longest Streak", range(stats.longest), 700)}
</svg>
`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  if (!token || !login) {
    console.error("GITHUB_TOKEN 과 LOGIN 환경 변수가 필요합니다.");
    process.exit(1);
  }
  const { days, restricted } = await fetchDays();
  const stats = computeStats(days);
  console.log(JSON.stringify({ days: days.length, restricted, total: stats.total, current: stats.current, longest: stats.longest }));
  const { light, dark } = palettes;
  const files = {
    "streak.svg": renderSvg(stats, light.card),
    "streak-dark.svg": renderSvg(stats, dark.card),
    "garden-light.svg": renderGarden(days, light, false),
    "garden-dark.svg": renderGarden(days, dark, true),
  };
  mkdirSync(outDir, { recursive: true });
  for (const [name, svg] of Object.entries(files)) writeFileSync(join(outDir, name), svg);
  console.log(`saved ${Object.keys(files).join(", ")} to ${outDir}`);
}
