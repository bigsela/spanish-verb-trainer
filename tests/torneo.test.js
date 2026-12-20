import { test } from 'node:test';
import assert from 'node:assert/strict';
import { data } from './helpers.js';
import { UNITS, unitCards } from '../js/core/units.js';
import { defaultState, loadState } from '../js/core/store.js';
import { fakeStorage } from './helpers.js';
import { RIVALS, BELTS, createFight, hit, miss, beltFor, torneoStatus, recordFight } from '../js/core/torneo.js';

const never = () => 0.99;
const always = () => 0;

test('one rival per unit, each with 2 moves and a special; they hit harder up the ladder', () => {
  assert.equal(RIVALS.length, UNITS.length);
  assert.equal(RIVALS.at(-1).name, 'El Coloso');
  for (const r of RIVALS) {
    assert.equal(r.moves.length, 2);
    assert.equal(r.special.length, 2);
  }
  const hits = RIVALS.map((r) => r.hit);
  assert.deepEqual(hits, [...hits].sort((a, b) => a - b));
  assert.equal(hits[0], 12);
  assert.equal(hits.at(-1), 26);
});

test('createFight: rival health is 75% of the cards, at least 3', () => {
  assert.equal(createFight(0, 25).foeMax, 19);
  assert.equal(createFight(0, 25).foeHp, 19);
  assert.equal(createFight(0, 2).foeMax, 3);
  const f = createFight(4, 10);
  assert.equal(f.rival, RIVALS[4]);
  assert.equal(f.myHp, 100);
  assert.equal(f.won, false);
});

test('hit: the move grows with the combo; 8+ hits for 2', () => {
  const f = createFight(0, 100);
  const moves = Array.from({ length: 9 }, () => hit(f).move);
  assert.deepEqual(moves, ['jab', 'kick', 'flykick', 'flykick', 'tornado', 'tornado', 'tornado', 'fire', 'fire']);
  assert.equal(f.foeHp, 75 - 7 - 4);
  assert.equal(f.bestCombo, 9);
});

test('hit: the last hit knocks the rival out; after that, cheers only', () => {
  const f = createFight(0, 4); // 3 hp
  hit(f); hit(f);
  const r = hit(f);
  assert.equal(r.ko, true);
  assert.equal(f.won, true);
  assert.equal(f.foeHp, 0);
  assert.deepEqual(hit(f), { move: 'cheer', damage: 0, ko: false });
  assert.deepEqual(miss(f, always), { move: 'stumble', special: false, damage: 0, ko: false });
  assert.equal(f.myHp, 100);
});

test('miss: rival move, combo reset; 2 misses in a row = special for 1.6×', () => {
  const f = createFight(0, 20);
  hit(f); hit(f);
  const a = miss(f, never);
  assert.ok(RIVALS[0].moves.includes(a.move));
  assert.equal(a.special, false);
  assert.equal(a.damage, 12);
  assert.equal(f.combo, 0);
  const b = miss(f, never);
  assert.equal(b.special, true);
  assert.equal(b.move, RIVALS[0].special[0]);
  assert.equal(b.damage, 19);
  assert.equal(f.myHp, 100 - 12 - 19);
  assert.equal(miss(f, never).special, false, 'the count starts again after a special');
});

test('miss: tougher rivals use their special by chance', () => {
  assert.equal(miss(createFight(9, 20), always).special, true);
  assert.equal(miss(createFight(0, 20), always).special, false, 'El Gallo never does');
});

test('miss: a K.O. counts a loss and restarts the round at full health', () => {
  const f = createFight(9, 20); // hit 26
  hit(f);
  let r;
  for (let k = 0; k < 10 && !r?.ko; k++) r = miss(f, never);
  assert.equal(r.ko, true);
  assert.equal(f.losses, 1);
  assert.equal(f.myHp, 100);
  assert.equal(f.foeHp, f.foeMax);
  assert.equal(f.won, false);
});

test('beltFor: white to black over 30 rivals', () => {
  assert.equal(BELTS[0].name, 'blanco');
  assert.equal(beltFor(0).name, 'blanco');
  assert.equal(beltFor(3).name, 'amarillo');
  assert.equal(beltFor(29).name, 'marrón');
  assert.equal(beltFor(30).name, 'negro');
});

const mastered = (ids) => Object.fromEntries(ids.map((id) => [id, { box: 3, due: 99, history: [] }]));

test('torneoStatus: fresh start fights El Gallo, white belt', () => {
  const s = torneoStatus(data, defaultState());
  assert.equal(s.round, 1);
  assert.equal(s.current, 0);
  assert.equal(s.rungs.length, 10);
  assert.equal(s.rungs[0].status, 'now');
  assert.equal(s.rungs[0].health, 1);
  assert.equal(s.rungs[1].status, 'open');
  assert.equal(s.beaten, 0);
  assert.equal(s.belt.name, 'blanco');
});

test('torneoStatus: a mastered unit is a K.O. and the next rival is up', () => {
  const state = { ...defaultState(), cards: mastered(unitCards(data, UNITS[0], 1)) };
  const s = torneoStatus(data, state);
  assert.equal(s.rungs[0].status, 'ko');
  assert.equal(s.rungs[0].health, 0);
  assert.equal(s.current, 1);
  assert.equal(s.rungs[1].status, 'now');
  assert.equal(s.beaten, 1);
});

test('torneoStatus: health falls as the unit is learned', () => {
  const ids = unitCards(data, UNITS[0], 1);
  const state = { ...defaultState(), cards: mastered(ids.slice(0, Math.floor(ids.length * 0.4))) };
  const { health } = torneoStatus(data, state).rungs[0];
  assert.ok(health > 0.45 && health < 0.55, `health ${health}`);
});

test('recordFight: wins, losses and best combo are kept and saved', () => {
  const state = defaultState();
  assert.deepEqual(state.torneo, { wins: 0, losses: 0, bestCombo: 0 });
  const f = createFight(0, 4);
  hit(f); hit(f); hit(f);
  f.losses = 2;
  recordFight(state, f);
  assert.deepEqual(state.torneo, { wins: 1, losses: 2, bestCombo: 3 });
  recordFight(state, createFight(0, 4));
  assert.deepEqual(state.torneo, { wins: 1, losses: 2, bestCombo: 3 });
  const storage = fakeStorage({ svt_v2: JSON.stringify({ version: 2, cards: {} }) });
  assert.deepEqual(loadState(storage).torneo, { wins: 0, losses: 0, bestCombo: 0 }, 'old saves get the default');
});
