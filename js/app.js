import { t, L, setLang, getLang } from "./i18n.js";
import { esc, $, $$, shuffle, sample, toast, download, pickFile, fmtBytes, ranges } from "./util.js";
import * as S from "./store.js";
import { loadContent, content, unitById, topicById, importPack, setPackEnabled, deletePack } from "./content.js";
import { runQuiz } from "./quiz.js";
import { speak, canSpeak, englishVoices } from "./speech.js";
import { PLACEMENT } from "./data/placement.js";
import * as R from "./reader.js";
import { icon, hasIcon, TOPIC_ICONS } from "./icons.js";
import { LIGHT_LOOKS, DARK_LOOKS, applyTheme, isDark, onSystemThemeChange } from "./themes.js";
import { RELEASES, APP_VERSION } from "./releases.js";
import * as A from "./account.js";

const APP_URL = "https://bryanwoo988.github.io/English-/";
const view = $("#view");
const shareStatic = $("#share-static");
let cleanup = null;
let installEvt = null;
const UPD = { reg: null, ready: false };
// Filters kept while moving between pages.
const ui = { gCat: "all", gQ: "", vQ: "" };

// ---------- helpers ----------
const zhOn = () => S.settings().showZh || getLang() === "zh";
const say = text => canSpeak() ? `<button class="say" data-say="${esc(text)}" aria-label="${t("play")}">${icon("volume-2")}</button>` : "";
const wireSay = (root = view) => $$("[data-say]", root).forEach(b => b.onclick = e => { e.preventDefault(); e.stopPropagation(); speak(b.dataset.say); });
const topicIcon = v => icon(TOPIC_ICONS[v.id] || (hasIcon(v.icon) ? v.icon : "book-open"));
const unitBest = id => S.get().grammar[id]?.best;
const catName = id => L(content().cats.find(c => c.id === id)) || id;
const cardId = (topic, w) => `v|${topic}|${w}`;
const chev = `<span class="chev-r">${icon("chevron-right")}</span>`;
function findCard(id) {
  if (id.startsWith("m|")) {
    const m = S.myWord(id.slice(2));
    return m ? { topic: null, word: { w: m.w, zh: m.zh, ex: m.ex } } : null;
  }
  const [, topic, w] = id.split("|");
  const tp = topicById(topic);
  const word = tp && tp.words.find(x => x.w === w);
  return word ? { topic: tp, word } : null;
}
function score(pct) {
  if (pct === undefined) return "";
  return `<span class="score ${pct >= 80 ? "good" : pct < 50 ? "low" : ""}">${pct}%</span>`;
}
function row({ href, num, name, meta, right = "", cls = "" }) {
  return `<a class="book-row ${cls}" href="${esc(href)}"><span class="num">${num}</span>
    <span class="info"><span class="name">${name}</span>${meta ? `<span class="meta">${meta}</span>` : ""}</span>${right}${chev}</a>`;
}
function searchBox(id, ph, value) {
  return `<label class="search">${icon("search")}<input id="${id}" type="search" enterkeyhint="search" autocomplete="off" placeholder="${esc(ph)}" value="${esc(value || "")}">
    <button class="clear" type="button" ${value ? "" : "hidden"} aria-label="${t("close")}">${icon("x")}</button></label>`;
}
function wireSearch(id, onInput) {
  const input = $("#" + id), clear = input.parentElement.querySelector(".clear");
  input.oninput = () => { clear.hidden = !input.value; onInput(input.value); };
  clear.onclick = () => { input.value = ""; clear.hidden = true; onInput(""); input.focus(); };
  return input;
}
function setHeader(title, back, backLabel, actions = "") {
  $("#title").textContent = title;
  document.title = title === t("appName") ? title : `${title} · ${t("appName")}`;
  const b = $("#back");
  b.hidden = !back;
  if (back) { b.href = back; $("#back-label").textContent = backLabel || t("back"); }
  $("#actions").innerHTML = actions;
}
function navActive(tab) {
  $$(".bottomnav a").forEach(a => a.classList.toggle("on", a.dataset.tab === tab));
  const due = S.srsDue().length;
  const b = $("#due-badge");
  b.textContent = due > 99 ? "99+" : due;
  b.hidden = !due;
}

// ---------- router ----------
const routes = [
  [/^\/?$/, home],
  [/^\/grammar$/, grammarList],
  [/^\/grammar\/([^/]+)$/, unitView],
  [/^\/grammar\/([^/]+)\/practice$/, unitPractice],
  [/^\/mixed$/, mixedPractice],
  [/^\/vocab$/, vocabList],
  [/^\/mywords$/, myWordsView],
  [/^\/mywords\/cards$/, myWordsCards],
  [/^\/vocab\/([^/]+)$/, topicView],
  [/^\/vocab\/([^/]+)\/cards$/, topicCards],
  [/^\/vocab\/([^/]+)\/quiz$/, topicQuiz],
  [/^\/vocab\/([^/]+)\/spell$/, topicSpell],
  [/^\/review$/, reviewView],
  [/^\/review\/cards$/, reviewCards],
  [/^\/mistakes$/, mistakesView],
  [/^\/mistakes\/redo$/, mistakesRedo],
  [/^\/dictation$/, dictation],
  [/^\/placement$/, placement],
  [/^\/books$/, booksView],
  [/^\/books\/([^/]+)$/, readerView],
  [/^\/search$/, searchView],
  [/^\/settings$/, settingsView]
];

async function route() {
  if (cleanup) { try { cleanup(); } catch (e) { /* ignore */ } cleanup = null; }
  // The share block lives in Settings only while Settings is open.
  if (shareStatic.parentElement !== document.body) { shareStatic.hidden = true; document.body.appendChild(shareStatic); }
  if (window.speechSynthesis) speechSynthesis.cancel();
  const [path, qs] = location.hash.slice(1).split("?");
  const params = new URLSearchParams(qs || "");
  document.body.classList.remove("reading");
  for (const [re, fn] of routes) {
    const m = path.match(re);
    if (m) {
      view.innerHTML = "";
      window.scrollTo(0, 0);
      try { await fn(...m.slice(1).map(decodeURIComponent), params); }
      catch (e) { console.error(e); view.innerHTML = `<div class="empty-state">${icon("triangle-alert")}<br>${esc(e.message)}</div>`; }
      wireSay();
      return;
    }
  }
  location.hash = "#/";
}

