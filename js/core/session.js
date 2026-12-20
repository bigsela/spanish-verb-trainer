import { applyAnswer, isDue, parseCardId } from './srs.js';
import { isCorrect } from './answer.js';
import { UNITS, unitCards, recommendedUnit } from './units.js';
import { formIds, shuffle, verbOf } from './data.js';
import { recordDay } from './streak.js';

const MAX_REVIEWS = 18;
const HOY_SIZE = 25;
const DRILL_SIZE = 20;
const REQUEUE_GAP = 5;
const MAX_REQUEUES = 2;

// Light days fill the session with new cards (10–15); as reviews pile up new cards shrink, so it stays ~10 minutes.
const MAX_NEW = 15;
const newAllowance = (dueCount) => (dueCount <= 15 ? Math.min(MAX_NEW, HOY_SIZE - dueCount) : dueCount <= 30 ? 3 : 0);
const lastSeen = (card) => card.history.at(-1)?.[0] ?? 0;

export function buildHoy(data, state, today, rng = Math.random) {
  const due = Object.entries(state.cards)
    .filter(([, c]) => isDue(c, today))
    .sort(([, a], [, b]) => a.due - b.due)
    .map(([id]) => id);

  // New cards: the recommended unit first, then the units after it. Picked at random within a unit,
  // so a day brings forms of many verbs instead of every form of 3 verbs.
  const { unit, round } = recommendedUnit(data, state);
  const newIds = [];
  const allowance = newAllowance(due.length);
  for (const u of UNITS.slice(UNITS.indexOf(unit))) {
    if (newIds.length >= allowance) break;
    for (const id of shuffle(unitCards(data, u, round), rng)) {
      if (newIds.length >= allowance) break;
      if (!state.cards[id] && !newIds.includes(id)) newIds.push(id);
    }
  }

  const reviews = due.slice(0, MAX_REVIEWS);
  let cards = [
    ...reviews.map((id) => ({ id, mode: 'review' })),
    ...newIds.map((id) => ({ id, mode: 'learn' })),
  ];
  if (!cards.length) {
    cards = Object.entries(state.cards)
      .sort(([, a], [, b]) => lastSeen(a) - lastSeen(b))
      .slice(0, HOY_SIZE)
      .map(([id]) => ({ id, mode: 'review' }));
  }
  return { cards, dueCount: due.length, reviewCount: reviews.length, newCount: newIds.length, unit, round };
}

const BONUS_SIZE = 10;

// "Keep going" after Hoy: due cards, then the weakest seen cards, then new ones to fill up.
export function buildBonus(data, state, today, size = BONUS_SIZE) {
  const { cards: hoy } = buildHoy(data, state, today);
  const due = hoy.filter((c) => c.mode === 'review' && isDue(state.cards[c.id], today));
  const taken = new Set(due.map((c) => c.id));
  const seen = weakestFirst(state, Object.keys(state.cards).filter((id) => !taken.has(id)))
    .map((id) => ({ id, mode: 'practice' }));
  const fresh = hoy.filter((c) => c.mode === 'learn');
  return [...due, ...seen, ...fresh].slice(0, size);
}

// Seen cards weakest first (lowest box, then earliest due), then unseen in order.
function weakestFirst(state, ids) {
  const seen = ids.filter((id) => state.cards[id])
    .sort((a, b) => state.cards[a].box - state.cards[b].box || state.cards[a].due - state.cards[b].due);
  return [...seen, ...ids.filter((id) => !state.cards[id])];
}

const practice = (ids, size = DRILL_SIZE) => ids.slice(0, size).map((id) => ({ id, mode: 'practice' }));

export const buildUnitDrill = (data, state, unit, round) => practice(weakestFirst(state, unitCards(data, unit, round)));

export function buildMezcla(data, { tenses, pool, length }, rng = Math.random) {
  const ids = data.verbs
    .filter((v) => v.rank <= pool)
    .flatMap((v) => tenses.flatMap((t) => formIds(v, t)));
  return practice(shuffle(ids, rng), length);
}

export function buildTenseDrill(data, state, tense, priorityVerbs) {
  const ids = (verbs) => verbs.flatMap((v) => formIds(v, tense));
  const first = ids(priorityVerbs.map((inf) => verbOf(data, inf)));
  const rest = weakestFirst(state, ids(data.verbs.filter((v) => !priorityVerbs.includes(v.infinitive))));
  return practice([...first, ...rest]);
}

