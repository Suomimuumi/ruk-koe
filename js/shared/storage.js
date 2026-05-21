/* global Koe */
(function () {
  "use strict";

  const PREFIX = "koe-best-";

  const Storage = {
    saveBest(moduleId, percent) {
      try {
        const key = PREFIX + moduleId;
        const current = parseInt(localStorage.getItem(key) || "0", 10);
        if (Number.isFinite(percent) && percent > current) {
          localStorage.setItem(key, String(percent));
        }
      } catch (_) {
        /* ignore */
      }
    },

    getBest(moduleId) {
      try {
        const v = parseInt(localStorage.getItem(PREFIX + moduleId) || "", 10);
        return Number.isFinite(v) && v > 0 ? v : null;
      } catch (_) {
        return null;
      }
    },
  };

  window.Koe = window.Koe || {};
  Koe.Storage = Storage;
})();
