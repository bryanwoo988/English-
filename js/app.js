import { t, L, setLang, getLang } from "./i18n.js";
import { esc, $, $$, shuffle, sample, toast, download, pickFile, fmtBytes, ranges } from "./util.js";
import * as S from "./store.js";
import { loadContent, content, unitById, topicById, importPack, setPackEnabled, deletePack } from "./content.js";
import { runQuiz } from "./quiz.js";
import { speak, canSpeak, englishVoices } from "./speech.js";
import { PLACEMENT } from "./data/placement.js";
import * as R from "./reader.js";
import { icon, hasIcon, TOPIC_ICONS } from "./icons.js";

const view = $("#view");
const titleEl = $("#title");
const backEl = $("#back");
let cleanup = null;
let installEvt = null;

// ---------- helpers ----------
const zhOn = () => S.settings().showZh || getLang() === "zh";
const say = text => canSpeak() ? `<button class="icon-btn say" data-say="${esc(text)}" aria-label="${t("play")}">${icon("volume-2")}</button>` : "";
const wireSay = (root = view) => $$("[data-say]", root).forEach(b => b.onclick = e => { e.stopPropagation(); speak(b.dataset.say); });
const topicIcon = v => icon(TOPIC_ICONS[v.id] || (hasIcon(v.icon) ? v.icon : "book-open"));
const unitBest = id => S.get().grammar[id]?.best;
const catName = id => L(content().cats.find(c => c.id === id)) || id;
const cardId = (topic, w) => `v|${topic}|${w}`;
function findCard(id) {
  const [, topic, w] = id.split("|");
  const tp = topicById(topic);
  const word = tp && tp.words.find(x => x.w === w);
  return word ? { topic: tp, word } : null;
}
function badge(pct) {
  if (pct === undefined) return `<span class="pill">${t("notStarted")}</span>`;
  return `<span class="pill ${pct >= 80 ? "good" : pct >= 50 ? "mid" : "low"}">${t("best")} ${pct}%</span>`;
}
function setHeader(title, back) {
  titleEl.textContent = title;
  document.title = title === t("appName") ? title : `${title} · ${t("appName")}`;
  backEl.hidden = !back;
  backEl.onclick = () => { location.hash = back; };
}
function navActive(tab) {
  $$(".tabbar a").forEach(a => a.classList.toggle("active", a.dataset.tab === tab));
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
      catch (e) { console.error(e); view.innerHTML = `<div class="card">${icon("triangle-alert")} ${esc(e.message)}</div>`; }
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
    <div class="stats">
      <div class="stat"><div class="num"><span class="flame">${icon("flame")}</span>${S.streak()}</div><div class="lbl">${t("streak")}</div></div>
      <div class="stat"><div class="num">${S.answeredToday()}</div><div class="lbl">${t("todayDone")}</div></div>
      <a class="stat link" href="#/review"><div class="num">${due}</div><div class="lbl">${t("dueCards")}</div></a>
    </div>
    ${st.last ? `<a class="card link continue" href="${esc(st.last.hash)}"><div class="muted small">${t("continue")}</div><div class="big">${esc(st.last.title)}</div><span class="chev">${icon("chevron-right")}</span></a>` : ""}
    ${due ? `<a class="card link accent" href="#/review/cards"><div class="big">${icon("brain")} ${t("startReview")}</div><div class="muted small">${due} ${t("dueCards")}</div><span class="chev">${icon("chevron-right")}</span></a>` : ""}
    <div class="card">
      <div class="row between"><h3>${icon("target")} ${t("placement")}</h3><a class="btn small ${pl ? "ghost" : "primary"}" href="#/placement">${pl ? t("retake") : t("start")}</a></div>
      ${pl ? placementSummary(pl) : `<p class="muted">${t("placementDesc")}</p>`}
    </div>
    <h3 class="section">${t("tools")}</h3>
    <div class="grid2">
      <a class="tile-card" href="#/mixed"><div class="ico c1">${icon("shuffle")}</div><b>${t("random")}</b><span class="muted small">${t("randomDesc")}</span></a>
      <a class="tile-card" href="#/dictation"><div class="ico c2">${icon("headphones")}</div><b>${t("dictation")}</b><span class="muted small">${t("dictationDesc")}</span></a>
      <a class="tile-card" href="#/mistakes"><div class="ico c3">${icon("notebook-pen")}</div><b>${t("mistakes")}</b><span class="muted small">${mist} ${t("questions")}</span></a>
      <a class="tile-card" href="#/books"><div class="ico c4">${icon("library")}</div><b>${t("library")}</b><span class="muted small">PDF</span></a>
    </div>
    <h3 class="section">${t("progress")}</h3>
    <div class="card">
      <div class="prog-row"><span>${t("unitsDone")}</span><b>${done} / ${grammar.length}</b></div>
      <div class="bar"><span style="width:${(done / grammar.length) * 100}%"></span></div>
      <div class="prog-row"><span>${t("wordsLearning")}</span><b>${srs.total}</b></div>
      <div class="prog-row"><span>${t("mastered")}</span><b>${srs.mastered}</b></div>
    </div>
    ${installEvt ? `<button class="btn block" id="install">${icon("smartphone")} ${t("install")}</button>` : ""}`;
  const ib = $("#install");
  if (ib) ib.onclick = doInstall;
}
function placementSummary(pl) {
  const units = pl.recommend.map(unitById).filter(Boolean);
  return `<div class="muted small">${pl.date} · ${t("score")} ${pl.score}/${pl.total}</div>
    ${units.length ? `<div class="chips">${units.map(u => `<a class="chip" href="#/grammar/${esc(u.id)}">${esc(u.title)}</a>`).join("")}</div>` : `<p>${t("allGood")}</p>`}`;
}

// ---------- grammar ----------
function grammarList() {
  setHeader(t("grammar")); navActive("grammar");
  const { cats, grammar } = content();
  view.innerHTML = cats.map(c => {
    const units = grammar.filter(u => u.cat === c.id);
    if (!units.length) return "";
    return `<h3 class="section">${esc(L(c))}</h3><div class="list">${units.map(u => `
      <a class="item" href="#/grammar/${esc(u.id)}">
        <div class="grow"><div class="item-title">${esc(u.title)}</div><div class="muted small">${esc(u.hint || "")}</div></div>
        ${badge(unitBest(u.id))}<span class="chev">${icon("chevron-right")}</span>
      </a>`).join("")}</div>`;
  }).join("");
}

async function unitView(id) {
  const u = unitById(id);
  if (!u) return (location.hash = "#/grammar");
  setHeader(catName(u.cat), "#/grammar"); navActive("grammar");
  S.setLast(`#/grammar/${id}`, u.title);
  const books = (await R.listBooks()).filter(b => b.kind === "grammar" && b.unit1);
  view.innerHTML = `
    <div class="card">
      <h2>${esc(u.title)}</h2>
      ${u.hint ? `<div class="muted">${esc(u.hint)}</div>` : ""}
      ${u.zh && zhOn() ? `<p class="zh-note">${esc(u.zh)}</p>` : ""}
      ${u.bookUnits?.length ? `<div class="book-link">${icon("book-open")} ${t("inBook")}: ${books.length
        ? u.bookUnits.map(n => books.map(b => `<a class="chip" href="#/books/${esc(b.id)}?unit=${n}" title="${esc(b.name)}">${t("unit")} ${n}</a>`).join("")).join("")
        : `<span class="muted small">${t("unit")} ${ranges(u.bookUnits)} — <a href="#/books">${t("noBookForUnit")}</a></span>`}</div>` : ""}
    </div>
    ${(u.points || []).map((p, i) => `
      <div class="card point">
        <div class="point-h"><span class="num-badge">${String.fromCharCode(65 + i)}</span>${esc(p.h)}</div>
        ${p.p ? `<p>${esc(p.p)}</p>` : ""}
        ${(p.ex || []).map(x => `<div class="example">${say(x)}<span>${esc(x)}</span></div>`).join("")}
      </div>`).join("")}
    ${u.ex?.length ? `<a class="btn primary block sticky-cta" href="#/grammar/${esc(id)}/practice">${icon("pencil-line")} ${t("practiceN", { n: u.ex.length })}</a>` : ""}`;
}

