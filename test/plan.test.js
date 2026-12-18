import assert from 'node:assert/strict';
import {test} from 'node:test';

import {addDays, extendSchedule} from '../scripts/plan.js';

test('replanning keeps played days, puts new questions first and avoids repeats', () => {
  const bank = Array.from({length: 21}, (_, i) => ({id: `q${i}`}));
  const first = extendSchedule({days: {}}, bank, '2027-01-01', 10);
  assert.equal(Object.keys(first.days).length, 11);

  // Three days later, two questions are added and one is retired.
  const grown = [...bank, {id: 'new1'}, {id: 'new2'}];
  grown[0] = {id: 'q0', retired: true};
  const next = extendSchedule(first, grown, '2027-01-04', 10);
  for (const date of ['2027-01-01', '2027-01-02', '2027-01-03', '2027-01-04', '2027-01-05']) {
    assert.deepEqual(next.days[date], first.days[date], `${date} changed`);
  }
  assert.ok(next.days['2027-01-06'].includes('new1'));
  assert.ok(next.days['2027-01-06'].includes('new2'));
  for (let d = '2027-01-06'; d <= '2027-01-14'; d = addDays(d, 1)) {
    assert.ok(!next.days[d].includes('q0'), `${d} uses a retired question`);
    // 22 active questions cover three full days before any repeats.
    const recent = [addDays(d, -1), addDays(d, -2)].flatMap((x) => next.days[x]);
    assert.ok(next.days[d].every((id) => !recent.includes(id)), `${d} repeats a recent question`);
  }
});
