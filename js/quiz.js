// Generic quiz runner for all question types.
// Question: { t: "mc"|"fill"|"order"|"error"|"dict", q, o, a, e, parts, fix, words, text, audio, zh, prompt }
import { esc, shuffle, sameAnswer, norm } from "./util.js";
import { t } from "./i18n.js";
import { speak, canSpeak } from "./speech.js";
import { recordAnswer } from "./store.js";
import { icon } from "./icons.js";

const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const blank = s => esc(s).replace(/_{2,}/g, '<span class="blank">____</span>');

export function correctText(q) {
  switch (q.t) {
    case "mc": return q.o[q.a];
    case "fill": return q.a[0];
    case "order": return cap(q.words);
    case "error": return `${q.parts[q.a]} → ${q.fix}`;
    case "dict": return q.text;
  }
  return "";
}

export function runQuiz(root, questions, opts = {}) {
  let i = 0, score = 0;
  const results = [];

  function render() {
    const q = questions[i];
    let answered = false;
    const pct = Math.round((i / questions.length) * 100);
    root.innerHTML = `
      <div class="quiz">
        <div class="quiz-top">
          ${opts.title ? `<div class="quiz-title">${esc(opts.title)}</div>` : ""}
          <div class="bar"><span style="width:${pct}%"></span></div>
          <div class="quiz-count">${i + 1} / ${questions.length}</div>
        </div>
        <div class="card q-card">
          <div class="q-prompt">${esc(q.prompt || promptFor(q))}</div>
          ${q.audio && canSpeak() ? `<button class="speak-btn" data-say="${esc(q.audio)}" aria-label="${t("play")}">${icon("volume-2")} ${t("play")}</button>` : ""}
          ${q.q ? `<div class="q-text">${blank(q.q)}</div>` : ""}
          <div class="q-body"></div>
          <div class="feedback" hidden></div>
        </div>
        <div class="quiz-actions"><button class="btn primary" id="q-main" hidden>${t("check")}</button></div>
      </div>`;
    const body = root.querySelector(".q-body");
    const fb = root.querySelector(".feedback");
    const main = root.querySelector("#q-main");
    root.querySelectorAll("[data-say]").forEach(b => b.onclick = () => speak(b.dataset.say));

    function finishQuestion(ok, chosenText) {
      if (answered) return;
      answered = true;
      if (ok) score++;
      recordAnswer();
      results.push({ q, ok });
      opts.onAnswer && opts.onAnswer(q, ok, chosenText);
      fb.hidden = false;
      fb.className = "feedback " + (ok ? "ok" : "bad");
      fb.innerHTML = `
        <div class="fb-head">${ok ? icon("circle-check") + " " + t("correct") : icon("circle-x") + " " + t("wrong")}</div>
        ${ok || q.t === "error" ? "" : `<div class="fb-ans">${t("answerIs")}<b>${esc(correctText(q))}</b></div>`}
        ${q.e ? `<div class="fb-exp">${esc(q.e)}</div>` : ""}
        ${q.zh && opts.showZh !== false ? `<div class="fb-exp muted">${esc(q.zh)}</div>` : ""}`;
      main.hidden = false;
      main.textContent = i + 1 < questions.length ? t("next") : t("finish");
      main.onclick = next;
      main.focus();
      if (q.t === "dict" || q.speakAfter) speak(q.text || q.speakAfter);
    }

    if (q.t === "mc") {
      body.innerHTML = `<div class="options">${q.o.map((o, k) => `<button class="opt" data-k="${k}">${esc(o)}</button>`).join("")}</div>`;
      body.querySelectorAll(".opt").forEach(b => b.onclick = () => {
        if (answered) return;
        const k = +b.dataset.k;
        body.querySelectorAll(".opt").forEach(x => { x.disabled = true; });
        body.querySelector(`[data-k="${q.a}"]`).classList.add("right");
        if (k !== q.a) b.classList.add("wrong");
        finishQuestion(k === q.a, q.o[k]);
      });
    } else if (q.t === "fill" || q.t === "dict") {
      body.innerHTML = `
        ${q.t === "dict" ? `<div class="row gap"><button class="btn primary" id="d-play">${icon("volume-2")} ${t("play")}</button><button class="btn ghost" id="d-slow">${icon("snail")} ${t("slow")}</button></div>` : ""}
        <input class="answer" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${t("typeAnswer")}" aria-label="${t("typeAnswer")}">`;
      const input = body.querySelector("input");
      if (q.t === "dict") {
        body.querySelector("#d-play").onclick = () => speak(q.text);
        body.querySelector("#d-slow").onclick = () => speak(q.text, 0.6);
        setTimeout(() => speak(q.text), 300);
      }
      main.hidden = false;
      const check = () => {
        if (answered) return next();
        if (!input.value.trim()) return input.focus();
        const ok = q.t === "dict" ? norm(input.value) === norm(q.text) : sameAnswer(input.value, q.a);
        input.disabled = true;
        input.classList.add(ok ? "right" : "wrong");
        finishQuestion(ok, input.value);
      };
      main.onclick = check;
      input.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); check(); } });
      setTimeout(() => input.focus(), 50);
    } else if (q.t === "order") {
      const words = q.words.split(/\s+/);
      let pool = shuffle(words.map((w, k) => ({ w, k })));
      if (words.length > 1 && pool.every((p, k) => p.k === k)) pool = pool.reverse();
      const picked = [];
      body.innerHTML = `<div class="muted small">${t("tapWords")}</div><div class="order-line"></div><div class="order-pool"></div>`;
      const line = body.querySelector(".order-line"), poolEl = body.querySelector(".order-pool");
      const draw = () => {
        line.innerHTML = picked.map((p, k) => `<button class="tile-w on" data-i="${k}">${esc(p.w)}</button>`).join("") || "&nbsp;";
        poolEl.innerHTML = pool.map((p, k) => `<button class="tile-w" data-i="${k}">${esc(p.w)}</button>`).join("");
        line.querySelectorAll(".tile-w").forEach(b => b.onclick = () => { if (answered) return; pool.push(picked.splice(+b.dataset.i, 1)[0]); draw(); });
        poolEl.querySelectorAll(".tile-w").forEach(b => b.onclick = () => { if (answered) return; picked.push(pool.splice(+b.dataset.i, 1)[0]); draw(); });
        main.hidden = pool.length > 0;
      };
      draw();
      main.onclick = () => {
        const typed = picked.map(p => p.w).join(" ");
        const ok = [q.words, ...(q.alt || [])].some(x => norm(x) === norm(typed));
        line.classList.add(ok ? "right" : "wrong");
        finishQuestion(ok, typed);
      };
    } else if (q.t === "error") {
      body.innerHTML = `<div class="muted small">${t("findError")}</div><div class="err-line">${q.parts.map((p, k) => `<button class="eseg" data-k="${k}">${esc(p)}</button>`).join(" ")}</div>`;
      body.querySelectorAll(".eseg").forEach(b => b.onclick = () => {
        if (answered) return;
        const k = +b.dataset.k;
        body.querySelectorAll(".eseg").forEach(x => x.disabled = true);
        body.querySelector(`[data-k="${q.a}"]`).classList.add("right");
        if (k !== q.a) b.classList.add("wrong");
        finishQuestion(k === q.a, q.parts[k]);
        fb.querySelector(".fb-head").insertAdjacentHTML("afterend", `<div class="fb-ans">${t("correction")}<b>${esc(q.parts.map((p, j) => j === q.a ? q.fix : p).join(" ").replace(/\s+([.,?!])/g, "$1"))}</b></div>`);
      });
    }
  }

  function next() {
    i++;
    if (i < questions.length) { render(); window.scrollTo(0, 0); }
    else summary();
  }

  function summary() {
    const pct = Math.round((score / questions.length) * 100);
    opts.onFinish && opts.onFinish(score, questions.length, results);
    root.innerHTML = `
      <div class="card center summary">
        <div class="ring" style="--p:${pct}"><span>${pct}%</span></div>
        <h2>${t("score")}: ${score} / ${questions.length}</h2>
        <div class="row gap center-row">
          ${opts.onRetry ? `<button class="btn primary" id="s-retry">${t("tryAgain")}</button>` : ""}
          ${opts.backHash ? `<a class="btn" href="${esc(opts.backHash)}">${t("backTo")}</a>` : ""}
        </div>
        ${results.some(r => !r.ok) ? `<div class="sum-list">${results.filter(r => !r.ok).map(r => `<div class="sum-item"><span class="bad-dot"></span>${blank(r.q.q || r.q.prompt || r.q.text || r.q.parts?.join(" ") || "")}<div class="muted small">${t("answerIs")}${esc(correctText(r.q))}</div></div>`).join("")}</div>` : ""}
      </div>`;
    const r = root.querySelector("#s-retry");
    if (r) r.onclick = opts.onRetry;
  }

  function promptFor(q) {
    return { dict: t("listenType") }[q.t] || "";
  }

  if (!questions.length) { root.innerHTML = `<div class="card">${t("noResults")}</div>`; return; }
  render();
}
