import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DAY_MS as DAY } from '../js/core/days.js';
import { INTERVALS, cardId, parseCardId, isDue, applyAnswer } from '../js/core/srs.js';

const today = 1000;
const now = today * DAY;

test('card ids round-trip', () => {
  assert.equal(cardId('ir', 'preterito', 4), 'ir|preterito|4');
  assert.deepEqual(parseCardId('ir|preterito|4'), { verb: 'ir', tense: 'preterito', i: 4 });
});

test('intervals match the spec', () => assert.deepEqual(INTERVALS, [0, 1, 3, 7, 14, 30, 60]));

test('isDue', () => {
  assert.ok(isDue({ due: today }, today));
  assert.ok(isDue({ due: today - 3 }, today));
  assert.ok(!isDue({ due: today + 1 }, today));
});

test('new card in learn mode goes to box 1 either way', () => {
  for (const ok of [true, false]) {
    const c = applyAnswer(undefined, ok, today, now, 'learn');
    assert.equal(c.box, 1);
    assert.equal(c.due, today + 1);
    assert.deepEqual(c.history, [[now, ok ? 1 : 0]]);
  }
});

test('never-seen card answered right in practice counts as known (box 3)', () => {
  const c = applyAnswer(undefined, true, today, now, 'practice');
  assert.equal(c.box, 3);
  assert.equal(c.due, today + 7);
});

test('never-seen card answered wrong goes to box 1', () => {
  assert.equal(applyAnswer(undefined, false, today, now, 'practice').box, 1);
});

test('wrong answer on an existing card resets to box 1', () => {
  const c = applyAnswer({ box: 5, due: today + 20, history: [] }, false, today, now, 'practice');
  assert.equal(c.box, 1);
  assert.equal(c.due, today + 1);
});

test('correct answer on a due card moves up one box', () => {
  const c = applyAnswer({ box: 2, due: today, history: [] }, true, today, now, 'review');
  assert.equal(c.box, 3);
  assert.equal(c.due, today + 7);
});

test('correct on a not-due card keeps its box and due day', () => {
  const c = applyAnswer({ box: 2, due: today + 2, history: [] }, true, today, now, 'practice');
  assert.equal(c.box, 2);
  assert.equal(c.due, today + 2);
  assert.equal(c.history.length, 1);
});

test('box caps at 6', () => {
  const c = applyAnswer({ box: 6, due: today, history: [] }, true, today, now, 'review');
  assert.equal(c.box, 6);
  assert.equal(c.due, today + 60);
});

test('history trims entries older than 30 days and does not mutate input', () => {
  const old = { box: 1, due: today, history: [[now - 31 * DAY, 0], [now - 2 * DAY, 1]] };
  const c = applyAnswer(old, true, today, now, 'review');
  assert.deepEqual(c.history, [[now - 2 * DAY, 1], [now, 1]]);
  assert.equal(old.history.length, 2);
});
