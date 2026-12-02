// Pure date functions: they take dates in and return numbers out.
// They never touch the page, so we can test them without a browser.

// Reminder: JavaScript months start at 0 (January = 0, April = 3).
export const EXAM_DATE = new Date(2027, 3, 9); // April 9, 2027
export const START_DATE = new Date(2026, 11, 1); // change to the install day

const MS_PER_DAY = 24 * 60 * 60 * 1000;

// Turn a date into a whole "day number", ignoring clock time.
// We read the LOCAL year/month/day, then measure it on the UTC calendar,
// which has no daylight-saving jumps, so every day is exactly 24h.
export function toDayNumber(date) {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / MS_PER_DAY;
}

// Calendar days from today until the exam. Never negative.
export function getDaysLeft(today, examDate) {
  return Math.max(0, toDayNumber(examDate) - toDayNumber(today));
}

// Percent of calendar days elapsed between start and exam (0 to 100).
export function getProgress(startDate, today, examDate) {
  const totalDays = toDayNumber(examDate) - toDayNumber(startDate);
  const daysDone = toDayNumber(today) - toDayNumber(startDate);
  const percent = (daysDone / totalDays) * 100;
  return Math.min(100, Math.max(0, percent)); // clamp, like np.clip
}
