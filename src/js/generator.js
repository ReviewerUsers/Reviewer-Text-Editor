/* generator.js — builds question sets for each mini-game from term/definition pairs */
const RTEGenerator = (function () {
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function pickN(arr, n) {
    return shuffle(arr).slice(0, Math.min(n, arr.length));
  }

  function normalize(str) {
    return (str || "").toLowerCase().replace(/[^a-z0-9]/g, "").trim();
  }

  // ---------- Flashcards ----------
  function generateFlashcards(pairs) {
    return pairs.map((p, i) => ({
      id: "fc_" + i,
      front: p.term,
      back: p.definition,
    }));
  }

  // ---------- Fill in the Blank ----------
  function generateFillBlank(pairs, count) {
    const chosen = pickN(pairs, count || pairs.length);
    return chosen.map((p, i) => {
      let sentence = p.definition;
      const re = new RegExp("\\b" + p.term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i");
      if (re.test(sentence)) {
        sentence = sentence.replace(re, "_____");
      } else {
        sentence = "_____ — " + sentence;
      }
      return {
        id: "fb_" + i,
        sentence,
        answer: p.term,
      };
    });
  }

  // ---------- True or False ----------
  function generateTrueFalse(pairs, count) {
    const n = count || pairs.length;
    const chosen = pickN(pairs, n);
    return chosen.map((p, i) => {
      const isTrue = Math.random() < 0.5;
      let shownDefinition = p.definition;
      if (!isTrue && pairs.length > 1) {
        const others = pairs.filter((x) => x.term !== p.term);
        const decoy = others[Math.floor(Math.random() * others.length)];
        shownDefinition = decoy.definition;
      }
      return {
        id: "tf_" + i,
        term: p.term,
        statement: shownDefinition,
        answer: isTrue,
      };
    });
  }

  // ---------- Multiple Choice ----------
  function generateMultipleChoice(pairs, count) {
    const n = count || pairs.length;
    const chosen = pickN(pairs, n);
    return chosen.map((p, i) => {
      const distractors = pickN(
        pairs.filter((x) => x.term !== p.term),
        3
      ).map((x) => x.term);
      const choices = shuffle([p.term, ...distractors]);
      return {
        id: "mc_" + i,
        question: p.definition,
        choices,
        answer: p.term,
      };
    });
  }

  // ---------- Matching Type ----------
  function generateMatching(pairs, count) {
    const n = Math.min(count || 6, pairs.length, 8);
    const chosen = pickN(pairs, n);
    return {
      terms: shuffle(chosen.map((p) => p.term)),
      definitions: shuffle(chosen.map((p) => p.definition)),
      answerKey: chosen.reduce((acc, p) => {
        acc[p.term] = p.definition;
        return acc;
      }, {}),
    };
  }

  // ---------- Identification ----------
  function generateIdentification(pairs, count) {
    const chosen = pickN(pairs, count || pairs.length);
    return chosen.map((p, i) => ({
      id: "id_" + i,
      clue: p.definition,
      answer: p.term,
    }));
  }

  // ---------- Guess the Missing Word ----------
  function generateGuessMissing(pairs, count) {
    const chosen = pickN(pairs, count || pairs.length);
    return chosen.map((p, i) => {
      const words = p.definition.split(/\s+/);
      const candidateIdx = words
        .map((w, idx) => ({ w: w.replace(/[^a-zA-Z]/g, ""), idx }))
        .filter((x) => x.w.length > 4);
      const target = candidateIdx.length
        ? candidateIdx[Math.floor(Math.random() * candidateIdx.length)]
        : { w: words[0], idx: 0 };
      const missingWord = target.w || words[0].replace(/[^a-zA-Z]/g, "");
      const displayWords = words.slice();
      displayWords[target.idx] = "_____";
      return {
        id: "gm_" + i,
        term: p.term,
        sentence: displayWords.join(" "),
        answer: missingWord,
      };
    });
  }

  // ---------- Crossword (simplified criss-cross layout) ----------
  function generateCrossword(pairs, count) {
    const n = Math.min(count || 8, pairs.length, 10);
    const words = pickN(pairs, n)
      .map((p) => ({
        word: p.term.toUpperCase().replace(/[^A-Z]/g, ""),
        clue: p.definition,
      }))
      .filter((w) => w.word.length >= 3)
      .sort((a, b) => b.word.length - a.word.length);

    const GRID_SIZE = 24;
    const grid = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(null));
    const placements = [];

    function canPlace(word, row, col, dir) {
      for (let k = 0; k < word.length; k++) {
        const r = dir === "V" ? row + k : row;
        const c = dir === "H" ? col + k : col;
        if (r < 0 || c < 0 || r >= GRID_SIZE || c >= GRID_SIZE) return false;
        const cell = grid[r][c];
        if (cell && cell !== word[k]) return false;
      }
      return true;
    }

    function place(word, row, col, dir) {
      for (let k = 0; k < word.length; k++) {
        const r = dir === "V" ? row + k : row;
        const c = dir === "H" ? col + k : col;
        grid[r][c] = word[k];
      }
    }

    words.forEach((w, idx) => {
      const word = w.word;
      if (placements.length === 0) {
        const row = Math.floor(GRID_SIZE / 2);
        const col = Math.floor((GRID_SIZE - word.length) / 2);
        place(word, row, col, "H");
        placements.push({ ...w, row, col, dir: "H", number: placements.length + 1 });
        return;
      }
      let placed = false;
      for (const prev of placements) {
        for (let i = 0; i < word.length && !placed; i++) {
          for (let j = 0; j < prev.word.length && !placed; j++) {
            if (word[i] !== prev.word[j]) continue;
            const dir = prev.dir === "H" ? "V" : "H";
            let row, col;
            if (dir === "V") {
              row = prev.row - i;
              col = prev.col + j;
            } else {
              row = prev.row + j;
              col = prev.col - i;
            }
            if (canPlace(word, row, col, dir)) {
              place(word, row, col, dir);
              placements.push({ ...w, row, col, dir, number: placements.length + 1 });
              placed = true;
            }
          }
        }
        if (placed) break;
      }
      if (!placed) {
        // fallback: place isolated below the grid center, own row
        const row = Math.min(GRID_SIZE - 1, 2 + idx * 2);
        const col = 1;
        if (canPlace(word, row, col, "H")) {
          place(word, row, col, "H");
          placements.push({ ...w, row, col, dir: "H", number: placements.length + 1 });
        }
      }
    });

    // Trim grid to bounding box of placements
    let minR = GRID_SIZE, maxR = 0, minC = GRID_SIZE, maxC = 0;
    placements.forEach((p) => {
      const endR = p.dir === "V" ? p.row + p.word.length - 1 : p.row;
      const endC = p.dir === "H" ? p.col + p.word.length - 1 : p.col;
      minR = Math.min(minR, p.row);
      maxR = Math.max(maxR, endR);
      minC = Math.min(minC, p.col);
      maxC = Math.max(maxC, endC);
    });
    const offsetR = minR, offsetC = minC;
    const rows = maxR - minR + 1;
    const cols = maxC - minC + 1;
    const clues = placements.map((p) => ({
      number: p.number,
      clue: p.clue,
      answer: p.word,
      row: p.row - offsetR,
      col: p.col - offsetC,
      dir: p.dir,
      length: p.word.length,
    }));

    return { rows, cols, clues };
  }

  function generateAll(pairs) {
    return {
      flashcards: generateFlashcards(pairs),
      fillBlank: generateFillBlank(pairs, Math.min(10, pairs.length)),
      trueFalse: generateTrueFalse(pairs, Math.min(10, pairs.length)),
      multipleChoice: generateMultipleChoice(pairs, Math.min(10, pairs.length)),
      matching: generateMatching(pairs, Math.min(6, pairs.length)),
      identification: generateIdentification(pairs, Math.min(10, pairs.length)),
      guessMissing: generateGuessMissing(pairs, Math.min(10, pairs.length)),
      crossword: generateCrossword(pairs, Math.min(8, pairs.length)),
    };
  }

  return {
    shuffle,
    pickN,
    normalize,
    generateFlashcards,
    generateFillBlank,
    generateTrueFalse,
    generateMultipleChoice,
    generateMatching,
    generateIdentification,
    generateGuessMissing,
    generateCrossword,
    generateAll,
  };
})();
