/**
 * @fileoverview Lists answers players typed that the game did not accept,
 * from GoatCounter "miss/<question id>/<answer>" events, so missing answers
 * can be researched and added. Answers the bank now accepts are skipped.
 *
 * Usage: GOATCOUNTER_TOKEN=... node scripts/misses.js [days] > reports/misses.md
 */

import {readFileSync} from 'node:fs';

import {Matcher} from '../src/match.js';

const SITE = process.env.GOATCOUNTER_SITE || 'bearillion';
const TOKEN = process.env.GOATCOUNTER_TOKEN;
const days = Number(process.argv[2] || 30);
if (!TOKEN) {
  console.error('Set GOATCOUNTER_TOKEN (GoatCounter: user menu, API, with stats read access).');
  process.exit(1);
}

/**
 * Fetches every path's count for the window, following the "more" flag.
 * @return {!Promise<!Array<{path: string, path_id: number, count: number}>>}
 */
async function allHits() {
  const end = new Date();
  end.setUTCMinutes(0, 0, 0);
  const start = new Date(end.getTime() - days * 86400000);
  const hits = [];
  for (;;) {
    const url = new URL(`https://${SITE}.goatcounter.com/api/v0/stats/hits`);
    url.searchParams.set('start', start.toISOString());
    url.searchParams.set('end', end.toISOString());
    url.searchParams.set('limit', '100');
    for (const h of hits) url.searchParams.append('exclude_paths', String(h.path_id));
    const res = await fetch(url, {headers: {
      'Authorization': `Bearer ${TOKEN}`, 'Content-Type': 'application/json'}});
    if (!res.ok) throw new Error(`GoatCounter ${res.status}: ${await res.text()}`);
    const body = await res.json();
    hits.push(...body.hits);
    if (!body.more || !body.hits.length) return hits;
    // The API allows four requests a second.
    await new Promise((r) => setTimeout(r, 300));
  }
}

const {prompts} = JSON.parse(readFileSync('src/prompts.json', 'utf8'));
const byId = new Map(prompts.map((p) => [p.id, {prompt: p, matcher: new Matcher(p.answers), misses: []}]));
for (const hit of await allHits()) {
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