// ---------- home ----------
function home() {
  setHeader(t("appName")); navActive("home");
  const st = S.get();
  const due = S.srsDue().length;
  const mist = Object.keys(st.mistakes).length;
  const { grammar } = content();
  const done = grammar.filter(u => unitBest(u.id) >= 80).length;
  const srs = S.srsStats();
  const pl = st.placement;
  view.innerHTML = `
    <div class="lead">${t("learnTitle")}</div>
    ${searchBox("home-q", t("searchPh"))}
    ${st.last ? `<a class="continue-card" href="${esc(st.last.hash)}"><span><span class="k">${t("continue")}</span><span class="r" style="display:block">${esc(st.last.title)}</span></span>${icon("chevron-right")}</a>` : ""}
    <div class="stats">
      <div class="stat"><b>${icon("flame")}${S.streak()}</b><span>${t("streak")}</span></div>
      <div class="stat"><b>${S.answeredToday()}</b><span>${t("todayDone")}</span></div>
      <a class="stat" href="#/review"><b>${due}</b><span>${t("dueCards")}</span></a>
    </div>
    <div class="rows">
      ${due ? row({ href: "#/review/cards", num: icon("brain"), name: t("startReview"), meta: `${due} ${t("dueCards")}`, cls: "accent-row" }) : ""}
      ${row({ href: "#/placement", num: icon("target"), name: t("placement"), meta: pl ? `${pl.date} · ${t("score")} ${pl.score}/${pl.total}` : t("placementDesc") })}
    </div>
    ${pl && pl.recommend.length ? `<div class="set-title">${t("recommended")}</div><div class="chips wrap">${pl.recommend.map(unitById).filter(Boolean).map(u => `<a href="#/grammar/${esc(u.id)}">${esc(u.title)}</a>`).join("")}</div>` : ""}
    <div class="set-title">${t("tools")}</div>
    <div class="tiles">
      <a class="tile" href="#/mixed"><span class="num">${icon("shuffle")}</span><b>${t("random")}</b><span>${t("randomDesc")}</span></a>
      <a class="tile" href="#/dictation"><span class="num">${icon("headphones")}</span><b>${t("dictation")}</b><span>${t("dictationDesc")}</span></a>
      <a class="tile" href="#/mistakes"><span class="num">${icon("notebook-pen")}</span><b>${t("mistakes")}</b><span>${mist} ${t("questions")}</span></a>
      <a class="tile" href="#/books"><span class="num">${icon("library")}</span><b>${t("library")}</b><span>${t("libraryRowSub")}</span></a>
    </div>
    <div class="set-title">${t("progress")}</div>
    <div class="set-group">
      <div class="set-col"><div class="row" style="justify-content:space-between"><span>${t("unitsDone")}</span><b>${done} / ${grammar.length}</b></div>
        <div class="bar mt"><span style="width:${(done / grammar.length) * 100}%"></span></div></div>
      <div class="set-row"><span>${t("wordsLearning")}</span><b>${srs.total}</b></div>
      <div class="set-row"><span>${t("mastered")}</span><b>${srs.mastered}</b></div>
    </div>
    ${installEvt ? `<button class="btn primary block" id="install">${icon("smartphone")} ${t("install")}</button>` : ""}`;
  const q = $("#home-q");
  q.onkeydown = e => { if (e.key === "Enter" && q.value.trim()) location.hash = "#/search?q=" + encodeURIComponent(q.value.trim()); };
  q.oninput = () => { if (q.value.trim().length >= 2) location.hash = "#/search?q=" + encodeURIComponent(q.value.trim()); };
  const ib = $("#install");
  if (ib) ib.onclick = doInstall;
}

// ---------- grammar ----------
function grammarList() {
  setHeader(t("grammar")); navActive("grammar");
  const { cats, grammar } = content();
  const used = cats.filter(c => grammar.some(u => u.cat === c.id));
  view.innerHTML = `
    ${searchBox("g-q", t("searchGrammar"), ui.gQ)}
    <div class="chips" id="g-cats">
      <button data-c="all" class="${ui.gCat === "all" ? "on" : ""}">${t("all")}</button>
      ${used.map(c => `<button data-c="${esc(c.id)}" class="${ui.gCat === c.id ? "on" : ""}">${esc(L(c))}</button>`).join("")}
    </div>
    <div id="g-list"></div>`;
  const draw = () => {
    const q = ui.gQ.trim().toLowerCase();
    const list = grammar.map((u, i) => ({ u, n: i + 1 }))
      .filter(({ u }) => ui.gCat === "all" || u.cat === ui.gCat)
      .filter(({ u }) => !q || [u.title, u.hint, u.zh, ...(u.points || []).map(p => p.h)].some(s => s && s.toLowerCase().includes(q)));
    $("#g-list").innerHTML = list.length ? `<div class="rows">${list.map(({ u, n }) => row({
      href: `#/grammar/${u.id}`, num: n, name: esc(u.title),
      meta: esc([u.hint, ui.gCat === "all" ? catName(u.cat) : ""].filter(Boolean).join(" · ")),
      right: score(unitBest(u.id))
    })).join("")}</div>` : `<div class="empty-state">${t("noResults")}</div>`;
  };
  wireSearch("g-q", v => { ui.gQ = v; draw(); });
  $("#g-cats").onclick = e => {
    const b = e.target.closest("[data-c]");
    if (!b) return;
    ui.gCat = b.dataset.c;
    $$("#g-cats button").forEach(x => x.classList.toggle("on", x === b));
    draw();
  };
  draw();
  const on = $("#g-cats .on");
  if (on) on.scrollIntoView({ inline: "center", block: "nearest" });
}

async function unitView(id) {
  const u = unitById(id);
  if (!u) return (location.hash = "#/grammar");
  setHeader(catName(u.cat), "#/grammar", t("grammar")); navActive("grammar");
  S.setLast(`#/grammar/${id}`, u.title);
  const books = (await R.listBooks()).filter(b => b.kind === "grammar" && b.unit1);
  view.innerHTML = `
    <h2 class="unit-title">${esc(u.title)}</h2>
    ${u.hint ? `<div class="unit-hint">${esc(u.hint)}</div>` : ""}
    ${u.zh && zhOn() ? `<div class="keynote">${esc(u.zh)}</div>` : ""}
    ${u.bookUnits?.length ? `<div class="book-link">${icon("book-open")} ${t("inBook")}:
      ${books.length
        ? u.bookUnits.map(n => books.map(b => `<a href="#/books/${esc(b.id)}?unit=${n}" title="${esc(b.name)}">${t("unit")} ${n}</a>`).join("")).join("")
        : `<span>${t("unit")} ${ranges(u.bookUnits)}</span> <a href="#/books">${t("libraryRow")}</a>`}</div>` : ""}
    ${(u.points || []).map((p, i) => `
      <section class="point">
        <h3><span class="n">${String.fromCharCode(65 + i)}</span>${esc(p.h)}</h3>
        ${p.p ? `<p>${esc(p.p)}</p>` : ""}
        ${(p.ex || []).map(x => `<div class="ex">${say(x)}<span>${esc(x)}</span></div>`).join("")}
      </section>`).join("")}
    ${u.ex?.length ? `<a class="cta" href="#/grammar/${esc(id)}/practice">${icon("pencil-line")} ${t("practiceN", { n: u.ex.length })}</a>` : ""}`;
}

function grammarQuestions(u) {
  return u.ex.map((q, i) => ({ ...q, key: `g|${u.id}|${i}`, src: u.title }));
}
function quizHooks(backHash, onRetry, extra = {}) {
  return {
    backHash, onRetry, showZh: zhOn(), ...extra,
    onAnswer: extra.onAnswer || ((q, ok) => { if (!ok && q.key) S.addMistake(q.key, q.src, q); })
  };
}
function unitPractice(id) {
  const u = unitById(id);
  if (!u) return (location.hash = "#/grammar");
  setHeader(u.title, `#/grammar/${id}`, t("learn")); navActive("grammar");
  const start = () => { runQuiz(view, shuffle(grammarQuestions(u)), quizHooks(`#/grammar/${id}`, start, {
    onFinish: (s, n) => S.saveGrammarScore(id, s, n)
  })); wireSay(); };
  start();
}
function mixedPractice() {
  setHeader(t("random"), "#/", t("home")); navActive("home");
  const all = content().grammar.flatMap(u => grammarQuestions(u));
  const start = () => runQuiz(view, sample(all, 10).map(q => ({ ...q, prompt: q.src })), quizHooks("#/", start));
  start();
}

