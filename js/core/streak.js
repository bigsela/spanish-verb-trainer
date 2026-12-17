const FREEZE_EVERY = 7;
const MAX_FREEZES = 2;

// Missed days between the last practice and today, or Infinity before the first practice.
const missedDays = (streak, today) => (streak.lastDay === null ? Infinity : today - streak.lastDay - 1);

// Called when a Hoy session is completed. Freezes cover missed days automatically.
export function recordDay(streak, today) {
  if (streak.lastDay === today) return streak;
  const missed = missedDays(streak, today);
  const alive = missed <= streak.freezes;
  // Freezes are spent on missed days; a gap longer than the freezes uses them all up.
  let freezes = alive ? streak.freezes - Math.max(missed, 0) : 0;
  const count = alive ? streak.count + 1 : 1;
  if (count % FREEZE_EVERY === 0) freezes = Math.min(MAX_FREEZES, freezes + 1);
  return { count, lastDay: today, freezes };
}

// The streak as shown on Hoy: still alive if today's practice can continue it.
export const displayStreak = (streak, today) => (missedDays(streak, today) <= streak.freezes ? streak.count : 0);
