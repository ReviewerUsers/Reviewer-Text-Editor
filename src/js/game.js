/* game.js — shared shell used by every mini-game page (header, timer, results, review) */
const RTEGame = (function () {
  let stopTimerFn = null;

  function renderHeader({ container, icon, title, totalQuestions }) {
    container.innerHTML = `
      <div class="game-top">
        <a class="btn btn-ghost btn-sm" href="../mainpage.html#hub">← Hub</a>
        <div class="game-title"><span class="game-icon">${icon}</span> ${title}</div>
        <button id="rte-theme-btn" class="btn btn-ghost btn-sm" aria-pressed="false">☀️ Light</button>
      </div>
      <div class="game-meta">
        <div class="progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
          <div id="rte-progress-bar" class="progress-fill"></div>
        </div>
        <div class="meta-row">
          <span id="rte-q-counter" class="meta-chip">Question 1 / ${totalQuestions}</span>
          <span id="rte-timer-chip" class="meta-chip meta-chip-timer" hidden>⏱ 00:00</span>
          <span id="rte-score-chip" class="meta-chip meta-chip-score">Score: 0/0</span>
        </div>
      </div>
    `;
    RTEUi.bindThemeToggle(document.getElementById("rte-theme-btn"));
  }

  function updateCounter(index, total) {
    const el = document.getElementById("rte-q-counter");
    if (el) el.textContent = `Question ${Math.min(index + 1, total)} / ${total}`;
    RTEUi.renderProgress(document.getElementById("rte-progress-bar"), index, total);
  }

  function updateScoreChip(tracker) {
    const el = document.getElementById("rte-score-chip");
    if (el) el.textContent = `Score: ${tracker.summary().correct}/${tracker.summary().total}`;
  }

  function maybeStartTimer(perQuestionSeconds, onExpire) {
    const settings = RTE.getSettings();
    const chip = document.getElementById("rte-timer-chip");
    if (stopTimerFn) {
      stopTimerFn();
      stopTimerFn = null;
    }
    if (!settings.timerMode) {
      if (chip) chip.hidden = true;
      return;
    }
    if (chip) chip.hidden = false;
    stopTimerFn = RTEUi.startTimer(
      perQuestionSeconds,
      (remaining) => {
        if (chip) chip.textContent = "⏱ " + RTEUi.formatTime(remaining);
      },
      () => {
        onExpire && onExpire();
      }
    );
  }

  function stopTimer() {
    if (stopTimerFn) {
      stopTimerFn();
      stopTimerFn = null;
    }
  }

  function renderResults({ container, gameId, gameTitle, tracker, onPlayAgain }) {
    stopTimer();
    const summary = tracker.summary();
    RTE.recordGameResult(gameId, summary);

    const reviewHtml = summary.incorrect.length
      ? summary.incorrect
          .map(
            (item) => `
        <li class="review-item">
          <div class="review-q">${item.prompt}</div>
          <div class="review-answer wrong"><span>Your answer:</span> ${item.given || "(no answer)"}</div>
          <div class="review-answer right"><span>Correct answer:</span> ${item.correct}</div>
        </li>`
          )
          .join("")
      : `<li class="review-item review-empty">Perfect run — nothing to review! 🎉</li>`;

    container.innerHTML = `
      <div class="results-card">
        <div class="results-badge">${scoreBadge(summary.accuracy)}</div>
        <h2>${gameTitle} — Results</h2>
        <div class="results-stats">
          <div class="stat"><span class="stat-num">${summary.correct}/${summary.total}</span><span class="stat-label">Correct</span></div>
          <div class="stat"><span class="stat-num">${summary.accuracy}%</span><span class="stat-label">Accuracy</span></div>
        </div>
        <div class="progress-track results-progress" role="progressbar" aria-valuenow="${summary.accuracy}">
          <div class="progress-fill" style="width:${summary.accuracy}%"></div>
        </div>
        <h3 class="review-heading">Review</h3>
        <ul class="review-list">${reviewHtml}</ul>
        <div class="results-actions">
          <button id="rte-play-again" class="btn btn-primary">🔁 Play Again</button>
          <a class="btn btn-ghost" href="../mainpage.html#hub">🏠 Back to Hub</a>
        </div>
      </div>
    `;
    document.getElementById("rte-play-again").addEventListener("click", onPlayAgain);
  }

  function scoreBadge(accuracy) {
    if (accuracy >= 90) return "🏆";
    if (accuracy >= 70) return "🌟";
    if (accuracy >= 50) return "👍";
    return "📘";
  }

  function normalize(str) {
    return RTEGenerator.normalize(str);
  }

  return {
    renderHeader,
    updateCounter,
    updateScoreChip,
    maybeStartTimer,
    stopTimer,
    renderResults,
    normalize,
  };
})();
