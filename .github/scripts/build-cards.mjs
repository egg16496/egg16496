// 매일 바뀌는 프로필 그림을 라이트·다크 한 벌씩 만든다.
// 사용: GITHUB_TOKEN=... LOGIN=egg16496 node .github/scripts/build-cards.mjs out/
// 계절은 한국 시간으로 정한다. SEASON=spring 처럼 주면 그 계절로 만든다.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { MODES, SEASONS, palette, seasonOf } from "./palette.mjs";
import { computeStats, fetchDays, renderStreak } from "./streak-card.mjs";
import { renderGarden } from "./garden.mjs";
import { renderHeader } from "./header.mjs";
import { renderPhrase } from "./phrase.mjs";

const { GITHUB_TOKEN: token, LOGIN: login } = process.env;
const outDir = process.argv[2] || "dist";
const season = process.env.SEASON || seasonOf(new Date());
if (!token || !login) throw new Error("GITHUB_TOKEN 과 LOGIN 환경 변수가 필요합니다.");
if (!SEASONS.includes(season)) throw new Error(`SEASON 은 ${SEASONS.join(", ")} 중 하나여야 합니다.`);

const { days, restricted } = await fetchDays(token, login);
const stats = computeStats(days);
console.log(JSON.stringify({ season, days: days.length, restricted, total: stats.total, current: stats.current, longest: stats.longest }));

mkdirSync(outDir, { recursive: true });
for (const mode of MODES) {
  const p = palette(mode, season);
  const files = {
    [`header-${mode}.svg`]: renderHeader(mode, season, p),
    [`phrase-${mode}.svg`]: renderPhrase(season, p),
    [`garden-${mode}.svg`]: renderGarden(days, mode, season, p),
    [mode === "light" ? "streak.svg" : "streak-dark.svg"]: renderStreak(stats, p.card),
  };
  for (const [name, svg] of Object.entries(files)) writeFileSync(join(outDir, name), svg);
  console.log(`saved ${Object.keys(files).join(", ")}`);
}
