// 프로필 그림이 함께 쓰는 색. 계절별 풍경 색과, 계절과 무관한 카드 색으로 나뉜다.
// 바꾸면 다음 Profile cards 실행 때 반영된다. 기술 아이콘 줄은 `node .github/scripts/tech.mjs` 를 다시 실행한다.
// 통계 카드 두 장은 README 주소의 색 값(bg_color 등)을 card 와 맞춘다.

export const MODES = ["light", "dark"];
export const SEASONS = ["spring", "summer", "autumn", "winter"];

// 한국 시간 기준 3~5월 봄, 6~8월 여름, 9~11월 가을, 12~2월 겨울.
export function seasonOf(date) {
  const month = new Date(date.getTime() + 9 * 3600e3).getUTCMonth() + 1;
  return SEASONS[Math.floor(((month + 9) % 12) / 3)];
}

export const cards = {
  light: { bg: "#fbfaf4", border: "#d8e2d6", accent: "#2f5d50", text: "#43524b", sub: "#66756d" },
  dark: { bg: "#14211f", border: "#2b413b", accent: "#8fc7a8", text: "#d5e0d8", sub: "#9aaba2" },
};

const base = {
  light: { title: "#2f5d50", orb: "#f6cf7d", cloud: "#ffffff", stem: "#3f7360", leaf: "#558a70", core: "#d98e3f", trunk: "#8a6a52" },
  dark: { title: "#e8f1e6", orb: "#f3ecd2", cloud: "#2b4650", stem: "#5b9079", leaf: "#4a7d66", core: "#c98440", trunk: "#4f4239" },
};

// hills 는 뒤에서 앞 순서, crown 은 나무(겨울에는 가지에 쌓인 눈), fall 은 흩날리는 것의 색이다.
const seasons = {
  light: {
    spring: { sky: ["#d9ebee", "#fbf0ef"], hills: ["#cfe3c4", "#b0d3a4", "#8dbd88"], petals: ["#f2a0b2", "#f7d078", "#ffffff", "#b9a0dc"], crown: ["#f2b3c1", "#f8cfd7"], fall: "#f2a9ba" },
    summer: { sky: ["#bfe2ee", "#eef7ea"], hills: ["#b8dcab", "#92ca8d", "#69ad75"], petals: ["#f6c343", "#ff9c80", "#ffffff", "#8c9fe6"], crown: ["#4f9560", "#6db077"], fall: "" },
    autumn: { sky: ["#dde8ea", "#fbead2"], hills: ["#ead8a8", "#dabd83", "#c09a61"], petals: ["#dd6f86", "#ee9f3c", "#ffffff", "#a678c0"], crown: ["#cf6a3c", "#e6964c"], fall: "#d9773f", stem: "#6a7347", leaf: "#858b52" },
    winter: { sky: ["#cfdfea", "#eef2f5"], hills: ["#f8fafb", "#eaf0f4", "#d3dfe7"], petals: ["#d4495b", "#e9808d", "#9db5da", "#f0a9b4"], crown: ["#ffffff", "#ffffff"], fall: "#ffffff" },
  },
  dark: {
    spring: { sky: ["#141b2c", "#33374a"], hills: ["#304c40", "#254035", "#1a3129"], petals: ["#e596a8", "#e8c46f", "#f0ece6", "#ab97d2"], crown: ["#a96f82", "#c78c9c"], fall: "#d99aab" },
    summer: { sky: ["#0d1b2a", "#1d4048"], hills: ["#26503f", "#1d4033", "#143026"], petals: ["#e9b93f", "#e58a70", "#eceee4", "#8494d6"], crown: ["#2d5f45", "#3b7454"], fall: "" },
    autumn: { sky: ["#171a29", "#3d3338"], hills: ["#544734", "#44392a", "#322a20"], petals: ["#cf6a80", "#dd9440", "#ece6da", "#9c76b6"], crown: ["#96502f", "#b56e3a"], fall: "#c4713f", stem: "#8b9060", leaf: "#757b4d" },
    winter: { sky: ["#0e1626", "#2b3b50"], hills: ["#5a7283", "#465c6d", "#334656"], petals: ["#d65767", "#e48a95", "#a9bddf", "#e8adb7"], crown: ["#b9cad6", "#d3dfe7"], fall: "#e6eef4", stem: "#74a78f", leaf: "#5f927b" },
  },
};

export const palette = (mode, season) => ({ ...base[mode], ...seasons[mode][season], card: cards[mode] });
