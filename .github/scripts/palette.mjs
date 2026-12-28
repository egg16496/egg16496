// 프로필 그림이 함께 쓰는 색. 여기만 바꾸고 `node .github/scripts/header.mjs` 를 다시 실행하면
// 헤더가, 다음 Profile cards 실행 때 정원과 연속 기여 카드가 바뀐다.
// 통계 카드 두 장은 README 주소의 색 값(bg_color 등)을 card 와 맞춘다.
export const palettes = {
  light: {
    sky: ["#d9ebee", "#f7f3e6"],
    title: "#2f5d50",
    orb: "#f6cf7d",
    cloud: "#ffffff",
    hills: ["#c5dcc6", "#a3c7a8", "#7fae8b"],
    stem: "#3f7360",
    leaf: "#558a70",
    petals: ["#f2a7a0", "#f7d078", "#ffffff", "#b9a5dc"],
    core: "#d98e3f",
    card: { bg: "#fbfaf4", border: "#d8e2d6", accent: "#2f5d50", text: "#43524b", sub: "#66756d" },
  },
  dark: {
    sky: ["#0f1a26", "#1f3a40"],
    title: "#e8f1e6",
    orb: "#f3ecd2",
    cloud: "#2b4650",
    hills: ["#28493f", "#1f3b33", "#172e28"],
    stem: "#5b9079",
    leaf: "#4a7d66",
    petals: ["#e39a96", "#e8c46f", "#e9ede4", "#a998d0"],
    core: "#c98440",
    card: { bg: "#14211f", border: "#2b413b", accent: "#8fc7a8", text: "#d5e0d8", sub: "#9aaba2" },
  },
};
