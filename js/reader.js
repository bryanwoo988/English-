// In-app PDF reader for books the user imports. Files stay in IndexedDB on the device.
import { idb, myWord, myWordSave } from "./store.js";
import { esc, toast } from "./util.js";
import { t } from "./i18n.js";
import { icon } from "./icons.js";
import { content } from "./content.js";
import { speak, canSpeak } from "./speech.js";

let pdfjs;
async function lib() {
  if (!pdfjs) {
    pdfjs = await import("../vendor/pdfjs/pdf.min.mjs");
    pdfjs.GlobalWorkerOptions.workerSrc = new URL("../vendor/pdfjs/pdf.worker.min.mjs", import.meta.url).href;
  }
  return pdfjs;
}

export async function addBooks(files) {
  const added = [];
  for (const f of files) {
    if (!/pdf$/i.test(f.type) && !/\.pdf$/i.test(f.name)) continue;
    if (!f.size) throw new Error(f.name + ": 0 B");
    const id = "b" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const buf = await f.arrayBuffer();
    let pages = 0;
    try { const p = await lib(); const doc = await p.getDocument({ data: buf.slice(0) }).promise; pages = doc.numPages; doc.destroy(); } catch (e) { /* still store it */ }
    const name = f.name.replace(/\.pdf$/i, "").replace(/[_\[\]]+/g, " ").trim();
    const kind = /grammar/i.test(name) ? "grammar" : /vocab/i.test(name) ? "vocab" : "other";
    await idb.put("files", buf, id);
    await idb.put("books", { id, name, size: f.size, pages, kind, unit1: 0, perUnit: 2, last: 1, marks: [], at: Date.now() });
    added.push(id);
  }
  return added;
}

export const listBooks = () => idb.all("books").then(b => (b || []).sort((a, z) => a.at - z.at));
export const getBook = id => idb.get("books", id);
export const saveBook = b => idb.put("books", b);
export async function deleteBook(id) { await idb.del("books", id); await idb.del("files", id); }

export function unitPage(book, unit) {
  if (!book.unit1) return null;
  return book.unit1 + (unit - 1) * (book.perUnit || 2);
}
export function pageUnit(book, page) {
  if (!book.unit1 || page < book.unit1) return null;
  return Math.floor((page - book.unit1) / (book.perUnit || 2)) + 1;
}

