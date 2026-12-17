import { cardId } from './srs.js';

// Helpers over data/verbs.json.
export const verbOf = (data, infinitive) => data.verbs.find((v) => v.infinitive === infinitive);

// Card ids for every form of one verb in one tense ([] if the verb lacks that tense).
export const formIds = (verb, tense) => (verb.forms[tense] ?? []).map((_, i) => cardId(verb.infinitive, tense, i));

export function shuffle(items, rng = Math.random) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
