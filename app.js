/* ------------------------------------------------------------------
   Sanamuistin harjoituskoe – sovelluslogiikka
   - Tilakone: WELCOME → SHOW_WORD → SHOW_MATH → ... → RECALL → RESULTS
   - Ei riippuvuuksia, vanilla JS.
------------------------------------------------------------------ */
(function () {
  "use strict";

  // -------- Vakiot --------
  const STATE = {
    WELCOME: "WELCOME",
    SHOW_WORD: "SHOW_WORD",
    SHOW_MATH: "SHOW_MATH",
    RECALL: "RECALL",
    RESULTS: "RESULTS",
  };

  const WORD_DISPLAY_MS = 2500;
  const STORAGE_KEY = "koe-best-result-v1";

  const POINTS = {
    WORD_EXACT_POSITION: 2,
    WORD_WRONG_POSITION: 1,
    MATH_CORRECT: 1,
  };

  // -------- Sovelluksen tila --------
  /** @type {{ rounds: number, currentRound: number, words: string[], mathProblems: Array<object>, recalledWords: string[] } | null} */
  let session = null;
  let currentState = STATE.WELCOME;
  let wordTimer = null;

  // -------- DOM-viittaukset --------
  const views = {
    welcome: document.getElementById("view-welcome"),
    word: document.getElementById("view-word"),
    math: document.getElementById("view-math"),
    recall: document.getElementById("view-recall"),
    results: document.getElementById("view-results"),
  };

  const els = {
    roundsInput: document.getElementById("rounds-input"),
    roundsValue: document.getElementById("rounds-value"),
    btnStart: document.getElementById("btn-start"),
    bestResult: document.getElementById("best-result"),
    bestResultValue: document.getElementById("best-result-value"),

    progressFill: document.getElementById("progress-fill"),
    roundCurrent: document.getElementById("round-current"),
    roundTotal: document.getElementById("round-total"),
    wordText: document.getElementById("word-text"),

    roundCurrentMath: document.getElementById("round-current-math"),
    roundTotalMath: document.getElementById("round-total-math"),
    mathQuestion: document.getElementById("math-question"),
    btnCorrect: document.getElementById("btn-correct"),
    btnWrong: document.getElementById("btn-wrong"),

    recallForm: document.getElementById("recall-form"),
    recallInput: document.getElementById("recall-input"),
    recalledList: document.getElementById("recalled-list"),
    btnFinish: document.getElementById("btn-finish"),

    scorePercent: document.getElementById("score-percent"),
    scorePoints: document.getElementById("score-points"),
    scoreMax: document.getElementById("score-max"),
    wordsCorrect: document.getElementById("words-correct"),
    wordsMisplaced: document.getElementById("words-misplaced"),
    wordsTotal: document.getElementById("words-total"),
    wordComparison: document.getElementById("word-comparison"),
    mathCorrectCount: document.getElementById("math-correct-count"),
    mathTotalCount: document.getElementById("math-total-count"),
    mathComparison: document.getElementById("math-comparison"),
    btnRestart: document.getElementById("btn-restart"),
  };

  // ======================================================
  // Apufunktiot
  // ======================================================

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function pickRandomWords(n) {
    const shuffled = shuffle(WORDS);
    return shuffled.slice(0, n);
  }

  function normalize(s) {
    return (s || "").trim().toLowerCase();
  }

  // ======================================================
  // Matikkaongelmien generointi
  // ======================================================

  // Painotetaan helpompia tyyppejä (+/−) hieman enemmän.
  const MATH_TYPES = [
    { type: "add", weight: 3 },
    { type: "sub", weight: 3 },
    { type: "mul", weight: 2 },
    { type: "div", weight: 2 },
    { type: "equation", weight: 1 },
  ];

  function pickMathType() {
    const total = MATH_TYPES.reduce((s, t) => s + t.weight, 0);
    let r = Math.random() * total;
    for (const t of MATH_TYPES) {
      r -= t.weight;
      if (r <= 0) return t.type;
    }
    return MATH_TYPES[0].type;
  }

  /** Tasapainottaa kierroksen: noin puolet oikein, puolet väärin näytettynä. */
  function buildDisplayCorrectFlags(count) {
    let correctCount = Math.floor(count / 2);
    if (count % 2 === 1 && Math.random() < 0.5) {
      correctCount += 1;
    }
    const flags = [
      ...Array(correctCount).fill(true),
      ...Array(count - correctCount).fill(false),
    ];
    return shuffle(flags);
  }

  /**
   * Pulma on aina matemaattisesti oikein (correctAnswer).
   * Näytettävä vastaus: joko oikea tai correctAnswer ± (1…5).
   */
  function buildShownAnswer(correctAnswer, displayCorrect) {
    if (displayCorrect) {
      return { shown: correctAnswer, isShownCorrect: true };
    }

    const maxOffset = 5;
    for (let attempt = 0; attempt < 30; attempt++) {
      const delta = randInt(1, maxOffset) * (Math.random() < 0.5 ? -1 : 1);
      const shown = correctAnswer + delta;
      if (shown !== correctAnswer && shown >= 0) {
        return { shown, isShownCorrect: false };
      }
    }

    // Varaväylä: pakota poikkeama, joka ei osu oikeaan eikä ole negatiivinen
    const fallback =
      correctAnswer >= maxOffset ? correctAnswer - maxOffset : correctAnswer + maxOffset;
    const shown =
      fallback === correctAnswer ? correctAnswer + 1 : Math.max(0, fallback);
    return {
      shown: shown === correctAnswer ? correctAnswer + 1 : shown,
      isShownCorrect: false,
    };
  }

  /** Luo pulman, jossa lasku/yhtälö on aina oikein; näytettävä tulos erikseen. */
  function generateMathProblem(displayCorrect) {
    const type = pickMathType();
    let a, b, correctAnswer, expression;

    switch (type) {
      case "add": {
        a = randInt(11, 99);
        b = randInt(11, 99);
        correctAnswer = a + b;
        expression = `${a} + ${b}`;
        break;
      }
      case "sub": {
        a = randInt(20, 99);
        b = randInt(11, a);
        correctAnswer = a - b;
        expression = `${a} − ${b}`;
        break;
      }
      case "mul": {
        a = randInt(2, 12);
        b = randInt(2, 12);
        correctAnswer = a * b;
        expression = `${a} × ${b}`;
        break;
      }
      case "div": {
        b = randInt(2, 12);
        const q = randInt(2, 12);
        a = b * q;
        correctAnswer = q;
        expression = `${a} ÷ ${b}`;
        break;
      }
      case "equation":
      default: {
        const subtype = randInt(1, 3);
        if (subtype === 1) {
          const add = randInt(3, 25);
          const x = randInt(2, 30);
          const sum = add + x;
          expression = `x + ${add} = ${sum}, x =`;
          correctAnswer = x;
        } else if (subtype === 2) {
          const sub = randInt(3, 20);
          const x = randInt(sub + 1, sub + 30);
          const result = x - sub;
          expression = `x − ${sub} = ${result}, x =`;
          correctAnswer = x;
        } else {
          const factor = randInt(2, 9);
          const x = randInt(2, 12);
          const product = factor * x;
          expression = `${factor}x = ${product}, x =`;
          correctAnswer = x;
        }
        break;
      }
    }

    const { shown, isShownCorrect } = buildShownAnswer(correctAnswer, displayCorrect);

    return {
      type,
      expression,
      correctAnswer,
      shown,
      isShownCorrect,
      userAnswer: null,
    };
  }

  function formatMathQuestion(problem) {
    if (problem.type === "equation") {
      return `${problem.expression} ${problem.shown}`;
    }
    return `${problem.expression} = ${problem.shown}`;
  }

  // ======================================================
  // Tilakone & näkymien vaihto
  // ======================================================

  function showView(name) {
    Object.entries(views).forEach(([key, el]) => {
      el.hidden = key !== name;
    });
  }

  function goTo(state) {
    currentState = state;
    switch (state) {
      case STATE.WELCOME:
        showView("welcome");
        renderBestResult();
        break;
      case STATE.SHOW_WORD:
        showView("word");
        renderCurrentWord();
        break;
      case STATE.SHOW_MATH:
        showView("math");
        renderCurrentMath();
        break;
      case STATE.RECALL:
        showView("recall");
        renderRecall();
        setTimeout(() => els.recallInput.focus(), 100);
        break;
      case STATE.RESULTS:
        showView("results");
        renderResults();
        break;
    }
  }

  // ======================================================
  // Renderöinti
  // ======================================================

  function renderRoundsValue() {
    els.roundsValue.textContent = els.roundsInput.value;
  }

  function renderCurrentWord() {
    const idx = session.currentRound;
    const word = session.words[idx];

    els.roundCurrent.textContent = String(idx + 1);
    els.roundTotal.textContent = String(session.rounds);
    els.wordText.textContent = word;

    // Edistymispalkki: resetoi ja käynnistä animaatio.
    els.progressFill.classList.remove("animating");
    // Force reflow, jotta animaatio käynnistyy uudelleen luotettavasti.
    // eslint-disable-next-line no-unused-expressions
    els.progressFill.offsetWidth;
    els.progressFill.classList.add("animating");

    if (wordTimer) clearTimeout(wordTimer);
    wordTimer = setTimeout(() => {
      goTo(STATE.SHOW_MATH);
    }, WORD_DISPLAY_MS);
  }

  function renderCurrentMath() {
    const idx = session.currentRound;
    const problem = session.mathProblems[idx];

    els.roundCurrentMath.textContent = String(idx + 1);
    els.roundTotalMath.textContent = String(session.rounds);
    els.mathQuestion.textContent = formatMathQuestion(problem);

    // Avaa nappulat uudelleen
    els.btnCorrect.disabled = false;
    els.btnWrong.disabled = false;
  }

  function renderRecall() {
    els.recalledList.innerHTML = "";
    session.recalledWords.forEach((word, idx) => {
      const li = document.createElement("li");

      const wordSpan = document.createElement("span");
      wordSpan.className = "word-text";
      wordSpan.textContent = word;
      li.appendChild(wordSpan);

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "btn-remove";
      removeBtn.setAttribute("aria-label", `Poista sana ${word}`);
      removeBtn.textContent = "Poista";
      removeBtn.addEventListener("click", () => {
        session.recalledWords.splice(idx, 1);
        renderRecall();
      });
      li.appendChild(removeBtn);

      els.recalledList.appendChild(li);
    });
  }

  function evaluateRecall() {
    const original = session.words.map(normalize);
    const recalled = session.recalledWords.map(normalize);

    let exactPositionHits = 0;
    let wrongPositionHits = 0;

    // Pidetään kirjaa kummassa puolella, jotta sama sana ei laskeudu kahdesti.
    const originalUsed = new Array(original.length).fill(false);
    const recalledUsed = new Array(recalled.length).fill(false);

    // 1) Eksakti paikkamatchaus
    for (let i = 0; i < recalled.length; i++) {
      if (i < original.length && recalled[i] === original[i]) {
        exactPositionHits++;
        originalUsed[i] = true;
        recalledUsed[i] = true;
      }
    }

    // 2) Sama sana, väärä paikka
    for (let i = 0; i < recalled.length; i++) {
      if (recalledUsed[i]) continue;
      const w = recalled[i];
      const j = original.findIndex((o, k) => !originalUsed[k] && o === w);
      if (j >= 0) {
        wrongPositionHits++;
        originalUsed[j] = true;
        recalledUsed[i] = true;
      }
    }

    return { exactPositionHits, wrongPositionHits };
  }

  function evaluateMath() {
    let correctCount = 0;
    session.mathProblems.forEach((p) => {
      if (p.userAnswer === null || p.userAnswer === undefined) return;
      const userSaysCorrect = p.userAnswer === true;
      if (userSaysCorrect === p.isShownCorrect) correctCount++;
    });
    return { correctCount, total: session.mathProblems.length };
  }

  function calculateScore(wordResult, mathResult) {
    const points =
      wordResult.exactPositionHits * POINTS.WORD_EXACT_POSITION +
      wordResult.wrongPositionHits * POINTS.WORD_WRONG_POSITION +
      mathResult.correctCount * POINTS.MATH_CORRECT;

    const maxPoints =
      session.words.length * POINTS.WORD_EXACT_POSITION +
      session.mathProblems.length * POINTS.MATH_CORRECT;

    const percent = maxPoints === 0 ? 0 : Math.round((points / maxPoints) * 100);
    return { points, maxPoints, percent };
  }

  function renderResults() {
    const wordResult = evaluateRecall();
    const mathResult = evaluateMath();
    const score = calculateScore(wordResult, mathResult);

    els.scorePercent.innerHTML = `${score.percent}&nbsp;%`;
    els.scorePoints.textContent = String(score.points);
    els.scoreMax.textContent = String(score.maxPoints);

    els.wordsCorrect.textContent = String(wordResult.exactPositionHits);
    els.wordsMisplaced.textContent = String(wordResult.wrongPositionHits);
    els.wordsTotal.textContent = String(session.words.length);

    els.mathCorrectCount.textContent = String(mathResult.correctCount);
    els.mathTotalCount.textContent = String(mathResult.total);

    renderWordComparison(wordResult);
    renderMathComparison();

    saveBestResultIfBetter(score.percent);
  }

  function renderWordComparison(wordResult) {
    const original = session.words.map(normalize);
    const recalled = session.recalledWords.map(normalize);

    els.wordComparison.innerHTML = "";

    // Käymme läpi alkuperäisen järjestyksen ja kerromme, mikä sana muisteltiin paikkaan.
    const maxLen = Math.max(original.length, recalled.length);
    for (let i = 0; i < maxLen; i++) {
      const li = document.createElement("li");

      const pos = document.createElement("span");
      pos.className = "position";
      pos.textContent = `${i + 1}.`;
      li.appendChild(pos);

      const orig = document.createElement("span");
      orig.className = "original";
      orig.textContent = session.words[i] ?? "—";
      li.appendChild(orig);

      const answer = document.createElement("span");
      answer.className = "answer";
      answer.textContent = session.recalledWords[i] ?? "(ei vastausta)";
      li.appendChild(answer);

      const badge = document.createElement("span");
      badge.className = "status-badge";
      if (recalled[i] && recalled[i] === original[i]) {
        badge.classList.add("ok");
        badge.textContent = "Oikein";
      } else if (recalled[i] && original.includes(recalled[i])) {
        badge.classList.add("partial");
        badge.textContent = "Väärä paikka";
      } else {
        badge.classList.add("fail");
        badge.textContent = "Väärin";
      }
      li.appendChild(badge);

      els.wordComparison.appendChild(li);
    }

    // Suppress unused warning
    void wordResult;
  }

  function renderMathComparison() {
    els.mathComparison.innerHTML = "";
    session.mathProblems.forEach((p, idx) => {
      const li = document.createElement("li");

      const pos = document.createElement("span");
      pos.className = "position";
      pos.textContent = `${idx + 1}.`;
      li.appendChild(pos);

      const text = document.createElement("span");
      text.className = "original";
      text.textContent = formatMathQuestion(p);
      li.appendChild(text);

      const badge = document.createElement("span");
      badge.className = "status-badge";

      if (p.userAnswer === null || p.userAnswer === undefined) {
        badge.classList.add("fail");
        badge.textContent = "Ei vastattu";
      } else {
        const userSaysCorrect = p.userAnswer === true;
        const isRight = userSaysCorrect === p.isShownCorrect;
        if (isRight) {
          badge.classList.add("ok");
          badge.textContent = "Oikein";
        } else {
          badge.classList.add("fail");
          badge.textContent = "Väärin";
        }
      }
      li.appendChild(badge);

      els.mathComparison.appendChild(li);
    });
  }

  // ======================================================
  // Paras tulos (localStorage)
  // ======================================================

  function saveBestResultIfBetter(percent) {
    try {
      const current = parseInt(localStorage.getItem(STORAGE_KEY) || "0", 10);
      if (Number.isFinite(percent) && percent > current) {
        localStorage.setItem(STORAGE_KEY, String(percent));
      }
    } catch (_) {
      // Älä kaadu jos localStorage ei ole käytössä.
    }
  }

  function renderBestResult() {
    try {
      const best = parseInt(localStorage.getItem(STORAGE_KEY) || "", 10);
      if (Number.isFinite(best) && best > 0) {
        els.bestResultValue.textContent = `${best} %`;
        els.bestResult.hidden = false;
      } else {
        els.bestResult.hidden = true;
      }
    } catch (_) {
      els.bestResult.hidden = true;
    }
  }

  // ======================================================
  // Koe-istunnon hallinta
  // ======================================================

  function startSession() {
    const rounds = parseInt(els.roundsInput.value, 10) || 5;
    const words = pickRandomWords(rounds);
    const displayCorrectFlags = buildDisplayCorrectFlags(rounds);
    const mathProblems = displayCorrectFlags.map((displayCorrect) =>
      generateMathProblem(displayCorrect)
    );

    session = {
      rounds,
      currentRound: 0,
      words,
      mathProblems,
      recalledWords: [],
    };

    goTo(STATE.SHOW_WORD);
  }

  function answerMath(userSaysCorrect) {
    if (currentState !== STATE.SHOW_MATH) return;
    const idx = session.currentRound;
    const problem = session.mathProblems[idx];
    problem.userAnswer = userSaysCorrect;

    // Estetään tuplaklikkaukset siirtymän aikana.
    els.btnCorrect.disabled = true;
    els.btnWrong.disabled = true;

    // Edetään seuraavaan kierrokseen tai muisteluun.
    session.currentRound += 1;
    if (session.currentRound >= session.rounds) {
      goTo(STATE.RECALL);
    } else {
      goTo(STATE.SHOW_WORD);
    }
  }

  function addRecalledWord() {
    const val = normalize(els.recallInput.value);
    if (!val) return;
    session.recalledWords.push(val);
    els.recallInput.value = "";
    renderRecall();
    els.recallInput.focus();
  }

  function finishRecall() {
    goTo(STATE.RESULTS);
  }

  function restart() {
    if (wordTimer) clearTimeout(wordTimer);
    session = null;
    goTo(STATE.WELCOME);
  }

  // ======================================================
  // Tapahtumakuuntelijat
  // ======================================================

  function attachListeners() {
    els.roundsInput.addEventListener("input", renderRoundsValue);
    els.btnStart.addEventListener("click", startSession);

    els.btnCorrect.addEventListener("click", () => answerMath(true));
    els.btnWrong.addEventListener("click", () => answerMath(false));

    els.recallForm.addEventListener("submit", (e) => {
      e.preventDefault();
      addRecalledWord();
    });

    els.btnFinish.addEventListener("click", finishRecall);
    els.btnRestart.addEventListener("click", restart);

    // Näppäimistö
    document.addEventListener("keydown", (e) => {
      if (currentState === STATE.SHOW_MATH) {
        if (e.key === "ArrowLeft" || e.key === "1") {
          e.preventDefault();
          answerMath(true);
        } else if (e.key === "ArrowRight" || e.key === "2") {
          e.preventDefault();
          answerMath(false);
        }
      } else if (currentState === STATE.WELCOME) {
        if (e.key === "Enter") {
          e.preventDefault();
          startSession();
        }
      }
    });
  }

  // ======================================================
  // Käynnistys
  // ======================================================

  function init() {
    if (typeof WORDS === "undefined" || !Array.isArray(WORDS) || WORDS.length === 0) {
      // eslint-disable-next-line no-console
      console.error("Sanalistaa ei ladattu. Tarkista että words.js on mukana.");
      return;
    }
    attachListeners();
    renderRoundsValue();
    goTo(STATE.WELCOME);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
