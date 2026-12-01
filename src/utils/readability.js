import { JARGON_DICTIONARY } from '../data/accessibilityData';

export function countSyllables(rawWord) {
  const word = rawWord.toLowerCase().replace(/[^a-z]/g, '');
  if (!word) return 0;
  if (word.length <= 3) return 1;

  const cleaned = word
    .replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '')
    .replace(/^y/, '');
  const matches = cleaned.match(/[aeiouy]{1,2}/g);
  return matches ? Math.max(1, matches.length) : 1;
}

export function analyzeReadability(text) {
  const trimmed = text.trim();
  if (!trimmed) {
    return {
      wordCount: 0,
      sentenceCount: 0,
      syllableCount: 0,
      readingSeconds: 0,
      fkGrade: 0,
      difficultyLabel: 'Empty',
      complexWords: [],
    };
  }

  const words = trimmed.match(/[A-Za-z0-9'-]+/g) || [];
  const sentences = trimmed.split(/[.!?]+/).filter((s) => s.trim().length > 0);
  const wordCount = words.length;
  const sentenceCount = Math.max(1, sentences.length);

  let syllableCount = 0;
  const complexSet = new Set();

  for (const w of words) {
    const syl = countSyllables(w);
    syllableCount += syl;
    const clean = w.toLowerCase().replace(/[^a-z]/g, '');
    if (JARGON_DICTIONARY[clean] || syl >= 4) {
      complexSet.add(clean);
    }
  }

  const rawGrade =
    0.39 * (wordCount / sentenceCount) +
    11.8 * (syllableCount / Math.max(1, wordCount)) -
    15.59;
  const fkGrade = Math.max(1, Math.min(18, Math.round(rawGrade * 10) / 10));

  let difficultyLabel = 'Easy (Grade 1–5)';
  if (fkGrade >= 12) difficultyLabel = 'Dense / Academic';
  else if (fkGrade >= 8.5) difficultyLabel = 'Moderate (Grade 8–11)';
  else if (fkGrade >= 5.5) difficultyLabel = 'Standard (Grade 6–8)';

  const readingSeconds = Math.max(1, Math.round((wordCount / 180) * 60));

  return {
    wordCount,
    sentenceCount,
    syllableCount,
    readingSeconds,
    fkGrade,
    difficultyLabel,
    complexWords: Array.from(complexSet),
  };
}

export function simplifyTextWithDiff(text) {
  const replacements = [];
  const simplified = text.replace(/\b([A-Za-z]+)\b/g, (match) => {
    const lower = match.toLowerCase();
    const plain = JARGON_DICTIONARY[lower];
    if (!plain) return match;

    replacements.push({ original: match, simplified: plain });
    if (match[0] === match[0].toUpperCase()) {
      return plain.charAt(0).toUpperCase() + plain.slice(1);
    }
    return plain;
  });

  // Deduplicate summary list by lowercase original
  const seen = new Set();
  const uniqueReplacements = replacements.filter((r) => {
    const key = r.original.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return { simplified, replacements: uniqueReplacements };
}

export function splitBionic(word) {
  const alphaMatch = word.match(/^([^A-Za-z0-9]*)([A-Za-z0-9'-]+)([^A-Za-z0-9]*)$/);
  if (!alphaMatch) return { prefix: '', bold: word, rest: '', suffix: '' };
  const [, prefix, core, suffix] = alphaMatch;
  const len = core.length;
  let boldLen = 1;
  if (len <= 2) boldLen = 1;
  else if (len <= 4) boldLen = 2;
  else if (len <= 7) boldLen = 3;
  else boldLen = Math.ceil(len * 0.45);

  return {
    prefix,
    bold: core.slice(0, boldLen),
    rest: core.slice(boldLen),
    suffix,
  };
}

/**
 * Tokenizes paragraphs and words with exact global character offsets
 * so Web Speech API onboundary(charIndex) can highlight the active word.
 */
export function tokenizeDocument(text) {
  const paragraphs = [];
  const paraRegex = /[^\n]+/g;
  let pMatch;
  let globalWordIdx = 0;

  while ((pMatch = paraRegex.exec(text)) !== null) {
    const paraText = pMatch[0];
    const paraStart = pMatch.index;
    const tokens = [];
    const tokenRegex = /(\S+|\s+)/g;
    let tMatch;

    while ((tMatch = tokenRegex.exec(paraText)) !== null) {
      const value = tMatch[0];
      const start = paraStart + tMatch.index;
      const end = start + value.length;
      const isWhitespace = /^\s+$/.test(value);
      const cleanLower = value.toLowerCase().replace(/[^a-z]/g, '');
      const plainMeaning = !isWhitespace ? JARGON_DICTIONARY[cleanLower] || null : null;

      tokens.push({
        value,
        start,
        end,
        isWhitespace,
        wordIndex: isWhitespace ? -1 : globalWordIdx++,
        plainMeaning,
      });
    }

    paragraphs.push({
      index: paragraphs.length,
      start: paraStart,
      text: paraText,
      tokens,
    });
  }

  return { paragraphs, totalWords: globalWordIdx };
}
