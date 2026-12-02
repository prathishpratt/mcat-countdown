// Display code: reads the date math from dates.js and puts it on the page.
// All calculations live in dates.js; this file only touches the DOM.
import { EXAM_DATE, START_DATE, getDaysLeft, getProgress } from "./dates.js";

function render() {
  const today = new Date();
  const daysLeft = getDaysLeft(today, EXAM_DATE);
  const progress = getProgress(START_DATE, today, EXAM_DATE);

  document.getElementById("daysLeft").textContent = daysLeft;
  document.getElementById("progressFill").style.width = `${progress}%`;
  document.getElementById("progressLabel").textContent =
    `${Math.round(progress)}% of the way there`;
}

render();
