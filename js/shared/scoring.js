/* global Koe */
(function () {
  "use strict";

  const Scoring = {
    makeResult(moduleId, points, maxPoints, details = {}) {
      const percent = maxPoints === 0 ? 0 : Math.round((points / maxPoints) * 100);
      return {
        moduleId,
        points,
        maxPoints,
        percent,
        details,
      };
    },

    aggregateResults(results) {
      const points = results.reduce((s, r) => s + r.points, 0);
      const maxPoints = results.reduce((s, r) => s + r.maxPoints, 0);
      const percent = maxPoints === 0 ? 0 : Math.round((points / maxPoints) * 100);
      return { points, maxPoints, percent };
    },
  };

  window.Koe = window.Koe || {};
  Koe.Scoring = Scoring;
})();