function grammarQuestions(u) {
  return u.ex.map((q, i) => ({ ...q, key: `g|${u.id}|${i}`, src: u.title }));
}
function quizHooks(backHash, onRetry, extra = {}) {
  return {
    backHash, onRetry, showZh: zhOn(), ...extra,
    onAnswer: (q, ok) => { if (!ok && q.key) S.addMistake(q.key, q.src, q); }
  };
}
function unitPractice(id) {
  const u = unitById(id);
  if (!u) return (location.hash = "#/grammar");
  setHeader(u.title, `#/grammar/${id}`); navActive("grammar");
  const start = () => runQuiz(view, shuffle(grammarQuestions(u)), quizHooks(`#/grammar/${id}`, start, {
    onFinish: (s, n) => S.saveGrammarScore(id, s, n)
  }));
  start();
}
function mixedPractice() {
  setHeader(t("random"), "#/"); navActive("home");
  const all = content().grammar.flatMap(u => grammarQuestions(u));
  const start = () => runQuiz(view, sample(all, 10).map(q => ({ ...q, prompt: q.src })), quizHooks("#/", start));
  start();
}

// ---------- vocabulary ----------
function vocabList() {
  setHeader(t("vocab")); navActive("vocab");
  const { vocab } = content();
  const srs = S.get().srs;
  view.innerHTML = `<div class="grid2">${vocab.map(v => {
    const inRev = v.words.filter(w => srs[cardId(v.id, w.w)]).length;
    const best = S.get().vocab[v.id]?.quizBest;
    return `<a class="tile-card" href="#/vocab/${esc(v.id)}">
      <div class="ico">${topicIcon(v)}</div>
      <b>${esc(v.en)}</b>${zhOn() && v.zh ? `<span class="muted small">${esc(v.zh)}</span>` : ""}
      <span class="muted small">${v.words.length} ${t("words")}${inRev ? ` · ${icon("brain", "sm")} ${inRev}` : ""}${best !== undefined ? ` · ${best}%` : ""}</span>
    </a>`;
  }).join("")}</div>`;
}

