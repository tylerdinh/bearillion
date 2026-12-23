/**
 * @fileoverview Validates the question bank and schedule before a deploy.
 * Fails on errors; prints warnings for questions due for a fresh check and
 * for the first upcoming day that repeats a question.
 */

import {readFileSync} from 'node:fs';

import {ROUNDS_PER_DAY, TIER_BY_ID} from '../src/config.js';
import {localDate} from '../src/daily.js';
import {Matcher} from '../src/match.js';
import {addDays} from './plan.js';

const STALE_DAYS = 180;
const {prompts} = JSON.parse(readFileSync('src/prompts.json', 'utf8'));
const {days} = JSON.parse(readFileSync('src/schedule.json', 'utf8'));
const errors = [];
const warnings = [];
const today = localDate(new Date());
const ids = new Set();

for (const p of prompts) {
  if (ids.has(p.id)) errors.push(`${p.id}: duplicate id`);
  ids.add(p.id);
  if (!/\.$/.test(p.prompt)) errors.push(`${p.id}: question must end with a period`);
  if (!(p.sources || []).length) errors.push(`${p.id}: no sources`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.checked || '')) errors.push(`${p.id}: no checked date`);
  else if (p.checked < addDays(today, -STALE_DAYS)) warnings.push(`${p.id}: last checked ${p.checked}`);
  const gems = p.answers.filter((a) => a.tier === 'bearillion').length;
  if (gems !== 1) errors.push(`${p.id}: ${gems} Bearilliant answers`);
  const m = new Matcher(p.answers);
  for (const a of p.answers) {
    if (!TIER_BY_ID[a.tier] || a.tier === 'miss') errors.push(`${p.id}: ${a.name} has tier ${a.tier}`);
    for (const key of [a.name, ...(a.aliases || [])]) {
      if (m.check(key).answer !== a) errors.push(`${p.id}: "${key}" does not match ${a.name}`);
    }
  }
}
for (const [date, list] of Object.entries(days)) {
  if (list.length !== ROUNDS_PER_DAY || new Set(list).size !== list.length) {
    errors.push(`${date}: needs ${ROUNDS_PER_DAY} different questions`);
  }
  for (const id of list) if (!ids.has(id)) errors.push(`${date}: unknown question ${id}`);
}
const seen = new Set();
let firstRepeat = '';
for (const date of Object.keys(days).sort()) {
  if (!firstRepeat && date > today && days[date].some((id) => seen.has(id))) firstRepeat = date;
  for (const id of days[date]) seen.add(id);
}
if (firstRepeat) warnings.push(`questions start repeating on ${firstRepeat}; add new ones before then`);
if (!days[today]) warnings.push(`no schedule for today (${today}); run npm run schedule`);

for (const w of warnings) console.warn(`warning: ${w}`);
if (errors.length) {
  for (const e of errors) console.error(`error: ${e}`);
  process.exit(1);
}
console.log(`${prompts.length} questions and ${Object.keys(days).length} scheduled days OK`);
