import { EXAM_DATE, START_DATE, getDaysLeft, getProgress, countdownText } from "./dates.js";
import { fetchQuoteList, nextQuote, FALLBACK_QUOTES } from "./quotes.js";

const STORAGE_KEY = "mcat-quote-bag"; // remembers which quotes were already shown

// ---------- Countdown ----------
function renderCountdown() {
  const today = new Date();
  const daysLeft = getDaysLeft(today, EXAM_DATE);
  const progress = getProgress(START_DATE, today, EXAM_DATE);

  const { number, label } = countdownText(daysLeft);
  document.getElementById("daysLeft").textContent = number;
  document.getElementById("daysLabel").textContent = label;

  document.getElementById("progressFill").style.width = `${progress}%`;
  document.getElementById("progressTrack").setAttribute("aria-valuenow", Math.round(progress)); // for screen readers
  document.getElementById("progressLabel").textContent =
    `${Math.round(progress)}% of the way there`;
}

// ---------- Quote ----------
function showQuote({ quote, author }) {
  // textContent, never innerHTML: quote text is shown as plain text, never run as HTML.
  document.getElementById("quoteText").textContent = quote;
  document.getElementById("quoteAuthor").textContent = `— ${author}`;
}

function readBag() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)); // null if nothing saved yet
  } catch (err) {
    console.warn("Saved quote order is unreadable, starting a new one.", err);
    return null;
  }
}

function saveBag(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); // storage only holds strings
  } catch {
    // Storage full or blocked: quotes may repeat sooner, nothing else breaks.
  }
}

// A new quote on every page load.
async function loadQuote() {
  let quotes;
  try {
    quotes = await fetchQuoteList();
  } catch (err) {
    console.warn("Using built-in quotes:", err.message);
    quotes = FALLBACK_QUOTES;
  }

  const { quote, state } = nextQuote(quotes, readBag());
  showQuote(quote);
  saveBag(state);
}

// ---------- Keep the screen on (Wake Lock API) ----------
// Works only while this page is visible, and only over HTTPS or localhost.
// The browser drops the lock when the page is hidden, so we ask again on return.
async function keepScreenOn() {
  if (!("wakeLock" in navigator)) return; // older browsers: the tablet's own sleep setting applies
  try {
    await navigator.wakeLock.request("screen");
  } catch (err) {
    console.warn("Could not keep the screen on:", err.message); // e.g. battery saver is on
  }
}

// ---------- Offline support ----------
function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  navigator.serviceWorker
    .register("./service-worker.js")
    .catch((err) => console.warn("Service worker failed:", err));
}

// ---------- Start ----------
renderCountdown();
loadQuote();
keepScreenOn();
registerServiceWorker();

setInterval(renderCountdown, 60 * 1000); // catches midnight while the tablet stays on
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") {
    renderCountdown(); // catches waking the tablet
    keepScreenOn();
  }
});
