// Answers are compared without accents, case or extra spaces: not every keyboard has accents.
export function normalize(s) {
  return (s ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function isCorrect(input, expected) {
  const a = normalize(input);
  return a !== '' && a === normalize(expected);
}
