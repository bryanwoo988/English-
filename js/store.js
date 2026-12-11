// Progress and settings in localStorage; books and content packs in IndexedDB.
import { today, dayNumber } from "./util.js";

const KEY = "eiu-state-v1";

const DEFAULT = () => ({
  settings: { lang: (navigator.language || "").toLowerCase().startsWith("zh") ? "zh" : "en", theme: "system", lightTheme: "classic", darkTheme: "midnight", fs: 18, rate: 0.95, voice: "", showZh: true },
  grammar: {},      // unitId -> { best, last, attempts, at }
  vocab: {},        // topicId -> { quizBest, at }
  srs: {},          // cardId -> { box, due (day number), reps, lapses }
  mistakes: {},     // key -> { src, q, count, at }
  streak: { last: null, count: 0 },
  activity: {},     // yyyy-mm-dd -> answers
  last: null,       // { hash, title }
  placement: null,  // { date, score, total, recommend: [] }
  mywords: {}       // lower-case word -> { w, zh, ex, src, at } or { del: true, at } once deleted
});

let state = load();
export const isNewUser = !localStorage.getItem(KEY);

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    if (raw && typeof raw === "object") {
      const d = DEFAULT();
      const st = { ...d, ...raw, settings: { ...d.settings, ...(raw.settings || {}) } };
      if (st.settings.theme === "auto") st.settings.theme = "system";
      return st;
    }
  } catch (e) { /* ignore */ }
  return DEFAULT();
}

// quiet: a change that sync should not send on (settings, or progress that just came from sync).
const saveHooks = new Set();
export function onSave(fn) { saveHooks.add(fn); return () => saveHooks.delete(fn); }
export function save(opts) {
  localStorage.setItem(KEY, JSON.stringify(state));
  if (!opts?.quiet) saveHooks.forEach(fn => { try { fn(); } catch (e) { /* ignore */ } });
}
export function get() { return state; }
export function settings() { return state.settings; }
export function setSetting(k, v) { state.settings[k] = v; save({ quiet: true }); }

// Progress is everything but the settings, which stay per device. This is what sync sends.
export const PROGRESS_KEYS = ["grammar", "vocab", "srs", "mistakes", "streak", "activity", "last", "placement", "mywords"];
export function progress() {
  const p = {};
  for (const k of PROGRESS_KEYS) p[k] = state[k];
  return JSON.parse(JSON.stringify(p));
}
export function setProgress(p) {
  const d = DEFAULT();
  for (const k of PROGRESS_KEYS) state[k] = p && k in p && p[k] != null ? p[k] : d[k];
  save({ quiet: true });
}
export function exportState() { return JSON.stringify({ format: "eiu-progress", version: 1, state }, null, 2); }
export function importState(json) {
  const data = JSON.parse(json);
  if (!data || data.format !== "eiu-progress" || !data.state) throw new Error("Not a progress file");
  const d = DEFAULT();
  state = { ...d, ...data.state, settings: { ...d.settings, ...(data.state.settings || {}) } };
  save();
}
export function resetState() { const s = state.settings; state = DEFAULT(); state.settings = s; save(); }

// Called on every answered question.
export function recordAnswer() {
  const d = today();
  state.activity[d] = (state.activity[d] || 0) + 1;
  const n = dayNumber();
  const last = state.streak.last;
  if (last !== n) {
    state.streak.count = last === n - 1 ? state.streak.count + 1 : 1;
    state.streak.last = n;
  }
  save();
}
export function streak() {
  const n = dayNumber();
  const s = state.streak;
  return s.last === n || s.last === n - 1 ? s.count : 0;
}
export function answeredToday() { return state.activity[today()] || 0; }

export function setLast(hash, title) { state.last = { hash, title }; save(); }

export function saveGrammarScore(id, score, total) {
  const pct = Math.round((score / total) * 100);
  const g = state.grammar[id] || { best: 0, attempts: 0 };
  g.best = Math.max(g.best, pct); g.last = pct; g.attempts++; g.at = Date.now();
  state.grammar[id] = g; save();
}
export function saveVocabScore(id, score, total) {
  const pct = Math.round((score / total) * 100);
  const v = state.vocab[id] || { quizBest: 0 };
  v.quizBest = Math.max(v.quizBest || 0, pct); v.at = Date.now();
  state.vocab[id] = v; save();
}

