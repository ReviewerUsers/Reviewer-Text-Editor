/* db.js — lightweight localStorage peek used by the landing page (index.html).
   The full storage engine lives in src/js/storage.js and is used by every
   other page in the app; this file only reads the same "rte_reviewer" key
   so the landing page can greet returning users without loading the rest
   of the app's JS. */
const RTE_ROOT_DB = (function () {
  const KEY = "rte_reviewer";

  function safeParse(raw) {
    try {
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  function hasReviewer() {
    return !!localStorage.getItem(KEY);
  }

  function getSummary() {
    const data = safeParse(localStorage.getItem(KEY));
    if (!data || !Array.isArray(data.pairs)) return null;
    return {
      termCount: data.pairs.length,
      updatedAt: data.updatedAt || data.createdAt || null,
    };
  }

  return { hasReviewer, getSummary };
})();
