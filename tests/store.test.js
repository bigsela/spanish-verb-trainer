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

test('fix: wrong-typed keys fall back to defaults instead of crashing later', () => {
  const s = importState('{"version":2,"cards":{},"streak":null,"flags":"x","totals":{"points":"7"}}');
  assert.deepEqual(s.streak, defaultState().streak);
  assert.deepEqual(s.flags, defaultState().flags);
  assert.equal(s.totals.points, 0);
});

test('fix: pruneCards drops cards whose verb or tense no longer exists', async () => {
  const { pruneCards } = await import('../js/core/store.js');
  const { data } = await import('./helpers.js');
  const s = { ...defaultState(), cards: { 'ser|presente|0': { box: 1, due: 0, history: [] }, 'x|y|0': { box: 1, due: 0, history: [] }, 'estar|progresivo|0': { box: 1, due: 0, history: [] }, 'ser|presente|9': { box: 1, due: 0, history: [] } }, flags: { verbs: ['ser', 'gone'], tenses: ['nope', 'futuro'] } };
  pruneCards(s, data);
  assert.deepEqual(Object.keys(s.cards), ['ser|presente|0']);
  assert.deepEqual(s.flags, { verbs: ['ser'], tenses: ['futuro'] });
});

test('loadState survives storage that throws (blocked storage)', () => {
  const storage = { getItem: () => { throw new Error('SecurityError'); }, setItem: () => { throw new Error('QuotaExceeded'); } };
  assert.deepEqual(loadState(storage), defaultState());
  assert.equal(saveState(defaultState(), storage), false);
  assert.equal(saveState(defaultState(), fakeStorage()), true);
});

test('backupFilename uses the local date', async () => {
  const { backupFilename } = await import('../js/core/store.js');
  assert.equal(backupFilename(new Date(2026, 11, 17, 23, 59)), 'spanish-verbs-backup-2026-12-17.json');
});

test('fix: a saved streak survives reload (null defaults accept real values)', () => {
  const storage = fakeStorage();
  const s = { ...defaultState(), streak: { count: 4, lastDay: 20804, freezes: 1 }, mezcla: { tenses: ['futuro'], pool: null, length: 10 } };
  saveState(s, storage);
  assert.deepEqual(loadState(storage).streak, { count: 4, lastDay: 20804, freezes: 1 });
  assert.equal(loadState(storage).mezcla.pool, null);
});

test('sound is on by default and an old save without settings gets it', () => {
  assert.deepEqual(defaultState().settings, { sound: true });
  const storage = fakeStorage();
  const old = defaultState(); delete old.settings;
  storage.setItem(STORAGE_KEY, JSON.stringify(old));
  assert.equal(loadState(storage).settings.sound, true);
});