// ---- Mistakes ----
export function addMistake(key, src, q) {
  const m = state.mistakes[key] || { src, q, count: 0 };
  m.count++; m.at = Date.now(); m.q = q; m.src = src;
  state.mistakes[key] = m; save();
}
export function removeMistake(key) { delete state.mistakes[key]; save(); }
export function clearMistakes() { state.mistakes = {}; save(); }

// ---- My word list (words the user saved from their books or typed in) ----
export const myKey = w => String(w || "").trim().toLowerCase();
export const myCardId = w => `m|${myKey(w)}`;
export function myWords() {
  return Object.values(state.mywords || {}).filter(x => x && !x.del && x.w).sort((a, b) => (b.at || 0) - (a.at || 0));
}
export function myWord(w) { const x = (state.mywords || {})[myKey(w)]; return x && !x.del ? x : null; }
// Adds or updates a word and puts it in the review schedule.
export function myWordSave({ w, zh = "", ex = "", src = "", keepEmpty = false }) {
  const k = myKey(w);
  if (!k) return null;
  state.mywords = state.mywords || {};
  const old = myWord(k);
  const x = { w: String(w).trim(), zh: String(zh).trim(), ex: ex || old?.ex || "", src: src || old?.src || "", at: Date.now() };
  if (old && !x.zh && !keepEmpty) x.zh = old.zh || "";
  state.mywords[k] = x;
  if (!state.srs[myCardId(k)]) state.srs[myCardId(k)] = { box: 0, due: dayNumber(), reps: 0, lapses: 0 };
  save();
  return x;
}
export function myWordDelete(w) {
  const k = myKey(w);
  state.mywords[k] = { del: true, at: Date.now() };
  delete state.srs[myCardId(k)];
  save();
}

// ---- Spaced repetition (simple Leitner boxes) ----
const INTERVALS = [0, 1, 3, 7, 14, 30, 60, 120];
export function srsAdd(id) {
  if (!state.srs[id]) state.srs[id] = { box: 0, due: dayNumber(), reps: 0, lapses: 0 };
  save();
}
export function srsHas(id) { return !!state.srs[id]; }
export function srsGrade(id, grade) { // grade: 0 again, 1 hard, 2 good, 3 easy
  const c = state.srs[id] || { box: 0, reps: 0, lapses: 0 };
  if (grade === 0) { c.box = 0; c.lapses++; }
  else if (grade === 1) c.box = Math.max(1, c.box);
  else if (grade === 2) c.box = Math.min(INTERVALS.length - 1, c.box + 1);
  else c.box = Math.min(INTERVALS.length - 1, c.box + 2);
  c.reps++;
  c.due = dayNumber() + (grade === 0 ? 0 : INTERVALS[c.box]);
  state.srs[id] = c; save();
  return c;
}
export function srsDue() {
  const n = dayNumber();
  return Object.entries(state.srs).filter(([, c]) => c.due <= n).map(([id]) => id);
}
export function srsStats() {
  const all = Object.values(state.srs);
  return { total: all.length, mastered: all.filter(c => c.box >= 4).length };
}

// ---- IndexedDB ----
let dbp;
function db() {
  if (!dbp) dbp = new Promise((resolve, reject) => {
    const req = indexedDB.open("eiu-db", 1);
    req.onupgradeneeded = () => {
      const d = req.result;
      if (!d.objectStoreNames.contains("books")) d.createObjectStore("books", { keyPath: "id" });
      if (!d.objectStoreNames.contains("files")) d.createObjectStore("files");
      if (!d.objectStoreNames.contains("packs")) d.createObjectStore("packs", { keyPath: "id" });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbp;
}
async function tx(store, mode, fn) {
  const d = await db();
  return new Promise((resolve, reject) => {
    const t = d.transaction(store, mode);
    const s = t.objectStore(store);
    const r = fn(s);
    t.oncomplete = () => resolve(r && "result" in r ? r.result : undefined);
    t.onerror = () => reject(t.error);
  });
}
export const idb = {
  all: store => tx(store, "readonly", s => s.getAll()),
  get: (store, key) => tx(store, "readonly", s => s.get(key)),
  put: (store, val, key) => tx(store, "readwrite", s => key === undefined ? s.put(val) : s.put(val, key)),
  del: (store, key) => tx(store, "readwrite", s => s.delete(key))
};

export async function persistStorage() {
  try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch (e) { /* ignore */ }
}
