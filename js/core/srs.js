import { DAY_MS } from './days.js';

// Leitner boxes: days until the next review, by box.
export const INTERVALS = [0, 1, 3, 7, 14, 30, 60];
const MAX_BOX = INTERVALS.length - 1;
export const KNOWN_BOX = 3;
const HISTORY_DAYS = 30;

export const cardId = (verb, tense, i) => `${verb}|${tense}|${i}`;

export function parseCardId(id) {
  const [verb, tense, i] = id.split('|');
  return { verb, tense, i: Number(i) };
}

export const isDue = (card, today) => card.due <= today;

// mode: 'learn' (introduced in Hoy), 'review' (due in Hoy) or 'practice' (Mezcla, drills, Difíciles).
export function applyAnswer(card, correct, today, now, mode) {
  const history = [...(card?.history ?? []), [now, correct ? 1 : 0]]
    .filter(([t]) => t >= now - HISTORY_DAYS * DAY_MS);

  // Right answer on a card that isn't due yet: cramming doesn't skip the spacing.
  if (card && correct && !isDue(card, today)) return { ...card, history };

  let box;
  if (!card) box = mode === 'learn' || !correct ? 1 : KNOWN_BOX;
  else box = correct ? Math.min(card.box + 1, MAX_BOX) : 1;
  return { box, due: today + INTERVALS[box], history };
}
