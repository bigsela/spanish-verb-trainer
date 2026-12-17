export const STORAGE_KEY = 'svt_v2';

export function defaultState() {
  return {
    version: 2,
    profile: { name: '', welcomed: false },
    cards: {},
    flags: { verbs: [], tenses: [] },
    streak: { count: 0, lastDay: null, freezes: 0 },
    practiceDays: [],
    totals: { points: 0 },
    records: { longestStreak: 0, bestAccuracy: 0 },
    mezcla: { tenses: ['presente'], pool: 25, length: 20 },
  };
}

const isObject = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);

// Fill keys missing from older or partial saves, one level deep.
function withDefaults(saved) {
  const base = defaultState();
  for (const [k, v] of Object.entries(saved)) {
    base[k] = isObject(base[k]) && isObject(v) ? { ...base[k], ...v } : v;
  }
  return base;
}

// The parsed save if it is in our format, else null.
function parseSave(json) {
  try {
    const saved = JSON.parse(json);
    return isObject(saved) && saved.version === 2 && isObject(saved.cards ?? {}) ? saved : null;
  } catch {
    return null;
  }
}

export function loadState(storage = localStorage) {
  const saved = parseSave(storage.getItem(STORAGE_KEY));
  return saved ? withDefaults(saved) : defaultState();
}

export function saveState(state, storage = localStorage) {
  storage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// Flag or unflag a verb/tense as hard; returns whether it is now flagged.
export function toggleFlag(state, kind, key) {
  const list = state.flags[kind];
  const on = !list.includes(key);
  state.flags[kind] = on ? [...list, key] : list.filter((k) => k !== key);
  return on;
}

export const exportState = (state) => JSON.stringify(state, null, 1);

// A backup must at least carry its cards.
export function importState(json) {
  const saved = parseSave(json);
  if (!saved?.cards) throw new Error('Not a Spanish Verb Trainer backup');
  return withDefaults(saved);
}
