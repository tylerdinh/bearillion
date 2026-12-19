/**
 * @fileoverview Lists answers players typed that the game did not accept,
 * from GoatCounter "miss/<question id>/<answer>" events, so missing answers
 * can be researched and added. Answers the bank now accepts are skipped.
 *
 * Usage: GOATCOUNTER_TOKEN=... node scripts/misses.js [days] > reports/misses.md
 *        GOATCOUNTER_TOKEN=... node scripts/misses.js --today
 * --today lists only today's scheduled questions, since midnight in St. Louis.
 */

import {readFileSync} from 'node:fs';

import {localDate, msUntilNextDay} from '../src/daily.js';
import {Matcher} from '../src/match.js';
import {allHits} from './goatcounter.js';

const TOKEN = process.env.GOATCOUNTER_TOKEN;
const todayOnly = process.argv[2] === '--today';
const days = todayOnly ? 1 : Number(process.argv[2] || 30);
if (!TOKEN) {
  console.error('Set GOATCOUNTER_TOKEN (GoatCounter: user menu, API, with stats read access).');
  process.exit(1);
}

const {prompts} = JSON.parse(readFileSync('src/prompts.json', 'utf8'));
const now = new Date();
const todays = new Set(JSON.parse(readFileSync('src/schedule.json', 'utf8')).days[localDate(now)] || []);
const asked = todayOnly ? prompts.filter((p) => todays.has(p.id)) : prompts;
const byId = new Map(asked.map((p) => [p.id, {prompt: p, matcher: new Matcher(p.answers), misses: []}]));
const end = new Date(now);
end.setUTCMinutes(0, 0, 0);
end.setUTCHours(end.getUTCHours() + 1);
// St. Louis midnight always falls on a whole UTC hour.
const start = todayOnly ?
    new Date(now.getTime() + msUntilNextDay(now) - 86400000) :
    new Date(end.getTime() - days * 86400000);
start.setUTCMinutes(0, 0, 0);
for (const hit of await allHits(TOKEN, start, end)) {
  const [kind, id, ...rest] = hit.path.split('/');
  const entry = byId.get(id);
  if (kind !== 'miss' || !entry) continue;
  const typed = rest.join('/').replace(/-/g, ' ');
  if (entry.matcher.check(typed).kind === 'match') continue;
  entry.misses.push({typed, count: hit.count});
}

console.log(todayOnly ?
    `# Unaccepted answers to today's questions (${localDate(now)})\n` :
    `# Unaccepted answers, last ${days} days\n`);
for (const {prompt, misses} of byId.values()) {
  if (!misses.length) continue;
  misses.sort((a, b) => b.count - a.count);
  console.log(`## ${prompt.id}: ${prompt.prompt}\n`);
  for (const m of misses) console.log(`- ${m.typed} (${m.count})`);
  console.log('');
}
