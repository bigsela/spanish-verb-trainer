import { test } from 'node:test';
import assert from 'node:assert/strict';
import { data } from './helpers.js';
import { DAY_MS } from '../js/core/days.js';
import { hardGroups, buildHardPractice } from '../js/core/hard.js';
import { defaultState } from '../js/core/store.js';
import { parseCardId } from '../js/core/srs.js';

const now = 2000 * DAY_MS;
// results: string of 1/0, oldest first, one minute apart
const hist = (results, start = now - DAY_MS) => [...results].map((r, k) => [start + k * 60_000, Number(r)]);
const stateWith = (cards, flags) => ({ ...defaultState(), cards, ...(flags ? { flags } : {}) });
const card = (results, start) => ({ box: 1, due: 0, history: hist(results, start) });

test('no history -> empty', () => {
  assert.deepEqual(hardGroups(data, defaultState(), now), { pairs: [], verbs: [], tenses: [] });
});

test('pair hard at 1/4', () => {
  const g = hardGroups(data, stateWith({ 'ir|preterito|0': card('0010') }), now);
  assert.deepEqual(g.pairs, [{ key: 'ir|preterito', accuracy: 0.25, attempts: 4 }]);
  assert.equal(g.verbs[0].key, 'ir');
  assert.equal(g.tenses[0].key, 'preterito');
});

test('fewer than 3 attempts is not hard', () => {
  assert.deepEqual(hardGroups(data, stateWith({ 'ir|preterito|0': card('00') }), now).pairs, []);
});

test('3 correct in a row clears', () => {
  assert.deepEqual(hardGroups(data, stateWith({ 'ir|preterito|0': card('0000111') }), now).pairs, []);
  // one more miss makes it hard again (still below 70%)
  assert.equal(hardGroups(data, stateWith({ 'ir|preterito|0': card('00001110') }), now).pairs.length, 1);
});

test('the 3-in-a-row run counts across cards of the group, by time', () => {
  const cards = { 'ir|preterito|0': card('000', now - 2 * DAY_MS), 'ir|preterito|1': card('111') };
  assert.deepEqual(hardGroups(data, stateWith(cards), now).pairs, []);
});

test('old attempts (>30 days) ignored', () => {
  assert.deepEqual(hardGroups(data, stateWith({ 'ir|preterito|0': card('0000', now - 31 * DAY_MS) }), now).pairs, []);
});

test('groups are sorted worst first', () => {
  const cards = { 'ir|preterito|0': card('0100'), 'ser|imperfecto|0': card('0000') };
  assert.deepEqual(hardGroups(data, stateWith(cards), now).pairs.map((p) => p.key), ['ser|imperfecto', 'ir|preterito']);
});

test('pairs practice draws from hard pairs, 20 max, practice mode', () => {
  const items = buildHardPractice(data, stateWith({ 'ir|preterito|0': card('0000') }), 'pairs', now, () => 0.5);
  assert.equal(items.length, 5);
  assert.ok(items.every((it) => it.mode === 'practice' && it.id.startsWith('ir|preterito|')));
});

test('tenses practice includes flagged tenses across all verbs', () => {
  const items = buildHardPractice(data, stateWith({}, { verbs: [], tenses: ['subjuntivo'] }), 'tenses', now, Math.random);
  assert.equal(items.length, 20);
  assert.ok(items.every((it) => parseCardId(it.id).tense === 'subjuntivo'));
});

test('verbs practice uses flagged verbs in tenses the user has seen', () => {
  const state = stateWith({ 'hablar|futuro|0': card('1') }, { verbs: ['poner'], tenses: [] });
  const items = buildHardPractice(data, state, 'verbs', now, Math.random);
  assert.ok(items.length > 0);
  assert.ok(items.every((it) => ['poner|futuro'].includes(it.id.split('|').slice(0, 2).join('|'))));
});

test('fix: flagged-tense practice is not always the same first verbs', () => {
  const state = stateWith({}, { verbs: [], tenses: ['subjuntivo'] });
  let seed = 1;
  const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const verbs = new Set(buildHardPractice(data, state, 'tenses', now, rng).map((it) => parseCardId(it.id).verb));
  assert.ok(verbs.size > 6, `only ${[...verbs]}`);
});
