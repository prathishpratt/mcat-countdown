// Run with:  node quotes.test.js
import { readFileSync } from "node:fs";
import { isValidQuote, shuffledOrder, nextQuote, FALLBACK_QUOTES } from "./quotes.js";

let failures = 0;

function check(name, actual, expected) {
  const ok = actual === expected;
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}  (got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)})`);
}

// --- isValidQuote ---
check("Normal quote is valid", isValidQuote({ quote: "Keep going.", author: "Someone" }), true);
check("Too long is rejected", isValidQuote({ quote: "a".repeat(141), author: "X" }), false);
check("Empty text is rejected", isValidQuote({ quote: "   ", author: "X" }), false);
check("Blocked word is rejected", isValidQuote({ quote: "Work until you die.", author: "X" }), false);
check("'diet' is not 'die'", isValidQuote({ quote: "Sleep and diet matter.", author: "X" }), true);
check("Missing quote field", isValidQuote({ author: "X" }), false);
check("Author is a number", isValidQuote({ quote: "Hi", author: 42 }), false);
check("Entry is null", isValidQuote(null), false);

// --- shuffledOrder: every index exactly once ---
const order = shuffledOrder(10);
check("Shuffle keeps all 10 indexes", [...order].sort((a, b) => a - b).join(), "0,1,2,3,4,5,6,7,8,9");

// --- nextQuote: no repeats until the bag is empty ---
const list = ["a", "b", "c", "d", "e"].map((q) => ({ quote: q, author: "X" }));
let state = null;
const seen = [];
for (let i = 0; i < list.length; i++) {
  const r = nextQuote(list, state);
  seen.push(r.quote.quote);
  state = r.state;
}
check("5 loads show 5 different quotes", new Set(seen).size, 5);
check("6th load starts a new bag", nextQuote(list, state).state.pos, 1);
check("Corrupt saved state -> new bag", nextQuote(list, { order: "oops", pos: 2 }).state.pos, 1);
check("Bad index in saved order -> new bag", nextQuote(list, { order: [0, 1, 2, 3, 99], pos: 4 }).quote !== undefined, true);
check("List grew -> new bag", nextQuote(list, { order: [0, 1, 2], pos: 1 }).state.order.length, 5);

// --- quotes.json itself ---
const quotes = JSON.parse(readFileSync(new URL("./quotes.json", import.meta.url), "utf8"));
check("quotes.json has 100+ quotes", quotes.length >= 100, true);
check("Every quote in quotes.json is valid", quotes.every(isValidQuote), true);
check("No duplicate quotes", new Set(quotes.map((q) => q.quote)).size, quotes.length);
check("Fallbacks are valid", FALLBACK_QUOTES.every(isValidQuote), true);

console.log(failures === 0 ? "\nAll tests passed." : `\n${failures} test(s) failed.`);
