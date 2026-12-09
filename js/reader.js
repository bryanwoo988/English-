// In-app PDF reader for books the user imports. Files stay in IndexedDB on the device.
import { idb } from "./store.js";
import { esc, toast } from "./util.js";
import { t } from "./i18n.js";
import { icon } from "./icons.js";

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
    const id = "b" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const buf = await f.arrayBuffer();
    let pages = 0;
    try { const p = await lib(); const doc = await p.getDocument({ data: buf.slice(0) }).promise; pages = doc.numPages; doc.destroy(); } catch (e) { /* still store it */ }
    const name = f.name.replace(/\.pdf$/i, "").replace(/[_\[\]]+/g, " ").trim();
    const kind = /grammar/i.test(name) ? "grammar" : /vocab/i.test(name) ? "vocab" : "other";
    await idb.put("files", new Blob([buf], { type: "application/pdf" }), id);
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
  const blob = await idb.get("files", id);
  if (!book || !blob) { root.innerHTML = `<div class="card">Not found</div>`; return () => {}; }
  const p = await lib();
  const doc = await p.getDocument({ data: await blob.arrayBuffer() }).promise;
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
      <div class="reader-stage"><canvas></canvas></div>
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
    try { await task.promise; } catch (e) { /* cancelled */ }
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
  return () => { document.removeEventListener("keydown", onKey); window.removeEventListener("resize", onResize); doc.destroy(); };
}
