import assert from 'node:assert/strict';
import {test} from 'node:test';

import {dayNumberOf, localDate, msUntilNextDay, promptsForDay} from '../src/daily.js';

test('day rolls over at midnight St. Louis time, not UTC', () => {
  // 05:30 UTC on Dec 19 is still 23:30 on Dec 18 in St. Louis (CST, UTC-6).
  assert.equal(localDate(new Date('2026-12-19T05:30:00Z')), '2026-12-18');
  assert.equal(localDate(new Date('2026-12-19T06:30:00Z')), '2026-12-19');
  assert.equal(dayNumberOf('2026-12-18'), 1);
  // Across the March DST change the count stays whole.
  assert.equal(dayNumberOf('2027-03-15'), 88);
  assert.equal(msUntilNextDay(new Date('2026-12-19T05:30:00Z')), 30 * 60 * 1000);
});

test('every prompt is used once per cycle and no day repeats a prompt', () => {
  const pool = 37;
  const seen = [];
  for (let day = 1; day <= 60; day++) {
    const picks = promptsForDay(day, pool);
    assert.equal(picks.length, 7);
    assert.equal(new Set(picks).size, 7);
    seen.push(...picks);
  }
  const firstCycle = seen.slice(0, 35);
  assert.equal(new Set(firstCycle).size, 35);
  assert.deepEqual(promptsForDay(5, pool), promptsForDay(5, pool));
});
