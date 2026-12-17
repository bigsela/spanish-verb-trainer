export const DAY_MS = 86_400_000;

// The local calendar day as an integer, so "tomorrow" is simply +1.
export function dayNumber(date = new Date()) {
  return Math.floor((date.getTime() - date.getTimezoneOffset() * 60_000) / DAY_MS);
}
