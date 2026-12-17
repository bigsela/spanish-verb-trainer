import { cardId, KNOWN_BOX } from './srs.js';

export const UNITS = [
  { id: 'u1', title: 'Presente', subtitle: 'Regular verbs', tenses: ['presente'], group: 'regular' },
  { id: 'u2', title: 'Presente', subtitle: 'The big irregulars: ser, estar, ir, tener…', tenses: ['presente'], group: 'irregular' },
  { id: 'u3', title: 'Presente', subtitle: 'Stem-changers: quiero, puedo, pido, salgo', tenses: ['presente'], group: 'stem' },
  { id: 'u4', title: 'Pretérito', subtitle: 'What happened: hablé, fui, tuve', tenses: ['preterito'] },
  { id: 'u5', title: 'Imperfecto', subtitle: 'Used to / was doing: hablaba, era', tenses: ['imperfecto'] },
  { id: 'u6', title: 'Estar + gerundio', subtitle: 'Right now: estoy comiendo', tenses: ['progresivo'] },
  { id: 'u7', title: 'Futuro y condicional', subtitle: 'Will & would: hablaré, hablaría', tenses: ['futuro', 'condicional'] },
  { id: 'u8', title: 'Pretérito perfecto', subtitle: 'Have done: he comido', tenses: ['perfecto'] },
  { id: 'u9', title: 'Imperativo', subtitle: 'Commands: ¡ven!, ¡haga!, ¡vengan!', tenses: ['imperativo'] },
  { id: 'u10', title: 'Subjuntivo', subtitle: 'Wishes & doubts: quiero que vengas', tenses: ['subjuntivo'] },
];

// Round r covers the top TIERS[r-1] verbs of each unit.
export const TIERS = [15, 40, Infinity];
const COMPLETE_AT = 0.8;

export function unitVerbs(data, unit, round) {
  return data.verbs
    .filter((v) => (!unit.group || v.group === unit.group) && unit.tenses.every((t) => v.forms[t]))
    .sort((a, b) => a.rank - b.rank)
    .slice(0, TIERS[round - 1]);
}

// Introduction order: verb by verb, then tense, then person.
export function unitCards(data, unit, round) {
  return unitVerbs(data, unit, round).flatMap((v) =>
    unit.tenses.flatMap((t) => v.forms[t].map((_, i) => cardId(v.infinitive, t, i))));
}

export function unitProgress(data, state, unit, round) {
  const ids = unitCards(data, unit, round);
  if (!ids.length) return 0;
  return ids.filter((id) => (state.cards[id]?.box ?? 0) >= KNOWN_BOX).length / ids.length;
}

export const isUnitComplete = (data, state, unit, round) => unitProgress(data, state, unit, round) >= COMPLETE_AT;

// The first incomplete unit of the lowest round that has one.
export function recommendedUnit(data, state) {
  for (let round = 1; round <= TIERS.length; round++) {
    const unit = UNITS.find((u) => !isUnitComplete(data, state, u, round));
    if (unit) return { unit, round };
  }
  return { unit: UNITS[UNITS.length - 1], round: TIERS.length };
}

export const currentRound = (data, state) => recommendedUnit(data, state).round;