// Render the reader into root. Returns a cleanup function.
export async function openReader(root, id, startPage) {
  const book = await getBook(id);
  const stored = await idb.get("files", id);
  if (!book || !stored) { root.innerHTML = `<div class="card">Not found</div>`; return () => {}; }
  const p = await lib();
  // Books imported before v1.4.1 were stored as Blobs, later ones as ArrayBuffers.
  const data = stored instanceof ArrayBuffer ? stored.slice(0) : await stored.arrayBuffer();
  const doc = await p.getDocument({ data }).promise;
  let page = Math.min(Math.max(1, startPage || book.last || 1), doc.numPages);
  let zoom = 1;
  let task = null;

  root.innerHTML = `
    <div class="reader">
      <div class="reader-bar">
        <a class="icon-btn" href="#/books" aria-label="${t("backTo")}">${icon("arrow-left")}</a>
        <div class="reader-name">${esc(book.name)}</div>
        <button class="icon-btn" id="r-mark" title="${t("bookmark")}">${icon("bookmark")}</button>
        <button class="icon-btn" id="r-menu" title="${t("settings")}">${icon("ellipsis")}</button>
      </div>
      <div class="reader-panel" hidden></div>
      <div class="reader-stage"><div class="reader-sheet"><canvas></canvas><span class="word-hl" hidden></span></div></div>
      <div class="word-pop" hidden></div>
      <div class="reader-nav">
        <button class="icon-btn" id="r-prev" aria-label="Previous">${icon("chevron-left")}</button>
        <div class="reader-page"><input id="r-page" type="number" min="1" max="${doc.numPages}" inputmode="numeric"> / ${doc.numPages} <span id="r-unit" class="muted small"></span></div>
        <button class="icon-btn" id="r-zoomout" aria-label="Zoom out">${icon("zoom-out")}</button>
        <button class="icon-btn" id="r-zoomin" aria-label="Zoom in">${icon("zoom-in")}</button>
        <button class="icon-btn" id="r-next" aria-label="Next">${icon("chevron-right")}</button>
      </div>
    </div>`;
  const stage = root.querySelector(".reader-stage");
  const canvas = root.querySelector("canvas");
  const pageInput = root.querySelector("#r-page");
  const panel = root.querySelector(".reader-panel");
  const hl = root.querySelector(".word-hl");
  const pop = root.querySelector(".word-pop");
  let words = null; // text on the current page, for tapping words: { items, text }

  async function draw() {
    pageInput.value = page;
    const u = pageUnit(book, page);
    root.querySelector("#r-unit").textContent = u ? `· ${t("unit")} ${u}` : "";
    root.querySelector("#r-mark").classList.toggle("on", book.marks.includes(page));
    book.last = page; saveBook(book);
    const pg = await doc.getPage(page);
    const base = pg.getViewport({ scale: 1 });
    const width = Math.max(200, stage.clientWidth - 16);
    const scale = (width / base.width) * zoom;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const vp = pg.getViewport({ scale: scale * dpr });
    if (task) { try { task.cancel(); } catch (e) { /* ignore */ } }
    canvas.width = vp.width; canvas.height = vp.height;
    canvas.style.width = vp.width / dpr + "px"; canvas.style.height = vp.height / dpr + "px";
    task = pg.render({ canvasContext: canvas.getContext("2d"), viewport: vp });
    closePop();
    words = null;
    const shown = page;
    pageText(p, pg, pg.getViewport({ scale })).then(w => { if (page === shown) words = w; }).catch(() => {});
    try { await task.promise; } catch (e) { /* cancelled */ }
  }

  // ---- Tap a word to add it to My words ----
  function closePop() { pop.hidden = true; pop.innerHTML = ""; hl.hidden = true; }
  canvas.addEventListener("click", e => {
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    if (!words) return;
    if (!words.items.length) { toast(t("noTextOnPage"), 3500); return; }
    const hit = wordAt(words, x, y);
    if (!hit) { closePop(); return; }
    Object.assign(hl.style, { left: hit.box.x + "px", top: hit.box.y + "px", width: hit.box.w + "px", height: hit.box.h + "px" });
    hl.hidden = false;
    showWord(hit);
  });
  function showWord(hit) {
    const w = cleanWord(hit.word, hit.sentence);
    const known = builtIn(w);
    const mine = myWord(w) || (known && myWord(known.w));
    const ex = hit.sentence;
    const exHtml = esc(ex).replace(new RegExp(`\\b(${escRe(esc(hit.word))})\\b`), "<b>$1</b>");
    pop.innerHTML = `
      <div class="wp-head">
        <span class="wp-w">${esc(w)}</span>${known && known.w.toLowerCase() !== w.toLowerCase() ? `<span class="wp-base">← ${esc(known.w)}</span>` : ""}
        ${canSpeak() ? `<button class="say" id="wp-say" aria-label="${t("play")}">${icon("volume-2")}</button>` : ""}
        <span class="sp"></span>
        <button class="icon-btn" id="wp-x" aria-label="${t("close")}">${icon("x")}</button>
      </div>
      ${known ? `<div class="wp-known">${esc([known.pos, known.zh, known.def].filter(Boolean).join(" · "))}</div>` : ""}
      ${ex ? `<div class="wp-ex">${exHtml}</div>` : ""}
      <input id="wp-zh" type="text" autocomplete="off" enterkeyhint="done" placeholder="${esc(t("meaningPh"))}" value="${esc(mine?.zh || known?.zh || "")}">
      <div class="wp-acts">
        <a class="btn ghost small" target="_blank" rel="noopener" href="https://dictionary.cambridge.org/dictionary/english-chinese-simplified/${encodeURIComponent((known ? known.w : w).toLowerCase())}">${icon("search")} ${t("lookUp")}</a>
        <button class="btn primary small" id="wp-add">${mine ? icon("check") + " " + t("updateWord") : icon("plus") + " " + t("addToMyWords")}</button>
      </div>`;
    pop.hidden = false;
    const say = pop.querySelector("#wp-say");
    if (say) say.onclick = () => speak(w);
    pop.querySelector("#wp-x").onclick = closePop;
    const zh = pop.querySelector("#wp-zh");
    const add = () => {
      myWordSave({ w: mine ? mine.w : w, zh: zh.value, ex, src: `${book.name} · p.${page}` });
      toast(mine ? t("wordUpdated") : t("wordAdded"));
      closePop();
    };
    pop.querySelector("#wp-add").onclick = add;
    zh.onkeydown = e => { if (e.key === "Enter") add(); };
  }
  const go = n => { page = Math.min(Math.max(1, n), doc.numPages); draw(); stage.scrollTo(0, 0); };

  root.querySelector("#r-prev").onclick = () => go(page - 1);
  root.querySelector("#r-next").onclick = () => go(page + 1);
  root.querySelector("#r-zoomin").onclick = () => { zoom = Math.min(3, zoom + 0.25); draw(); };
  root.querySelector("#r-zoomout").onclick = () => { zoom = Math.max(0.5, zoom - 0.25); draw(); };
  pageInput.onchange = () => go(+pageInput.value || 1);
  root.querySelector("#r-mark").onclick = () => {
    const i = book.marks.indexOf(page);
    if (i >= 0) book.marks.splice(i, 1); else book.marks.push(page);
    book.marks.sort((a, b) => a - b); saveBook(book); draw();
  };
  root.querySelector("#r-menu").onclick = () => { panel.hidden = !panel.hidden; if (!panel.hidden) drawPanel(); };

  function drawPanel() {
    panel.innerHTML = `
      <div class="row gap wrap">
        <label class="field">${t("goUnit")} <input id="p-unit" type="number" min="1" inputmode="numeric" style="width:5em"></label>
        <button class="btn small" id="p-go">${t("open")}</button>
        <button class="btn small ghost" id="p-set">${t("setUnit1Here")}</button>
      </div>
      <div class="row gap wrap">
        <label class="field">${t("unit1Page")} <input id="p-u1" type="number" min="1" value="${book.unit1 || ""}" style="width:5em"></label>
        <label class="field">${t("pagesPerUnit")} <input id="p-per" type="number" min="1" value="${book.perUnit || 2}" style="width:4em"></label>
      </div>
      ${book.marks.length ? `<div class="marks"><b>${t("bookmarks")}:</b> ${book.marks.map(m => `<button class="chip" data-p="${m}">p.${m}</button>`).join("")}</div>` : ""}`;
    panel.querySelector("#p-go").onclick = () => {
      const pg = unitPage(book, +panel.querySelector("#p-unit").value);
      if (pg) go(pg); else toast(t("unit1Page") + "?");
    };
    panel.querySelector("#p-set").onclick = () => { book.unit1 = page; saveBook(book); drawPanel(); draw(); toast("✓"); };
    panel.querySelector("#p-u1").onchange = e => { book.unit1 = +e.target.value || 0; saveBook(book); draw(); };
    panel.querySelector("#p-per").onchange = e => { book.perUnit = Math.max(1, +e.target.value || 2); saveBook(book); draw(); };
    panel.querySelectorAll("[data-p]").forEach(b => b.onclick = () => go(+b.dataset.p));
  }

  // Keyboard and swipe navigation.
  const onKey = e => {
    if (e.target.tagName === "INPUT") return;
    if (e.key === "ArrowRight" || e.key === "PageDown") go(page + 1);
    if (e.key === "ArrowLeft" || e.key === "PageUp") go(page - 1);
  };
  let sx = null, sy = 0;
  stage.addEventListener("touchstart", e => { if (e.touches.length === 1 && zoom === 1) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; } }, { passive: true });
  stage.addEventListener("touchend", e => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(page + (dx < 0 ? 1 : -1));
    sx = null;
  });
  const onResize = () => draw();
  document.addEventListener("keydown", onKey);
  window.addEventListener("resize", onResize);
  if (book.pages !== doc.numPages) { book.pages = doc.numPages; saveBook(book); }
  await draw();
  if (!localStorage.getItem("eiu-tapword-hint")) { localStorage.setItem("eiu-tapword-hint", "1"); toast(t("tapWordHint"), 4500); }
  return () => { document.removeEventListener("keydown", onKey); window.removeEventListener("resize", onResize); doc.destroy(); };
}