// ---------- vocabulary ----------
function vocabList() {
  setHeader(t("vocab")); navActive("vocab");
  const nMine = S.myWords().length;
  view.innerHTML = `${searchBox("v-q", t("searchVocab"), ui.vQ)}
    <div class="rows">${row({ href: "#/mywords", num: icon("notebook-pen"), name: t("myWords"), meta: esc(t("myWordsN", { n: nMine })), cls: "accent-row" })}</div>
    <div id="v-list"></div>`;
  const draw = () => {
    const { vocab } = content();
    const srs = S.get().srs;
    const q = ui.vQ.trim().toLowerCase();
    const topics = vocab.filter(v => !q || [v.en, v.zh].some(s => s && s.toLowerCase().includes(q)));
    const words = q.length >= 2 ? vocab.flatMap(v => v.words.filter(w => [w.w, w.zh, w.def].some(s => s && s.toLowerCase().includes(q))).map(w => ({ w, v }))).slice(0, 40) : [];
    $("#v-list").innerHTML = `
      ${topics.length ? `<div class="rows">${topics.map(v => {
        const inRev = v.words.filter(w => srs[cardId(v.id, w.w)]).length;
        return row({
          href: `#/vocab/${v.id}`, num: topicIcon(v), name: esc(v.en),
          meta: esc([zhOn() ? v.zh : "", `${v.words.length} ${t("words")}`, inRev ? `${t("inReview")} ${inRev}` : ""].filter(Boolean).join(" · ")),
          right: score(S.get().vocab[v.id]?.quizBest)
        });
      }).join("")}</div>` : ""}
      ${words.length ? `<div class="set-title">${t("matchingWords")}</div><div class="set-group">${words.map(({ w, v }) => `
        <a class="word" href="#/vocab/${esc(v.id)}" style="color:inherit"><div class="main"><span class="w">${esc(w.w)}</span><span class="pos">${esc(w.pos || "")}</span>
          ${zhOn() && w.zh ? `<div class="zh">${esc(w.zh)}</div>` : ""}<div class="def">${esc(v.en)}</div></div>${say(w.w)}</a>`).join("")}</div>` : ""}
      ${!topics.length && !words.length ? `<div class="empty-state">${t("noResults")}</div>` : ""}`;
    wireSay($("#v-list"));
  };
  wireSearch("v-q", v => { ui.vQ = v; draw(); });
  draw();
}

function topicView(id) {
  const tp = topicById(id);
  if (!tp) return (location.hash = "#/vocab");
  setHeader(tp.en, "#/vocab", t("vocab")); navActive("vocab");
  S.setLast(`#/vocab/${id}`, tp.en);
  const all = tp.words.every(w => S.srsHas(cardId(id, w.w)));
  view.innerHTML = `
    <div class="topic-head"><span class="num">${topicIcon(tp)}</span>
      <div><h2>${esc(tp.en)}</h2><div class="sub">${zhOn() && tp.zh ? esc(tp.zh) + " · " : ""}${tp.words.length} ${t("words")}</div></div></div>
    <div class="actions4">
      <a class="on" href="#/vocab/${esc(id)}/cards">${icon("layers")}${t("flashcards")}</a>
      <a href="#/vocab/${esc(id)}/quiz">${icon("list-checks")}${t("quiz")}</a>
      <a href="#/vocab/${esc(id)}/spell">${icon("keyboard")}${t("spelling")}</a>
      <button id="add-all" ${all ? "disabled" : ""}>${all ? icon("check") + t("inReview") : icon("brain") + t("addToReview")}</button>
    </div>
    <div class="set-group">${tp.words.map(w => `
      <div class="word">
        <div class="main">
          <span class="w">${esc(w.w)}</span><span class="pos">${esc(w.pos || "")}</span>${S.srsHas(cardId(id, w.w)) ? `<span class="dot" title="${t("inReview")}"></span>` : ""}
          ${zhOn() && w.zh ? `<div class="zh">${esc(w.zh)}</div>` : ""}
          ${w.def ? `<div class="def">${esc(w.def)}</div>` : ""}
          ${w.ex ? `<div class="exs">${esc(w.ex)} ${say(w.ex)}</div>` : ""}
        </div>
        ${say(w.w)}
      </div>`).join("")}</div>`;
  $("#add-all").onclick = () => { tp.words.forEach(w => S.srsAdd(cardId(id, w.w))); toast(t("added")); topicView(id); wireSay(); navActive("vocab"); };
}

// ---------- my words ----------
function myWordsView() {
  setHeader(t("myWords"), "#/vocab", t("vocab")); navActive("vocab");
  const list = S.myWords();
  view.innerHTML = `
    <div class="keynote">${t("myWordsDesc")}</div>
    <form class="mw-form" id="mw-form" autocomplete="off">
      <input id="mw-w" type="text" autocapitalize="none" spellcheck="false" enterkeyhint="next" placeholder="${esc(t("wordPh"))}" required>
      <div class="row2"><input id="mw-zh" type="text" enterkeyhint="done" placeholder="${esc(t("meaningPh"))}">
        <button class="btn primary" type="submit">${icon("plus")} ${t("addWord")}</button></div>
    </form>
    ${list.length ? `
      <div class="rows">${row({ href: "#/mywords/cards", num: icon("layers"), name: t("flashcards"), meta: `${list.length} ${t("words")}` })}</div>
      <div class="set-group">${list.map(m => `
        <div class="word">
          <div class="main">
            <span class="w">${esc(m.w)}</span>${S.srsHas(S.myCardId(m.w)) ? `<span class="dot" title="${t("inReview")}"></span>` : ""}
            ${m.zh ? `<div class="zh">${esc(m.zh)}</div>` : ""}
            ${m.ex ? `<div class="exs">${esc(m.ex)} ${say(m.ex)}</div>` : ""}
            ${m.src ? `<div class="src">${esc(m.src)}</div>` : ""}
          </div>
          <div class="tools">${say(m.w)}
            <button class="del" data-edit="${esc(m.w)}" aria-label="${t("editMeaning")}">${icon("pencil-line")}</button>
            <button class="del" data-del="${esc(m.w)}" aria-label="${t("del")}">${icon("trash-2")}</button></div>
        </div>`).join("")}</div>` : `<div class="empty-state">${t("myWordsEmpty")}</div>`}`;
  $("#mw-form").onsubmit = e => {
    e.preventDefault();
    const w = $("#mw-w").value.trim();
    if (!w) return;
    const had = S.myWord(w);
    S.myWordSave({ w, zh: $("#mw-zh").value });
    toast(had ? t("wordUpdated") : t("wordAdded"));
    myWordsView(); wireSay(); $("#mw-w").focus();
  };
  $$("[data-edit]").forEach(b => b.onclick = () => {
    const m = S.myWord(b.dataset.edit);
    if (!m) return;
    const zh = prompt(`${m.w} · ${t("editMeaning")}`, m.zh || "");
    if (zh === null) return;
    S.myWordSave({ w: m.w, zh: zh.trim(), keepEmpty: true });
    myWordsView(); wireSay();
  });
  $$("[data-del]").forEach(b => b.onclick = () => {
    if (!confirm(`${b.dataset.del} · ${t("confirmDelete")}`)) return;
    S.myWordDelete(b.dataset.del); myWordsView(); wireSay();
  });
}
function myWordsCards() {
  setHeader(t("flashcards"), "#/mywords", t("myWords")); navActive("vocab");
  const cards = S.myWords().map(m => ({ id: S.myCardId(m.w), word: { w: m.w, zh: m.zh, ex: m.ex } }));
  if (!cards.length) return (location.hash = "#/mywords");
  flashDeck(shuffle(cards), { graded: false, backHash: "#/mywords" });
}

