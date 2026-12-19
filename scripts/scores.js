/**
 * @fileoverview Prints each day's daily-game scores, from GoatCounter
 * "score/<day>/<points>" events, as {"days": {day: {points: players}}} for
 * the results ticket's distribution curve.
 *
 * Usage: GOATCOUNTER_TOKEN=... node scripts/scores.js > src/scores.json
 */

import {EPOCH_DATE} from '../src/config.js';
import {allHits} from './goatcounter.js';

const token = process.env.GOATCOUNTER_TOKEN;
if (!token) {
  console.error('Set GOATCOUNTER_TOKEN to publish score distributions.');
  process.exit(1);
}
const end = new Date();
end.setUTCMinutes(0, 0, 0);
end.setUTCHours(end.getUTCHours() + 1);
const days = {};
for (const hit of await allHits(token, new Date(`${EPOCH_DATE}T00:00:00Z`), end)) {
  const m = /^score\/(\d+)\/(\d+)$/.exec(hit.path);
  if (!m) continue;
  const [, day, points] = m;
  days[day] = days[day] || {};
  days[day][points] = (days[day][points] || 0) + hit.count;
}
console.log(JSON.stringify({days}));
