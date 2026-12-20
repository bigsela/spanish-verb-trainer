import { test } from 'node:test';
import assert from 'node:assert/strict';
import { data } from './helpers.js';
import { DAY_MS } from '../js/core/days.js';
import { defaultState } from '../js/core/store.js';
import { parseCardId } from '../js/core/srs.js';
import { UNITS, unitCards } from '../js/core/units.js';
import {
  buildHoy, buildUnitDrill, buildMezcla, buildTenseDrill,
  createSession, current, submit, advance, summarize,
} from '../js/core/session.js';

const today = 3000;
const now = today * DAY_MS;
const due = (n, box = 2) => Object.fromEntries(
  data.verbs.slice(0, n).map((v, k) => [`${v.infinitive}|preterito|0`, { box, due: today - k, history: [] }]));
const answerFor = (item) => { const { verb, tense, i } = parseCardId(item.id); return data.verbs.find((v) => v.infinitive === verb).forms[tense][i]; };

test('hoy: new user gets new cards from u1 only', () => {
  const { cards, dueCount, newCount } = buildHoy(data, defaultState(), today);
  assert.equal(dueCount, 0);
  assert.equal(cards.length, newCount);
  assert.ok(cards.every((c) => c.mode === 'learn'));
  const u1 = new Set(unitCards(data, UNITS[0], 1));
  assert.ok(cards.every((c) => u1.has(c.id)));
});

test('hoy with 20 due → 18 reviews + 3 new, most overdue first', () => {
  const { cards, dueCount, newCount } = buildHoy(data, { ...defaultState(), cards: due(20) }, today);
  assert.equal(dueCount, 20);
  assert.equal(newCount, 3);
  assert.equal(cards.filter((c) => c.mode === 'review').length, 18);
  assert.equal(cards[0].id, `${data.verbs[19].infinitive}|preterito|0`);
});

test('hoy caps backlog', () => {
  const { cards, newCount } = buildHoy(data, { ...defaultState(), cards: due(40) }, today);
  assert.equal(newCount, 0);
  assert.equal(cards.length, 18);
});

test('hoy takes new cards from the next unit when the recommended one has none left', () => {
  const u1 = Object.fromEntries(data.verbs.filter((v) => v.group === 'regular').slice(0, 15)
    .flatMap((v) => v.forms.presente.map((_, i) => [`${v.infinitive}|presente|${i}`, { box: 1, due: today + 1, history: [] }])));
  const { cards } = buildHoy(data, { ...defaultState(), cards: u1 }, today);
  assert.equal(cards.length, 15);
  assert.ok(cards.every((c) => data.verbs.find((v) => v.infinitive === parseCardId(c.id).verb).group === 'irregular'));
});

test('hoy with nothing due and nothing new falls back to least recently seen', () => {
  const all = Object.fromEntries(UNITS.flatMap(() => []));
  const state = { ...defaultState(), cards: all };
  // simulate: every card known, none due
  for (const v of data.verbs) for (const [t, fs] of Object.entries(v.forms)) fs.forEach((_, i) => {
    state.cards[`${v.infinitive}|${t}|${i}`] = { box: 6, due: today + 30, history: [[now - (v.rank + i) * 1000, 1]] };
  });
  const { cards } = buildHoy(data, state, today);
  assert.equal(cards.length, 25);
});

test('unit drill: weakest seen first, then unseen; 20 practice items', () => {
  const state = { ...defaultState(), cards: { 'llamar|presente|2': { box: 1, due: today + 1, history: [] } } };
  const items = buildUnitDrill(data, state, UNITS[0], 1, today);
  assert.equal(items.length, 20);
  assert.equal(items[0].id, 'llamar|presente|2');
  assert.ok(items.every((it) => it.mode === 'practice'));
});

test('mezcla only uses chosen tenses and pool, distinct cards', () => {
  const items = buildMezcla(data, { tenses: ['futuro', 'imperativo'], pool: 25, length: 30 }, Math.random);
  assert.equal(items.length, 30);
  assert.equal(new Set(items.map((i) => i.id)).size, 30);
  const top25 = new Set(data.verbs.filter((v) => v.rank <= 25).map((v) => v.infinitive));
  for (const it of items) {
    const { verb, tense } = parseCardId(it.id);
    assert.ok(['futuro', 'imperativo'].includes(tense));
    assert.ok(top25.has(verb));
  }
});

