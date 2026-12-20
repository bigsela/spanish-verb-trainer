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
    settings: { sound: true },
    torneo: { wins: 0, losses: 0, bestCombo: 0 },
  };
}

const isObject = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);

// Does saved value b fit default a? null is fine for simple values, never for objects or lists.
function sameType(a, b) {
  if (Array.isArray(a)) return Array.isArray(b);
  if (isObject(a)) return isObject(b);
  return a === null || b === null || typeof a === typeof b;
}

// Fill keys missing from older or partial saves, one level deep; values of the wrong type fall back to defaults.
function withDefaults(saved) {
  const base = defaultState();
  for (const [k, v] of Object.entries(saved)) {
    if (!(k in base)) continue;
    if (isObject(base[k]) && isObject(v)) {
      for (const [kk, vv] of Object.entries(v)) {
        if (!(kk in base[k]) || k === 'cards' || sameType(base[k][kk], vv)) base[k][kk] = vv;
      }
    } else if (sameType(base[k], v)) {
      base[k] = v;
    }
  }
  return base;
}

// Drop cards and flags that refer to verbs or forms no longer in the data (e.g. after editing the verb list).
export function pruneCards(state, data) {
  const verbs = new Map(data.verbs.map((v) => [v.infinitive, v]));
  for (const id of Object.keys(state.cards)) {
    const [verb, tense, i] = id.split('|');
    if (!verbs.get(verb)?.forms[tense]?.[Number(i)]) delete state.cards[id];
  }
  state.flags.verbs = state.flags.verbs.filter((v) => verbs.has(v));
  state.flags.tenses = state.flags.tenses.filter((t) => t in data.tenses);
  return state;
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

// Storage can be blocked (privacy modes) or full: the app keeps working in memory.
export function loadState(storage = globalThis.localStorage) {
  try {
    const saved = parseSave(storage.getItem(STORAGE_KEY));
    return saved ? withDefaults(saved) : defaultState();
  } catch {
    return defaultState();
  }
}

// Returns false if the browser refused to save.
export function saveState(state, storage = globalThis.localStorage) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function backupFilename(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `spanish-verbs-backup-${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}.json`;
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
