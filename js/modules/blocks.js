/* global Koe, BLOCK_SHAPES, BLOCK_ROTATION_LABELS */
(function () {
  "use strict";

  const U = Koe.Utils;
  const V = Koe.Views;
  const Scoring = Koe.Scoring;

  function renderBlockSvg(faces) {
    const [top, left, right] = faces;
    return `<svg class="block-svg" viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <polygon points="60,12 98,32 60,52 22,32" fill="${top}" stroke="rgba(0,0,0,0.15)" stroke-width="1"/>
      <polygon points="22,32 60,52 60,88 22,68" fill="${left}" stroke="rgba(0,0,0,0.15)" stroke-width="1"/>
      <polygon points="60,52 98,32 98,68 60,88" fill="${right}" stroke="rgba(0,0,0,0.15)" stroke-width="1"/>
    </svg>`;
  }

  function getFaces(shapeId, rotation) {
    const shape = BLOCK_SHAPES.find((s) => s.id === shapeId);
    return shape.rotations[rotation % 4];
  }

  function buildQuestion() {
    const shape = U.pickRandom(BLOCK_SHAPES);
    const sourceRot = U.randInt(0, 3);
    const delta = U.randInt(1, 3);
    const targetRot = (sourceRot + delta) % 4;
    const label = BLOCK_ROTATION_LABELS[delta] || `kierros ${delta}`;

    const correct = { shapeId: shape.id, rotation: targetRot };
    const options = [{ ...correct, isCorrect: true }];

    while (options.length < 4) {
      const wrongShape = U.pickRandom(BLOCK_SHAPES);
      const wrongRot = U.randInt(0, 3);
      const dup = options.some(
        (o) => o.shapeId === wrongShape.id && o.rotation === wrongRot
      );
      if (dup) continue;
      if (wrongShape.id === shape.id && wrongRot === targetRot) continue;
      options.push({ shapeId: wrongShape.id, rotation: wrongRot, isCorrect: false });
    }

    return {
      source: { shapeId: shape.id, rotation: sourceRot },
      targetRot,
      label,
      options: U.shuffle(options),
    };
  }

  let state = null;
  let resolveRun = null;

  function renderRound() {
    V.show("view-blocks");
    const q = state.questions[state.round];
    U.$("blocks-round").textContent = `Kierros ${state.round + 1} / ${state.rounds}`;
    U.$("blocks-prompt").textContent = `Miltä palikka näyttää, jos sitä kierretään ${q.label}?`;
    U.$("blocks-source").innerHTML = renderBlockSvg(getFaces(q.source.shapeId, q.source.rotation));

    const opts = U.$("blocks-options");
    opts.innerHTML = "";
    q.options.forEach((opt, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "block-option";
      btn.innerHTML = renderBlockSvg(getFaces(opt.shapeId, opt.rotation));
      btn.addEventListener("click", () => onPick(opt, btn, opts));
      opts.appendChild(btn);
    });
  }

  function onPick(opt, btn, container) {
    container.querySelectorAll(".block-option").forEach((b) => (b.disabled = true));
    if (opt.isCorrect) {
      state.points += 1;
      btn.classList.add("block-option-correct");
    } else {
      btn.classList.add("block-option-wrong");
      const correctBtn = [...container.querySelectorAll(".block-option")].find((_, i) =>
        state.questions[state.round].options[i].isCorrect
      );
      if (correctBtn) correctBtn.classList.add("block-option-correct");
    }
    state.round += 1;
    setTimeout(() => {
      if (state.round >= state.rounds) endModule();
      else renderRound();
    }, 900);
  }

  function endModule() {
    Koe.Storage.saveBest("blocks", Math.round((state.points / state.rounds) * 100));
    resolveRun(Scoring.makeResult("blocks", state.points, state.rounds, {}));
  }

  function run(settings) {
    const rounds = settings.rounds || 6;
    state = {
      rounds,
      round: 0,
      points: 0,
      questions: Array.from({ length: rounds }, () => buildQuestion()),
    };

    return new Promise((resolve) => {
      resolveRun = resolve;
      renderRound();
    });
  }

  Koe.Registry.register({
    id: "blocks",
    title: "Avaruudellinen hahmottaminen",
    description: "Katso palikkaa ja valitse, miltä se näyttää kierrettynä.",
    defaultSettings: { rounds: 6 },
    settingsKeys: [
      { key: "rounds", label: "Kierrokset", type: "range", min: 5, max: 10, default: 6 },
    ],
    run,
  });
})();
