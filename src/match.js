/**
 * @fileoverview Matches typed answers against a prompt's accepted answers,
 * with alias support and a typo-tolerant suggestion.
 */

/** Generic words that players add or drop freely. */
const FILLER = new Set(['the', 'a', 'an', 'of', 'hall', 'house', 'building',
  'center', 'centre', 'school', 'st', 'saint', 'wustl', 'washu', 'washington',
  'university', 'and', 'professor', 'prof', 'dr', 'mens', 'womens', 'jr']);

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

/** Short forms students type, expanded on both sides before comparing. */
const SHORT_FORMS = new Map([
  ['cs', 'computer science'], ['compsci', 'computer science'], ['math', 'mathematics'],
  ['maths', 'mathematics'], ['econ', 'economics'], ['bio', 'biology'], ['chem', 'chemistry'],
  ['psych', 'psychology'], ['polisci', 'political science'], ['stats', 'statistics'],
  ['bme', 'biomedical engineering'], ['sci', 'science'],
]);

/**
 * A looser key that ignores filler words and expands short forms, so
 * "the Lee Hall" matches "Lee" and "comp sci" matches "Computer Science".
 * @param {string} text Already normalized.
 * @return {string}
 */
function loose(text) {
  const joined = text.replace(/\bpoli sci\b/g, 'polisci').replace(/\bcomp sci\b/g, 'compsci');
  const words = joined.split(' ').flatMap((w) => (SHORT_FORMS.get(w) || w).split(' '));
  const kept = words.filter((w) => !FILLER.has(w));
  return (kept.length ? kept : words).map(singular).join(' ');
}

/**
 * Drops a plural "s", so "Languages and Cultures" matches "culture and
 * language". Both sides get the same treatment, so odd stems are harmless.
 * @param {string} word
 * @return {string}
 */
function singular(word) {
  return word.length > 4 && word.endsWith('s') && !word.endsWith('ss') ? word.slice(0, -1) : word;
}

/**
 * How many typos one word may hold. Longer words allow more, but only when
 * they start the same way, so "rutlage" finds Rutledge while "geology"
 * does not become Biology.
 * @param {string} a
 * @param {string} b
 * @return {number}
 */
function wordTolerance(a, b) {
  const n = Math.min(a.length, b.length);
  if (n <= 3 || Math.abs(a.length - b.length) > 2) return 0;
  const sameStart = a[0] === b[0] || (a[0] === b[1] && a[1] === b[0]);
  if (n <= 6) return sameStart ? 1 : 0;
  if (n <= 9) return sameStart ? 2 : 1;
  return sameStart ? 3 : 2;
}

/**
 * Total typos when each guessed word is paired with a different answer
 * word, or null if some word has no partner within its tolerance.
 * @param {!Array<string>} guess
 * @param {!Array<string>} answer Same length as `guess`.
 * @return {?number}
 */
function wordsCost(guess, answer) {
  const used = new Set();
  let total = 0;
  for (const w of [...guess].sort((x, y) => y.length - x.length)) {
    let best = -1;
    let bestDist = Infinity;
    answer.forEach((c, j) => {
      if (used.has(j)) return;
      const d = w === c ? 0 : editDistance(w, c, wordTolerance(w, c));
      if (d <= wordTolerance(w, c) || d === 0) {
        if (d < bestDist) {
          best = j;
          bestDist = d;
        }
      }
    });
    if (best < 0) return null;
    used.add(best);
    total += bestDist;
  }
  return total;
}

/**
 * The key's words in a fixed order, so "CS and Math" matches
 * "Mathematics and Computer Science".
 * @param {string} looseKey
 * @return {string}
 */
function wordBag(looseKey) {
  return looseKey.split(' ').sort().join(' ');
}

/**
 * Edit distance where swapping two neighbouring letters counts as one typo
 * (optimal string alignment), with an early exit once it exceeds `max`.
 * @param {string} a
 * @param {string} b
 * @param {number} max
 * @return {number}
 */
export function editDistance(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev2 = null;
  let prev = Array.from({length: b.length + 1}, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (prev2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        cur[j] = Math.min(cur[j], prev2[j - 2] + 1);
      }
      rowMin = Math.min(rowMin, cur[j]);
    }
    if (rowMin > max) return max + 1;
    prev2 = prev;
    prev = cur;
  }
  return prev[b.length];
}

/**
 * How many typos a "did you mean" may span for a key of this length.
 * @param {number} length
 * @return {number}
 */
function tolerance(length) {
  if (length <= 3) return 0;
  if (length <= 7) return 1;
  return 2;
}

