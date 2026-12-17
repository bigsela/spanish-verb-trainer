import { test } from 'node:test';
import assert from 'node:assert/strict';
import { recordDay, displayStreak } from '../js/core/streak.js';

const s = (count, lastDay, freezes = 0) => ({ count, lastDay, freezes });

test('first day starts at 1', () => assert.deepEqual(recordDay(s(0, null), 100), s(1, 100)));
test('same day changes nothing', () => assert.deepEqual(recordDay(s(3, 100), 100), s(3, 100)));
test('consecutive day adds one', () => assert.deepEqual(recordDay(s(3, 100), 101), s(4, 101)));
test('a missed day uses a freeze', () => assert.deepEqual(recordDay(s(3, 100, 1), 102), s(4, 102, 0)));
test('two missed days need two freezes', () => {
  assert.deepEqual(recordDay(s(3, 100, 2), 103), s(4, 103, 0));
  assert.deepEqual(recordDay(s(3, 100, 1), 103), s(1, 103, 0)); // freezes are spent on the missed days
});
test('gap too big resets to 1 and uses up the freezes', () => assert.deepEqual(recordDay(s(9, 100, 2), 110), s(1, 110, 0)));
test('a freeze is earned at 7 and capped at 2', () => {
  assert.deepEqual(recordDay(s(6, 100, 0), 101), s(7, 101, 1));
  assert.deepEqual(recordDay(s(13, 100, 1), 101), s(14, 101, 2));
  assert.deepEqual(recordDay(s(20, 100, 2), 101), s(21, 101, 2));
});
test('displayStreak shows a live streak and 0 for a broken one', () => {
  assert.equal(displayStreak(s(5, 100), 100), 5);
  assert.equal(displayStreak(s(5, 100), 101), 5);
  assert.equal(displayStreak(s(5, 100, 1), 102), 5);
  assert.equal(displayStreak(s(5, 100, 0), 102), 0);
  assert.equal(displayStreak(s(0, null), 102), 0);
});
