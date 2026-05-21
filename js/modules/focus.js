/* global Koe */
(function () {
  "use strict";

  const U = Koe.Utils;
  const V = Koe.Views;
  const Scoring = Koe.Scoring;

  const RESPONSE_MS = 1500;
  let timers = [];
  let resolveRun = null;
  let state = null;
  let btnHandler = null;

  function clearTimers() {
    timers.forEach(clearTimeout);
    timers = [];
  }

  function cleanup() {
    clearTimers();
    const btn = U.$("focus-btn");
    if (btnHandler) btn.removeEventListener("click", btnHandler);
    btnHandler = null;
  }

  function finishRound(success, reason) {
    state.results.push({ success, reason });
    state.round += 1;
    if (state.round >= state.rounds) endModule();
    else startRound();
  }

  function startRound() {
    V.show("view-focus");
    const instruction = U.$("focus-instruction");
    const target = U.$("focus-target");
    const btn = U.$("focus-btn");
    const feedback = U.$("focus-feedback");
    const roundEl = U.$("focus-round");

    instruction.textContent = "Paina nappia, kun näet sinisen ympyrän";
    target.hidden = true;
    target.className = "focus-target";
    feedback.textContent = "Odota…";
    feedback.className = "focus-feedback wait";
    btn.disabled = false;
    roundEl.textContent = `Kierros ${state.round + 1} / ${state.rounds}`;

    let phase = "wait";
    let responded = false;

    const onPress = () => {
      if (responded) return;
      if (phase === "wait") {
        responded = true;
        cleanup();
        feedback.textContent = "Liian aikainen!";
        feedback.className = "focus-feedback fail";
        btn.disabled = true;
        timers.push(setTimeout(() => finishRound(false, "early"), 900));
        return;
      }
      if (phase === "window") {
        responded = true;
        cleanup();
        feedback.textContent = "Oikein!";
        feedback.className = "focus-feedback ok";
        btn.disabled = true;
        timers.push(setTimeout(() => finishRound(true, "ok"), 600));
      }
    };

    btnHandler = onPress;
    btn.addEventListener("click", onPress);

    const delay = U.randInt(state.minWait, state.maxWait);
    timers.push(
      setTimeout(() => {
        phase = "event";
        target.hidden = false;
        feedback.textContent = "Nyt!";
        feedback.className = "focus-feedback";
        state.eventAt = performance.now();
        phase = "window";

        timers.push(
          setTimeout(() => {
            if (responded) return;
            responded = true;
            cleanup();
            target.hidden = true;
            btn.disabled = true;
            feedback.textContent = "Liian myöhään";
            feedback.className = "focus-feedback fail";
            timers.push(setTimeout(() => finishRound(false, "late"), 900));
          }, RESPONSE_MS)
        );
      }, delay)
    );
  }

  function endModule() {
    cleanup();
    const points = state.results.filter((r) => r.success).length;
    const maxPoints = state.rounds;
    const early = state.results.filter((r) => r.reason === "early").length;
    const late = state.results.filter((r) => r.reason === "late").length;

    Koe.Storage.saveBest("focus", Math.round((points / maxPoints) * 100));

    resolveRun(
      Scoring.makeResult("focus", points, maxPoints, { early, late })
    );
  }

  function run(settings) {
    state = {
      rounds: settings.rounds || 8,
      minWait: 3000,
      maxWait: 8000,
      round: 0,
      results: [],
    };

    return new Promise((resolve) => {
      resolveRun = resolve;
      startRound();
    });
  }

  Koe.Registry.register({
    id: "focus",
    title: "Keskittymiskyky",
    description:
      "Odota sinistä ympyrää. Paina nappia vain kun ympyrä ilmestyy – ei ennen eikä liian myöhään.",
    defaultSettings: { rounds: 8 },
    settingsKeys: [
      { key: "rounds", label: "Kierrokset", type: "range", min: 5, max: 12, default: 8 },
    ],
    run,
  });
})();
