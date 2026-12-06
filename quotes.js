// Quote logic. Pure functions first (tested in quotes.test.js),
// then the one function that does a network request.

// Hand-picked uplifting quotes, served from our own site (no CORS, no rate limit).
export const QUOTES_URL = "./quotes.json";

export const MAX_LENGTH = 140;

// A safety net in case someone adds a gloomy quote to quotes.json later.
const BLOCKED_WORDS = ["death", "die", "dead", "dying", "kill", "suicide", "hate", "war"];

// Used only if quotes.json cannot be loaded.
export const FALLBACK_QUOTES = [
  { quote: "Small steps every day add up to big results.", author: "Daily reminder" },
  { quote: "You do not have to be perfect today. You only have to show up.", author: "Daily reminder" },
  { quote: "Every page you review is a patient you will help one day.", author: "Daily reminder" },
  { quote: "Progress is quiet. Keep going anyway.", author: "Daily reminder" },
  { quote: "Hard questions today mean easier ones on test day.", author: "Daily reminder" },
  { quote: "Rest is part of the plan, not a break from it.", author: "Daily reminder" },
  { quote: "One more passage. One more set. One more day closer.", author: "Daily reminder" },
  { quote: "You chose this path for a reason. Trust that reason today.", author: "Daily reminder" },
  { quote: "Mistakes in practice are lessons you will not repeat.", author: "Daily reminder" },
  { quote: "Consistency beats intensity. Just do today's part.", author: "Daily reminder" },
  { quote: "Future doctors are built one ordinary study day at a time.", author: "Daily reminder" },
  { quote: "Breathe. You know more than you did yesterday.", author: "Daily reminder" },
];

// Is this entry safe and suitable to show?
export function isValidQuote(data) {
  if (!data || typeof data !== "object") return false; // null, a string, a number...
  const text = data.quote;
  if (typeof text !== "string" || typeof data.author !== "string") return false;

  const trimmed = text.trim();
  if (trimmed.length === 0 || trimmed.length > MAX_LENGTH) return false;

  const lower = trimmed.toLowerCase();
  return !BLOCKED_WORDS.some((word) => new RegExp(`\\b${word}\\b`).test(lower));
}

// [0, 1, ..., n-1] in random order (Fisher–Yates shuffle, like np.random.permutation).
export function shuffledOrder(n, random = Math.random) {
  const order = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

// "Shuffle bag": walk through a shuffled order, so no quote repeats
// until every quote has been shown once. Then shuffle again.
// state = { order: [...indexes], pos: next position } or null on first run.
export function nextQuote(quotes, state, random = Math.random) {
  const usable =
    state &&
    Array.isArray(state.order) &&
    state.order.length === quotes.length && // list changed? start a new bag
    Number.isInteger(state.pos) &&
    state.pos >= 0 &&
    state.pos < quotes.length &&
    state.order.every((i) => Number.isInteger(i) && i >= 0 && i < quotes.length); // no garbage indexes

  const order = usable ? state.order : shuffledOrder(quotes.length, random);
  const pos = usable ? state.pos : 0;

  return { quote: quotes[order[pos]], state: { order, pos: pos + 1 } };
}

// The only network code. Throws on any problem; the caller decides what to show.
export async function fetchQuoteList() {
  const res = await fetch(QUOTES_URL, { signal: AbortSignal.timeout(5000) }); // give up after 5 s
  if (!res.ok) throw new Error(`quotes.json returned HTTP ${res.status}`);

  const data = await res.json(); // like json.loads(response.text)
  if (!Array.isArray(data)) throw new Error("quotes.json is not a list");

  const quotes = data.filter(isValidQuote);
  if (quotes.length === 0) throw new Error("quotes.json has no usable quotes");
  return quotes;
}
