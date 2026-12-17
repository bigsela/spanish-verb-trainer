import { DAY_MS } from './days.js';
import { parseCardId } from './srs.js';
import { formIds, shuffle, verbOf } from './data.js';

const WINDOW_DAYS = 30;
const MIN_ATTEMPTS = 3;
const HARD_BELOW = 0.7;
const CLEAR_RUN = 3;
const PRACTICE_SIZE = 20;

const groupKeys = ({ verb, tense }) => ({ pairs: `${verb}|${tense}`, verbs: verb, tenses: tense });

function isHard(attempts) {
  if (attempts.length < MIN_ATTEMPTS) return false;
  const accuracy = attempts.filter(([, ok]) => ok).length / attempts.length;
  const cleared = attempts.slice(-CLEAR_RUN).every(([, ok]) => ok);
  return accuracy < HARD_BELOW && !cleared;
}

// Hard verb+tense pairs, verbs and tenses, from the last 30 days of answers, worst first.
export function hardGroups(data, state, now) {
  const since = now - WINDOW_DAYS * DAY_MS;
  const groups = { pairs: new Map(), verbs: new Map(), tenses: new Map() };
  for (const [id, card] of Object.entries(state.cards)) {
    const recent = card.history.filter(([t]) => t >= since);
    if (!recent.length) continue;
    for (const [kind, key] of Object.entries(groupKeys(parseCardId(id)))) {
      if (!groups[kind].has(key)) groups[kind].set(key, []);
      groups[kind].get(key).push(...recent);
    }
  }
  const result = {};
  for (const [kind, map] of Object.entries(groups)) {
    result[kind] = [...map]
      .map(([key, attempts]) => [key, attempts.sort((a, b) => a[0] - b[0])])
      .filter(([, attempts]) => isHard(attempts))
      .map(([key, attempts]) => ({ key, accuracy: attempts.filter(([, ok]) => ok).length / attempts.length, attempts: attempts.length }))
      .sort((a, b) => a.accuracy - b.accuracy);
  }
  return result;
}

const wasMissed = (state, id) => state.cards[id]?.history.some(([, ok]) => !ok) ?? false;

// Missed forms first, then the rest in random order so practice varies.
function missedFirst(state, ids, rng) {
  const missed = [];
  const rest = [];
  for (const id of ids) (wasMissed(state, id) ? missed : rest).push(id);
  return [...missed, ...shuffle(rest, rng)];
}

// 20 practice items for the Difíciles tab: 'pairs', 'verbs' or 'tenses'.
export function buildHardPractice(data, state, kind, now, rng = Math.random) {
  const hard = hardGroups(data, state, now);
  let ids;
  if (kind === 'pairs') {
    ids = hard.pairs.flatMap(({ key }) => { const [verb, tense] = key.split('|'); return formIds(verbOf(data, verb), tense); });
  } else if (kind === 'verbs') {
    const verbs = new Set([...hard.verbs.map((g) => g.key), ...state.flags.verbs]);
    const seen = new Set(Object.keys(state.cards).map((id) => parseCardId(id).tense));
    const tenses = seen.size ? [...seen] : ['presente'];
    ids = missedFirst(state, [...verbs].flatMap((v) => tenses.flatMap((t) => formIds(verbOf(data, v), t))), rng);
  } else {
    const tenses = new Set([...hard.tenses.map((g) => g.key), ...state.flags.tenses]);
    ids = missedFirst(state, [...tenses].flatMap((t) => data.verbs.flatMap((v) => formIds(v, t))), rng);
  }
  return shuffle(ids.slice(0, PRACTICE_SIZE), rng).map((id) => ({ id, mode: 'practice' }));
}
