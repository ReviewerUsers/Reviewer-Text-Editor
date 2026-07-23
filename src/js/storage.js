/* storage.js — localStorage persistence layer for Reviewer Text Editor */
const RTE = (function () {
  const KEYS = {
    reviewer: "rte_reviewer",
    settings: "rte_settings",
    progress: "rte_progress",
  };

  const DEFAULT_SETTINGS = {
    theme: "dark",
    timerMode: false,
    shuffle: true,
  };

  function safeParse(raw, fallback) {
    if (!raw) return fallback;
    try {
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function getReviewer() {
    return safeParse(localStorage.getItem(KEYS.reviewer), null);
  }

  function setReviewer(data) {
    const payload = {
      id: data.id || "rvw_" + Date.now(),
      createdAt: data.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      sourceText: data.sourceText || "",
      pairs: data.pairs || [],
      keywords: data.keywords || [],
    };
    localStorage.setItem(KEYS.reviewer, JSON.stringify(payload));
    return payload;
  }

  function clearReviewer() {
    localStorage.removeItem(KEYS.reviewer);
  }

  function getSettings() {
    return Object.assign({}, DEFAULT_SETTINGS, safeParse(localStorage.getItem(KEYS.settings), {}));
  }

  function setSettings(patch) {
    const merged = Object.assign({}, getSettings(), patch);
    localStorage.setItem(KEYS.settings, JSON.stringify(merged));
    return merged;
  }

  function getProgress() {
    return safeParse(localStorage.getItem(KEYS.progress), { games: {} });
  }

  function recordGameResult(gameId, result) {
    const progress = getProgress();
    const prev = progress.games[gameId] || { attempts: 0, bestAccuracy: 0, lastAccuracy: 0 };
    const attempts = prev.attempts + 1;
    const lastAccuracy = result.accuracy;
    const bestAccuracy = Math.max(prev.bestAccuracy, result.accuracy);
    progress.games[gameId] = {
      attempts,
      lastAccuracy,
      bestAccuracy,
      lastPlayedAt: new Date().toISOString(),
      lastScore: result.correct + "/" + result.total,
    };
    localStorage.setItem(KEYS.progress, JSON.stringify(progress));
    return progress.games[gameId];
  }

  function exportReviewerJSON() {
    const data = getReviewer();
    if (!data) return null;
    return JSON.stringify(data, null, 2);
  }

  function importReviewerJSON(jsonString) {
    const parsed = JSON.parse(jsonString);
    if (!parsed.pairs || !Array.isArray(parsed.pairs)) {
      throw new Error("Invalid reviewer file: missing 'pairs' array.");
    }
    return setReviewer(parsed);
  }

  return {
    KEYS,
    getReviewer,
    setReviewer,
    clearReviewer,
    getSettings,
    setSettings,
    getProgress,
    recordGameResult,
    exportReviewerJSON,
    importReviewerJSON,
  };
})();
