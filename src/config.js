/**
 * @fileoverview Game constants: rarity tiers, timing, depth zones and
 * score bands.
 */

export const ROUNDS_PER_DAY = 7;
export const PREVIEW_MS = 3000;
export const ANSWER_MS = 25000;
export const HOT_MS = 5000;
export const METRES_PER_POINT = 10;
export const MAX_ANSWER_LENGTH = 80;

/** First daily walk; day numbers count from here in St. Louis time. */
export const EPOCH_DATE = '2026-12-18';
export const TIME_ZONE = 'America/Chicago';

/**
 * Rarity tiers from most to least common. `pts` is the whole score for an
 * answer; there is no speed or streak bonus.
 */
export const TIERS = [
  {id: 'squirrel', name: 'Squirrel', pts: 10, emoji: '🐿️', color: '#c4b296',
    quips: ['Everyone on the Quad said that.', 'The squirrels knew that one.',
      'Solid. Popular. Shallow.']},
  {id: 'peacock', name: 'Peacock', pts: 15, emoji: '🦚', color: '#45b8a9',
    quips: ['You thought that was a deep cut. So did everyone else.',
      'Showing off, and so is half of campus.', 'Fancy feathers, short walk.']},
  {id: 'deer', name: 'Deer', pts: 30, emoji: '🦌', color: '#d39a62',
    quips: ['A respectable stroll.', 'Off the paved path, at least.',
      'Some people would have said that.']},
  {id: 'fox', name: 'Fox', pts: 60, emoji: '🦊', color: '#ee7a3f',
    quips: ['Sly. Not many found that.', 'Now you are in the trees.',
      'That one takes a real Bear.']},
  {id: 'owl', name: 'Owl', pts: 85, emoji: '🦉', color: '#a9b2ff',
    quips: ['Deep woods knowledge.', 'Something is watching, impressed.',
      'Archivist energy.']},
  {id: 'golden', name: 'Golden Bear', pts: 100, emoji: '🐻', color: '#f2c14e',
    quips: ['The answer we were hoping someone would find.',
      'Golden. The forest remembers this.', 'That is the one.']},
];

export const MISS = {id: 'miss', name: 'Lost', pts: 0, emoji: '🍂', color: '#8b8f96',
  quips: ['The trail went cold.', 'No answer, no steps.', 'The bear sat this one out.']};

/** @type {!Object<string, !Object>} */
export const TIER_BY_ID = Object.fromEntries([...TIERS, MISS].map((t) => [t.id, t]));

/** Verdicts for a day's total, highest first. */
export const BANDS = [
  {min: 500, name: 'Legend of Kennedy Forest'},
  {min: 380, name: 'Forest Ranger'},
  {min: 260, name: 'Trail Regular'},
  {min: 150, name: 'Weekend Hiker'},
  {min: 0, name: 'Lost on the Quad'},
];

/**
 * Cosmetic zones the trail passes through. Each holds its look until about
 * halfway to the next zone, then blends toward it.
 */
