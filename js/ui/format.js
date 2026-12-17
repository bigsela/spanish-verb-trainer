// Labels shared by several screens.
const IMPERATIVE_LABELS = { 2: 'usted', 4: 'ustedes' };

export function personLabel(data, tense, i) {
  const person = data.tenses[tense].persons[i];
  if (tense === 'imperativo') return IMPERATIVE_LABELS[person] ?? data.persons[person];
  return tense === 'subjuntivo' ? `que ${data.persons[person]}` : data.persons[person];
}

export const tenseName = (data, tense) => data.tenses[tense].name;

export const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
