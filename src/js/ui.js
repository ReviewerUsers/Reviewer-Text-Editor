/* ui.js — shared UI behaviors used across all pages */
const RTEUi = (function () {
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme === "light" ? "light" : "dark");
  }

  function initTheme() {
    const settings = RTE.getSettings();
    applyTheme(settings.theme);
    return settings.theme;
  }

  function toggleTheme() {
    const settings = RTE.getSettings();
    const next = settings.theme === "light" ? "dark" : "light";
    RTE.setSettings({ theme: next });
    applyTheme(next);
    return next;
  }

  function bindThemeToggle(buttonEl) {
    if (!buttonEl) return;
    buttonEl.addEventListener("click", () => {
      const next = toggleTheme();
      buttonEl.setAttribute("aria-pressed", next === "light");
      buttonEl.textContent = next === "light" ? "🌙 Dark" : "☀️ Light";
    });
    const current = RTE.getSettings().theme;
    buttonEl.textContent = current === "light" ? "🌙 Dark" : "☀️ Light";
  }

  function toast(message, kind) {
    let holder = document.getElementById("rte-toast-holder");
    if (!holder) {
      holder = document.createElement("div");
      holder.id = "rte-toast-holder";
      holder.className = "toast-holder";
      document.body.appendChild(holder);
    }
    const el = document.createElement("div");
    el.className = "toast toast-" + (kind || "info");
    el.textContent = message;
    holder.appendChild(el);
    requestAnimationFrame(() => el.classList.add("toast-show"));
    setTimeout(() => {
      el.classList.remove("toast-show");
      setTimeout(() => el.remove(), 300);
    }, 2600);
  }

  function renderProgress(barEl, current, total) {
    if (!barEl) return;
    const pct = total > 0 ? Math.round((current / total) * 100) : 0;
    barEl.style.width = pct + "%";
    barEl.setAttribute("aria-valuenow", String(pct));
  }

  function startTimer(seconds, onTick, onEnd) {
    let remaining = seconds;
    onTick(remaining);
    const handle = setInterval(() => {
      remaining -= 1;
      onTick(remaining);
      if (remaining <= 0) {
        clearInterval(handle);
        onEnd();
      }
    }, 1000);
    return () => clearInterval(handle);
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60).toString().padStart(2, "0");
    const s = Math.max(0, sec % 60).toString().padStart(2, "0");
    return m + ":" + s;
  }

  function requireReviewerOrRedirect(redirectPath) {
    const data = RTE.getReviewer();
    if (!data || !data.pairs || data.pairs.length === 0) {
      window.location.href = redirectPath || "../mainpage.html";
      return null;
    }
    return data;
  }

  return {
    applyTheme,
    initTheme,
    toggleTheme,
    bindThemeToggle,
    toast,
    renderProgress,
    startTimer,
    formatTime,
    requireReviewerOrRedirect,
  };
})();
