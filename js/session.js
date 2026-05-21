/* global Koe */
(function () {
  "use strict";

  const Session = {
    mode: "full",
    singleModuleId: null,
    queue: [],
    currentIndex: 0,
    results: [],
    settings: {},

    reset() {
      Session.queue = [];
      Session.currentIndex = 0;
      Session.results = [];
      Session.settings = {};
      Session.singleModuleId = null;
    },

    isFullTest() {
      return Session.mode === "full";
    },

    currentModule() {
      return Session.queue[Session.currentIndex] || null;
    },

    hasMore() {
      return Session.currentIndex < Session.queue.length - 1;
    },

    advance() {
      Session.currentIndex += 1;
    },

    addResult(result) {
      Session.results.push(result);
    },

    readSettingsForModule(mod) {
      const out = { ...mod.defaultSettings };
      const panel = document.querySelector(`.hub-settings[data-module="${mod.id}"]`);
      if (!panel) return out;

      mod.settingsKeys.forEach((sk) => {
        const input = panel.querySelector(`[data-setting="${sk.key}"]`);
        if (!input) return;
        if (sk.type === "range") out[sk.key] = parseInt(input.value, 10);
        else if (sk.type === "select") out[sk.key] = input.value;
      });
      return out;
    },

    collectAllSettings(moduleIds) {
      const map = {};
      moduleIds.forEach((id) => {
        const mod = Koe.Registry.get(id);
        if (mod) map[id] = Session.readSettingsForModule(mod);
      });
      Session.settings = map;
    },
  };

  window.Koe = window.Koe || {};
  Koe.Session = Session;
})();
