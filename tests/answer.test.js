import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalize, isCorrect } from '../js/core/answer.js';
import { dayNumber } from '../js/core/days.js';

test('normalize strips accents, case and extra spaces', () => {
  assert.equal(normalize('  Estamos   COMIENDO '), 'estamos comiendo');
  assert.equal(normalize('Habló'), 'hablo');
  assert.equal(normalize(undefined), '');
});

test('isCorrect ignores accents and spacing but not letters', () => {
  assert.ok(isCorrect('Estamos  comiendo ', 'estamos comiendo'));
  assert.ok(isCorrect('hable', 'hablé'));
  assert.ok(isCorrect('mantén', 'mantén'));
  assert.ok(!isCorrect('hablo', 'hablas'));
  assert.ok(!isCorrect('', 'hablo'));
  assert.ok(!isCorrect('estamoscomiendo', 'estamos comiendo'));
});

test('dayNumber counts local calendar days', () => {
  const a = new Date(2026, 11, 17, 0, 5);
  const b = new Date(2026, 11, 17, 23, 55);
  const c = new Date(2026, 11, 18, 0, 1);
  assert.equal(dayNumber(a), dayNumber(b));
  assert.equal(dayNumber(c), dayNumber(a) + 1);
});
