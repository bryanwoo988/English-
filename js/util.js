// Small helpers shared by all views.

export function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function sample(arr, n) { return shuffle(arr).slice(0, n); }

// Normalise a typed answer for comparison.
export function norm(s) {
  return String(s ?? "")
    .toLowerCase()
    .replace(/[‘’`]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[\/]/g, " ")
    .replace(/[.,!?;:"()—–-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Expand contractions so "I'm" and "I am" are both accepted.
const CONTR = [
  [/\bwon't\b/g, "will not"], [/\bcan't\b/g, "cannot"], [/\bshan't\b/g, "shall not"],
  [/n't\b/g, " not"], [/'re\b/g, " are"], [/'m\b/g, " am"], [/'ll\b/g, " will"],
  [/'ve\b/g, " have"], [/'d\b/g, " would"], [/\bcan not\b/g, "cannot"]
];
export function loose(s) {
  let x = norm(s);
  for (const [re, rep] of CONTR) x = x.replace(re, rep);
  return x.replace(/\s+/g, " ").trim();
}

export function sameAnswer(typed, accepted) {
  const a = loose(typed);
  if (!a) return false;
  return accepted.some(acc => {
    const b = loose(acc);
    if (a === b) return true;
    // 'd can be had or would
    return a === b.replace(/\bwould\b/g, "had") || a.replace(/\bwould\b/g, "had") === b;
  });
}

export function toast(msg, ms = 2200, onClick) {
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  if (onClick) { el.classList.add("clickable"); el.onclick = onClick; }
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add("show"));
  if (ms) setTimeout(() => { el.classList.remove("show"); setTimeout(() => el.remove(), 300); }, ms);
  return el;
}

export function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function dayNumber(date = new Date()) {
  return Math.floor((date.getTime() - date.getTimezoneOffset() * 60000) / 86400000);
}

export function download(filename, text, type = "application/json") {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}

export function pickFile(accept) {
  return new Promise(resolve => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = accept;
    input.multiple = true;
    // iOS Safari may never fire change on an input that isn't in the page.
    input.style.cssText = "position:fixed;left:-1000px;top:0;width:1px;height:1px;opacity:0";
    document.body.appendChild(input);
    const done = files => { input.remove(); resolve(files); };
    input.onchange = () => done([...(input.files || [])]);
    input.addEventListener("cancel", () => done([]));
    input.click();
  });
}

export function fmtBytes(n) {
  if (n < 1024) return n + " B";
  if (n < 1048576) return (n / 1024).toFixed(0) + " KB";
  return (n / 1048576).toFixed(1) + " MB";
}

export function ranges(nums) {
  if (!nums || !nums.length) return "";
  const s = [...nums].sort((a, b) => a - b);
  const out = [];
  let start = s[0], prev = s[0];
  for (let i = 1; i <= s.length; i++) {
    if (s[i] === prev + 1) { prev = s[i]; continue; }
    out.push(start === prev ? `${start}` : `${start}–${prev}`);
    start = prev = s[i];
  }
  return out.join(", ");
}
