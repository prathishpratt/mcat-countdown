// Run with:  node dates.test.js
// A tiny pytest-style runner: each check prints PASS or FAIL.
import { EXAM_DATE, START_DATE, getDaysLeft, getProgress, countdownText } from "./dates.js";

let failures = 0;

function check(name, actual, expected) {
  // Round to 2 decimals so 49.999999 and 50 count as equal.
  const ok = Math.round(actual * 100) === Math.round(expected * 100);
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}  (got ${actual}, expected ${expected})`);
}

// --- getDaysLeft ---
check("Nov 23 2026 -> 137 days", getDaysLeft(new Date(2026, 10, 23), EXAM_DATE), 137);
check("Dec 1 2026  -> 129 days", getDaysLeft(new Date(2026, 11, 1), EXAM_DATE), 129);
check("Apr 8 2027  -> 1 day", getDaysLeft(new Date(2027, 3, 8), EXAM_DATE), 1);
check("Apr 9 2027  -> 0 days", getDaysLeft(new Date(2027, 3, 9), EXAM_DATE), 0);
check("Apr 10 2027 -> 0 (never negative)", getDaysLeft(new Date(2027, 3, 10), EXAM_DATE), 0);
check("Late night counts as same day", getDaysLeft(new Date(2027, 3, 8, 23, 59), EXAM_DATE), 1);

// --- getProgress ---
check("Start date -> 0%", getProgress(START_DATE, new Date(2026, 11, 1), EXAM_DATE), 0);
check("Exam date  -> 100%", getProgress(START_DATE, new Date(2027, 3, 9), EXAM_DATE), 100);
check("Before start -> clamped to 0%", getProgress(START_DATE, new Date(2026, 10, 28), EXAM_DATE), 0);
check("After exam   -> clamped to 100%", getProgress(START_DATE, new Date(2027, 4, 1), EXAM_DATE), 100);

// --- countdownText: what the screen says ---
function checkText(name, actual, expected) {
  const ok = actual === expected;
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}  (got "${actual}", expected "${expected}")`);
}
checkText("Exam day shows a kind message", countdownText(0).number, "Today");
checkText("1 left says 'day', not 'days'", countdownText(1).label, "day to go");
checkText("129 left says 'days'", countdownText(129).label, "days to go");

console.log(failures === 0 ? "\nAll tests passed." : `\n${failures} test(s) failed.`);