test('tense drill puts priority verbs first', () => {
  const items = buildTenseDrill(data, defaultState(), 'preterito', ['tener', 'ir'], today);
  assert.equal(items.length, 20);
  assert.deepEqual(items.slice(0, 10).map((i) => parseCardId(i.id).verb), [...Array(5).fill('tener'), ...Array(5).fill('ir')]);
});

test('wrong answer is requeued 5 later, max twice', () => {
  const items = Array.from({ length: 10 }, (_, k) => ({ id: `${data.verbs[k].infinitive}|presente|0`, mode: 'learn' }));
  const s = createSession(items, 'hoy');
  const state = defaultState();
  const r = submit(s, data, state, 'zzz', today, now);
  assert.equal(r.correct, false);
  assert.equal(r.expected, 'soy');
  assert.equal(s.items.length, 11);
  assert.equal(s.items[6].id, 'ser|presente|0');
  advance(s);
  // miss it twice more: only one more requeue
  while (current(s) && current(s).id !== 'ser|presente|0') { submit(s, data, state, answerFor(current(s)), today, now); advance(s); }
  submit(s, data, state, 'zzz', today, now);
  assert.equal(s.items.length, 12);
  advance(s);
  while (current(s) && current(s).id !== 'ser|presente|0') { submit(s, data, state, answerFor(current(s)), today, now); advance(s); }
  submit(s, data, state, 'zzz', today, now);
  assert.equal(s.items.length, 12);
  assert.equal(state.cards['ser|presente|0'].box, 1);
});

test('correct points grow with streak and are capped', () => {
  const items = Array.from({ length: 8 }, (_, k) => ({ id: `${data.verbs[k].infinitive}|presente|0`, mode: 'learn' }));
  const s = createSession(items, 'hoy');
  const state = defaultState();
  const pts = [];
  while (current(s)) { pts.push(submit(s, data, state, answerFor(current(s)), today, now).points); advance(s); }
  assert.deepEqual(pts, [10, 15, 20, 25, 30, 35, 35, 35]);
  assert.equal(s.points, pts.reduce((a, b) => a + b));
});

test('summarize byTense and missedVerbs', () => {
  const items = [
    { id: 'ir|preterito|0', mode: 'learn' }, { id: 'ser|preterito|0', mode: 'review' },
    { id: 'tener|futuro|0', mode: 'learn' },
  ];
  const s = createSession(items, 'mezcla');
  const state = defaultState();
  submit(s, data, state, 'fui', today, now); advance(s);
  submit(s, data, state, 'nope', today, now); advance(s);
  submit(s, data, state, 'tendré', today, now); advance(s);
  while (current(s)) { submit(s, data, state, answerFor(current(s)), today, now); advance(s); }
  const sum = summarize(s, data);
  assert.equal(sum.total, 4);
  assert.equal(sum.correct, 3);
  assert.equal(sum.newLearned, 2);
  assert.deepEqual(sum.byTense.preterito, { correct: 2, total: 3, missedVerbs: ['ser'] });
  assert.deepEqual(sum.byTense.futuro, { correct: 1, total: 1, missedVerbs: [] });
  assert.deepEqual(sum.needsWork, ['ser · Pretérito']);
});

test('finishSession: hoy updates streak, practice days, points and records once per day', async () => {
  const { finishSession } = await import('../js/core/session.js');
  const state = defaultState();
  const items = Array.from({ length: 5 }, (_, k) => ({ id: `${data.verbs[k].infinitive}|presente|0`, mode: 'learn' }));
  const s = createSession(items, 'hoy');
  while (current(s)) { submit(s, data, state, answerFor(current(s)), today, now); advance(s); }
  const sum = finishSession(state, data, s, today);
  assert.equal(sum.accuracy, 1);
  assert.deepEqual(state.streak, { count: 1, lastDay: today, freezes: 0 });
  assert.deepEqual(state.practiceDays, [today]);
  assert.equal(state.totals.points, sum.points);
  assert.equal(state.records.longestStreak, 1);
  assert.equal(state.records.bestAccuracy, 1);
});

test('finishSession: other kinds add points but leave the streak alone', async () => {
  const { finishSession } = await import('../js/core/session.js');
  const state = defaultState();
  const s = createSession([{ id: 'ser|presente|0', mode: 'practice' }], 'mezcla');
  submit(s, data, state, 'soy', today, now); advance(s);
  finishSession(state, data, s, today);
  assert.equal(state.streak.count, 0);
  assert.deepEqual(state.practiceDays, []);
  assert.equal(state.totals.points, 10);
});

