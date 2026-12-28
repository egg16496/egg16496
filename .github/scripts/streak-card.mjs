// 기여 기록을 모으고 연속 기여(streak) 카드를 그린다. build-cards.mjs 가 부른다.
// GitHub Actions의 기본 GITHUB_TOKEN으로 동작하며 별도 비밀값이 필요 없다.
// 날짜는 GitHub 기여 달력 기준(UTC 일자)이다.

import { SPRING, svg, text } from "./sans.mjs";

async function gql(token, query, variables) {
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
export async function fetchDays(token, login) {
  const now = new Date();
  const first = await gql(token, YEAR_QUERY, {
    login,
    from: new Date(Date.UTC(now.getUTCFullYear(), 0, 1)).toISOString(),
    to: now.toISOString(),
  });
  if (!first.user) throw new Error(`사용자 ${login} 을(를) 찾지 못했습니다.`);
  const startYear = new Date(first.user.createdAt).getUTCFullYear();
  const collections = [first.user.contributionsCollection];
  for (let y = now.getUTCFullYear() - 1; y >= startYear; y--) {
    const d = await gql(token, YEAR_QUERY, {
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

// 이어지는 날이 있으면 그 숫자를, 끊겼으면 지금까지의 기여 수를 앞세운다.
export function renderStreak(stats, mode) {
  const W = 1000;
  const H = 250;
  const { total, current, longest } = stats;
  const running = current.len >= 2;
  const headline = running ? `${current.len}일째, 만들고 있습니다.` : `지금까지 ${total}번 기여했습니다.`;
  const detail = running ? `지금까지 ${total}번 기여했고, 가장 길게는 ${longest.len}일 이어 갔습니다.` : `가장 길게는 ${longest.len}일 이어 갔습니다.`;
  return svg({
    W, H, mode, title: `${headline} ${detail}`,
    css: `.rise { animation: rise .9s ${SPRING} backwards; }
    @keyframes rise { from { opacity: 0; transform: translateY(30px); } }`,
    body: `<g class="rise">${text(headline, W / 2, 134, 76, { weight: "bold" })}</g>
  <g class="rise" style="animation-delay:.25s">${text(detail, W / 2, 202, 34, { fill: "var(--muted)" })}</g>`,
  });
}
