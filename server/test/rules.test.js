import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validate, range, stats } from '../rules.js';

const ok = { date: '2026-10-15', slot: 'After lunch', value: 120 };
const check = (patch, sameDay) => validate({ ...ok, ...patch }, sameDay, '2026-10-15');

test('validation rules', () => {
  assert.equal(check({}), null);
  assert.match(check({ value: '' }), /enter/);
  for (const value of [39, 601, 99.5]) assert.match(check({ value }), /between/);
  assert.match(check({ date: '2026-10-16' }), /future/);
  assert.match(check({}, [{ slot: 'After lunch' }]), /already/);
  assert.match(check({}, [{}, {}, {}, {}]), /only 4/);
});

test('report ranges', () => {
  assert.deepEqual(range('mtd', '2026-10-15'), ['2026-10-01', '2026-10-15']);
  assert.deepEqual(range('monthly', '2026-10-15'), ['2026-09-01', '2026-09-30']);
  assert.deepEqual(range('monthly', '2027-01-05'), ['2026-12-01', '2026-12-31']);
});

test('average is rounded to 1 decimal', () => {
  assert.equal(stats([{ value: 100 }, { value: 101 }, { value: 101 }]).average, 100.7);
  assert.equal(stats([]).count, 0);
});