test('buildHoy also reports the unit, round and review count it used', () => {
  const r = buildHoy(data, { ...defaultState(), cards: due(20) }, today);
  assert.equal(r.unit.id, 'u1');
  assert.equal(r.round, 1);
  assert.equal(r.reviewCount, 18);
});

test('fix: a Hoy session that ends after midnight counts for the day it started', async () => {
  const { finishSession } = await import('../js/core/session.js');
  const state = { ...defaultState(), streak: { count: 20, lastDay: today - 1, freezes: 0 } };
  const s = createSession([{ id: 'ser|presente|0', mode: 'learn' }], 'hoy', today);
  submit(s, data, state, 'soy', today, now); advance(s);
  finishSession(state, data, s, today + 1);
  assert.deepEqual(state.streak, { count: 21, lastDay: today, freezes: 1 }); // 21 days also earns a freeze
});

test('fix: a bonus session on a day without Hoy still counts for the streak', async () => {
  const { finishSession } = await import('../js/core/session.js');
  const state = { ...defaultState(), streak: { count: 5, lastDay: today - 1, freezes: 0 } };
  const s = createSession([{ id: 'ser|presente|0', mode: 'review' }], 'bonus', today);
  submit(s, data, state, 'soy', today, now); advance(s);
  finishSession(state, data, s, today);
  assert.equal(state.streak.count, 6);
});

test('fix: light days fill the session with new cards (up to 15)', () => {
  assert.equal(buildHoy(data, defaultState(), today).newCount, 15);
  assert.equal(buildHoy(data, { ...defaultState(), cards: due(12) }, today).newCount, 13);
  assert.equal(buildHoy(data, { ...defaultState(), cards: due(15) }, today).newCount, 10);
});

test('submit reports whether a missed card was requeued', () => {
  const items = Array.from({ length: 3 }, (_, k) => ({ id: `${data.verbs[k].infinitive}|presente|0`, mode: 'learn' }));
  const s = createSession(items, 'hoy', today);
  const state = defaultState();
  assert.equal(submit(s, data, state, 'zzz', today, now).requeued, true);
  assert.equal(submit(s, data, state, answerFor(current(s)), today, now).requeued, false);
});

test('buildBonus prefers cards already seen (due, then weakest) and gives exactly 10', async () => {
  const { buildBonus } = await import('../js/core/session.js');
  const cards = { ...due(3), 'tener|futuro|0': { box: 4, due: today + 10, history: [[now - 5000, 1]] }, 'hacer|futuro|0': { box: 1, due: today + 1, history: [[now - 9000, 0]] } };
  const items = buildBonus(data, { ...defaultState(), cards }, today);
  assert.equal(items.length, 10);
  assert.deepEqual(items.slice(0, 3).map((i) => i.mode), ['review', 'review', 'review']);
  assert.deepEqual(items.slice(3, 5).map((i) => [i.id, i.mode]), [['hacer|futuro|0', 'practice'], ['tener|futuro|0', 'practice']]);
  assert.ok(items.slice(5).every((i) => i.mode === 'learn'));
});

test('a missed card is not put back right next to the same verb', () => {
  // ser, then 4 others, then another ser form exactly where the requeue would land (and its neighbour)
  const ids = ['ser|presente|0', 'ir|presente|0', 'dar|presente|0', 'ver|presente|0', 'tener|presente|0', 'ser|presente|1', 'hacer|presente|0', 'poder|presente|0'];
  const s = createSession(ids.map((id) => ({ id, mode: 'learn' })), 'hoy', today);
  submit(s, data, defaultState(), 'zzz', today, now);
  const verbs = s.items.map((i) => parseCardId(i.id).verb);
  for (let k = 1; k < verbs.length; k++) assert.notEqual(verbs[k], verbs[k - 1], verbs.join(' '));
});

test('Hoy new cards come from many verbs of the unit, not 5 forms of 3 verbs', () => {
  const { cards } = buildHoy(data, defaultState(), today);
  const verbs = new Set(cards.map((c) => parseCardId(c.id).verb));
  assert.equal(cards.length, 15);
  assert.ok(verbs.size >= 7, `only ${verbs.size} verbs`);
});
