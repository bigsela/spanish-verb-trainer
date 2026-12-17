import { readFileSync } from 'node:fs';

export const data = JSON.parse(readFileSync(new URL('../data/verbs.json', import.meta.url)));

export function fakeStorage(initial = {}) {
  const items = { ...initial };
  return { getItem: (k) => items[k] ?? null, setItem: (k, v) => { items[k] = String(v); }, items };
}