// Flashcard deck. cards: [{id, word, topic}], graded: true uses the review schedule.
function flashDeck(cards, { graded, backHash }) {
  let i = 0, flipped = false, known = 0;
  const draw = () => {
    if (i >= cards.length) {
      view.innerHTML = `<div class="card summary"><div class="ring" style="--p:100"><span>${icon("check", "lg")}</span></div><h2>${t("done")}</h2>
        ${graded ? "" : `<p>${known} / ${cards.length}</p>`}<a class="btn primary" href="${esc(backHash)}">${t("backTo")}</a></div>`;
      navActive(graded ? "review" : "vocab");
      return;
    }
    const { word: w, id } = cards[i];
    view.innerHTML = `
      <div class="quiz-top"><div class="bar"><span style="width:${(i / cards.length) * 100}%"></span></div><div class="quiz-count">${i + 1} / ${cards.length}</div></div>
      <div class="flash ${flipped ? "flipped" : ""}" tabindex="0">
        <div class="flash-word">${esc(w.w)}</div><div class="pos">${esc(w.pos || "")}</div>${say(w.w)}
        ${flipped ? `<div class="flash-back">
          ${zhOn() && w.zh ? `<div class="zh">${esc(w.zh)}</div>` : ""}
          ${w.def ? `<div>${esc(w.def)}</div>` : ""}
          ${w.ex ? `<div class="exs">${esc(w.ex)} ${say(w.ex)}</div>` : ""}
        </div>` : ""}
      </div>
      <div class="grade-row">${!flipped
        ? `<button class="btn primary block" id="flip" style="min-height:56px;font-size:17px;border-radius:14px">${t("showAnswer")}</button>`
        : graded
          ? [["again", 0], ["hard", 1], ["good", 2], ["easy", 3]].map(([k, g]) => `<button class="btn g${g}" data-g="${g}">${t(k)}</button>`).join("")
          : `<button class="btn g0" data-g="0">${t("again")}</button><button class="btn g2" data-g="2">${t("good")}</button>`}</div>`;
    wireSay();
    const flip = () => { flipped = true; draw(); speak(w.w); };
    if (!flipped) { $("#flip").onclick = flip; $(".flash").onclick = flip; }
    $$("[data-g]").forEach(b => b.onclick = () => {
      const g = +b.dataset.g;
      S.recordAnswer();
      if (graded) { S.srsGrade(id, g); if (g === 0) cards.push(cards[i]); }
      else if (g === 0) S.srsAdd(id); else known++;
      i++; flipped = false; draw();
    });
  };
  const onKey = e => {
    if (e.key === " " || e.key === "Enter") { const f = $("#flip"); if (f) { e.preventDefault(); f.click(); } }
    if (/^[1-4]$/.test(e.key)) { const b = $(`[data-g="${+e.key - 1}"]`) || (e.key === "3" && $('[data-g="2"]')); if (b) b.click(); }
  };
  document.addEventListener("keydown", onKey);
  cleanup = () => document.removeEventListener("keydown", onKey);
  draw();
}
function topicCards(id) {
  const tp = topicById(id);
  if (!tp) return (location.hash = "#/vocab");
  setHeader(t("flashcards"), `#/vocab/${id}`, tp.en); navActive("vocab");
  flashDeck(shuffle(tp.words.map(w => ({ id: cardId(id, w.w), word: w, topic: tp }))), { graded: false, backHash: `#/vocab/${id}` });
}

