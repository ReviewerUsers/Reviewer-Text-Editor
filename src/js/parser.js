/* parser.js — turns raw pasted reviewer text into structured term/definition pairs */
const RTEParser = (function () {
  const STOPWORDS = new Set([
    "the","a","an","is","are","was","were","be","been","being","of","in","on","at",
    "to","for","and","or","but","with","as","by","that","this","these","those",
    "it","its","from","which","who","when","where","why","how","also","such",
    "into","than","then","there","their","they","them","he","she","his","her",
    "not","no","can","will","would","should","could","may","might","if","because",
  ]);

  // Matches "Term - Definition", "Term: Definition", "Term = Definition", "Term — Definition"
  const SEPARATOR_RE = /^(.{1,80}?)\s*(?:[-–—:=]|\.\s)\s+(.{5,})$/;
  const LEADING_LIST_RE = /^\s*(?:\d+[\.\)]|[-*•])\s+/;

  function cleanLine(line) {
    return line.replace(LEADING_LIST_RE, "").trim();
  }

  function titleCaseTerm(term) {
    return term.replace(/\s+/g, " ").trim();
  }

  function splitSentences(text) {
    return text
      .replace(/\s+/g, " ")
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 15);
  }

  function extractKeywordFromSentence(sentence) {
    // Pick the longest "meaningful" capitalized or noun-like word as the keyword
    const words = sentence.replace(/[^a-zA-Z0-9\s'-]/g, "").split(/\s+/);
    let best = null;
    for (const w of words) {
      const lower = w.toLowerCase();
      if (w.length < 4 || STOPWORDS.has(lower)) continue;
      if (!best || w.length > best.length) best = w;
    }
    return best;
  }

  function dedupePairs(pairs) {
    const seen = new Set();
    const out = [];
    for (const p of pairs) {
      const key = p.term.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(p);
    }
    return out;
  }

  /**
   * Parse raw reviewer text into { pairs, keywords }
   * pairs: [{ term, definition }]
   */
  function parse(rawText) {
    const lines = rawText
      .split(/\r?\n/)
      .map(cleanLine)
      .filter((l) => l.length > 0);

    let pairs = [];

    // Pass 1: explicit "Term - Definition" style lines
    for (const line of lines) {
      const match = line.match(SEPARATOR_RE);
      if (match) {
        const term = titleCaseTerm(match[1]);
        const definition = match[2].trim();
        if (term.length > 0 && term.length < 60 && definition.length > 3) {
          pairs.push({ term, definition });
        }
      }
    }

    // Pass 2 (fallback): if too few pairs found, mine sentences for keyword/definition
    if (pairs.length < 3) {
      const fullText = lines.join(" ");
      const sentences = splitSentences(fullText);
      for (const sentence of sentences) {
        const keyword = extractKeywordFromSentence(sentence);
        if (keyword) {
          pairs.push({ term: keyword, definition: sentence });
        }
      }
    }

    pairs = dedupePairs(pairs).filter((p) => p.term && p.definition);

    const keywords = pairs.map((p) => p.term);

    return { pairs, keywords };
  }

  return { parse };
})();
