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
  {min: 351, name: 'Forest Park'},
  {min: 251, name: 'The Loop'},
  {min: 151, name: 'Brookings Quadrangle'},
  {min: 0, name: 'South 40'},
];

/**
 * Stops on the walk from the South 40 across St. Louis to the river. Each palette
 * colors the paper layers of the diorama, back to front: `far`, `mid`,
 * `near`, `hedge`, `ground`, `fore`. `trees`, `city` and `hills` set what the
 * layers are cut into, `towers` scales building height, `gothic` adds
 * campus battlements, `glow` lights the cut-out windows, and `lamps`
 * switches on streetlamps. Colors step from zone to zone like sheets of
 * different paper.
 */
export const ZONES = [
  {from: 0, name: 'South 40', palette: {
    sky: '#f4ead6', far: '#8a4a30', mid: '#b5602e', near: '#93a97a', hedge: '#6f8a5c',
    ground: '#d9c39b', fore: '#7d9260', light: '#fff3de', lightPower: 2.7, hemi: 1.0,
    orb: '#fff7e4', orbY: 0.9, stars: 0, fireflies: 0, glow: 0, lamps: 0, fog: 0.03,
    trees: 0.5, city: 0.8, towers: 0.85, gothic: 0, hills: 0.2,
    gable: 1, awnings: 0}},
  {from: 1500, name: 'Brookings Quadrangle', palette: {
    sky: '#f4e6cc', far: '#7A4038', mid: '#A0574A', near: '#8fa676', hedge: '#6c8656',
    ground: '#d6bf95', fore: '#7a8f5c', light: '#ffeccc', lightPower: 2.6, hemi: 0.98,
    orb: '#fff3d8', orbY: 0.78, stars: 0, fireflies: 0, glow: 0, lamps: 0, fog: 0.03,
    trees: 0.45, city: 0.85, towers: 1, gothic: 1, hills: 0.2,
    gable: 0, awnings: 0}},
  {from: 2500, name: 'The Loop', palette: {
    sky: '#f6d2a6', far: '#C9A27A', mid: '#A4523F', near: '#5f7189', hedge: '#4f5a6e',
    ground: '#b99a7c', fore: '#566070', light: '#ffd8a6', lightPower: 2.3, hemi: 0.85,
    orb: '#ffdca6', orbY: 0.55, stars: 0, fireflies: 0, glow: 0.45, lamps: 0.6, fog: 0.032,
    trees: 0.2, city: 0.95, towers: 0.75, gothic: 0, hills: 0,
    gable: 0, awnings: 1}},
  {from: 3500, name: 'Forest Park', palette: {
    sky: '#efa486', far: '#d77f69', mid: '#7f7462', near: '#4F7A45', hedge: '#3f5a36',
    ground: '#b48a62', fore: '#48563a', light: '#ffb48a', lightPower: 1.9, hemi: 0.72,
    orb: '#ffc58a', orbY: 0.28, stars: 0.1, fireflies: 0.4, glow: 0.1, lamps: 0.2, fog: 0.034,
    trees: 0.85, city: 0, towers: 0.9, gothic: 0, hills: 1,
    gable: 0, awnings: 0}},
  {from: 4500, name: 'Downtown', palette: {
    sky: '#2e3460', far: '#3a3f6e', mid: '#4a4f7a', near: '#2a2d50', hedge: '#20223e',
    ground: '#3e3e58', fore: '#1c1d36', light: '#b9c4f0', lightPower: 1.1, hemi: 0.45,
    orb: '#f4eedc', orbY: 0.86, stars: 0.5, fireflies: 0, glow: 1, lamps: 1, fog: 0.042,
    trees: 0.05, city: 1, towers: 3.2, gothic: 0, hills: 0,
    gable: 0, awnings: 0}},
  {from: 6000, name: 'Gateway Arch', palette: {
    sky: '#232850', far: '#353a66', mid: '#3a4068', near: '#262a4c', hedge: '#1d2a32',
    ground: '#343a4e', fore: '#1a2230', light: '#c3cdf2', lightPower: 1.0, hemi: 0.42,
    orb: '#f4eedc', orbY: 0.9, stars: 0.6, fireflies: 0.4, glow: 0.9, lamps: 1, fog: 0.042,
    trees: 0.4, city: 0.3, towers: 2, gothic: 0, hills: 0.2,
    gable: 0, awnings: 0}},
  {from: 7000, name: 'The Riverfront', palette: {
    sky: '#1e2142', far: '#3a3560', mid: '#4a4262', near: '#2a2a48', hedge: '#222034',
    ground: '#6a5636', fore: '#1e1c2c', light: '#f2cf8a', lightPower: 1.2, hemi: 0.45,
    orb: '#f2cf8a', orbY: 0.45, stars: 0.6, fireflies: 0.7, glow: 1, lamps: 1, fog: 0.04,
    trees: 0.2, city: 0.15, towers: 1.4, gothic: 0, hills: 0,
    gable: 0, awnings: 0}},
];
