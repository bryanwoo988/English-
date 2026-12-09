// Appearance: a mode (system / light / dark) plus one look for each side.
// Colours live in css/style.css (data-theme picks the side, data-palette the look).
export const LIGHT_LOOKS = [
  { id: "classic", zh: "经典", en: "Classic", bg: "#faf8f3", card: "#ffffff", accent: "#8a5a2b" },
  { id: "paper", zh: "纸张", en: "Paper", bg: "#f6f1e7", card: "#fffdf8", accent: "#a8571a" },
  { id: "mint", zh: "薄荷", en: "Mint", bg: "#eef7f3", card: "#ffffff", accent: "#0b7f62" },
  { id: "lavender", zh: "薰衣草", en: "Lavender", bg: "#f5f3fc", card: "#ffffff", accent: "#5b45c4" }
];
export const DARK_LOOKS = [
  { id: "midnight", zh: "午夜", en: "Midnight", bg: "#16171a", card: "#1f2024", accent: "#d9a86c" },
  { id: "oled", zh: "纯黑 OLED", en: "OLED Black", bg: "#000000", card: "#0d0d0d", accent: "#d9a86c" },
  { id: "slate", zh: "石板", en: "Slate", bg: "#23272f", card: "#2c313b", accent: "#8cbcea" },
  { id: "grape", zh: "葡萄", en: "Grape", bg: "#17121f", card: "#221a2e", accent: "#b89dff" }
];

const darkMQ = window.matchMedia("(prefers-color-scheme: dark)");

export function isDark(s) { return s.theme === "dark" || (s.theme !== "light" && darkMQ.matches); }

export function applyTheme(s) {
  const root = document.documentElement;
  if (s.theme === "light" || s.theme === "dark") root.dataset.theme = s.theme; else delete root.dataset.theme;
  const dark = isDark(s);
  const looks = dark ? DARK_LOOKS : LIGHT_LOOKS;
  const look = looks.find(l => l.id === (dark ? s.darkTheme : s.lightTheme)) || looks[0];
  root.dataset.palette = look.id;
  root.style.setProperty("--fs", (s.fs || 18) + "px");
  let meta = document.querySelector('meta[name="theme-color"]:not([media])');
  if (!meta) {
    document.querySelectorAll('meta[name="theme-color"]').forEach(m => m.remove());
    meta = document.createElement("meta");
    meta.name = "theme-color";
    document.head.appendChild(meta);
  }
  meta.content = look.bg;
}

export function onSystemThemeChange(fn) { darkMQ.addEventListener("change", fn); }
