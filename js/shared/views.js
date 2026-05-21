/* global Koe */
(function () {
  "use strict";

  const viewEls = new Map();

  const Views = {
    register(id) {
      const el = document.getElementById(id);
      if (el) viewEls.set(id, el);
      return el;
    },

    registerAll(ids) {
      ids.forEach((id) => Views.register(id));
    },

    show(activeId) {
      viewEls.forEach((el, id) => {
        el.hidden = id !== activeId;
      });
      window.scrollTo(0, 0);
    },

    hideAll() {
      viewEls.forEach((el) => {
        el.hidden = true;
      });
    },
  };

  window.Koe = window.Koe || {};
  Koe.Views = Views;
})();