function vocabQuestion(w, tp, pool) {
  const others = sample(pool.filter(x => x.w !== w.w), 3);
  const useZh = zhOn() && w.zh;
  const meaning = x => useZh ? x.zh : x.def;
  const re = new RegExp(`\\b${w.w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
  const modes = ["meaning", "word"];
  if (w.ex && re.test(w.ex)) modes.push("cloze", "cloze");
  const mode = modes[Math.floor(Math.random() * modes.length)];
  const key = `vq|${tp.id}|${w.w}`;
  const base = { key, src: tp.en, e: `${w.w} — ${w.def || ""}`, zh: useZh ? w.zh : "", speakAfter: w.w };
  const o = shuffle([w, ...others]);
  if (mode === "meaning") return { ...base, t: "mc", prompt: t("meaning"), q: w.w, audio: w.w, o: o.map(meaning), a: o.indexOf(w) };
  if (mode === "word") return { ...base, t: "mc", prompt: t("whichWord"), q: meaning(w), o: o.map(x => x.w), a: o.indexOf(w) };
  return { ...base, t: "mc", prompt: t("completeSentence"), q: w.ex.replace(re, "____"), o: o.map(x => x.w), a: o.indexOf(w), speakAfter: w.ex };
}
function topicQuiz(id) {
  const tp = topicById(id);
  if (!tp) return (location.hash = "#/vocab");
  setHeader(t("quiz"), `#/vocab/${id}`, tp.en); navActive("vocab");
  const start = () => runQuiz(view, sample(tp.words, 12).map(w => vocabQuestion(w, tp, tp.words)), quizHooks(`#/vocab/${id}`, start, {
    onFinish: (s, n) => S.saveVocabScore(id, s, n),
    onAnswer: (q, ok) => { if (!ok) { S.addMistake(q.key, q.src, q); S.srsAdd(cardId(id, q.key.split("|")[2])); } }
  }));
  start();
}
function topicSpell(id) {
  const tp = topicById(id);
  if (!tp) return (location.hash = "#/vocab");
  setHeader(t("spelling"), `#/vocab/${id}`, tp.en); navActive("vocab");
  const qs = () => sample(tp.words, 10).map(w => ({
    t: "fill", prompt: t("spellWord"), q: (zhOn() && w.zh ? w.zh + " — " : "") + (w.def || ""), audio: w.w, a: [w.w],
    e: w.ex, key: `vs|${id}|${w.w}`, src: tp.en
  }));
  const start = () => runQuiz(view, qs(), quizHooks(`#/vocab/${id}`, start));
  start();
}

// ---------- review ----------
function reviewView() {
  setHeader(t("review")); navActive("review");
  const due = S.srsDue().length;
  const mist = Object.keys(S.get().mistakes).length;
  const srs = S.srsStats();
  view.innerHTML = `
    <div class="stats">
      <div class="stat"><b>${due}</b><span>${t("dueCards")}</span></div>
      <div class="stat"><b>${srs.total}</b><span>${t("wordsLearning")}</span></div>
      <div class="stat"><b>${srs.mastered}</b><span>${t("mastered")}</span></div>
    </div>
    <div class="rows">
      ${due ? row({ href: "#/review/cards", num: icon("brain"), name: t("startReview"), meta: `${due} ${t("dueCards")}`, cls: "accent-row" })
        : `<div class="card"><b>${t("noDue")}</b><div class="hint" style="margin-top:4px">${t("noDueHint")}</div></div>`}
      ${row({ href: "#/mistakes", num: icon("notebook-pen"), name: t("mistakes"), meta: `${mist} ${t("questions")} · ${t("mistakesDesc")}` })}
      ${row({ href: "#/dictation", num: icon("headphones"), name: t("dictation"), meta: t("dictationDesc") })}
      ${row({ href: "#/mixed", num: icon("shuffle"), name: t("random"), meta: t("randomDesc") })}
    </div>`;
}
function reviewCards() {
  setHeader(t("flashcards"), "#/review", t("review")); navActive("review");
  const cards = shuffle(S.srsDue()).map(id => ({ id, ...findCard(id) })).filter(c => c.word);
  if (!cards.length) { view.innerHTML = `<div class="empty-state">${t("noDue")}<br><a href="#/vocab">${t("vocab")}</a></div>`; return; }
  flashDeck(cards, { graded: true, backHash: "#/review" });
}

function mistakesView() {
  setHeader(t("mistakes"), "#/review", t("review")); navActive("review");
  const list = Object.entries(S.get().mistakes).sort((a, b) => b[1].at - a[1].at);
  if (!list.length) { view.innerHTML = `<div class="empty-state">${t("noMistakes")}<br>${t("mistakesDesc")}</div>`; return; }
  view.innerHTML = `
    <a class="continue-card" href="#/mistakes/redo"><span><span class="k">${list.length} ${t("questions")}</span><span class="r" style="display:block">${t("redoMistakes")}</span></span>${icon("rotate-ccw")}</a>
    <div class="hint" style="margin:0 4px 10px">${t("removed")}</div>
    <div class="set-group">${list.map(([k, m]) => `
      <div class="list-row"><div class="main">
        <div class="sub">${esc(m.src || "")} · ×${m.count}</div>
        <div class="q">${esc(m.q.q || m.q.parts?.join(" ") || m.q.words || m.q.text || "")}</div>
      </div><button class="del" data-del="${esc(k)}" aria-label="${t("del")}">${icon("x")}</button></div>`).join("")}</div>
    <button class="btn danger block" id="clear">${t("clearMistakes")}</button>`;
  $("#clear").onclick = () => { if (confirm(t("confirmDelete"))) { S.clearMistakes(); mistakesView(); } };
  $$("[data-del]").forEach(b => b.onclick = () => { S.removeMistake(b.dataset.del); mistakesView(); });
}
function mistakesRedo() {
  setHeader(t("redoMistakes"), "#/mistakes", t("mistakes")); navActive("review");
  const qs = Object.entries(S.get().mistakes).map(([k, m]) => ({ ...m.q, key: k, src: m.src, prompt: m.q.prompt || m.src }));
  runQuiz(view, shuffle(qs).slice(0, 20), {
    backHash: "#/mistakes", showZh: zhOn(),
    onAnswer: (q, ok) => ok ? S.removeMistake(q.key) : S.addMistake(q.key, q.src, q)
  });
}

function dictation() {
  setHeader(t("dictation"), "#/review", t("review")); navActive("review");
  const { vocab, grammar } = content();
  const sents = [
    ...vocab.flatMap(v => v.words.map(w => w.ex)),
    ...grammar.flatMap(u => (u.points || []).flatMap(p => p.ex || []))
  ].filter(s => s && s.length < 70 && !/[()…]/.test(s));
  const start = () => runQuiz(view, sample(sents, 8).map(s => ({ t: "dict", text: s })), { backHash: "#/review", onRetry: start });
  start();
}

// ---------- placement ----------
function placement() {
  setHeader(t("placement"), "#/", t("home")); navActive("home");
  view.innerHTML = `
    <div class="topic-head"><span class="num">${icon("target")}</span><div><h2>${t("placement")}</h2><div class="sub">${PLACEMENT.length} ${t("questions")}</div></div></div>
    <div class="keynote">${t("placementDesc")}</div>
    <button class="cta" id="go">${t("start")}</button>`;
  $("#go").onclick = () => {
    const wrong = new Set();
    runQuiz(view, PLACEMENT.map(q => ({ ...q })), {
      onAnswer: (q, ok) => { if (!ok) wrong.add(q.u); },
      onFinish: (s, n) => {
        S.get().placement = { date: new Date().toLocaleDateString(), score: s, total: n, recommend: [...wrong] };
        S.save();
        setTimeout(() => {
          const units = [...wrong].map(unitById).filter(Boolean);
          view.insertAdjacentHTML("afterbegin", `<div class="set-title">${t("recommended")}</div>
            ${units.length ? `<div class="rows" style="margin-bottom:16px">${units.map(u => row({ href: `#/grammar/${u.id}`, num: icon("book-open-text"), name: esc(u.title), meta: esc(u.hint || "") })).join("")}</div>` : `<div class="card">${t("allGood")}</div>`}`);
        });
      },
      backHash: "#/"
    });
  };
}

// ---------- books ----------
async function booksView() {
  setHeader(t("library"), "#/", t("home")); navActive("home");
  const books = await R.listBooks();
  view.innerHTML = `
    <div class="keynote">${t("libraryDesc")}</div>
    <button class="cta" id="imp" style="position:static;margin:0 0 16px">${icon("plus")} ${t("importPdf")}</button>
    ${books.length ? `<div class="set-group">${books.map(b => `
      <div class="list-row">
        <a class="main" href="#/books/${esc(b.id)}" style="color:inherit">
          <div class="ttl">${esc(b.name)}</div>
          <div class="sub">${b.pages || "?"} ${t("page")} · ${fmtBytes(b.size)}${b.last > 1 ? ` · p.${b.last}` : ""}</div>
        </a>
        <a class="btn primary small" href="#/books/${esc(b.id)}">${t("open")}</a>
        <button class="del" data-del="${esc(b.id)}" aria-label="${t("del")}">${icon("trash-2")}</button>
      </div>
      <div class="book-cfg">
        <select data-kind="${esc(b.id)}" aria-label="${t("bookType")}">
          ${["grammar", "vocab", "other"].map(k => `<option value="${k}" ${b.kind === k ? "selected" : ""}>${t("book" + k[0].toUpperCase() + k.slice(1))}</option>`).join("")}
        </select>
        <label>${t("unit1Page")} <input type="number" min="1" value="${b.unit1 || ""}" data-u1="${esc(b.id)}" style="width:4.5em"></label>
      </div>`).join("")}</div>` : `<div class="empty-state">${t("noBooks")}</div>`}`;
  $("#imp").onclick = async () => {
    const files = await pickFile("application/pdf,.pdf");
    if (!files.length) return;
    const tw = toast(t("importing"), 0);
    let added = [];
    try { await S.persistStorage(); added = await R.addBooks(files); }
    catch (e) { tw.remove(); alert(`${t("importFailed")}\n\n${e && e.message || e}`); booksView(); return; }
    tw.remove();
    if (!added.length) toast(t("notPdf"), 3500);
    booksView();
  };
  for (const b of books) {
    $(`[data-kind="${b.id}"]`).onchange = async e => { b.kind = e.target.value; await R.saveBook(b); };
    $(`[data-u1="${b.id}"]`).onchange = async e => { b.unit1 = +e.target.value || 0; await R.saveBook(b); toast("✓"); };
    $(`[data-del="${b.id}"]`).onclick = async () => { if (confirm(t("confirmDelete"))) { await R.deleteBook(b.id); booksView(); } };
  }
}
async function readerView(id, params) {
  setHeader(t("library"), "#/books"); navActive("home");
  document.body.classList.add("reading");
  const book = await R.getBook(id);
  if (!book) return (location.hash = "#/books");
  let page = +params.get("p") || null;
  const unit = +params.get("unit");
  if (unit) page = R.unitPage(book, unit) || page;
  view.innerHTML = `<div class="empty-state">…</div>`;
  cleanup = await R.openReader(view, id, page);
}

// ---------- search ----------
function searchView(params) {
  setHeader(t("search"), "#/", t("home")); navActive("home");
  const q0 = params?.get?.("q") || "";
  view.innerHTML = `${searchBox("s-q", t("searchPh"), q0)}<div id="res"></div>`;
  const run = v => {
    const q = v.trim().toLowerCase();
    history.replaceState(null, "", "#/search" + (q ? "?q=" + encodeURIComponent(q) : ""));
    const res = $("#res");
    if (q.length < 2) { res.innerHTML = ""; return; }
    const { grammar, vocab } = content();
    const units = grammar.filter(u => [u.title, u.hint, u.zh, ...(u.points || []).map(p => p.h)].some(s => s && s.toLowerCase().includes(q))).slice(0, 20);
    const words = vocab.flatMap(v => v.words.filter(w => [w.w, w.zh, w.def].some(s => s && s.toLowerCase().includes(q))).map(w => ({ w, v }))).slice(0, 40);
    res.innerHTML = (!units.length && !words.length) ? `<div class="empty-state">${t("noResults")}</div>` : `
      ${units.length ? `<div class="set-title">${t("grammar")}</div><div class="rows">${units.map(u => row({ href: `#/grammar/${u.id}`, num: icon("book-open-text"), name: esc(u.title), meta: esc(u.hint || "") })).join("")}</div>` : ""}
      ${words.length ? `<div class="set-title">${t("vocab")}</div><div class="set-group">${words.map(({ w, v }) => `<a class="word" href="#/vocab/${esc(v.id)}" style="color:inherit"><div class="main"><span class="w">${esc(w.w)}</span><span class="pos">${esc(w.pos || "")}</span>${zhOn() && w.zh ? `<div class="zh">${esc(w.zh)}</div>` : ""}<div class="def">${esc(v.en)}</div></div>${say(w.w)}</a>`).join("")}</div>` : ""}`;
    wireSay(res);
  };
  const input = wireSearch("s-q", run);
  run(q0);
  setTimeout(() => { input.focus(); input.setSelectionRange(input.value.length, input.value.length); }, 50);
}

// ---------- settings ----------
function verCard() {
  const when = window.WhatsNew?.updatedAt?.() || RELEASES[0].date;
  const st = UPD.ready ? `<span class="v-up">${t("updateNow")}</span>` : `<span class="v-ok">✓ ${t("upToDate")}</span>`;
  return `<button class="verc" id="verc"><img src="icons/icon-192.png" alt="">
    <span class="v-t"><b>${esc(t("appName"))} v${esc(APP_VERSION)}</b><small>${esc(t("published", { d: when }))}</small></span>${st}</button>`;
}
function looksHTML(list, current) {
  return `<div class="looks">${list.map(l => `
    <button class="look ${l.id === current ? "on" : ""}" data-look="${l.id}" aria-pressed="${l.id === current}">
      <span class="look-prev" style="background:${l.bg}"><span class="look-card" style="background:${l.card}"><i style="background:${l.accent}"></i><b></b></span></span>
      <span class="look-name">${esc(L(l))}</span>
    </button>`).join("")}</div>`;
}
function seg(id, value, opts) {
  return `<div class="seg full" id="${id}">${opts.map(([v, label]) => `<button data-v="${v}" class="${String(v) === String(value) ? "on" : ""}">${esc(label)}</button>`).join("")}</div>`;
}
const GOOGLE_G = `<svg class="g-logo" viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>`;
function syncText() {
  const st = A.syncStatus().state;
  return st === "syncing" ? t("syncing") : st === "synced" ? t("synced") : st === "offline" ? t("syncOffline") : st === "error" ? t("syncError") : t("syncOn");
}
function accountHTML() {
  const u = A.user();
  if (u) {
    const initial = esc((u.name || u.email || "?").trim().charAt(0).toUpperCase());
    const pic = u.picture ? `<img class="acct-pic" src="${esc(u.picture)}" alt="" referrerpolicy="no-referrer">` : "";
    return `<div class="set-row acct-row">
      <span class="acct-av" aria-hidden="true">${pic}<b>${initial}</b></span>
      <div class="lbl acct-main"><span class="acct-name">${esc(u.name)}</span><small>${esc(u.email)}</small></div>
      <button class="btn" id="acct-out">${t("signOut")}</button></div>
    <div class="set-row sync-row"><span class="hint" id="sync-st">${syncText()}</span>
      <button class="btn small ghost" id="sync-now">${icon("rotate-ccw")} ${t("syncNow")}</button></div>`;
  }
  const off = navigator.onLine === false;
  return `<div class="set-col"><span class="lbl hint">${t("signInSub")}</span>
    <button class="btn g-btn" id="acct-in" ${off ? "disabled" : ""}>${GOOGLE_G}<span>${t("signInGoogle")}</span></button>
    ${off ? `<p class="hint acct-note">${t("signInOffline")}</p>` : ""}</div>`;
}
function wireAccount() {
  const box = $("#acct");
  if (!box) return;
  box.innerHTML = accountHTML();
  // Google's picture needs the network: fall back to the first letter.
  const img = $(".acct-pic", box);
  if (img) { img.onerror = () => img.remove(); if (img.complete && !img.naturalWidth) img.remove(); }
  const out = $("#acct-out", box);
  if (out) out.onclick = async () => { out.disabled = true; await A.signOut(); toast(t("signedOut")); };
  const now = $("#sync-now", box);
  if (now) now.onclick = () => A.sync();
  const inb = $("#acct-in", box);
  if (inb) inb.onclick = async () => {
    inb.disabled = true;
    try { await A.signIn(); }
    catch (e) { console.warn(e); toast(navigator.onLine === false ? t("signInOffline") : t("signInError"), 3500); }
    finally { if (inb.isConnected) inb.disabled = navigator.onLine === false; }
  };
}

const RATES = [[0.6, "0.6×"], [0.8, "0.8×"], [0.95, "1×"], [1.15, "1.2×"], [1.3, "1.4×"]];

function settingsView() {
  // Settings redraws itself (language, packs): drop the last draw's listeners first.
  if (cleanup) { try { cleanup(); } catch (e) { /* ignore */ } cleanup = null; }
  setHeader(t("settings")); navActive("settings");
  const s = S.settings();
  const { packs, grammar, vocab } = content();
  const voices = englishVoices();
  const builtinG = grammar.filter(u => u.pack === "builtin").length, builtinV = vocab.filter(v => v.pack === "builtin").length;
  view.innerHTML = `
    ${A.isConfigured() ? `<div class="set-title">${t("account")}</div>
    <div class="set-group" id="acct"></div>` : ""}

    <div class="set-title">${t("version")}</div>
    ${verCard()}
    <div class="ver-links"><a href="#" id="whats-new">${t("history")}</a></div>

    <div class="set-title">${t("interfaceLang")}</div>
    <div class="set-group"><div class="set-col">${seg("s-lang", s.lang, [["zh", "中文"], ["en", "English"]])}</div></div>

    <div class="set-title">${t("appearance")}</div>
    <div class="set-group">
      <div class="set-col">${seg("s-mode", s.theme, [["system", t("followSystem")], ["light", t("light")], ["dark", t("dark")]])}
        <p class="theme-note">${t("modeNote")}</p></div>
      <div class="set-col"><span class="lbl">${t("lightTheme")}</span><div id="s-light">${looksHTML(LIGHT_LOOKS, s.lightTheme)}</div></div>
      <div class="set-col"><span class="lbl">${t("darkTheme")}</span><div id="s-dark">${looksHTML(DARK_LOOKS, s.darkTheme)}</div></div>
    </div>

    <div class="set-title">${t("textSize")}</div>
    <div class="set-group">
      <div class="set-row"><div class="font-row"><span class="a1">A</span><input id="s-fs" type="range" min="14" max="28" step="1" value="${s.fs}" aria-label="${t("textSize")}"><span class="a2">A</span><b id="fs-val">${s.fs}</b></div></div>
      <div class="font-preview"><div class="en">${t("previewEn")}</div><div class="zh">${t("previewZh")}</div></div>
    </div>

    <div class="set-title">${t("study")}</div>
    <div class="set-group">
      <div class="set-row"><div class="lbl">${t("showZh")}<small>${t("showZhSub")}</small></div>
        <label class="switch"><input type="checkbox" id="s-zh" ${s.showZh ? "checked" : ""}><span></span></label></div>
      <a class="set-row" href="#/books" style="color:inherit"><div class="lbl">${t("libraryRow")}<small>${t("libraryRowSub")}</small></div>${chev}</a>
    </div>

    ${canSpeak() ? `
    <div class="set-title">${t("readAloud")}</div>
    <div class="set-group">
      <div class="set-col"><span class="lbl">${t("speechRate")}</span>${seg("s-rate", RATES.reduce((a, [v]) => Math.abs(v - s.rate) < Math.abs(a - s.rate) ? v : a, 0.95), RATES)}</div>
      <div class="set-row"><label for="s-voice" style="white-space:nowrap">${t("voice")}</label>
        <div class="row gap" style="flex:1;justify-content:flex-end;min-width:0"><select id="s-voice" style="flex:1;max-width:240px;min-width:0"><option value="">${t("voiceAuto")}</option>${voices.map(v => `<option ${v.name === s.voice ? "selected" : ""}>${esc(v.name)}</option>`).join("")}</select>
        <button class="btn" id="s-test" aria-label="${t("play")}">${icon("volume-2")}</button></div></div>
    </div>` : ""}

    <div class="set-title">${t("contentPacks")}</div>
    <div class="set-group">
      <div class="list-row"><div class="main"><div class="ttl">${t("builtIn")}</div><div class="sub">${builtinG} ${t("grammar")} · ${builtinV} ${t("vocab")}</div></div></div>
      ${packs.map(p => `<div class="list-row"><div class="main"><div class="ttl">${esc(p.name)}${p.version ? ` <span class="muted small">v${esc(p.version)}</span>` : ""}</div>
        <div class="sub">${esc(p.author ? p.author + " · " : "")}${(p.data.grammar || []).length} ${t("grammar")} · ${(p.data.vocab || []).length} ${t("vocab")}</div></div>
        <label class="switch"><input type="checkbox" data-pk="${esc(p.id)}" ${p.enabled !== false ? "checked" : ""} aria-label="${esc(p.name)}"><span></span></label>
        <button class="del" data-pdel="${esc(p.id)}" aria-label="${t("del")}">${icon("trash-2")}</button></div>`).join("")}
      <div class="list-row"><div class="main"><div class="sub">${t("contentPacksDesc")}</div></div></div>
      <div class="list-row"><button class="btn primary" id="pack-imp">${icon("plus")} ${t("importPack")}</button><a class="btn" href="docs/sample-pack.json" download>sample-pack.json</a></div>
    </div>

    <div class="set-title">${t("shareTitle")}</div>
    <div id="share-slot"></div>

    <div class="set-title">${t("data")}</div>
    <div class="set-group">
      <div class="set-row"><div class="lbl">${t("exportProgress")}</div><button class="btn" id="exp">${icon("download")}</button></div>
      <div class="set-row"><div class="lbl">${t("importProgress")}</div><button class="btn" id="imp">${icon("upload")}</button></div>
      <div class="set-row"><div class="lbl">${t("resetProgress")}</div><button class="btn danger" id="reset">${icon("trash-2")}</button></div>
    </div>
    ${installEvt ? `<button class="btn primary block" id="install">${icon("smartphone")} ${t("install")}</button>` : ""}
    <p class="about">${t("aboutText")}</p>`;

  if (A.isConfigured()) {
    wireAccount();
    const redraw = () => { if (!A.user()) wireAccount(); };
    addEventListener("online", redraw); addEventListener("offline", redraw);
    const stops = [
      A.onChange(u => { wireAccount(); if (u) toast(t("signedInAs", { n: u.name || u.email })); }),
      A.onStatus(() => { const el = $("#sync-st"); if (el) el.textContent = syncText(); })
    ];
    cleanup = () => { stops.forEach(f => f()); removeEventListener("online", redraw); removeEventListener("offline", redraw); };
  }

  // Share block: the one in the page's HTML, moved in here.
  $("#share-slot").replaceWith(shareStatic);
  shareStatic.hidden = false;

  const onSeg = (id, fn) => { $("#" + id).onclick = e => {
    const b = e.target.closest("[data-v]");
    if (!b) return;
    $$(`#${id} button`).forEach(x => x.classList.toggle("on", x === b));
    fn(b.dataset.v);
  }; };
  onSeg("s-lang", v => { S.setSetting("lang", v); applySettings(); const y = window.scrollY; settingsView(); window.scrollTo(0, y); });
  onSeg("s-mode", v => { S.setSetting("theme", v); applySettings(); });
  const pickLook = (box, key, darkSide) => { $(box).onclick = e => {
    const b = e.target.closest("[data-look]");
    if (!b) return;
    S.setSetting(key, b.dataset.look);
    // Picking a look also shows it: a light look switches a fixed dark mode to light, and back.
    const s2 = S.settings();
    if (s2.theme !== "system" && isDark(s2) !== darkSide) { S.setSetting("theme", darkSide ? "dark" : "light"); $$("#s-mode button").forEach(x => x.classList.toggle("on", x.dataset.v === S.settings().theme)); }
    $$(box + " .look").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
    applySettings();
  }; };
  pickLook("#s-light", "lightTheme", false);
  pickLook("#s-dark", "darkTheme", true);
  $("#s-fs").oninput = e => { S.setSetting("fs", +e.target.value); $("#fs-val").textContent = e.target.value; applySettings(); };
  $("#s-zh").onchange = e => S.setSetting("showZh", e.target.checked);
  if (canSpeak()) {
    onSeg("s-rate", v => { S.setSetting("rate", +v); speak("This is how fast I read.", +v); });
    $("#s-voice").onchange = e => S.setSetting("voice", e.target.value);
    $("#s-test").onclick = () => speak("Hello! This is how I sound.");
  }
  $("#whats-new").onclick = e => { e.preventDefault(); window.WhatsNew?.history(); };
  $("#verc").onclick = () => { if (UPD.ready) applyUpdate(); else { checkUpdate(); window.WhatsNew?.history(); } };
  $("#pack-imp").onclick = async () => {
    const files = await pickFile("application/json,.json");
    for (const f of files) {
      try { await importPack(await f.text()); toast(t("packImported") + ": " + f.name); }
      catch (e) { alert(t("packError") + "\n" + e.message); }
    }
    settingsView();
  };
  $$("[data-pk]").forEach(c => c.onchange = async () => { await setPackEnabled(c.dataset.pk, c.checked); });
  $$("[data-pdel]").forEach(b => b.onclick = async () => { if (confirm(t("confirmDelete"))) { await deletePack(b.dataset.pdel); settingsView(); } });
  $("#exp").onclick = () => download(`english-progress-${new Date().toISOString().slice(0, 10)}.json`, S.exportState());
  $("#imp").onclick = async () => {
    const [f] = await pickFile("application/json,.json");
    if (!f) return;
    try { S.importState(await f.text()); applySettings(); toast("✓"); settingsView(); } catch (e) { alert(e.message); }
  };
  $("#reset").onclick = () => { if (confirm(t("confirmReset"))) { S.resetState(); toast("✓"); settingsView(); } };
  const ib = $("#install");
  if (ib) ib.onclick = doInstall;
}

// Share buttons (the block itself is in index.html).
$("#share-copy").onclick = async () => {
  try { await navigator.clipboard.writeText(APP_URL); toast(t("copied")); } catch (e) { toast(APP_URL); }
};
$("#share-more").onclick = async () => {
  if (navigator.share) { try { await navigator.share({ title: t("appName"), url: APP_URL }); } catch (e) { /* cancelled */ } return; }
  try { await navigator.clipboard.writeText(APP_URL); toast(t("copied")); } catch (e) { toast(APP_URL); }
};

// ---------- first-run welcome ----------
function showWelcome() {
  const el = $("#welcome");
  const draw = () => {
    el.innerHTML = `
      <button class="wlang" id="w-lang">${icon("languages")} ${getLang() === "zh" ? "中文" : "English"} ▾</button>
      <div class="rings">${[240, 340, 460, 600].map(d => `<i style="width:${d}px;height:${d}px"></i>`).join("")}</div>
      <div class="hero"><div class="wlogo"><img src="icons/icon-192.png" alt=""></div>
        <div class="tt">English</div><div class="wbar"></div><div class="ss">GRAMMAR · VOCABULARY</div></div>
      <div class="wcard">
        <h2>${t("welcome")}</h2>
        <p class="wlead">${t("welcomeLead")}</p>
        <button class="wbtn p" id="w-start">${t("startLearning")}</button>
        <button class="wbtn g" id="w-test">${icon("target")} ${t("takePlacementFirst")}</button>
        <p class="wfoot">${t("welcomeFoot")}</p>
      </div>`;
    $("#w-lang").onclick = () => { S.setSetting("lang", getLang() === "zh" ? "en" : "zh"); applySettings(); draw(); route(); };
    const close = hash => {
      S.save();
      el.classList.add("leave");
      setTimeout(() => { el.hidden = true; el.classList.remove("leave"); applySettings(); }, 350);
      if (hash) location.hash = hash;
    };
    // Status bar matches the blue welcome screen while it is open.
    const m = document.querySelector('meta[name="theme-color"]:not([media])');
    if (m) m.content = "#1d4f9a";
    $("#w-start").onclick = () => close();
    $("#w-test").onclick = () => close("#/placement");
  };
  draw();
  el.hidden = false;
}

// Signed in: the Settings tab shows the person's Google picture (or initial) instead of the gear.
function navAvatar() {
  const slot = $('.bottomnav a[data-tab="settings"] [data-icon]');
  if (!slot) return;
  const u = A.isConfigured() ? A.user() : null;
  const gear = () => { slot.innerHTML = icon("settings"); };
  if (!u) { gear(); return; }
  const initial = esc((u.name || u.email || "?").trim().charAt(0).toUpperCase());
  slot.innerHTML = `<span class="nav-av"><b>${initial}</b>${u.picture ? `<img src="${esc(u.picture)}" alt="" referrerpolicy="no-referrer">` : ""}</span>`;
  const img = $("img", slot);
  if (img) img.onerror = () => img.remove();
}

// ---------- app shell ----------
function applySettings() {
  const s = S.settings();
  setLang(s.lang);
  applyTheme(s);
  $$("[data-icon]").forEach(el => { if (!el.firstElementChild) el.innerHTML = icon(el.dataset.icon); });
  $$("[data-t]").forEach(el => el.textContent = t(el.dataset.t));
}

async function doInstall() {
  if (!installEvt) return;
  installEvt.prompt();
  await installEvt.userChoice;
  installEvt = null;
  route();
}
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvt = e; });

