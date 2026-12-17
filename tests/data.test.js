import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const data = JSON.parse(readFileSync(new URL('../data/verbs.json', import.meta.url)));
const old = JSON.parse(readFileSync(new URL('../questions.json', import.meta.url)));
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

// The old file had one wrong form: comer condicional ellos was "comían" (should be "comerían").
const OLD_ERRORS = { 'comer.condicional': { 4: 'comerían' } };

test('matches the old questions.json (except its known errors)', () => {
  for (const ov of old.verbs) {
    const v = verb(ov.infinitive);
    assert.ok(v, `missing ${ov.infinitive}`);
    for (const t of ['presente', 'preterito', 'imperfecto', 'futuro', 'condicional', 'perfecto']) {
      const expected = ov.conjugations[t].map((f, i) => OLD_ERRORS[`${ov.infinitive}.${t}`]?.[i] ?? f);
      assert.deepEqual(v.forms[t], expected, `${ov.infinitive}.${t}`);
    }
  }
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
