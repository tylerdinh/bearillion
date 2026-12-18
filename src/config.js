/**
 * @fileoverview Game constants: rarity tiers, timing, depth colors, labels
 * and score bands.
 */

export const ROUNDS_PER_DAY = 7;
export const PREVIEW_MS = 3000;
export const ANSWER_MS = 25000;
export const HOT_MS = 3000;
export const METRES_PER_POINT = 10;
export const MAX_ANSWER_LENGTH = 80;
export const MAX_DEPTH = 7000;

/** First daily walk; day numbers count from here in St. Louis time. */
export const EPOCH_DATE = '2026-12-18';
export const TIME_ZONE = 'America/Chicago';

/**
 * Rarity tiers from most to least common. `pts` is the whole score for an
 * answer; there is no speed or streak bonus. `dropMs` is how long the bear
 * takes to fall to that tier's line.
 */
export const TIERS = [
  {id: 'freshman', name: 'Freshman', pts: 10, emoji: '🐣', color: '#d9ccb4', dropMs: 2600},
  {id: 'sophomore', name: 'Sophomore', pts: 15, emoji: '📚', color: '#86cf7c', dropMs: 2600},
  {id: 'junior', name: 'Junior', pts: 30, emoji: '☕', color: '#e8ae6c', dropMs: 2800},
  {id: 'senior', name: 'Senior', pts: 60, emoji: '🎓', color: '#f2705d', dropMs: 3200},
  {id: 'supersenior', name: 'Super Senior', pts: 85, emoji: '🦉', color: '#b9a2ff', dropMs: 3800},
  {id: 'bearillion', name: 'One in a Bearillion', pts: 100, emoji: '🐻', color: '#f2c14e', dropMs: 4400},
];

export const MISS = {id: 'miss', name: 'Overslept', pts: 0, emoji: '💤', color: '#7d8590', dropMs: 900};

/** @type {!Object<string, !Object>} */
export const TIER_BY_ID = Object.fromEntries([...TIERS, MISS].map((t) => [t.id, t]));

/** Verdicts for a day's total, highest first. */
export const BANDS = [
  {min: 450, name: 'The Old Woods'},
  {min: 351, name: 'Night Woods'},
  {min: 251, name: 'Kennedy Forest'},
  {min: 151, name: 'Understory'},
  {min: 0, name: 'Treetops'},
];

/** Forest interior color by depth in metres, top to bottom. */
export const DEPTH_COLORS = [
  [0, '#5f9a52'],
  [250, '#447f45'],
  [700, '#2e6443'],
  [1400, '#1f4c3c'],
  [2400, '#163a37'],
  [3600, '#0f2732'],
  [5000, '#0a1724'],
  [6400, '#070c16'],
  [7000, '#1c1407'],
];

/** Area names shown in the world at their depth. */
export const ZONES = [
  {depth: 120, name: 'Treetops'},
  {depth: 900, name: 'Understory'},
  {depth: 2200, name: 'Kennedy Forest'},
  {depth: 4000, name: 'Night Woods'},
  {depth: 5800, name: 'The Old Woods'},
  {depth: 7000, name: 'The Den'},
];
