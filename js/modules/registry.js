/* global Koe */
(function () {
  "use strict";

  // Kiinteä järjestys koko kokeessa (jatko-plaani)
  const MODULE_ORDER = ["reaction", "focus", "memory", "map", "blocks"];

  const Registry = {
    _modules: {},

    register(mod) {
      Registry._modules[mod.id] = mod;
    },

    get(id) {
      return Registry._modules[id];
    },

    getOrdered(ids) {
      return MODULE_ORDER.filter((id) => ids.includes(id)).map((id) => Registry._modules[id]);
    },

    all() {
      return MODULE_ORDER.map((id) => Registry._modules[id]).filter(Boolean);
    },

    order: MODULE_ORDER,
  };

  window.Koe = window.Koe || {};
  Koe.Registry = Registry;
})();
