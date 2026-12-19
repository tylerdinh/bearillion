/**
 * @fileoverview Matches typed answers against a prompt's accepted answers,
 * with alias support and a typo-tolerant suggestion.
 */

/** Generic words that players add or drop freely. */
const FILLER = new Set(['the', 'a', 'an', 'of', 'hall', 'house', 'building',
  'center', 'centre', 'school', 'st', 'saint', 'wustl', 'washu', 'washington',
  'university', 'and', 'professor', 'prof', 'dr', 'mens', 'womens']);

/**
 * Lowercases, strips accents and punctuation, and collapses whitespace.
 * @param {string} text
 * @return {string}
 */
export function normalize(text) {
  return text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/&/g, ' and ')
      .replace(/['’.]/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
}

/**
 * A looser key that ignores filler words, so "the Lee Hall" matches "Lee".
 * @param {string} text Already normalized.
 * @return {string}
 */
function loose(text) {
  const kept = text.split(' ').filter((w) => !FILLER.has(w));
  return kept.length ? kept.join(' ') : text;
}

/**
 * Levenshtein distance with an early exit once it exceeds `max`.
 * @param {string} a
 * @param {string} b
 * @param {number} max
 * @return {number}
 */
export function editDistance(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({length: b.length + 1}, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      rowMin = Math.min(rowMin, cur[j]);
    }
    if (rowMin > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}

/**
 * How many typos to forgive for a key of this length.
 * @param {number} length
 * @return {number}
 */
function tolerance(length) {
  if (length <= 3) return 0;
  if (length <= 6) return 1;
  return 2;
}

/**
 * Precomputed lookup for one prompt.
 */
export class Matcher {
  /**
   * @param {!Array<{name: string, aliases: (!Array<string>|undefined),
   *     tier: string}>} answers
   */
  constructor(answers) {
    /** @type {!Map<string, !Object>} */
    this.exact = new Map();
    /** @type {!Map<string, !Object>} */
    this.loose = new Map();
    // A loose key shared by two answers is ambiguous and must not match.
    const clashes = new Set();
    for (const answer of answers) {
      for (const raw of [answer.name, ...(answer.aliases || [])]) {
        const key = normalize(raw);
        if (!key) continue;
        if (!this.exact.has(key)) this.exact.set(key, answer);
        const lk = loose(key);
        const owner = this.loose.get(lk);
        if (owner && owner !== answer) clashes.add(lk);
        else this.loose.set(lk, answer);
      }
    }
    for (const lk of clashes) this.loose.delete(lk);
  }

  /**
   * Classifies a guess.
   * @param {string} guess
   * @return {{kind: string, answer: (!Object|undefined)}} kind is 'match',
   *     'suggest' (answer is the likely intent), 'empty' or 'reject'.
   */
  check(guess) {
    const key = normalize(guess);
    if (!key) return {kind: 'empty'};
    const hit = this.exact.get(key) || this.loose.get(loose(key));
    if (hit) return {kind: 'match', answer: hit};

    const lk = loose(key);
    const max = tolerance(lk.length);
    if (max === 0) return {kind: 'reject'};
    let best = null;
    let bestDist = max + 1;
    let tie = false;
    for (const [candidate, answer] of this.loose) {
      const d = editDistance(lk, candidate, max);
      if (d < bestDist) {
        best = answer;
        bestDist = d;
        tie = false;
      } else if (d === bestDist && answer !== best) {
        tie = true;
      }
    }
    if (best && !tie) return {kind: 'suggest', answer: best};
    return {kind: 'reject'};
  }
}
