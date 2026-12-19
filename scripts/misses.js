/**
 * @fileoverview Lists answers players typed that the game did not accept,
 * from GoatCounter "miss/<question id>/<answer>" events, so missing answers
 * can be researched and added. Answers the bank now accepts are skipped.
 *
 * Usage: GOATCOUNTER_TOKEN=... node scripts/misses.js [days] > reports/misses.md
 */

import {readFileSync} from 'node:fs';

import {Matcher} from '../src/match.js';
import {allHits} from './goatcounter.js';

const TOKEN = process.env.GOATCOUNTER_TOKEN;
const days = Number(process.argv[2] || 30);
if (!TOKEN) {
  console.error('Set GOATCOUNTER_TOKEN (GoatCounter: user menu, API, with stats read access).');
  process.exit(1);
}

const {prompts} = JSON.parse(readFileSync('src/prompts.json', 'utf8'));
const byId = new Map(prompts.map((p) => [p.id, {prompt: p, matcher: new Matcher(p.answers), misses: []}]));
const end = new Date();
end.setUTCMinutes(0, 0, 0);
end.setUTCHours(end.getUTCHours() + 1);
for (const hit of await allHits(TOKEN, new Date(end.getTime() - days * 86400000), end)) {
  const [kind, id, ...rest] = hit.path.split('/');
  const entry = byId.get(id);
  if (kind !== 'miss' || !entry) continue;
  const typed = rest.join('/').replace(/-/g, ' ');
  if (entry.matcher.check(typed).kind === 'match') continue;
  entry.misses.push({typed, count: hit.count});
}

console.log(`# Unaccepted answers, last ${days} days\n`);
for (const {prompt, misses} of byId.values()) {
  if (!misses.length) continue;
  misses.sort((a, b) => b.count - a.count);
  console.log(`## ${prompt.id}: ${prompt.prompt}\n`);
  for (const m of misses) console.log(`- ${m.typed} (${m.count})`);
  console.log('');
}
