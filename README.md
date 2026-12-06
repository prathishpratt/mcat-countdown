# MCAT Countdown

A calm desk countdown for the MCAT on **April 9, 2027**, shown full-screen on a Samsung tablet in landscape.

It shows the days left, a progress bar of calendar days elapsed, and a new uplifting quote on every refresh (from a hand-picked list in `quotes.json`). A faint American flag sits behind a lavender card with a small stethoscope. Nothing on the page moves, so it never distracts while studying.

Built with plain HTML, CSS and JavaScript. No framework, no backend.

**Live:** https://prathishpratt.github.io/mcat-countdown/

## Files

| File | What it does |
|---|---|
| `index.html` | Page structure |
| `style.css` | Colors, layout, flag watermark, small-screen and portrait rules |
| `dates.js` | Pure date math: days left, progress %, what the screen says |
| `quotes.js` | Quote checks, shuffle bag (no repeats until all are shown), loading `quotes.json` |
| `app.js` | Puts everything on the page, keeps the screen on, registers the service worker |
| `quotes.json` | The quote list. Edit it to add or remove quotes |
| `service-worker.js` | Saves a copy of every file so the app opens offline |
| `manifest.webmanifest`, `icons/` | Lets the page install as a full-screen app |
| `flag.svg`, `stethoscope.svg` | Decorative images |

## Run locally

```bash
python3 -m http.server 5500
# open http://localhost:5500
```

## Tests

```bash
node dates.test.js    # day counting, progress, exam-day text
node quotes.test.js   # quote checks, shuffle bag, quotes.json itself
```

## Install on the tablet

1. Open the live link in **Chrome** (or Samsung Internet) on the tablet.
2. Menu (⋮) → **Add to Home screen** → **Install**.
3. Open it from the home-screen icon. It runs full-screen in landscape, with no browser bar.
4. Keep the tablet plugged in. While the app is open, it asks the screen to stay on (Wake Lock API). Battery saver can block this.

After the first open, it also works offline. To update, close and reopen the app while online.

## Acceptance checks

| Check | Expected |
|---|---|
| Nov 23, 2026 | 137 days to go |
| Apr 8, 2027 | 1 day to go |
| Apr 9, 2027 | "Today is the day. You are ready." |
| Apr 10, 2027 and later | Exam-day message, never negative |
| Leave open past midnight | Number drops by one within a minute |
| Wake the tablet next day | Number is already updated |
| `quotes.json` fails to load | A built-in quote shows instead |
| Wi-Fi off, open from home screen | App opens from the saved copy |
| 1280×800, ~960×600, portrait | Everything fits, text is readable |

## Change the quotes

Edit `quotes.json`: one `{"quote": "...", "author": "..."}` per line, at most 140 characters, then run `node quotes.test.js`.

## Credits

- Base quote list hand-picked from [QuoteSlate](https://github.com/Musheer360/QuoteSlate), plus our own lines and medical quotes.
- Flag drawn from the official US flag proportions. Stethoscope and icon drawn for this project.
