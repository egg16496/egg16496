// projects.json 으로 assets/ 의 그림과 README 의 프로젝트 구역을 만든다.
// 새 글자까지 한 번에 처리하려면 build-showcase.sh 를 쓴다.

import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { MODES } from "./palette.mjs";
import { principles, scenes, stem } from "./scenes.mjs";
import { renderTech } from "./tech.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const projects = JSON.parse(readFileSync(join(root, "projects.json"), "utf8"));
const COUNT = ["", "한", "두", "세", "네", "다섯", "여섯", "일곱", "여덟", "아홉", "열"];

function check() {
  const problems = [];
  if (!projects.length || projects.length > 10) problems.push("프로젝트는 1~10개여야 합니다.");
  const seen = new Set();
  projects.forEach((p, i) => {
    const say = (message) => problems.push(`${p.name || `${i + 1}번째 프로젝트`}: ${message}`);
    for (const key of ["id", "name", "line", "platform", "scene"]) if (typeof p[key] !== "string" || !p[key].trim()) say(`${key} 가 비어 있습니다.`);
    if (!/^[a-z0-9-]+$/.test(p.id ?? "")) say("id 는 영문 소문자, 숫자, - 만 씁니다.");
    if (seen.has(p.id)) say(`id '${p.id}' 가 겹칩니다.`);
    seen.add(p.id);
    if (!Array.isArray(p.tech) || !p.tech.length) say("tech 를 한 개 이상 적습니다.");
    if (p.download && !/^https:\/\/\S+$/.test(p.download)) say("download 는 https:// 로 시작하는 주소여야 합니다.");
    const scene = Object.hasOwn(scenes, p.scene) ? scenes[p.scene] : null;
    if (!scene) say(`scene 은 ${Object.keys(scenes).join(", ")} 중 하나여야 합니다.`);
    else if (!Array.isArray(p.items) || p.items.length < scene.min || p.items.length > scene.max) say(`${p.scene} 장면의 items 는 ${scene.min}~${scene.max}개여야 합니다.`);
  });
  if (problems.length) {
    console.error(`projects.json 을 확인해 주세요.\n- ${problems.join("\n- ")}`);
    process.exit(1);
  }
}

const esc = (v) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function picture(path, alt, indent) {
  return `${indent}<picture>
${indent}  <source media="(prefers-color-scheme: dark)" srcset="assets/${path}-dark.svg" />
${indent}  <img width="100%" alt="${esc(alt)}" src="assets/${path}-light.svg" />
${indent}</picture>`;
}

function block(p) {
  const image = `projects/${p.id}`;
  const alt = `${p.name}. ${p.line}`;
  const facts = esc(`${p.platform} · ${p.tech.join(", ")}`);
  if (!p.download) return `<p align="center">\n${picture(image, alt, "  ")}\n  <br />\n  <sub>${facts}</sub>\n</p>`;
  const url = esc(p.download);
  return `<p align="center">\n  <a href="${url}">\n${picture(image, alt, "    ")}\n  </a>\n  <br />\n  <sub>${facts}<br /><a href="${url}">다운로드</a></sub>\n</p>`;
}

check();
const made = ["불편하면, 만듭니다.", `이 정원에서 자란 도구 ${COUNT[projects.length]} 가지`];

const drawings = {
  sections: {
    made: (mode) => stem(mode, ...made, "p0"),
    care: (mode) => stem(mode, "이렇게 가꿉니다.", "도구를 만들 때 지키는 네 가지", "p1"),
    tools: (mode) => stem(mode, "손에 익은 연장들", "", "p2"),
  },
  projects: Object.fromEntries(projects.map((p) => [p.id, (mode) => scenes[p.scene].render(p, mode)])),
  cards: { principles, tech: renderTech },
};

// 모두 그린 다음에 쓴다. 중간에 실패하면 기존 그림이 그대로 남는다.
const files = new Map();
for (const [folder, items] of Object.entries(drawings)) {
  for (const [name, render] of Object.entries(items)) {
    for (const mode of MODES) files.set(`${folder}/${name}-${mode}.svg`, render(mode));
  }
}

const readmePath = join(root, "README.md");
const readme = readFileSync(readmePath, "utf8");
const [, before, after] = readme.match(/^([^]*<!-- projects:start[^\n]*-->\n)[^]*?(<!-- projects:end -->[^]*)$/) ?? [];
if (!before) throw new Error("README.md 에서 projects:start 와 projects:end 표시를 찾지 못했습니다.");
const section = [`<p align="center">\n${picture("sections/made", made.join(" "), "  ")}\n</p>`, ...projects.map(block)].join("\n\n");

for (const folder of Object.keys(drawings)) {
  const dir = join(root, "assets", folder);
  mkdirSync(dir, { recursive: true });
  for (const name of readdirSync(dir)) if (name.endsWith(".svg") && !files.has(`${folder}/${name}`)) rmSync(join(dir, name));
}
for (const [path, svg] of files) writeFileSync(join(root, "assets", path), svg);
writeFileSync(readmePath, `${before}\n${section}\n\n${after}`);
console.log(`프로젝트 ${projects.length}개, 그림 ${files.size}장`);
