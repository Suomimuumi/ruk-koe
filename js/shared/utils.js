/* global Koe */
(function () {
  "use strict";

  const Utils = {
    randInt(min, max) {
      return Math.floor(Math.random() * (max - min + 1)) + min;
    },

    pickRandom(arr) {
      return arr[Math.floor(Math.random() * arr.length)];
    },

    shuffle(arr) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },

    normalize(s) {
      return (s || "").trim().toLowerCase();
    },

    delay(ms) {
      return new Promise((resolve) => setTimeout(resolve, ms));
    },

    clamp(n, min, max) {
      return Math.min(max, Math.max(min, n));
    },

    pickRandomWords(n) {
      if (typeof WORDS === "undefined") return [];
      return Utils.shuffle(WORDS).slice(0, n);
    },

    buildDisplayCorrectFlags(count) {
      let correctCount = Math.floor(count / 2);
      if (count % 2 === 1 && Math.random() < 0.5) correctCount += 1;
      return Utils.shuffle([
        ...Array(correctCount).fill(true),
        ...Array(count - correctCount).fill(false),
      ]);
    },

    $(id) {
      return document.getElementById(id);
    },

    on(el, event, handler, options) {
      el.addEventListener(event, handler, options);
      return () => el.removeEventListener(event, handler, options);
    },
  };

  window.Koe = window.Koe || {};
  Koe.Utils = Utils;
})();