// ---- Words on a PDF page ----
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const WORD = /[A-Za-z][A-Za-z'’]*(?:-[A-Za-z]+)*/g;
let measureCtx;
function measure(str, font) {
  measureCtx = measureCtx || document.createElement("canvas").getContext("2d");
  measureCtx.font = font;
  return measureCtx.measureText(str).width;
}

// The page's text pieces with their boxes in CSS pixels, plus the page text joined up.
export async function pageText(p, pg, vp) {
  const tc = await pg.getTextContent();
  const items = [];
  let text = "";
  for (const it of tc.items) {
    if (!it.str) { if (it.hasEOL) text += " "; continue; }
    const m = p.Util.transform(vp.transform, it.transform);
    const h = Math.hypot(m[2], m[3]);
    const w = it.width * vp.scale;
    const upright = Math.abs(m[1]) < 0.01 && Math.abs(m[2]) < 0.01;
    if (upright && h > 0 && w > 0) items.push({ str: it.str, x: m[4], y: m[5] - h, w, h, at: text.length });
    text += it.str + (it.hasEOL ? " " : "");
  }
  return { items, raw: text };
}

// The word under a tap, with its box and the sentence it is in.
export function wordAt(page, x, y) {
  const pad = 4;
  const hits = page.items.filter(it => x >= it.x - pad && x <= it.x + it.w + pad && y >= it.y - pad && y <= it.y + it.h + pad);
  if (!hits.length) return null;
  // The smallest box wins when pieces overlap.
  const it = hits.sort((a, b) => a.w * a.h - b.w * b.h)[0];
  const font = `${it.h}px Georgia, serif`;
  const k = it.w / (measure(it.str, font) || 1);
  let best = null, bestD = Infinity;
  for (const m of it.str.matchAll(WORD)) {
    const x0 = it.x + measure(it.str.slice(0, m.index), font) * k;
    const x1 = x0 + measure(m[0], font) * k;
    const d = x < x0 ? x0 - x : x > x1 ? x - x1 : 0;
    if (d < bestD) { bestD = d; best = { word: m[0].replace(/[’']+$/, ""), index: m.index, box: { x: x0 - 2, y: it.y - 1, w: x1 - x0 + 4, h: it.h + 2 } }; }
  }
  if (!best || bestD > Math.max(12, it.h)) return null;
  best.sentence = sentenceAt(page.raw, it.at + best.index);
  return best;
}

export function sentenceAt(text, pos) {
  let a = pos, z = pos;
  while (a > 0 && !/[.!?]/.test(text[a - 1]) && pos - a < 220) a--;
  while (z < text.length && !/[.!?]/.test(text[z]) && z - pos < 220) z++;
  if (z < text.length) z++;
  return text.slice(a, z).replace(/\s+/g, " ").replace(/^[^A-Za-z0-9"“(]+/, "").trim();
}

// "Running" at the start of a sentence becomes "running"; "English", names and acronyms keep their capitals.
export function cleanWord(w, sentence = "") {
  const first = sentence.replace(/^[^A-Za-z]+/, "").startsWith(w);
  return first && /^[A-Z][a-z’'-]+$/.test(w) ? w.toLowerCase() : w;
}

// The app's own entry for a word or its base form (runs → run, studied → study).
function builtIn(w) {
  const all = (content()?.vocab || []).flatMap(v => v.words);
  const find = s => all.find(x => x.w.toLowerCase() === s);
  const l = w.toLowerCase();
  const forms = [l];
  if (l.endsWith("ies")) forms.push(l.slice(0, -3) + "y");
  if (l.endsWith("ied")) forms.push(l.slice(0, -3) + "y");
  if (l.endsWith("es")) forms.push(l.slice(0, -2));
  if (l.endsWith("s")) forms.push(l.slice(0, -1));
  if (l.endsWith("ed")) forms.push(l.slice(0, -2), l.slice(0, -1));
  if (l.endsWith("ing")) forms.push(l.slice(0, -3), l.slice(0, -3) + "e");
  if (/(.)\1(ed|ing)$/.test(l)) forms.push(l.replace(/(.)\1(ed|ing)$/, "$1"));
  for (const f of forms) { const x = find(f); if (x) return x; }
  return null;
}