// ---- running a session ----

// startDay: the day the session began, so finishing after midnight still counts for that day.
export const createSession = (items, kind, startDay) => ({ items: [...items], pos: 0, results: [], streak: 0, points: 0, kind, startDay, requeues: {} });

export const current = (session) => session.items[session.pos] ?? null;

export const expectedForm = (data, id) => {
  const { verb, tense, i } = parseCardId(id);
  return verbOf(data, verb).forms[tense][i];
};

export function submit(session, data, state, input, today, now) {
  const item = current(session);
  const expected = expectedForm(data, item.id);
  const correct = isCorrect(input, expected);
  state.cards[item.id] = applyAnswer(state.cards[item.id], correct, today, now, item.mode);

  let points = 0;
  let requeued = false;
  if (correct) {
    points = 10 + 5 * Math.min(session.streak, 5);
    session.streak += 1;
    session.points += points;
  } else {
    session.streak = 0;
    const n = session.requeues[item.id] ?? 0;
    if (n < MAX_REQUEUES) {
      session.requeues[item.id] = n + 1;
      session.items.splice(requeueSpot(session, item), 0, item);
      requeued = true;
    }
  }
  session.results.push({ item, correct, input, expected });
  return { correct, expected, item, points, requeued };
}

// REQUEUE_GAP cards later, moved on a little if that would put it next to the same verb.
function requeueSpot(session, item) {
  const verb = parseCardId(item.id).verb;
  const verbAt = (k) => (session.items[k] ? parseCardId(session.items[k].id).verb : null);
  let at = session.pos + 1 + REQUEUE_GAP;
  while (at < session.items.length && (verbAt(at - 1) === verb || verbAt(at) === verb)) at += 1;
  return at;
}

export function advance(session) {
  session.pos += 1;
}

export function summarize(session, data) {
  const { results } = session;
  const correct = results.filter((r) => r.correct).length;
  const byTense = {};
  const pairs = new Map(); // "verb|tense" -> { label, allOk, reviewed }
  for (const { item, correct: ok } of results) {
    const { verb, tense } = parseCardId(item.id);
    const t = (byTense[tense] ??= { correct: 0, total: 0, missedVerbs: [] });
    t.total += 1;
    if (ok) t.correct += 1;
    else if (!t.missedVerbs.includes(verb)) t.missedVerbs.push(verb);
    const p = pairs.get(`${verb}|${tense}`) ?? { label: `${verb} · ${data.tenses[tense].name}`, allOk: true, reviewed: false };
    p.allOk &&= ok;
    p.reviewed ||= item.mode === 'review';
    pairs.set(`${verb}|${tense}`, p);
  }
  const labels = (keep) => [...pairs.values()].filter(keep).slice(0, 3).map((p) => p.label);
  return {
    total: results.length,
    correct,
    accuracy: results.length ? correct / results.length : 0,
    points: session.points,
    newLearned: new Set(results.filter((r) => r.item.mode === 'learn').map((r) => r.item.id)).size,
    byTense,
    stronger: labels((p) => p.allOk && p.reviewed),
    needsWork: labels((p) => !p.allOk),
  };
}

const KEEP_DAYS = 14;
const MIN_FOR_RECORD = 5;

// Book-keeping when a session ends: points, records, and (for Hoy) the daily streak.
export function finishSession(state, data, session, today) {
  const day = session.startDay ?? today;
  const sum = summarize(session, data);
  state.totals.points += sum.points;
  if (sum.total >= MIN_FOR_RECORD) state.records.bestAccuracy = Math.max(state.records.bestAccuracy, sum.accuracy);
  // A bonus session counts too if no Hoy was finished that day (e.g. Hoy left open overnight).
  if (session.kind === 'hoy' || (session.kind === 'bonus' && state.streak.lastDay !== day)) {
    state.streak = recordDay(state.streak, day);
    state.practiceDays = [...new Set([...state.practiceDays, day])].slice(-KEEP_DAYS);
    state.records.longestStreak = Math.max(state.records.longestStreak, state.streak.count);
  }
  return sum;
}