export const ZONES = [
  {from: 0, name: 'Brookings Quadrangle', palette: {
    skyTop: '#8fc3e8', skyBottom: '#f4e3b8', leaf: '#5c8f3e', bark: '#5a4030',
    ground: '#6f9a45', trail: '#c9a77a', fog: '#dfe9d8', silhouette: '#2c3a22',
    orb: '#fff2c2', orbY: 0.16, orbAlpha: 1, stars: 0, fireflies: 0, eyes: 0,
    density: 0.32, fogAlpha: 0.2, vignette: 0.12, bearShade: 0}},
  {from: 300, name: 'Skinker Boulevard', palette: {
    skyTop: '#7fb0d9', skyBottom: '#f6d6a0', leaf: '#4f8636', bark: '#553b2c',
    ground: '#62903f', trail: '#c29e72', fog: '#e8dcc0', silhouette: '#27341e',
    orb: '#ffe8a8', orbY: 0.26, orbAlpha: 1, stars: 0, fireflies: 0, eyes: 0,
    density: 0.42, fogAlpha: 0.22, vignette: 0.15, bearShade: 0.02}},
  {from: 800, name: 'Art Hill', palette: {
    skyTop: '#5f7fb8', skyBottom: '#f3a66b', leaf: '#3f6e30', bark: '#4a3326',
    ground: '#4f7a35', trail: '#b38b62', fog: '#e8b892', silhouette: '#22301c',
    orb: '#ffd08a', orbY: 0.4, orbAlpha: 1, stars: 0, fireflies: 0, eyes: 0,
    density: 0.5, fogAlpha: 0.26, vignette: 0.2, bearShade: 0.06}},
  {from: 1400, name: 'Grand Basin', palette: {
    skyTop: '#3d4f86', skyBottom: '#d9867a', leaf: '#2f5a2c', bark: '#3a2a22',
    ground: '#3d6230', trail: '#9a7556', fog: '#b88a8f', silhouette: '#1b2617',
    orb: '#ffb27a', orbY: 0.56, orbAlpha: 0.8, stars: 0.1, fireflies: 0, eyes: 0,
    density: 0.56, fogAlpha: 0.3, vignette: 0.26, bearShade: 0.15}},
  {from: 2200, name: 'The Jewel Box', palette: {
    skyTop: '#24305e', skyBottom: '#6d6a9c', leaf: '#23452b', bark: '#2c2220',
    ground: '#2c4a2a', trail: '#706073', fog: '#6b6c96', silhouette: '#121c14',
    orb: '#ffe6b0', orbY: 0.72, orbAlpha: 0.25, stars: 0.4, fireflies: 0.25, eyes: 0,
    density: 0.62, fogAlpha: 0.34, vignette: 0.34, bearShade: 0.3}},
  {from: 3100, name: 'Deer Lake', palette: {
    skyTop: '#141c3a', skyBottom: '#2e3866', leaf: '#1b3524', bark: '#221b1b',
    ground: '#1f3520', trail: '#4c4a5e', fog: '#2f3a5e', silhouette: '#0b130d',
    orb: '#e9eefc', orbY: 0.2, orbAlpha: 0.9, stars: 0.8, fireflies: 0.6, eyes: 0.1,
    density: 0.7, fogAlpha: 0.38, vignette: 0.42, bearShade: 0.45}},
  {from: 4300, name: 'Kennedy Forest', palette: {
    skyTop: '#0b1228', skyBottom: '#1b2444', leaf: '#12281a', bark: '#18141a',
    ground: '#142718', trail: '#353748', fog: '#1c2540', silhouette: '#060b07',
    orb: '#dfe6fa', orbY: 0.14, orbAlpha: 0.7, stars: 0.9, fireflies: 1, eyes: 0.45,
    density: 0.82, fogAlpha: 0.42, vignette: 0.5, bearShade: 0.55}},
  {from: 5700, name: 'The Old Woods', palette: {
    skyTop: '#05080f', skyBottom: '#0c1222', leaf: '#0b1a10', bark: '#100d12',
    ground: '#0c180f', trail: '#23242f', fog: '#0e1424', silhouette: '#030604',
    orb: '#c9d3f0', orbY: 0.1, orbAlpha: 0.35, stars: 0.6, fireflies: 0.9, eyes: 0.9,
    density: 0.92, fogAlpha: 0.46, vignette: 0.58, bearShade: 0.65}},
  {from: 7000, name: 'The Golden Den', palette: {
    skyTop: '#070a12', skyBottom: '#2a1d0a', leaf: '#1a1a0c', bark: '#120e0a',
    ground: '#1a160a', trail: '#5a4520', fog: '#3a2a10', silhouette: '#050403',
    orb: '#ffd56a', orbY: 0.55, orbAlpha: 0.6, stars: 0.7, fireflies: 1, eyes: 0.3,
    density: 0.9, fogAlpha: 0.4, vignette: 0.5, bearShade: 0.5}},
];
