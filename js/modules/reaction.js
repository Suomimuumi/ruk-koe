/* global Koe */
(function () {
  "use strict";

  const U = Koe.Utils;
  const V = Koe.Views;
  const Scoring = Koe.Scoring;

  const TIMEOUT_MS = 2000;
  let timers = [];
  let resolveRun = null;
  let state = null;
  let earlyHandler = null;
  let goHandler = null;

  function clearTimers() {
    timers.forEach(clearTimeout);
    timers = [];
  }

  function cleanup() {
    clearTimers();
    const btn = U.$("reaction-btn");
    if (earlyHandler) btn.removeEventListener("click", earlyHandler);
    if (goHandler) btn.removeEventListener("click", goHandler);
    earlyHandler = goHandler = null;
  }

  function finishRound(success, reactionMs, reason) {
    state.results.push({ success, reactionMs, reason });
    state.round += 1;
    if (state.round >= state.rounds) endModule();
    else startRound();
  }

  function startRound() {
    V.show("view-reaction");
    const status = U.$("reaction-status");
    const stimulus = U.$("reaction-stimulus");
    const btn = U.$("reaction-btn");
    const roundEl = U.$("reaction-round");

    status.textContent = "Odota…";
    status.className = "reaction-status wait";
    stimulus.hidden = true;
    btn.disabled = false;
    roundEl.textContent = `Kierros ${state.round + 1} / ${state.rounds}`;

    let responded = false;

    const onEarly = () => {
      if (responded) return;
      responded = true;
      cleanup();
      status.textContent = "Liian aikainen!";
      status.className = "reaction-status fail";
      btn.disabled = true;
      timers.push(setTimeout(() => finishRound(false, null, "early"), 800));
    };

    earlyHandler = onEarly;
    btn.addEventListener("click", onEarly);

    const delay = U.randInt(state.minDelay, state.maxDelay);
    timers.push(
      setTimeout(() => {
        btn.removeEventListener("click", onEarly);
        earlyHandler = null;
        if (responded) return;

        status.textContent = "";
        status.className = "reaction-status";
        stimulus.hidden = false;
        state.stimulusAt = performance.now();

        const onGo = () => {
          if (responded) return;
          responded = true;
          const ms = Math.round(performance.now() - state.stimulusAt);
          stimulus.hidden = true;
          btn.disabled = true;
          btn.removeEventListener("click", onGo);
          status.textContent = `${ms} ms`;
          status.className = "reaction-status ok";
          timers.push(setTimeout(() => finishRound(true, ms, "ok"), 600));
        };

        goHandler = onGo;
        btn.addEventListener("click", onGo);

        timers.push(
          setTimeout(() => {
            if (responded) return;
            responded = true;
            btn.removeEventListener("click", onGo);
            stimulus.hidden = true;
            btn.disabled = true;
            status.textContent = "Liian myöhään";
            status.className = "reaction-status fail";
            timers.push(setTimeout(() => finishRound(false, null, "late"), 800));
          }, TIMEOUT_MS)
        );
      }, delay)
    );
  }

  function endModule() {
    cleanup();
    const ok = state.results.filter((r) => r.success);
    const points = ok.length;
    const maxPoints = state.rounds;
    const avgMs =
      ok.length > 0
        ? Math.round(ok.reduce((s, r) => s + r.reactionMs, 0) / ok.length)
        : null;
    const early = state.results.filter((r) => r.reason === "early").length;
    const late = state.results.filter((r) => r.reason === "late").length;

    Koe.Storage.saveBest("reaction", Math.round((points / maxPoints) * 100));

    resolveRun(
      Scoring.makeResult("reaction", points, maxPoints, {
        avgMs,
        early,
        late,
        times: ok.map((r) => r.reactionMs),
      })
    );
  }

  function run(settings) {
    state = {
      rounds: settings.rounds || 8,
      minDelay: settings.minDelay || 1500,
      maxDelay: settings.maxDelay || 4000,
      round: 0,
      results: [],
    };

    return new Promise((resolve) => {
      resolveRun = resolve;
      startRound();
    });
  }

  Koe.Registry.register({
    id: "reaction",
    title: "Reaktiotesti",
    description: "Odota signaalia ja paina mahdollisimman nopeasti. Älä paina liian aikaisin.",
    defaultSettings: { rounds: 8, minDelay: 1500, maxDelay: 4000 },
    settingsKeys: [
      { key: "rounds", label: "Kierrokset", type: "range", min: 5, max: 15, default: 8 },
    ],
    run,
  });
})();
