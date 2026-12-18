/**
 * @fileoverview Extends src/schedule.json. Usage: node scripts/schedule.js [days]
 */

import {readFileSync, writeFileSync} from 'node:fs';

import {localDate} from '../src/daily.js';
import {extendSchedule} from './plan.js';

const horizon = Number(process.argv[2] || 30);
const {prompts} = JSON.parse(readFileSync('src/prompts.json', 'utf8'));
let schedule = {days: {}};
try {
  schedule = JSON.parse(readFileSync('src/schedule.json', 'utf8'));
} catch (e) {
  // First run: no schedule yet.
}
const next = extendSchedule(schedule, prompts, localDate(new Date()), horizon);
writeFileSync('src/schedule.json', `${JSON.stringify(next, null, 1)}\n`);
console.log(`Scheduled through ${Object.keys(next.days).at(-1)}`);