function topicView(id) {
  const tp = topicById(id);
  if (!tp) return (location.hash = "#/vocab");
  setHeader(tp.en, "#/vocab"); navActive("vocab");
  S.setLast(`#/vocab/${id}`, tp.en);
  const all = tp.words.every(w => S.srsHas(cardId(id, w.w)));
  view.innerHTML = `
    <div class="card">
      <h2 class="row gap"><span class="ico">${topicIcon(tp)}</span>${esc(tp.en)}</h2>${zhOn() && tp.zh ? `<div class="muted">${esc(tp.zh)}</div>` : ""}
      <div class="row gap wrap mt">
        <a class="btn primary" href="#/vocab/${esc(id)}/cards">${icon("layers")} ${t("flashcards")}</a>
        <a class="btn" href="#/vocab/${esc(id)}/quiz">${icon("list-checks")} ${t("quiz")}</a>
        <a class="btn" href="#/vocab/${esc(id)}/spell">${icon("keyboard")} ${t("spelling")}</a>
        <button class="btn ghost" id="add-all" ${all ? "disabled" : ""}>${all ? icon("check") + " " + t("inReview") : icon("brain") + " " + t("addToReview")}</button>
      </div>
    </div>
    <div class="list">${tp.words.map(w => `
      <div class="item word">
        <div class="grow">
          <div class="item-title">${esc(w.w)} <span class="pos">${esc(w.pos || "")}</span>${S.srsHas(cardId(id, w.w)) ? ` <span class="dot" title="${t("inReview")}"></span>` : ""}</div>
          ${zhOn() && w.zh ? `<div class="zh">${esc(w.zh)}</div>` : ""}
          ${w.def ? `<div class="muted small">${esc(w.def)}</div>` : ""}
          ${w.ex ? `<div class="ex-line"><i>${esc(w.ex)}</i> ${say(w.ex)}</div>` : ""}
        </div>
        ${say(w.w)}
      </div>`).join("")}</div>`;
  $("#add-all").onclick = () => { tp.words.forEach(w => S.srsAdd(cardId(id, w.w))); toast(t("added")); topicView(id); wireSay(); navActive("vocab"); };
}

