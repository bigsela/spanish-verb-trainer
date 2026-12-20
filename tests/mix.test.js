import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mix } from '../js/core/data.js';

const item = (verb, i) => ({ id: `${verb}|presente|${i}`, mode: 'learn' });
const verbOf = (it) => it.id.split('|')[0];
const seeded = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

test('mix keeps every item exactly once', () => {
  const items = ['ser', 'ir', 'dar', 'ver'].flatMap((v) => [0, 1, 2, 3, 4].map((i) => item(v, i)));
  const out = mix(items, seeded(7));
  assert.deepEqual(out.map((x) => x.id).sort(), items.map((x) => x.id).sort());
});

test('mix never puts the same verb twice in a row when it can avoid it', () => {
  // 5 forms each of 5 verbs, given in blocks: ser,ser,ser,ser,ser,ir,ir,...
  const items = ['ser', 'ir', 'dar', 'ver', 'comer'].flatMap((v) => [0, 1, 2, 3, 4].map((i) => item(v, i)));
  for (let seed = 1; seed < 30; seed++) {
    const verbs = mix(items, seeded(seed)).map(verbOf);
    for (let k = 1; k < verbs.length; k++) assert.notEqual(verbs[k], verbs[k - 1], `seed ${seed} at ${k}`);
  }
});

test('mix keeps a gap of 3 between repeats of a verb when there are enough verbs', () => {
  const items = ['ser', 'ir', 'dar', 'ver', 'comer', 'vivir'].flatMap((v) => [0, 1, 2].map((i) => item(v, i)));
  for (let seed = 1; seed < 30; seed++) {
    const verbs = mix(items, seeded(seed)).map(verbOf);
    for (let k = 0; k < verbs.length; k++) {
      assert.ok(!verbs.slice(Math.max(0, k - 2), k).includes(verbs[k]), `seed ${seed}: ${verbs.join(',')}`);
    }
  }
});

test('mix with one verb only still returns all of it', () => {
  const items = [0, 1, 2].map((i) => item('ser', i));
  assert.equal(mix(items, seeded(3)).length, 3);
});

test('mix actually changes the order', () => {
  const items = ['ser', 'ir', 'dar', 'ver'].flatMap((v) => [0, 1, 2].map((i) => item(v, i)));
  assert.notDeepEqual(mix(items, seeded(11)).map((x) => x.id), items.map((x) => x.id));
});
