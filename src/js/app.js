/* app.js — logic for src/mainpage.html (paste & analyze + game hub) */
(function () {
  const GAMES = [
    { id: "fillBlanks", title: "Fill in the Blank", icon: "✏️", file: "games/fillBlanks.html", desc: "Complete the sentence with the missing term." },
    { id: "flashcards", title: "Flashcards", icon: "🃏", file: "games/flashcards.html", desc: "Flip through term/definition cards." },
    { id: "trueFalse", title: "True or False", icon: "✅", file: "games/trueFalse.html", desc: "Decide if the statement is correct." },
    { id: "multipleChoice", title: "Multiple Choice", icon: "🔘", file: "games/multipleChoice.html", desc: "Pick the correct term from 4 options." },
    { id: "matching", title: "Matching Type", icon: "🔗", file: "games/matching.html", desc: "Match terms to their definitions." },
    { id: "identification", title: "Identification", icon: "🔍", file: "games/identification.html", desc: "Type the term being described." },
    { id: "guessMissing", title: "Guess the Missing Word", icon: "❓", file: "games/guessMissing.html", desc: "Fill in a missing word from the definition." },
    { id: "crossword", title: "Crossword", icon: "🧩", file: "games/crossword.html", desc: "Solve a crossword built from your terms." },
  ];

  const els = {
    editorView: document.getElementById("editor-view"),
    hubView: document.getElementById("hub-view"),
    textarea: document.getElementById("reviewer-input"),
    analyzeBtn: document.getElementById("analyze-btn"),
    sampleBtn: document.getElementById("sample-btn"),
    preview: document.getElementById("preview-section"),
    previewList: document.getElementById("preview-list"),
    previewCount: document.getElementById("preview-count"),
    saveBtn: document.getElementById("save-btn"),
    editReviewerBtn: document.getElementById("edit-reviewer-btn"),
    newReviewerBtn: document.getElementById("new-reviewer-btn"),
    hubGrid: document.getElementById("hub-grid"),
    hubSummary: document.getElementById("hub-summary"),
    themeBtn: document.getElementById("rte-theme-btn"),
    timerToggle: document.getElementById("timer-toggle"),
    shuffleToggle: document.getElementById("shuffle-toggle"),
    exportBtn: document.getElementById("export-btn"),
    importInput: document.getElementById("import-input"),
    clearBtn: document.getElementById("clear-btn"),
  };

  let currentParsed = null;

  function showView(view) {
    const hasReviewer = !!RTE.getReviewer();
    if (view === "hub" && !hasReviewer) view = "editor";
    els.editorView.hidden = view !== "editor";
    els.hubView.hidden = view !== "hub";
    if (view === "hub") renderHub();
  }

  function routeFromHash() {
    showView(window.location.hash === "#hub" ? "hub" : "editor");
  }

  function renderPreview(parsed) {
    currentParsed = parsed;
    els.previewCount.textContent = parsed.pairs.length;
    els.previewList.innerHTML = parsed.pairs
      .map(
        (p) => `<li><span class="term-tag mono">${escapeHtml(p.term)}</span><span class="def-text">${escapeHtml(p.definition)}</span></li>`
      )
      .join("");
    els.preview.hidden = parsed.pairs.length === 0;
    els.saveBtn.disabled = parsed.pairs.length === 0;
    if (parsed.pairs.length === 0) {
      RTEUi.toast("Couldn't find any terms. Try 'Term - Definition' per line.", "error");
    }
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function analyze() {
    const text = els.textarea.value.trim();
    if (!text) {
      RTEUi.toast("Paste some reviewer text first.", "error");
      return;
    }
    const parsed = RTEParser.parse(text);
    renderPreview(parsed);
  }

  function saveReviewer() {
    if (!currentParsed || currentParsed.pairs.length === 0) return;
    RTE.setReviewer({
      sourceText: els.textarea.value,
      pairs: currentParsed.pairs,
      keywords: currentParsed.keywords,
    });
    RTEUi.toast(`Saved ${currentParsed.pairs.length} terms. Let's play!`, "success");
    window.location.hash = "#hub";
    routeFromHash();
  }

  function renderHub() {
    const data = RTE.getReviewer();
    if (!data) return;
    els.hubSummary.textContent = `${data.pairs.length} terms loaded · last updated ${new Date(data.updatedAt).toLocaleString()}`;
    const progress = RTE.getProgress();
    els.hubGrid.innerHTML = GAMES.map((g) => {
      const p = progress.games[g.id];
      const badge = p ? `<span class="hub-card-badge">Best: ${p.bestAccuracy}%</span>` : `<span class="hub-card-badge hub-card-badge-new">New</span>`;
      return `
        <a class="hub-card" href="${g.file}">
          <div class="hub-card-top">
            <span class="hub-card-icon">${g.icon}</span>
            ${badge}
          </div>
          <h3>${g.title}</h3>
          <p>${g.desc}</p>
        </a>`;
    }).join("");

    const settings = RTE.getSettings();
    els.timerToggle.checked = !!settings.timerMode;
    els.shuffleToggle.checked = !!settings.shuffle;
  }

  function loadSample() {
    fetch("data/sample.json")
      .then((r) => r.json())
      .then((json) => {
        els.textarea.value = json.sourceText || "";
        const parsed = json.pairs ? { pairs: json.pairs, keywords: json.pairs.map((p) => p.term) } : RTEParser.parse(els.textarea.value);
        renderPreview(parsed);
      })
      .catch(() => RTEUi.toast("Could not load sample.json", "error"));
  }

  function exportReviewer() {
    const json = RTE.exportReviewerJSON();
    if (!json) {
      RTEUi.toast("No reviewer to export yet.", "error");
      return;
    }
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "reviewer-export.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  function importReviewer(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        RTE.importReviewerJSON(reader.result);
        RTEUi.toast("Reviewer imported!", "success");
        window.location.hash = "#hub";
        routeFromHash();
      } catch (e) {
        RTEUi.toast("Invalid reviewer JSON file.", "error");
      }
    };
    reader.readAsText(file);
  }

  function bindEvents() {
    els.analyzeBtn.addEventListener("click", analyze);
    els.sampleBtn.addEventListener("click", loadSample);
    els.saveBtn.addEventListener("click", saveReviewer);
    els.editReviewerBtn && els.editReviewerBtn.addEventListener("click", () => {
      const data = RTE.getReviewer();
      if (data) {
        els.textarea.value = data.sourceText || "";
        renderPreview({ pairs: data.pairs, keywords: data.keywords });
      }
      window.location.hash = "";
      routeFromHash();
    });
    els.newReviewerBtn && els.newReviewerBtn.addEventListener("click", () => {
      els.textarea.value = "";
      els.preview.hidden = true;
      window.location.hash = "";
      routeFromHash();
    });
    els.exportBtn.addEventListener("click", exportReviewer);
    els.importInput.addEventListener("change", (e) => {
      if (e.target.files[0]) importReviewer(e.target.files[0]);
    });
    els.clearBtn.addEventListener("click", () => {
      if (confirm("Clear your saved reviewer and progress? This cannot be undone.")) {
        RTE.clearReviewer();
        localStorage.removeItem(RTE.KEYS.progress);
        RTEUi.toast("Reviewer cleared.", "success");
        window.location.hash = "";
        routeFromHash();
      }
    });
    els.timerToggle.addEventListener("change", () => RTE.setSettings({ timerMode: els.timerToggle.checked }));
    els.shuffleToggle.addEventListener("change", () => RTE.setSettings({ shuffle: els.shuffleToggle.checked }));
    window.addEventListener("hashchange", routeFromHash);
  }

  function init() {
    RTEUi.initTheme();
    RTEUi.bindThemeToggle(els.themeBtn);
    bindEvents();
    routeFromHash();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
