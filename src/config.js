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
  {id: 'freshman', name: 'Freshman', pts: 10, emoji: '🐣', color: '#d9ccb4', dropMs: 2400},
  {id: 'sophomore', name: 'Sophomore', pts: 15, emoji: '📚', color: '#86cf7c', dropMs: 2600},
  {id: 'junior', name: 'Junior', pts: 30, emoji: '☕', color: '#e8ae6c', dropMs: 3400},
  {id: 'senior', name: 'Senior', pts: 60, emoji: '🎓', color: '#f2705d', dropMs: 4400},
  {id: 'supersenior', name: 'Super Senior', pts: 85, emoji: '🦉', color: '#b9a2ff', dropMs: 5200},
  {id: 'bearillion', name: 'One in a Bearillion', pts: 100, emoji: '🐻', color: '#f2c14e', dropMs: 6000},
];

export const MISS = {id: 'miss', name: 'Overslept', pts: 0, emoji: '💤', color: '#7d8590', dropMs: 900};

/** @type {!Object<string, !Object>} */
export const TIER_BY_ID = Object.fromEntries([...TIERS, MISS].map((t) => [t.id, t]));

/** Verdicts for a day's total, named for where that score ends up. */
export const BANDS = [
  {min: 450, name: 'Downtown'},
  {min: 351, name: 'Grand Center'},
  {min: 251, name: 'Central West End'},
  {min: 151, name: 'Grand Basin'},
  {min: 0, name: 'Brookings Quadrangle'},
];

/**
 * Stops on the walk from WashU across St. Louis to the river. Each palette
 * colors the paper layers of the diorama, back to front: `far`, `mid`,
 * `near`, `hedge`, `ground`, `fore`. `trees`, `city` and `hills` set what the
 * layers are cut into, `towers` scales building height, `gothic` adds
 * campus battlements, `glow` lights the cut-out windows, and `lamps`
 * switches on streetlamps. Colors step from zone to zone like sheets of
 * different paper.
 */
export const ZONES = [
  {from: 0, name: 'Brookings Quadrangle', palette: {
    sky: '#f4e9d3', far: '#e7c9a3', mid: '#b9714f', near: '#93a97a', hedge: '#6f8a5c',
    ground: '#d9c39b', fore: '#7d9260', light: '#fff1da', lightPower: 2.6, hemi: 1.0,
    orb: '#fff6e0', orbY: 0.85, stars: 0, fireflies: 0, glow: 0, lamps: 0, fog: 0.03,
    trees: 0.45, city: 0.85, towers: 1, gothic: 1, hills: 0.2}},
  {from: 300, name: 'Skinker Boulevard', palette: {
    sky: '#f5dfc0', far: '#e8bf98', mid: '#c27c5b', near: '#8ea672', hedge: '#6c8656',
    ground: '#d4b98c', fore: '#738a58', light: '#ffe6c4', lightPower: 2.5, hemi: 0.95,
    orb: '#ffefcf', orbY: 0.72, stars: 0, fireflies: 0, glow: 0, lamps: 0, fog: 0.03,
    trees: 0.7, city: 0.2, towers: 0.9, gothic: 0.5, hills: 0.6}},
  {from: 800, name: 'Art Hill', palette: {
    sky: '#f7cfa4', far: '#eba47f', mid: '#8f9a6a', near: '#6f8452', hedge: '#566b40',
    ground: '#c8a273', fore: '#5a6e3f', light: '#ffd6a8', lightPower: 2.3, hemi: 0.85,
    orb: '#ffd9a0', orbY: 0.5, stars: 0, fireflies: 0, glow: 0, lamps: 0, fog: 0.032,
    trees: 0.85, city: 0, towers: 0.9, gothic: 0, hills: 1}},
  {from: 1400, name: 'Grand Basin', palette: {
    sky: '#f0a98a', far: '#d9806a', mid: '#7f7462', near: '#5f6e48', hedge: '#4b5838',
    ground: '#b48a62', fore: '#48563a', light: '#ffb98a', lightPower: 2.0, hemi: 0.75,
    orb: '#ffc58a', orbY: 0.3, stars: 0.1, fireflies: 0.3, glow: 0.1, lamps: 0.3, fog: 0.034,
    trees: 0.8, city: 0, towers: 0.9, gothic: 0, hills: 0.8}},
  {from: 2200, name: 'Central West End', palette: {
    sky: '#b9849a', far: '#8c6a8a', mid: '#a0563f', near: '#6e4e5e', hedge: '#4c4250',
    ground: '#8f7a6e', fore: '#4a3e48', light: '#f2b8a0', lightPower: 1.6, hemi: 0.6,
    orb: '#ffe2c0', orbY: 0.15, stars: 0.25, fireflies: 0.1, glow: 0.6, lamps: 0.8, fog: 0.036,
    trees: 0.35, city: 0.9, towers: 1.1, gothic: 0, hills: 0}},
  {from: 3100, name: 'Grand Center', palette: {
    sky: '#5e5a8a', far: '#4a4878', mid: '#7a5a6a', near: '#3e3a5e', hedge: '#2f2d48',
    ground: '#5e5868', fore: '#2c2a42', light: '#c7b8e8', lightPower: 1.3, hemi: 0.5,
    orb: '#f3ecdc', orbY: 0.82, stars: 0.45, fireflies: 0, glow: 0.85, lamps: 1, fog: 0.04,
    trees: 0.15, city: 0.95, towers: 1.7, gothic: 0, hills: 0}},
  {from: 4300, name: 'Downtown', palette: {
    sky: '#2e3460', far: '#3a3f6e', mid: '#4a4f7a', near: '#2a2d50', hedge: '#20223e',
    ground: '#3e3e58', fore: '#1c1d36', light: '#b9c4f0', lightPower: 1.1, hemi: 0.45,
    orb: '#f4eedc', orbY: 0.86, stars: 0.5, fireflies: 0, glow: 1, lamps: 1, fog: 0.042,
    trees: 0.05, city: 1, towers: 3.2, gothic: 0, hills: 0}},
  {from: 5700, name: 'Gateway Arch', palette: {
    sky: '#232850', far: '#353a66', mid: '#3a4068', near: '#262a4c', hedge: '#1d2a32',
    ground: '#343a4e', fore: '#1a2230', light: '#c3cdf2', lightPower: 1.0, hemi: 0.42,
    orb: '#f4eedc', orbY: 0.9, stars: 0.6, fireflies: 0.4, glow: 0.9, lamps: 1, fog: 0.042,
    trees: 0.4, city: 0.3, towers: 2, gothic: 0, hills: 0.2}},
  {from: 7000, name: 'The Riverfront', palette: {
    sky: '#1e2142', far: '#3a3560', mid: '#4a4262', near: '#2a2a48', hedge: '#222034',
    ground: '#6a5636', fore: '#1e1c2c', light: '#f2cf8a', lightPower: 1.2, hemi: 0.45,
    orb: '#f2cf8a', orbY: 0.45, stars: 0.6, fireflies: 0.7, glow: 1, lamps: 1, fog: 0.04,
    trees: 0.2, city: 0.15, towers: 1.4, gothic: 0, hills: 0}},
];