/**
 * Whether a typo is small enough to accept without asking: one slip in a
 * word of five or more letters, or two in a long answer.
 * @param {number} length
 * @param {number} distance
 * @return {boolean}
 */
function confident(length, distance) {
  return (distance === 1 && length >= 5) || (distance === 2 && length >= 10);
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
    /** @type {!Map<string, !Object>} Keys without spaces, before and after loosening. */
    this.compact = new Map();
    /** @type {!Map<string, !Object>} Loose keys with their words sorted. */
    this.bags = new Map();
    // A key shared by two answers is ambiguous and must not match.
    const add = (map, clashes, k, answer) => {
      const owner = map.get(k);
      if (owner && owner !== answer) clashes.add(k);
      else map.set(k, answer);
    };
    const clashes = [new Set(), new Set(), new Set()];
    for (const answer of answers) {
      for (const raw of [answer.name, ...(answer.aliases || [])]) {
        const key = normalize(raw);
        if (!key) continue;
        if (!this.exact.has(key)) this.exact.set(key, answer);
        const lk = loose(key);
        add(this.loose, clashes[0], lk, answer);
        add(this.compact, clashes[1], lk.replace(/ /g, ''), answer);
        if (key.replace(/ /g, '') !== lk.replace(/ /g, '')) add(this.compact, clashes[1], key.replace(/ /g, ''), answer);
        add(this.bags, clashes[2], wordBag(lk), answer);
      }
    }
    [this.loose, this.compact, this.bags].forEach((map, i) => clashes[i].forEach((k) => map.delete(k)));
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
    const lk = loose(key);
    const hit = this.exact.get(key) || this.loose.get(lk) ||
        this.compact.get(lk.replace(/ /g, '')) || this.compact.get(key.replace(/ /g, '')) ||
        this.bags.get(wordBag(lk));
    if (hit) return {kind: 'match', answer: hit};
    const byWords = this.closeByWords(lk);
    if (byWords) return {kind: 'match', answer: byWords};
    const cut = this.byPrefix(lk);
    if (cut) return cut;

    const max = tolerance(lk.length);
    if (max === 0) return {kind: 'reject'};
    // Closest answer, and how close the nearest different answer comes.
    let best = null;
    let bestDist = Infinity;
    let runnerUp = Infinity;
    for (const [candidate, answer] of this.loose) {
      const d = editDistance(lk, candidate, max + 2);
      if (answer === best) {
        bestDist = Math.min(bestDist, d);
      } else if (d < bestDist) {
        runnerUp = bestDist;
        best = answer;
        bestDist = d;
      } else {
        runnerUp = Math.min(runnerUp, d);
      }
    }
    if (!best || bestDist > max || runnerUp === bestDist) return {kind: 'reject'};
    // Accept a small slip outright when no other answer is nearly as close.
    if (confident(lk.length, bestDist) && runnerUp >= bestDist + 2) return {kind: 'match', answer: best};
    return {kind: 'suggest', answer: best};
  }

  /**
   * The one answer whose words each sit within a small typo of the guess's
   * words, in any order; null if none or if two answers are equally close.
   * @param {string} lk Loose key of the guess.
   * @return {?Object}
   */
  closeByWords(lk) {
    const words = lk.split(' ');
    let best = null;
    let bestCost = Infinity;
    let runnerUp = Infinity;
    for (const [candidate, answer] of this.loose) {
      const cw = candidate.split(' ');
      if (cw.length !== words.length) continue;
      const cost = wordsCost(words, cw);
      if (cost === null) continue;
      if (answer === best) {
        bestCost = Math.min(bestCost, cost);
      } else if (cost < bestCost) {
        runnerUp = bestCost;
        best = answer;
        bestCost = cost;
      } else {
        runnerUp = Math.min(runnerUp, cost);
      }
    }
    return best && runnerUp > bestCost ? best : null;
  }

  /**
   * An answer the guess clearly starts, as when time runs out mid-word:
   * accepted once most of it is typed, suggested from halfway.
   * @param {string} lk Loose key of the guess.
   * @return {?{kind: string, answer: !Object}}
   */
  byPrefix(lk) {
    if (lk.length < 5) return null;
    let found = null;
    let cover = 0;
    for (const [candidate, answer] of this.loose) {
      if (candidate.length <= lk.length || !candidate.startsWith(lk)) continue;
      if (found && found !== answer) return null;
      found = answer;
      cover = Math.max(cover, lk.length / candidate.length);
    }
    if (!found) return null;
    if (cover >= 0.7) return {kind: 'match', answer: found};
    return cover >= 0.5 ? {kind: 'suggest', answer: found} : null;
  }
}
