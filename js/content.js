// Merges built-in content with imported content packs.
import { GRAMMAR, CATEGORIES } from "./data/grammar.js";
import { VOCAB } from "./data/vocab.js";
import { idb } from "./store.js";

// Units in the 5th-edition grammar book each built-in unit relates to,
// so the app can open the matching pages of the user's own copy.
const BOOK_UNITS = {
  "present-simple-continuous": [1, 2, 3, 4], "past-simple-continuous": [5, 6],
  "present-perfect-past": [7, 8, 13, 14], "present-perfect-continuous": [9, 10, 11, 12],
  "past-perfect": [15, 16], "used-to": [18, 61], "future-forms": [19, 20, 21, 22, 23],
  "future-continuous-perfect": [24], "time-clauses": [25], "ability": [26, 27],
  "deduction": [28, 29, 30], "obligation": [31, 32], "advice": [33, 34, 35],
  "conditionals-1-2": [38, 39], "conditionals-3-wish": [40, 41], "passive": [42, 43, 44],
  "have-something-done": [46], "reported-speech": [47, 48], "questions-tags": [49, 50, 51, 52],
  "gerund-infinitive": [53, 54, 55, 60], "gerund-infinitive-meaning": [56, 57, 58],
  "countable-uncountable": [69, 70], "articles": [71, 72, 73, 74, 75, 76],
  "quantifiers": [85, 86, 87], "all-both-each": [88, 89, 90, 91],
  "relative-clauses": [92, 93, 94, 95, 96], "ing-ed-adjectives": [98, 99, 100, 101],
  "so-such-too-enough": [102, 103], "comparison": [105, 106, 107, 108],
  "linking": [113, 114, 115], "prepositions": [121, 122, 123, 124, 125]
};

let cache = null;

export async function loadContent() {
  const packs = (await idb.all("packs").catch(() => [])) || [];
  const cats = CATEGORIES.map(c => ({ ...c }));
  const grammar = GRAMMAR.map(u => ({ ...u, bookUnits: u.bookUnits || BOOK_UNITS[u.id] || [], pack: "builtin" }));
  const vocab = VOCAB.map(v => ({ ...v, pack: "builtin" }));
  for (const p of packs) {
    if (p.enabled === false) continue;
    for (const c of p.data.categories || []) if (!cats.find(x => x.id === c.id)) cats.push(c);
    for (const u of p.data.grammar || []) {
      const i = grammar.findIndex(x => x.id === u.id);
      const unit = { ...u, bookUnits: u.bookUnits || [], pack: p.id };
      if (i >= 0) grammar[i] = unit; else grammar.push(unit);
    }
    for (const v of p.data.vocab || []) {
      const i = vocab.findIndex(x => x.id === v.id);
      const topic = { ...v, pack: p.id };
      if (i >= 0) vocab[i] = topic; else vocab.push(topic);
    }
  }
  for (const u of grammar) if (!cats.find(c => c.id === u.cat)) cats.push({ id: u.cat, en: u.cat, zh: u.cat });
  cache = { cats, grammar, vocab, packs };
  return cache;
}

export const content = () => cache;
export const unitById = id => cache.grammar.find(u => u.id === id);
export const topicById = id => cache.vocab.find(v => v.id === id);

// ---- Content pack validation ----
const QTYPES = ["mc", "fill", "order", "error"];

export function validatePack(data) {
  const errs = [];
  if (!data || data.format !== "eiu-pack") errs.push('format must be "eiu-pack"');
  if (!data.id || typeof data.id !== "string") errs.push("id is required");
  if (!data.name) errs.push("name is required");
  (data.grammar || []).forEach((u, i) => {
    const w = `grammar[${i}]`;
    if (!u.id || !u.title) errs.push(`${w}: id and title are required`);
    if (!u.cat) errs.push(`${w}: cat is required`);
    if (!Array.isArray(u.points)) errs.push(`${w}: points must be an array`);
    (u.ex || []).forEach((q, j) => {
      const qw = `${w}.ex[${j}]`;
      if (!QTYPES.includes(q.t)) errs.push(`${qw}: t must be one of ${QTYPES.join(", ")}`);
      if (q.t === "mc" && (!Array.isArray(q.o) || typeof q.a !== "number")) errs.push(`${qw}: mc needs o[] and a`);
      if (q.t === "fill" && !Array.isArray(q.a)) errs.push(`${qw}: fill needs a[]`);
      if (q.t === "order" && !q.words) errs.push(`${qw}: order needs words`);
      if (q.t === "error" && (!Array.isArray(q.parts) || typeof q.a !== "number")) errs.push(`${qw}: error needs parts[] and a`);
    });
  });
  (data.vocab || []).forEach((v, i) => {
    if (!v.id || !v.en || !Array.isArray(v.words)) errs.push(`vocab[${i}]: id, en and words[] are required`);
    else v.words.forEach((w, j) => { if (!w.w) errs.push(`vocab[${i}].words[${j}]: w is required`); });
  });
  if (errs.length > 8) return errs.slice(0, 8).concat(`… ${errs.length - 8} more`);
  return errs;
}

export async function importPack(text) {
  let data;
  try { data = JSON.parse(text); } catch (e) { throw new Error("JSON: " + e.message); }
  const errs = validatePack(data);
  if (errs.length) throw new Error(errs.join("\n"));
  await idb.put("packs", { id: data.id, name: data.name, version: data.version || "", author: data.author || "", enabled: true, at: Date.now(), data });
  return loadContent();
}

export async function setPackEnabled(id, enabled) {
  const p = await idb.get("packs", id);
  if (p) { p.enabled = enabled; await idb.put("packs", p); }
  return loadContent();
}
export async function deletePack(id) { await idb.del("packs", id); return loadContent(); }