// Flashcard deck. cards: [{id, word, topic}], graded: true uses the review schedule.
function flashDeck(cards, { graded, backHash }) {
  let i = 0, flipped = false, known = 0;
  const draw = () => {
    if (i >= cards.length) {
      view.innerHTML = `<div class="card center summary"><div class="ring" style="--p:100"><span>${icon("check", "lg")}</span></div><h2>${t("done")}</h2>
        ${graded ? "" : `<p>${known} / ${cards.length}</p>`}<a class="btn primary" href="${esc(backHash)}">${t("backTo")}</a></div>`;
      navActive(graded ? "review" : "vocab");
      return;
    }
    const { word: w, id } = cards[i];
    view.innerHTML = `
      <div class="quiz-top"><div class="bar"><span style="width:${(i / cards.length) * 100}%"></span></div><div class="quiz-count">${i + 1} / ${cards.length}</div></div>
      <div class="flash ${flipped ? "flipped" : ""}" tabindex="0">
        <div class="flash-front"><div class="flash-word">${esc(w.w)}</div><div class="pos">${esc(w.pos || "")}</div>${say(w.w)}</div>
        ${flipped ? `<div class="flash-back">
          ${zhOn() && w.zh ? `<div class="zh big">${esc(w.zh)}</div>` : ""}
          ${w.def ? `<div>${esc(w.def)}</div>` : ""}
          ${w.ex ? `<div class="ex-line"><i>${esc(w.ex)}</i> ${say(w.ex)}</div>` : ""}
        </div>` : ""}
      </div>
      <div class="grade-row">${!flipped
        ? `<button class="btn primary block" id="flip">${t("showAnswer")}</button>`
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
  setHeader(tp.en + " · " + t("flashcards"), `#/vocab/${id}`); navActive("vocab");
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
  if (mode === "meaning") {
    const o = shuffle([w, ...others]);
    return { ...base, t: "mc", prompt: t("meaning"), q: w.w, audio: w.w, o: o.map(meaning), a: o.indexOf(w) };
  }
  const o = shuffle([w, ...others]);
  if (mode === "word") return { ...base, t: "mc", prompt: t("whichWord"), q: meaning(w), o: o.map(x => x.w), a: o.indexOf(w) };
  return { ...base, t: "mc", prompt: t("completeSentence"), q: w.ex.replace(re, "____"), o: o.map(x => x.w), a: o.indexOf(w), speakAfter: w.ex };
}
function topicQuiz(id) {
  const tp = topicById(id);
  if (!tp) return (location.hash = "#/vocab");
  setHeader(tp.en + " · " + t("quiz"), `#/vocab/${id}`); navActive("vocab");
  const start = () => runQuiz(view, sample(tp.words, 12).map(w => vocabQuestion(w, tp, tp.words)), quizHooks(`#/vocab/${id}`, start, {
    onFinish: (s, n) => S.saveVocabScore(id, s, n),
    onAnswer: (q, ok) => { if (!ok) { S.addMistake(q.key, q.src, q); S.srsAdd(cardId(id, q.key.split("|")[2])); } }
  }));
  start();
}
function topicSpell(id) {
  const tp = topicById(id);
  if (!tp) return (location.hash = "#/vocab");
  setHeader(tp.en + " · " + t("spelling"), `#/vocab/${id}`); navActive("vocab");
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
  const due = S.srsDue();
  const mist = Object.keys(S.get().mistakes).length;
  const srs = S.srsStats();
  view.innerHTML = `
    <div class="card ${due.length ? "accent" : ""}">
      <h3>${icon("brain")} ${t("flashcards")}</h3>
      ${due.length ? `<p>${due.length} ${t("dueCards")}</p><a class="btn primary" href="#/review/cards">${t("startReview")}</a>`
        : `<p>${t("noDue")}</p><p class="muted small">${t("noDueHint")}</p>`}
      <div class="muted small mt">${t("wordsLearning")}: ${srs.total} · ${t("mastered")}: ${srs.mastered}</div>
    </div>
    <a class="card link" href="#/mistakes"><h3>${icon("notebook-pen")} ${t("mistakes")}</h3><div class="muted">${mist} ${t("questions")} · ${t("mistakesDesc")}</div><span class="chev">${icon("chevron-right")}</span></a>
    <a class="card link" href="#/dictation"><h3>${icon("headphones")} ${t("dictation")}</h3><div class="muted">${t("dictationDesc")}</div><span class="chev">${icon("chevron-right")}</span></a>
    <a class="card link" href="#/mixed"><h3>${icon("shuffle")} ${t("random")}</h3><div class="muted">${t("randomDesc")}</div><span class="chev">${icon("chevron-right")}</span></a>`;
}
function reviewCards() {
  setHeader(t("review"), "#/review"); navActive("review");
  const cards = shuffle(S.srsDue()).map(id => ({ id, ...findCard(id) })).filter(c => c.word);
  if (!cards.length) { view.innerHTML = `<div class="card center"><p>${t("noDue")}</p><a class="btn" href="#/vocab">${t("vocab")}</a></div>`; return; }
  flashDeck(cards, { graded: true, backHash: "#/review" });
}

function mistakesView() {
  setHeader(t("mistakes"), "#/review"); navActive("review");
  const list = Object.entries(S.get().mistakes).sort((a, b) => b[1].at - a[1].at);
  if (!list.length) { view.innerHTML = `<div class="card center"><p>${t("noMistakes")}</p><p class="muted small">${t("mistakesDesc")}</p></div>`; return; }
  view.innerHTML = `
    <div class="row gap"><a class="btn primary" href="#/mistakes/redo">${icon("rotate-ccw")} ${t("redoMistakes")}</a><button class="btn ghost" id="clear">${t("clearMistakes")}</button></div>
    <p class="muted small">${t("removed")}</p>
    <div class="list">${list.map(([k, m]) => `
      <div class="item"><div class="grow">
        <div class="muted small">${esc(m.src || "")} · ×${m.count}</div>
        <div>${esc(m.q.q || m.q.parts?.join(" ") || m.q.words || m.q.text || "")}</div>
      </div><button class="icon-btn" data-del="${esc(k)}" aria-label="${t("del")}">${icon("x")}</button></div>`).join("")}</div>`;
  $("#clear").onclick = () => { if (confirm(t("confirmDelete"))) { S.clearMistakes(); mistakesView(); } };
  $$("[data-del]").forEach(b => b.onclick = () => { S.removeMistake(b.dataset.del); mistakesView(); });
}
function mistakesRedo() {
  setHeader(t("redoMistakes"), "#/mistakes"); navActive("review");
  const qs = Object.entries(S.get().mistakes).map(([k, m]) => ({ ...m.q, key: k, src: m.src, prompt: m.q.prompt || m.src }));
  runQuiz(view, shuffle(qs).slice(0, 20), {
    backHash: "#/mistakes", showZh: zhOn(),
    onAnswer: (q, ok) => ok ? S.removeMistake(q.key) : S.addMistake(q.key, q.src, q)
  });
}

function dictation() {
  setHeader(t("dictation"), "#/review"); navActive("review");
  const { vocab, grammar } = content();
  const sents = [
    ...vocab.flatMap(v => v.words.map(w => w.ex)),
    ...grammar.flatMap(u => (u.points || []).flatMap(p => p.ex || []))
  ].filter(s => s && s.length < 70 && !/[()…]/.test(s) && !/\bnot\b.*\)/.test(s));
  const start = () => runQuiz(view, sample(sents, 8).map(s => ({ t: "dict", text: s })), { backHash: "#/review", onRetry: start });
  start();
}

