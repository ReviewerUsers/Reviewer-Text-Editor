/* score.js — tracks in-session score, accuracy, and incorrect answers for review */
function createScoreTracker() {
  let correct = 0;
  let total = 0;
  const incorrect = [];

  function record(isCorrect, detail) {
    total += 1;
    if (isCorrect) {
      correct += 1;
    } else if (detail) {
      incorrect.push(detail);
    }
    return { correct, total };
  }

  function accuracy() {
    if (total === 0) return 0;
    return Math.round((correct / total) * 100);
  }

  function reset() {
    correct = 0;
    total = 0;
    incorrect.length = 0;
  }

  function summary() {
    return {
      correct,
      total,
      incorrect: incorrect.slice(),
      accuracy: accuracy(),
    };
  }

  return { record, accuracy, reset, summary };
}
