/* global Koe, MAP_PLACES */
(function () {
  "use strict";

  const U = Koe.Utils;
  const V = Koe.Views;
  const Scoring = Koe.Scoring;

  const GRID_PRESETS = {
    "3x3": { rows: 3, cols: 3 },
    "4x4": { rows: 4, cols: 4 },
    "4x5": { rows: 4, cols: 5 },
  };

  let state = null;
  let resolveRun = null;

  function parseGrid(key) {
    return GRID_PRESETS[key] || GRID_PRESETS["3x3"];
  }

  function buildGridEl(container, reveal) {
    container.innerHTML = "";
    container.style.gridTemplateColumns = `repeat(${state.cols}, 1fr)`;

    for (let i = 0; i < state.cells; i++) {
      const place = state.placements[i];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "map-cell";
      btn.dataset.index = String(i);

      if (reveal && place) {
        btn.style.backgroundColor = place.color;
        btn.innerHTML = `<span class="map-icon">${place.icon}</span><span class="map-name">${place.name}</span>`;
        btn.disabled = true;
      } else if (!reveal && state.phase === "test") {
        btn.textContent = "?";
        btn.addEventListener("click", () => onCellPick(i));
      } else {
        btn.textContent = "?";
        btn.disabled = true;
      }
      container.appendChild(btn);
    }
  }

  function showLearn() {
    V.show("view-map");
    U.$("map-phase-title").textContent = "Muista paikat";
    U.$("map-question").textContent = `Katso karttaa ${state.studySec} sekuntia`;
    state.phase = "learn";
    buildGridEl(U.$("map-grid"), true);
    setTimeout(startTestPhase, state.studySec * 1000);
  }

  function startTestPhase() {
    state.phase = "test";
    state.qIndex = 0;
    askNext();
  }

  function askNext() {
    if (state.qIndex >= state.questions.length) {
      endModule();
      return;
    }
    const q = state.questions[state.qIndex];
    state.currentQ = q;
    U.$("map-phase-title").textContent = `Kysymys ${state.qIndex + 1} / ${state.questions.length}`;
    U.$("map-question").innerHTML = `Missä on <strong>${q.place.name}</strong> ${q.place.icon}?`;
    buildGridEl(U.$("map-grid"), false);
  }

  function onCellPick(index) {
    const correct = index === state.currentQ.correctIndex;
    if (correct) state.correctCount += 1;
    else state.wrong.push({ asked: state.currentQ.place.name, picked: index, correct: state.currentQ.correctIndex });

    const cells = U.$("map-grid").querySelectorAll(".map-cell");
    cells.forEach((c) => (c.disabled = true));
    if (!correct) {
      cells[state.currentQ.correctIndex].classList.add("map-cell-highlight");
    }
    cells[index].classList.add(correct ? "map-cell-ok" : "map-cell-fail");

    state.qIndex += 1;
    setTimeout(askNext, correct ? 500 : 1200);
  }

  function endModule() {
    const points = state.correctCount;
    const maxPoints = state.questions.length;
    Koe.Storage.saveBest("map", Math.round((points / maxPoints) * 100));
    resolveRun(
      Scoring.makeResult("map", points, maxPoints, {
        wrong: state.wrong,
        grid: state.gridKey,
      })
    );
  }

  function run(settings) {
    const gridKey = settings.grid || "3x3";
    const { rows, cols } = parseGrid(gridKey);
    const cells = rows * cols;
    const places = U.shuffle(MAP_PLACES).slice(0, cells);
    const placements = places.map((place, index) => ({ place, index }));

    const questions = U.shuffle(placements.map((p, i) => ({ place: p.place, correctIndex: i })));

    state = {
      rows,
      cols,
      cells,
      gridKey,
      placements: placements.map((p) => p.place),
      questions,
      studySec: Math.min(12, 5 + Math.ceil(cells * 0.4)),
      phase: "learn",
      qIndex: 0,
      correctCount: 0,
      wrong: [],
    };

    return new Promise((resolve) => {
      resolveRun = resolve;
      showLearn();
    });
  }

  Koe.Registry.register({
    id: "map",
    title: "Muistipeli (kartta)",
    description: "Opettele paikat kartalta, sitten löydä oikea ruutu kysymyksissä.",
    defaultSettings: { grid: "3x3" },
    settingsKeys: [
      {
        key: "grid",
        label: "Ruudukko",
        type: "select",
        options: [
          { value: "3x3", label: "3×3 (helppo)" },
          { value: "4x4", label: "4×4" },
          { value: "4x5", label: "4×5 (vaikea)" },
        ],
        default: "3x3",
      },
    ],
    run,
  });
})();