// ---------- placement ----------
function placement() {
  setHeader(t("placement"), "#/"); navActive("home");
  view.innerHTML = `<div class="card"><h2>${icon("target")} ${t("placement")}</h2><p>${t("placementDesc")}</p><button class="btn primary" id="go">${t("start")}</button></div>`;
  $("#go").onclick = () => {
    const wrong = new Set();
    runQuiz(view, PLACEMENT.map(q => ({ ...q })), {
      onAnswer: (q, ok) => { if (!ok) wrong.add(q.u); },
      onFinish: (s, n) => {
        S.get().placement = { date: new Date().toLocaleDateString(), score: s, total: n, recommend: [...wrong] };
        S.save();
        setTimeout(() => {
          view.insertAdjacentHTML("afterbegin", `<div class="card"><h3>${t("placementResult")}</h3>${placementSummary(S.get().placement)}</div>`);
        });
      },
      backHash: "#/"
    });
  };
}

// ---------- books ----------
async function booksView() {
  setHeader(t("books")); navActive("books");
  const books = await R.listBooks();
  view.innerHTML = `
    <div class="card"><h3>${icon("library")} ${t("library")}</h3><p class="muted small">${t("libraryDesc")}</p>
      <button class="btn primary" id="imp">${icon("plus")} ${t("importPdf")}</button></div>
    ${books.length ? `<div class="list">${books.map(b => `
      <div class="item book">
        <a class="grow" href="#/books/${esc(b.id)}">
          <div class="item-title">${icon("file-text")} ${esc(b.name)}</div>
          <div class="muted small">${b.pages || "?"} ${t("page")} · ${fmtBytes(b.size)}${b.last > 1 ? ` · p.${b.last}` : ""}</div>
        </a>
        <div class="book-cfg">
          <select data-kind="${esc(b.id)}" aria-label="${t("bookType")}">
            ${["grammar", "vocab", "other"].map(k => `<option value="${k}" ${b.kind === k ? "selected" : ""}>${t("book" + k[0].toUpperCase() + k.slice(1))}</option>`).join("")}
          </select>
          <label class="small">${t("unit1Page")} <input type="number" min="1" value="${b.unit1 || ""}" data-u1="${esc(b.id)}" style="width:4.5em"></label>
          <button class="icon-btn" data-del="${esc(b.id)}" aria-label="${t("del")}">${icon("trash-2")}</button>
        </div>
      </div>`).join("")}</div>` : `<div class="card center muted">${t("noBooks")}</div>`}`;
  $("#imp").onclick = async () => {
    const files = await pickFile("application/pdf,.pdf");
    if (!files.length) return;
    const tw = toast("…", 0);
    try { await S.persistStorage(); await R.addBooks(files); } catch (e) { alert(e.message); }
    tw.remove(); booksView();
  };
  for (const b of books) {
    $(`[data-kind="${b.id}"]`).onchange = async e => { b.kind = e.target.value; await R.saveBook(b); };
    $(`[data-u1="${b.id}"]`).onchange = async e => { b.unit1 = +e.target.value || 0; await R.saveBook(b); toast("✓"); };
    $(`[data-del="${b.id}"]`).onclick = async () => { if (confirm(t("confirmDelete"))) { await R.deleteBook(b.id); booksView(); } };
  }
}
async function readerView(id, params) {
  setHeader(t("books"), "#/books"); navActive("books");
  document.body.classList.add("reading");
  const book = await R.getBook(id);
  if (!book) return (location.hash = "#/books");
  let page = +params.get("p") || null;
  const unit = +params.get("unit");
  if (unit) page = R.unitPage(book, unit) || page;
  view.innerHTML = `<div class="card center muted">…</div>`;
  cleanup = await R.openReader(view, id, page);
}

