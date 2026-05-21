/* global Koe */
(function () {
  "use strict";

  const V = Koe.Views;
  const Session = Koe.Session;
  const Registry = Koe.Registry;

  const VIEW_IDS = [
    "view-hub",
    "view-module-intro",
    "view-module-result",
    "view-summary",
    "view-memory-word",
    "view-memory-math",
    "view-memory-recall",
    "view-memory-results",
    "view-reaction",
    "view-focus",
    "view-map",
    "view-blocks",
  ];

  function getSelectedModuleIds() {
    return Registry.order.filter((id) => {
      const cb = document.querySelector(`input[data-module-check="${id}"]`);
      return cb && cb.checked;
    });
  }

  function readHubMode() {
    const radio = document.querySelector('input[name="hub-mode"]:checked');
    return radio ? radio.value : "full";
  }

  function updateHubUI() {
    const mode = readHubMode();
    const fullPanel = document.getElementById("hub-full-options");
    const singlePanel = document.getElementById("hub-single-options");
    if (fullPanel) fullPanel.hidden = mode !== "full";
    if (singlePanel) singlePanel.hidden = mode !== "single";

    document.querySelectorAll(".module-card").forEach((card) => {
      card.classList.toggle("module-card-active", mode === "single" && card.dataset.moduleId === Session.singleModuleId);
    });
  }

  function renderHubBestScores() {
    Registry.all().forEach((mod) => {
      const el = document.querySelector(`[data-best="${mod.id}"]`);
      if (!el) return;
      const best = Koe.Storage.getBest(mod.id);
      el.textContent = best !== null ? `${best} %` : "–";
    });
    const fullBest = Koe.Storage.getBest("full");
    const fullEl = document.getElementById("hub-best-full");
    if (fullEl) fullEl.textContent = fullBest !== null ? `${fullBest} %` : "–";
  }

  function showModuleIntro(mod) {
    V.show("view-module-intro");
    document.getElementById("module-intro-title").textContent = mod.title;
    document.getElementById("module-intro-desc").textContent = mod.description;
    document.getElementById("module-intro-badge").textContent = Session.isFullTest()
      ? `Osa ${Session.currentIndex + 1} / ${Session.queue.length}`
      : "Yksittäinen osio";
  }

  function formatDetails(result) {
    const d = result.details || {};
    const mod = Registry.get(result.moduleId);
    if (!mod) return "";

    switch (result.moduleId) {
      case "reaction":
        return d.avgMs != null
          ? `Keskireaktio ${d.avgMs} ms · Liian aikaisin ${d.early || 0} · Myöhässä ${d.late || 0}`
          : "";
      case "focus":
        return `Liian aikaisin ${d.early || 0} · Liian myöhään ${d.late || 0}`;
      case "memory":
        return `Sanat paikallaan ${d.exact || 0} · Väärässä paikassa ${d.misplaced || 0} · Matikka ${d.mathOk || 0}`;
      case "map":
        return d.wrong && d.wrong.length ? `${d.wrong.length} väärää valintaa` : "Kaikki oikein";
      case "blocks":
        return "";
      default:
        return "";
    }
  }

  function showModuleResult(result) {
    V.show("view-module-result");
    const mod = Registry.get(result.moduleId);
    document.getElementById("module-result-title").textContent = mod ? mod.title : result.moduleId;
    document.getElementById("module-result-percent").innerHTML = `${result.percent}&nbsp;%`;
    document.getElementById("module-result-points").textContent = `${result.points} / ${result.maxPoints}`;
    document.getElementById("module-result-details").textContent = formatDetails(result);

    const continueBtn = document.getElementById("btn-module-continue");
    if (Session.isFullTest() && Session.hasMore()) {
      continueBtn.textContent = "Seuraava osio";
    } else if (Session.isFullTest()) {
      continueBtn.textContent = "Näytä kokonaisyhteenveto";
    } else {
      continueBtn.textContent = "Takaisin alkuun";
    }
  }

  function showSummary() {
    V.show("view-summary");
    const agg = Koe.Scoring.aggregateResults(Session.results);
    document.getElementById("summary-percent").innerHTML = `${agg.percent}&nbsp;%`;
    document.getElementById("summary-points").textContent = `${agg.points} / ${agg.maxPoints}`;

    const list = document.getElementById("summary-modules-list");
    list.innerHTML = "";
    Session.results.forEach((r) => {
      const mod = Registry.get(r.moduleId);
      const li = document.createElement("li");
      li.className = "summary-row";
      li.innerHTML = `
        <span class="summary-module-name">${mod ? mod.title : r.moduleId}</span>
        <span class="summary-module-score">${r.points}/${r.maxPoints} (${r.percent} %)</span>
        <span class="summary-module-note">${formatDetails(r)}</span>
      `;
      list.appendChild(li);
    });

    Koe.Storage.saveBest("full", agg.percent);
    renderHubBestScores();
  }

  async function runCurrentModule() {
    const mod = Session.currentModule();
    if (!mod) return goHub();

    showModuleIntro(mod);

    await new Promise((resolve) => {
      const startBtn = document.getElementById("btn-module-start");
      const onStart = () => {
        startBtn.removeEventListener("click", onStart);
        resolve();
      };
      startBtn.addEventListener("click", onStart);
    });

    const settings = Session.settings[mod.id] || mod.defaultSettings;
    const result = await mod.run(settings);
    Session.addResult(result);

    // Sanamuisti näyttää oman yksityiskohtaisen tulosnäkymänsä moduulin sisällä.
    if (result.moduleId !== "memory") {
      showModuleResult(result);
      await new Promise((resolve) => {
        const contBtn = document.getElementById("btn-module-continue");
        const onCont = () => {
          contBtn.removeEventListener("click", onCont);
          resolve();
        };
        contBtn.addEventListener("click", onCont);
      });
    }

    if (Session.isFullTest() && Session.hasMore()) {
      Session.advance();
      return runCurrentModule();
    }
    if (Session.isFullTest()) return showSummary();
    return goHub();
  }

  function startFullTest() {
    const ids = getSelectedModuleIds();
    if (ids.length === 0) {
      alert("Valitse vähintään yksi osio.");
      return;
    }
    Session.reset();
    Session.mode = "full";
    Session.queue = Registry.getOrdered(ids);
    Session.collectAllSettings(ids);
    Session.currentIndex = 0;
    runCurrentModule();
  }

  function startSingleModule(id) {
    Session.reset();
    Session.mode = "single";
    Session.singleModuleId = id;
    Session.queue = [Registry.get(id)].filter(Boolean);
    Session.collectAllSettings([id]);
    Session.currentIndex = 0;
    runCurrentModule();
  }

  function goHub() {
    Session.reset();
    V.show("view-hub");
    renderHubBestScores();
    updateHubUI();
  }

  function bindHub() {
    document.querySelectorAll('input[name="hub-mode"]').forEach((r) => {
      r.addEventListener("change", updateHubUI);
    });

    document.getElementById("btn-hub-start").addEventListener("click", () => {
      if (readHubMode() === "full") startFullTest();
      else if (Session.singleModuleId) startSingleModule(Session.singleModuleId);
      else alert("Valitse osio listasta.");
    });

    document.querySelectorAll(".module-card").forEach((card) => {
      card.addEventListener("click", () => {
        document.querySelector('input[name="hub-mode"][value="single"]').checked = true;
        Session.singleModuleId = card.dataset.moduleId;
        updateHubUI();
      });
    });

    document.getElementById("btn-summary-home").addEventListener("click", goHub);
    document.getElementById("btn-select-all").addEventListener("click", () => {
      document.querySelectorAll("[data-module-check]").forEach((cb) => {
        cb.checked = true;
      });
    });
  }

  function bindSettingsSliders() {
    document.querySelectorAll(".hub-settings [data-setting]").forEach((input) => {
      const valueEl = document.querySelector(`[data-setting-value="${input.dataset.setting}"][data-module-value="${input.closest(".hub-settings").dataset.module}"]`);
      if (!valueEl) return;
      const update = () => {
        valueEl.textContent = input.value;
      };
      const ev = input.tagName === "SELECT" ? "change" : "input";
      input.addEventListener(ev, update);
      update();
    });
  }

  function init() {
    if (typeof WORDS === "undefined") {
      console.error("data/words.js puuttuu");
      return;
    }
    V.registerAll(VIEW_IDS);
    bindHub();
    bindSettingsSliders();
    goHub();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