// Updates: ask first ("A new version is available [Update now] [Later]"), never reload out of the blue.
function applyUpdate() {
  const w = UPD.reg && UPD.reg.waiting;
  if (w) w.postMessage("skipWaiting"); else location.reload();
}
const checkUpdate = () => UPD.reg?.update().catch(() => {});
function updateFound() {
  if (UPD.ready) return;
  UPD.ready = true;
  const v = $("#verc");
  if (v) v.outerHTML = verCard();
  window.WhatsNew?.offerUpdate(applyUpdate);
}
if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(reg => {
    UPD.reg = reg;
    if (reg.waiting && navigator.serviceWorker.controller) updateFound();
    reg.addEventListener("updatefound", () => {
      const nw = reg.installing;
      nw && nw.addEventListener("statechange", () => {
        if (nw.state === "installed" && navigator.serviceWorker.controller) updateFound();
      });
    });
  }).catch(() => { /* ignore */ });
  let reloading = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (UPD.ready && !reloading) { reloading = true; location.reload(); } });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) checkUpdate(); });
  setInterval(() => !document.hidden && checkUpdate(), 15 * 60e3);
}

applySettings();
onSystemThemeChange(() => applySettings());
await loadContent();
// Sign-in and progress sync (only when Firebase is set up in js/config.js).
A.start();
navAvatar();
A.onChange(navAvatar);
A.onRemote(() => {
  // New progress from another device: redraw list pages, but never interrupt a quiz or the reader.
  const path = location.hash.slice(1).split("?")[0];
  if (/^\/?$|^\/(grammar|vocab|review|mistakes)$/.test(path)) route();
  else if (path === "/settings") navActive("settings");
});
window.addEventListener("hashchange", route);
route();
if (S.isNewUser) showWelcome();
window.WhatsNew?.init({
  version: APP_VERSION,
  releases: RELEASES,
  key: "english.seenVersion",
  lang: () => getLang(),
  isNewUser: () => S.isNewUser
});