// ---------- search ----------
function searchView(params) {
  setHeader(t("search"), "#/"); navActive("");
  const q0 = params?.get?.("q") || "";
  view.innerHTML = `<input class="answer search-input" type="search" placeholder="${t("searchPh")}" value="${esc(q0)}" autofocus><div id="res"></div>`;
  const input = $(".search-input");
  const run = () => {
    const q = input.value.trim().toLowerCase();
    history.replaceState(null, "", "#/search" + (q ? "?q=" + encodeURIComponent(q) : ""));
    const res = $("#res");
    if (q.length < 2) { res.innerHTML = ""; return; }
    const { grammar, vocab } = content();
    const units = grammar.filter(u => [u.title, u.hint, u.zh, ...(u.points || []).map(p => p.h)].some(s => s && s.toLowerCase().includes(q))).slice(0, 20);
    const words = vocab.flatMap(v => v.words.filter(w => [w.w, w.zh, w.def].some(s => s && s.toLowerCase().includes(q))).map(w => ({ w, v }))).slice(0, 40);
    res.innerHTML = (!units.length && !words.length) ? `<div class="card center muted">${t("noResults")}</div>` : `
      ${units.length ? `<h3 class="section">${t("grammar")}</h3><div class="list">${units.map(u => `<a class="item" href="#/grammar/${esc(u.id)}"><div class="grow"><div class="item-title">${esc(u.title)}</div><div class="muted small">${esc(u.hint || "")}</div></div><span class="chev">${icon("chevron-right")}</span></a>`).join("")}</div>` : ""}
      ${words.length ? `<h3 class="section">${t("vocab")}</h3><div class="list">${words.map(({ w, v }) => `<a class="item" href="#/vocab/${esc(v.id)}"><div class="grow"><div class="item-title">${esc(w.w)} <span class="pos">${esc(w.pos || "")}</span></div><div class="muted small">${zhOn() && w.zh ? esc(w.zh) + " · " : ""}${esc(v.en)}</div></div>${say(w.w)}</a>`).join("")}</div>` : ""}`;
    wireSay(res);
  };
  input.oninput = run;
  run();
  setTimeout(() => input.focus(), 50);
}

