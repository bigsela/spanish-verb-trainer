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

const MIX_WINDOW = 2; // a verb doesn't come back within the next 2 cards, if that can be avoided

// Session order: shuffled, with the same verb spread out instead of in blocks.
// Each step takes the verb with the most cards left among those not just seen (which keeps the spread possible to the end).
export function mix(items, rng = Math.random) {
  const verbOfItem = (item) => item.id.split('|')[0];
  const left = shuffle(items, rng);
  const out = [];
  while (left.length) {
    const counts = new Map();
    for (const item of left) counts.set(verbOfItem(item), (counts.get(verbOfItem(item)) ?? 0) + 1);
    let pick = -1;
    for (let w = MIX_WINDOW; pick < 0; w--) {
      const recent = out.slice(out.length - w).map(verbOfItem);
      let best = 0;
      left.forEach((item, k) => {
        const n = counts.get(verbOfItem(item));
        if (!recent.includes(verbOfItem(item)) && n > best) { best = n; pick = k; }
      });
    }
    out.push(left.splice(pick, 1)[0]);
  }
  return out;
}
