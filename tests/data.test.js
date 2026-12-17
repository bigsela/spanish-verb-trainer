import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const data = JSON.parse(readFileSync(new URL('../data/verbs.json', import.meta.url)));
const TENSES = ['presente', 'preterito', 'imperfecto', 'progresivo', 'futuro', 'condicional', 'perfecto', 'imperativo', 'subjuntivo'];
const NO_PROGRESSIVE = ['estar', 'poder', 'saber', 'querer', 'parecer', 'deber'];
const verb = (inf) => data.verbs.find((v) => v.infinitive === inf);

test('tense metadata', () => {
  assert.deepEqual(Object.keys(data.tenses), TENSES);
  for (const t of TENSES) {
    const m = data.tenses[t];
    for (const k of ['name', 'english', 'when']) assert.ok(m[k], `${t}.${k}`);
    assert.ok(m.signals.length > 0, `${t}.signals`);
    assert.ok(m.persons.every((i) => i >= 0 && i < data.persons.length));
  }
  assert.equal(data.persons.length, 5);
});

test('every verb has every tense with the right length', () => {
  assert.ok(data.verbs.length >= 60 && data.verbs.length <= 80, `count ${data.verbs.length}`);
  for (const v of data.verbs) {
    assert.ok(v.english, v.infinitive);
    for (const t of TENSES) {
      if (t === 'progresivo' && NO_PROGRESSIVE.includes(v.infinitive)) {
        assert.equal(v.forms[t], undefined, `${v.infinitive} should have no progresivo`);
        continue;
      }
      const forms = v.forms[t];
      assert.equal(forms?.length, data.tenses[t].persons.length, `${v.infinitive}.${t}`);
      for (const f of forms) assert.ok(typeof f === 'string' && f.trim() && !/vosotros|^(yo|tú|él|que) /.test(f), `${v.infinitive}.${t}: ${f}`);
    }
  }
});

test('ranks are unique 1..N and groups are valid', () => {
  const ranks = data.verbs.map((v) => v.rank).sort((a, b) => a - b);
  assert.deepEqual(ranks, data.verbs.map((_, i) => i + 1));
  for (const v of data.verbs) assert.ok(['regular', 'irregular', 'stem'].includes(v.group), v.infinitive);
});

test('irregular spot checks', () => {
  const checks = [
    ['ir', 'preterito', 4, 'fueron'], ['ser', 'imperfecto', 0, 'era'], ['tener', 'imperativo', 0, 'ten'],
    ['hacer', 'imperativo', 0, 'haz'], ['decir', 'subjuntivo', 0, 'diga'], ['ir', 'progresivo', 0, 'estoy yendo'],
    ['dormir', 'progresivo', 3, 'estamos durmiendo'], ['leer', 'progresivo', 0, 'estoy leyendo'],
    ['ver', 'perfecto', 0, 'he visto'], ['mantener', 'imperativo', 0, 'mantén'], ['ir', 'subjuntivo', 3, 'vayamos'],
  ];
  for (const [inf, t, i, want] of checks) assert.equal(verb(inf).forms[t][i], want, `${inf}.${t}[${i}]`);
});

test('fix: the progressive hint says to answer with estar', () => {
  assert.match(data.tenses.progresivo.when, /estar/);
});

test('every form has an English meaning', () => {
  for (const v of data.verbs) {
    for (const [t, forms] of Object.entries(v.forms)) {
      assert.equal(v.meanings?.[t]?.length, forms.length, `${v.infinitive}.${t}`);
      for (const m of v.meanings[t]) assert.ok(typeof m === 'string' && m.trim(), `${v.infinitive}.${t}`);
    }
  }
});

test('English meaning spot checks', () => {
  const checks = [
    ['llegar', 'presente', 3, 'we arrive'], ['llegar', 'progresivo', 3, 'we are arriving'],
    ['ser', 'preterito', 0, 'I was'], ['estar', 'presente', 4, 'they are'], ['ser', 'imperfecto', 3, 'we were'],
    ['ir', 'progresivo', 3, 'we are going'], ['poder', 'futuro', 0, 'I will be able to'],
    ['tener', 'perfecto', 2, 'he/she has had'], ['venir', 'imperativo', 0, 'come!'],
    ['hablar', 'subjuntivo', 1, '(that) you speak'], ['comer', 'imperfecto', 0, 'I used to eat'],
    ['buscar', 'presente', 2, 'he/she looks for'], ['hablar', 'preterito', 0, 'I spoke'], ['hablar', 'perfecto', 3, 'we have spoken'], ['conocer', 'progresivo', 3, 'we are getting to know'], ['salir', 'preterito', 4, 'they went out'],
    ['estudiar', 'presente', 2, 'he/she studies'], ['ir', 'presente', 2, 'he/she goes'],
    ['hacer', 'condicional', 1, 'you would do'], ['deber', 'presente', 0, 'I have to'],
    ['poner', 'progresivo', 1, 'you are putting'], ['escribir', 'perfecto', 0, 'I have written'],
    ['tener', 'presente', 2, 'he/she has'], ['dormir', 'preterito', 2, 'he/she slept'],
  ];
  for (const [inf, t, i, want] of checks) assert.equal(verb(inf).meanings[t][i], want, `${inf}.${t}[${i}]`);
});
