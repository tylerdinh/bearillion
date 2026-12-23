/**
 * @fileoverview Plans which questions each day gets. Past days, today and
 * tomorrow are locked, so adding or retiring questions never changes a day
 * someone may already have played; later days are re-planned on every run,
 * preferring questions that are new or have gone longest unused. Days through
 * an optional `pinnedThrough` date were arranged by hand and stay locked too.
 */

import {mulberry32} from '../src/daily.js';
import {ROUNDS_PER_DAY} from '../src/config.js';

/**
 * @param {string} ymd 'YYYY-MM-DD'
 * @param {number} n
 * @return {string}
 */
export function addDays(ymd, n) {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

/**
 * A stable 32-bit seed from a date string.
 * @param {string} text
 * @return {number}
 */
function seedOf(text) {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

/**
 * Returns a new schedule planned through `today + horizon` days.
 * @param {{days: !Object<string, !Array<string>>, pinnedThrough: (string|undefined)}} schedule
 * @param {!Array<{id: string, retired: (boolean|undefined)}>} prompts
 * @param {string} today 'YYYY-MM-DD' in St. Louis.
 * @param {number} horizon Days to plan ahead.
 * @return {{days: !Object<string, !Array<string>>, pinnedThrough: (string|undefined)}}
 */
export function extendSchedule(schedule, prompts, today, horizon) {
  const tomorrow = addDays(today, 1);
  const {pinnedThrough} = schedule;
  const lockedThrough = pinnedThrough > tomorrow ? pinnedThrough : tomorrow;
  const days = {};
  for (const [date, ids] of Object.entries(schedule.days || {})) {
    if (date <= lockedThrough) days[date] = ids;
  }
  const active = prompts.filter((p) => !p.retired).map((p) => p.id);
  if (active.length < ROUNDS_PER_DAY) throw new Error(`Need ${ROUNDS_PER_DAY} active questions`);
  const lastUsed = new Map();
  for (const date of Object.keys(days).sort()) {
    for (const id of days[date]) lastUsed.set(id, date);
  }
  const end = addDays(today, horizon);
  for (let date = today; date <= end; date = addDays(date, 1)) {
    if (days[date]) continue;
    const rand = mulberry32(seedOf(date));
    // Never-used questions sort first (''), then the longest unused.
    const picks = active
        .map((id) => ({id, last: lastUsed.get(id) || '', r: rand()}))
        .sort((a, b) => a.last.localeCompare(b.last) || a.r - b.r)
        .slice(0, ROUNDS_PER_DAY)
        .map((x) => x.id);
    days[date] = picks;
    for (const id of picks) lastUsed.set(id, date);
  }
  return {...(pinnedThrough ? {pinnedThrough} : {}), days: Object.fromEntries(Object.entries(days).sort(([a], [b]) => a.localeCompare(b)))};
}
