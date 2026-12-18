/**
 * @fileoverview Day numbering in St. Louis time and the deterministic
 * choice of each day's prompts.
 */

import {EPOCH_DATE, ROUNDS_PER_DAY, TIME_ZONE} from './config.js';

const DAY_MS = 86400000;

/**
 * Calendar date in St. Louis for an instant.
 * @param {!Date} now
 * @return {string} 'YYYY-MM-DD'
 */
export function localDate(now) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(now);
}

/**
 * @param {string} ymd 'YYYY-MM-DD'
 * @return {number} UTC midnight of that date in ms.
 */
function utcOf(ymd) {
  const [y, m, d] = ymd.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

/**
 * Day 1 is EPOCH_DATE.
 * @param {string} ymd
 * @return {number}
 */
export function dayNumberOf(ymd) {
  return Math.round((utcOf(ymd) - utcOf(EPOCH_DATE)) / DAY_MS) + 1;
}

/**
 * @param {number} dayNumber
 * @return {string} 'YYYY-MM-DD'
 */
export function dateOfDay(dayNumber) {
  return new Date(utcOf(EPOCH_DATE) + (dayNumber - 1) * DAY_MS).toISOString().slice(0, 10);
}

/**
 * Milliseconds until the next midnight in St. Louis.
 * @param {!Date} now
 * @return {number}
 */
export function msUntilNextDay(now) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: TIME_ZONE, hour: 'numeric', minute: 'numeric', second: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(now);
  const get = (type) => Number(parts.find((p) => p.type === type).value);
  const elapsed = (get('hour') * 3600 + get('minute') * 60 + get('second')) * 1000 +
      now.getMilliseconds();
  return DAY_MS - elapsed;
}

/**
 * Seeded PRNG returning floats in [0, 1).
 * @param {number} seed
 * @return {function(): number}
 */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Fisher-Yates shuffle of 0..n-1 with a seed.
 * @param {number} n
 * @param {number} seed
 * @return {!Array<number>}
 */
function permutation(n, seed) {
  const rand = mulberry32(seed);
  const out = Array.from({length: n}, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Picks the prompt indices for a day. The pool is walked in shuffled
 * cycles, so every prompt appears once before any repeats.
 * @param {number} dayNumber 1-based.
 * @param {number} poolSize
 * @return {!Array<number>}
 */
export function promptsForDay(dayNumber, poolSize) {
  const count = Math.min(ROUNDS_PER_DAY, poolSize);
  const picked = [];
  let pos = (dayNumber - 1) * ROUNDS_PER_DAY;
  const cycles = new Map();
  while (picked.length < count) {
    const cycle = Math.floor(pos / poolSize);
    if (!cycles.has(cycle)) cycles.set(cycle, permutation(poolSize, 0xbea2 + cycle * 7919));
    const index = cycles.get(cycle)[pos % poolSize];
    // A day that straddles two cycles could otherwise draw a prompt twice.
    if (!picked.includes(index)) picked.push(index);
    pos++;
  }
  return picked;
}

/**
 * Picks a random set of prompts for an unlimited walk.
 * @param {number} poolSize
 * @return {!Array<number>}
 */
export function randomPrompts(poolSize) {
  return permutation(poolSize, (Math.random() * 2 ** 32) >>> 0)
      .slice(0, Math.min(ROUNDS_PER_DAY, poolSize));
}
