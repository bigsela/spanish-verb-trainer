import { test } from 'node:test';
import assert from 'node:assert/strict';
import { data } from './helpers.js';
import { UNITS, TIERS, unitVerbs, unitCards, unitProgress, isUnitComplete, recommendedUnit } from '../js/core/units.js';
import { defaultState } from '../js/core/store.js';

const unit = (id) => UNITS.find((u) => u.id === id);
const withBoxes = (ids, box) => ({ ...defaultState(), cards: Object.fromEntries(ids.map((id) => [id, { box, due: 0, history: [] }])) });

test('10 units with the spec tenses', () => {
  assert.equal(UNITS.length, 10);
  assert.deepEqual(unit('u7').tenses, ['futuro', 'condicional']);
  assert.deepEqual(TIERS, [15, 40, Infinity]);
});

test('unitVerbs u1 round 1 → 15 regular verbs in rank order', () => {
  const vs = unitVerbs(data, unit('u1'), 1);
  assert.equal(vs.length, 15);
  assert.ok(vs.every((v) => v.group === 'regular'));
  assert.deepEqual(vs.map((v) => v.rank), [...vs.map((v) => v.rank)].sort((a, b) => a - b));
});

test('u2 round 1 → all irregulars (≤15)', () => {
  const vs = unitVerbs(data, unit('u2'), 1);
  assert.equal(vs.length, data.verbs.filter((v) => v.group === 'irregular').length);
  assert.ok(vs.length <= 15);
});

test('u4 round 2 → 40 verbs; u6 skips verbs without a progressive', () => {
  assert.equal(unitVerbs(data, unit('u4'), 2).length, 40);
  assert.ok(!unitVerbs(data, unit('u6'), 3).some((v) => v.infinitive === 'estar'));
});

test('unitCards u9 → 3 per verb, verb by verb', () => {
  const ids = unitCards(data, unit('u9'), 1);
  assert.equal(ids.length, 15 * 3);
  assert.deepEqual(ids.slice(0, 3), ['ser|imperativo|0', 'ser|imperativo|1', 'ser|imperativo|2']);
});

test('progress of empty state is 0', () => {
  assert.equal(unitProgress(data, defaultState(), unit('u1'), 1), 0);
});

test('complete at 80% of cards at box ≥3', () => {
  const ids = unitCards(data, unit('u1'), 1);
  const cut = Math.ceil(ids.length * 0.8);
  assert.ok(isUnitComplete(data, withBoxes(ids.slice(0, cut), 3), unit('u1'), 1));
  assert.ok(!isUnitComplete(data, withBoxes(ids.slice(0, cut - 1), 3), unit('u1'), 1));
  assert.ok(!isUnitComplete(data, withBoxes(ids, 2), unit('u1'), 1));
});

test('recommendedUnit skips complete units', () => {
  assert.equal(recommendedUnit(data, defaultState()).unit.id, 'u1');
  const ids = [...unitCards(data, unit('u1'), 1), ...unitCards(data, unit('u2'), 1)];
  assert.deepEqual(
    (({ unit, round }) => [unit.id, round])(recommendedUnit(data, withBoxes(ids, 3))),
    ['u3', 1],
  );
});

test('the round advances when every round-1 unit is complete', () => {
  assert.equal(recommendedUnit(data, defaultState()).round, 1);
  const ids = UNITS.flatMap((u) => unitCards(data, u, 1));
  const state = withBoxes(ids, 3);
  assert.equal(recommendedUnit(data, state).round, 2);
  assert.deepEqual([recommendedUnit(data, state).unit.id, recommendedUnit(data, state).round], ['u1', 2]);
});