// ---------- settings ----------
function settingsView() {
  setHeader(t("settings"), "#/"); navActive("");
  const s = S.settings();
  const { packs, grammar, vocab } = content();
  const voices = englishVoices();
  const builtinG = grammar.filter(u => u.pack === "builtin").length, builtinV = vocab.filter(v => v.pack === "builtin").length;
  view.innerHTML = `
    <div class="card form">
      <label>${t("language")}<select id="s-lang"><option value="zh">中文</option><option value="en">English</option></select></label>
      <label>${t("theme")}<select id="s-theme"><option value="auto">${t("themeAuto")}</option><option value="light">${t("themeLight")}</option><option value="dark">${t("themeDark")}</option></select></label>
      <label>${t("fontSize")} <span id="fs-v">${s.fontSize}%</span><input id="s-fs" type="range" min="85" max="140" step="5" value="${s.fontSize}"></label>
      <label class="check"><input type="checkbox" id="s-zh" ${s.showZh ? "checked" : ""}> ${t("showZh")}</label>
      ${canSpeak() ? `
      <label>${t("speechRate")} <span id="rate-v">${s.rate}</span><input id="s-rate" type="range" min="0.5" max="1.3" step="0.05" value="${s.rate}"></label>
      <label>${t("voice")}<select id="s-voice"><option value="">${t("voiceAuto")}</option>${voices.map(v => `<option ${v.name === s.voice ? "selected" : ""}>${esc(v.name)}</option>`).join("")}</select></label>
      <button class="btn small ghost" id="s-test">${icon("volume-2")} ${t("play")}</button>` : ""}
    </div>
    <h3 class="section">${t("contentPacks")}</h3>
    <div class="card">
      <p class="muted small">${t("contentPacksDesc")}</p>
      <div class="list">
        <div class="item"><div class="grow"><div class="item-title">${t("builtIn")}</div><div class="muted small">${builtinG} ${t("grammar")} · ${builtinV} ${t("vocab")}</div></div></div>
        ${packs.map(p => `<div class="item"><div class="grow"><div class="item-title">${esc(p.name)} ${p.version ? `<span class="pos">v${esc(p.version)}</span>` : ""}</div>
          <div class="muted small">${esc(p.author || "")} ${(p.data.grammar || []).length} ${t("grammar")} · ${(p.data.vocab || []).length} ${t("vocab")}</div></div>
          <input type="checkbox" data-pk="${esc(p.id)}" ${p.enabled !== false ? "checked" : ""} aria-label="on/off">
          <button class="icon-btn" data-pdel="${esc(p.id)}" aria-label="${t("del")}">${icon("trash-2")}</button></div>`).join("")}
      </div>
      <div class="row gap wrap mt"><button class="btn" id="pack-imp">${icon("plus")} ${t("importPack")}</button><a class="btn ghost" href="docs/sample-pack.json" download>sample-pack.json</a></div>
    </div>
    <h3 class="section">${t("data")}</h3>
    <div class="card row gap wrap">
      <button class="btn" id="exp">${icon("download")} ${t("exportProgress")}</button>
      <button class="btn" id="imp">${icon("upload")} ${t("importProgress")}</button>
      <button class="btn danger" id="reset">${t("resetProgress")}</button>
    </div>
    ${installEvt ? `<button class="btn block" id="install">${icon("smartphone")} ${t("install")}</button>` : ""}
    <div class="card muted small"><b>${t("about")}</b><p>${t("aboutText")}</p></div>`;
  $("#s-lang").value = s.lang; $("#s-theme").value = s.theme;
  $("#s-lang").onchange = e => { S.setSetting("lang", e.target.value); applySettings(); settingsView(); };
  $("#s-theme").onchange = e => { S.setSetting("theme", e.target.value); applySettings(); };
  $("#s-fs").oninput = e => { S.setSetting("fontSize", +e.target.value); $("#fs-v").textContent = e.target.value + "%"; applySettings(); };
  $("#s-zh").onchange = e => S.setSetting("showZh", e.target.checked);
  if (canSpeak()) {
    $("#s-rate").oninput = e => { S.setSetting("rate", +e.target.value); $("#rate-v").textContent = e.target.value; };
    $("#s-voice").onchange = e => S.setSetting("voice", e.target.value);
    $("#s-test").onclick = () => speak("Hello! This is how I sound.");
  }
  $("#pack-imp").onclick = async () => {
    const files = await pickFile("application/json,.json");
    for (const f of files) {
      try { await importPack(await f.text()); toast(t("packImported") + ": " + f.name); }
      catch (e) { alert(t("packError") + "\n" + e.message); }
    }
    settingsView();
  };
  $$("[data-pk]").forEach(c => c.onchange = async () => { await setPackEnabled(c.dataset.pk, c.checked); settingsView(); });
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

// ---------- app shell ----------
function applySettings() {
  $$("[data-icon]").forEach(el => { el.innerHTML = icon(el.dataset.icon); });
  const s = S.settings();
  setLang(s.lang);
  const root = document.documentElement;
  if (s.theme === "auto") root.removeAttribute("data-theme"); else root.dataset.theme = s.theme;
  root.style.fontSize = s.fontSize + "%";
  $$("[data-t]").forEach(el => el.textContent = t(el.dataset.t));
  $("#search-btn").setAttribute("aria-label", t("search"));
  $("#settings-btn").setAttribute("aria-label", t("settings"));
}

async function doInstall() {
  if (!installEvt) return;
  installEvt.prompt();
  await installEvt.userChoice;
  installEvt = null;
  route();
}

window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvt = e; });

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("sw.js").then(reg => {
    reg.addEventListener("updatefound", () => {
      const nw = reg.installing;
      nw && nw.addEventListener("statechange", () => {
        if (nw.state === "installed") {
          if (navigator.serviceWorker.controller) toast(t("updateReady"), 0, () => { nw.postMessage("skipWaiting"); });
          else toast(t("offlineReady"));
        }
      });
    });
  }).catch(() => { /* ignore */ });
  let reloading = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (!reloading) { reloading = true; location.reload(); } });
}

applySettings();
await loadContent();
window.addEventListener("hashchange", route);
route();
