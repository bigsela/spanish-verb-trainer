import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fakeStorage } from './helpers.js';
import { defaultState, loadState, saveState, exportState, importState, STORAGE_KEY } from '../js/core/store.js';

test('default state shape', () => {
  const s = defaultState();
  assert.equal(s.version, 2);
  assert.deepEqual(s.cards, {});
  assert.deepEqual(s.streak, { count: 0, lastDay: null, freezes: 0 });
  assert.deepEqual(s.practiceDays, []);
  assert.deepEqual(s.mezcla, { tenses: ['presente'], pool: 25, length: 20 });
  assert.equal(STORAGE_KEY, 'svt_v2');
});

test('loadState on empty storage is the default', () => {
  assert.deepEqual(loadState(fakeStorage()), defaultState());
});

test('loadState handles garbage', () => {
  for (const bad of ['{not json', '"a string"', 'null', '{"version":1}', '[]']) {
    assert.deepEqual(loadState(fakeStorage({ svt_v2: bad })), defaultState(), bad);
  }
});

test('loadState fills missing keys', () => {
  const s = loadState(fakeStorage({ svt_v2: JSON.stringify({ version: 2, profile: { name: 'Or' }, streak: { count: 4 } }) }));
  assert.equal(s.profile.name, 'Or');
  assert.equal(s.streak.count, 4);
  assert.equal(s.streak.freezes, 0);
  assert.deepEqual(s.cards, {});
});

test('save then load round-trips', () => {
  const storage = fakeStorage();
  const s = { ...defaultState(), cards: { 'ir|preterito|0': { box: 2, due: 5, history: [] } } };
  saveState(s, storage);
  assert.deepEqual(loadState(storage), s);
});

test('round-trip export/import', () => {
  const s = { ...defaultState(), profile: { name: 'Ana', welcomed: true } };
  assert.deepEqual(importState(exportState(s)), s);
});

test('importState rejects foreign json', () => {
  for (const bad of ['{"hello":1}', '[1,2]', 'nope', '{"version":2,"cards":[]}']) {
    assert.throws(() => importState(bad), /Not a Spanish Verb Trainer backup/, bad);
  }
});

test('toggleFlag adds and removes', async () => {
  const { toggleFlag } = await import('../js/core/store.js');
  const s = defaultState();
  assert.equal(toggleFlag(s, 'verbs', 'ir'), true);
  assert.deepEqual(s.flags.verbs, ['ir']);
  assert.equal(toggleFlag(s, 'verbs', 'ir'), false);
  assert.deepEqual(s.flags.verbs, []);
});
