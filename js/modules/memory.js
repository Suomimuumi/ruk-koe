/* global Koe, WORDS */
(function () {
  "use strict";

  const U = Koe.Utils;
  const V = Koe.Views;
  const Scoring = Koe.Scoring;

  const WORD_MS = 2500;
  const POINTS = { WORD_EXACT: 2, WORD_WRONG_POS: 1, MATH: 1 };

  const MATH_TYPES = [
    { type: "add", weight: 3 },
    { type: "sub", weight: 3 },
    { type: "mul", weight: 2 },
    { type: "div", weight: 2 },
    { type: "equation", weight: 1 },
  ];

  let wordTimer = null;
  let cleanupKeys = null;
  let session = null;

  const els = {};

  function cacheEls() {
    [
      "memory-progress-fill",
      "memory-round-current",
      "memory-round-total",
      "memory-word-text",
      "memory-round-current-math",
      "memory-round-total-math",
      "memory-math-question",
      "memory-btn-correct",
      "memory-btn-wrong",
      "memory-recall-form",
      "memory-recall-input",
      "memory-recalled-list",
      "memory-words-correct",
      "memory-words-misplaced",
      "memory-words-total",
      "memory-math-correct-count",
      "memory-math-total-count",
      "memory-word-comparison",
      "memory-math-comparison",
      "memory-score-percent",
      "memory-score-points",
      "memory-score-max",
    ].forEach((id) => {
      els[id] = U.$(id);
    });
  }

  function pickMathType() {
    const total = MATH_TYPES.reduce((s, t) => s + t.weight, 0);
    let r = Math.random() * total;
    for (const t of MATH_TYPES) {
      r -= t.weight;
      if (r <= 0) return t.type;
    }
    return "add";
  }

  function buildShownAnswer(correctAnswer, displayCorrect) {
    if (displayCorrect) return { shown: correctAnswer, isShownCorrect: true };
    for (let i = 0; i < 30; i++) {
      const delta = U.randInt(1, 5) * (Math.random() < 0.5 ? -1 : 1);
      const shown = correctAnswer + delta;
      if (shown !== correctAnswer && shown >= 0) return { shown, isShownCorrect: false };
    }
    return { shown: correctAnswer + 1, isShownCorrect: false };
  }

  function generateMathProblem(displayCorrect) {
    const type = pickMathType();
    let a, b, correctAnswer, expression;
    switch (type) {
      case "add":
        a = U.randInt(11, 99);
        b = U.randInt(11, 99);
        correctAnswer = a + b;
        expression = `${a} + ${b}`;
        break;
      case "sub":
        a = U.randInt(20, 99);
        b = U.randInt(11, a);
        correctAnswer = a - b;
        expression = `${a} − ${b}`;
        break;
      case "mul":
        a = U.randInt(2, 12);
        b = U.randInt(2, 12);
        correctAnswer = a * b;
        expression = `${a} × ${b}`;
        break;
      case "div":
        b = U.randInt(2, 12);
        const q = U.randInt(2, 12);
        a = b * q;
        correctAnswer = q;
        expression = `${a} ÷ ${b}`;
        break;
      default: {
        const subtype = U.randInt(1, 3);
        if (subtype === 1) {
          const add = U.randInt(3, 25);
          const x = U.randInt(2, 30);
          expression = `x + ${add} = ${add + x}, x =`;
          correctAnswer = x;
        } else if (subtype === 2) {
          const sub = U.randInt(3, 20);
          const x = U.randInt(sub + 1, sub + 30);
          expression = `x − ${sub} = ${x - sub}, x =`;
          correctAnswer = x;
        } else {
          const factor = U.randInt(2, 9);
          const x = U.randInt(2, 12);
          expression = `${factor}x = ${factor * x}, x =`;
          correctAnswer = x;
        }
      }
    }
    const { shown, isShownCorrect } = buildShownAnswer(correctAnswer, displayCorrect);
    return { type, expression, correctAnswer, shown, isShownCorrect, userAnswer: null };
  }

  function formatMath(p) {
    return p.type === "equation"
      ? `${p.expression} ${p.shown}`
      : `${p.expression} = ${p.shown}`;
  }

  function showWord() {
    V.show("view-memory-word");
    const idx = session.currentRound;
    els["memory-word-text"].textContent = session.words[idx];
    els["memory-round-current"].textContent = String(idx + 1);
    els["memory-round-total"].textContent = String(session.rounds);
    const fill = els["memory-progress-fill"];
    fill.classList.remove("animating");
    void fill.offsetWidth;
    fill.classList.add("animating");
    if (wordTimer) clearTimeout(wordTimer);
    wordTimer = setTimeout(showMath, WORD_MS);
  }

  function showMath() {
    V.show("view-memory-math");
    const idx = session.currentRound;
    const p = session.mathProblems[idx];
    els["memory-math-question"].textContent = formatMath(p);
    els["memory-round-current-math"].textContent = String(idx + 1);
    els["memory-round-total-math"].textContent = String(session.rounds);
    els["memory-btn-correct"].disabled = false;
    els["memory-btn-wrong"].disabled = false;
  }

  function answerMath(userSaysCorrect) {
    const idx = session.currentRound;
    session.mathProblems[idx].userAnswer = userSaysCorrect;
    els["memory-btn-correct"].disabled = true;
    els["memory-btn-wrong"].disabled = true;
    session.currentRound += 1;
    if (session.currentRound >= session.rounds) showRecall();
    else showWord();
  }

  function renderRecallList() {
    const list = els["memory-recalled-list"];
    list.innerHTML = "";
    session.recalledWords.forEach((word, idx) => {
      const li = document.createElement("li");
      const span = document.createElement("span");
      span.className = "word-text";
      span.textContent = word;
      li.appendChild(span);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-remove";
      btn.textContent = "Poista";
      btn.addEventListener("click", () => {
        session.recalledWords.splice(idx, 1);
        renderRecallList();
      });
      li.appendChild(btn);
      list.appendChild(li);
    });
  }

  function showRecall() {
    V.show("view-memory-recall");
    renderRecallList();
    setTimeout(() => els["memory-recall-input"].focus(), 100);
  }

  function evaluate() {
    const original = session.words.map(U.normalize);
    const recalled = session.recalledWords.map(U.normalize);
    const origUsed = original.map(() => false);
    const recUsed = recalled.map(() => false);
    let exact = 0;
    let misplaced = 0;
    for (let i = 0; i < recalled.length; i++) {
      if (i < original.length && recalled[i] === original[i]) {
        exact++;
        origUsed[i] = recUsed[i] = true;
      }
    }
    for (let i = 0; i < recalled.length; i++) {
      if (recUsed[i]) continue;
      const j = original.findIndex((o, k) => !origUsed[k] && o === recalled[i]);
      if (j >= 0) {
        misplaced++;
        origUsed[j] = recUsed[i] = true;
      }
    }
    let mathOk = 0;
    session.mathProblems.forEach((p) => {
      if (p.userAnswer === p.isShownCorrect) mathOk++;
    });
    const points = exact * POINTS.WORD_EXACT + misplaced * POINTS.WORD_WRONG_POS + mathOk * POINTS.MATH;
    const maxPoints = session.rounds * POINTS.WORD_EXACT + session.rounds * POINTS.MATH;
    return {
      exact,
      misplaced,
      mathOk,
      mathTotal: session.rounds,
      points,
      maxPoints,
      original,
      recalled,
    };
  }

  function showMemoryResults(resolve) {
    V.show("view-memory-results");
    const ev = evaluate();
    els["memory-score-percent"].innerHTML = `${Math.round((ev.points / ev.maxPoints) * 100)}&nbsp;%`;
    els["memory-score-points"].textContent = String(ev.points);
    els["memory-score-max"].textContent = String(ev.maxPoints);
    els["memory-words-correct"].textContent = String(ev.exact);
    els["memory-words-misplaced"].textContent = String(ev.misplaced);
    els["memory-words-total"].textContent = String(session.rounds);
    els["memory-math-correct-count"].textContent = String(ev.mathOk);
    els["memory-math-total-count"].textContent = String(ev.mathTotal);

    const wc = els["memory-word-comparison"];
    wc.innerHTML = "";
    for (let i = 0; i < session.rounds; i++) {
      const li = document.createElement("li");
      li.innerHTML = `<span class="position">${i + 1}.</span><span class="original">${session.words[i]}</span><span class="answer">→ ${session.recalledWords[i] || "(ei)"}</span>`;
      const badge = document.createElement("span");
      badge.className = "status-badge";
      if (ev.recalled[i] === ev.original[i]) {
        badge.classList.add("ok");
        badge.textContent = "Oikein";
      } else if (ev.recalled[i] && ev.original.includes(ev.recalled[i])) {
        badge.classList.add("partial");
        badge.textContent = "Väärä paikka";
      } else {
        badge.classList.add("fail");
        badge.textContent = "Väärin";
      }
      li.appendChild(badge);
      wc.appendChild(li);
    }

    const mc = els["memory-math-comparison"];
    mc.innerHTML = "";
    session.mathProblems.forEach((p, i) => {
      const li = document.createElement("li");
      const ok = p.userAnswer === p.isShownCorrect;
      li.innerHTML = `<span class="position">${i + 1}.</span><span class="original">${formatMath(p)}</span>`;
      const badge = document.createElement("span");
      badge.className = "status-badge " + (ok ? "ok" : "fail");
      badge.textContent = ok ? "Oikein" : "Väärin";
      li.appendChild(badge);
      mc.appendChild(li);
    });

    Koe.Storage.saveBest("memory", Math.round((ev.points / ev.maxPoints) * 100));

    const finishBtn = U.$("memory-btn-results-done");
    const isFull = Koe.Session && Koe.Session.isFullTest();
    finishBtn.textContent = isFull && Koe.Session.hasMore()
      ? "Seuraava osio"
      : isFull
        ? "Kokonaisyhteenveto"
        : "Takaisin alkuun";

    const onDone = () => {
      finishBtn.removeEventListener("click", onDone);
      if (wordTimer) clearTimeout(wordTimer);
      if (cleanupKeys) cleanupKeys();
      resolve(
        Scoring.makeResult("memory", ev.points, ev.maxPoints, {
          exact: ev.exact,
          misplaced: ev.misplaced,
          mathOk: ev.mathOk,
        })
      );
    };
    finishBtn.addEventListener("click", onDone);
  }

  function bindHandlers(resolve) {
    U.on(els["memory-recall-form"], "submit", (e) => {
      e.preventDefault();
      const v = U.normalize(els["memory-recall-input"].value);
      if (!v) return;
      session.recalledWords.push(v);
      els["memory-recall-input"].value = "";
      renderRecallList();
      els["memory-recall-input"].focus();
    });
    U.on(U.$("memory-btn-finish"), "click", () => showMemoryResults(resolve));
    U.on(els["memory-btn-correct"], "click", () => answerMath(true));
    U.on(els["memory-btn-wrong"], "click", () => answerMath(false));

    const keyHandler = (e) => {
      if (!els["memory-btn-correct"]) return;
      if (document.getElementById("view-memory-math").hidden) return;
      if (e.key === "ArrowLeft" || e.key === "1") {
        e.preventDefault();
        answerMath(true);
      } else if (e.key === "ArrowRight" || e.key === "2") {
        e.preventDefault();
        answerMath(false);
      }
    };
    document.addEventListener("keydown", keyHandler);
    cleanupKeys = () => document.removeEventListener("keydown", keyHandler);
  }

  function run(settings) {
    cacheEls();
    const rounds = settings.rounds || 5;
    const flags = U.buildDisplayCorrectFlags(rounds);
    session = {
      rounds,
      currentRound: 0,
      words: U.pickRandomWords(rounds),
      mathProblems: flags.map((dc) => generateMathProblem(dc)),
      recalledWords: [],
    };

    return new Promise((resolve) => {
      bindHandlers(resolve);
      showWord();
    });
  }

  Koe.Registry.register({
    id: "memory",
    title: "Työllinen sanamuisti",
    description:
      "Katso sana 2,5 s, vastaa matikkaongelmaan ja muistele lopuksi sanat järjestyksessä.",
    defaultSettings: { rounds: 5 },
    settingsKeys: [{ key: "rounds", label: "Kierrokset", type: "range", min: 3, max: 10, default: 5 }],
    run,
  });
})();
