# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Spanish Verb Trainer is a client-side single-page application for practicing Spanish verb conjugations. It's a simple gamified quiz that runs entirely in the browser with no backend.

## Technology Stack

- Static site, no build step: `index.html` + `css/styles.css` + vanilla ES modules in `js/`
- `localStorage` (single key `svt_v2`) for all progress; export/import backup in Settings
- `data/verbs.json`: generated verb data (74 verbs, 9 tenses), see `tools/build_verbs.py`
- Tests: Node 20 built-in runner (`npm test`), no dependencies

## Running the Application

```bash
./run.sh                      # serves on :8000 and opens the browser (macOS or Linux)
python3 -m http.server 8000   # then open http://localhost:8000/index.html
npm test
```

## Project Structure

```
index.html            shell: #app + tab bar, loads js/main.js
css/styles.css        "Mercado" design tokens and components
data/verbs.json       generated: { persons, tenses, verbs[] }
tools/build_verbs.py  generator (verbecc); VERBS list, OVERRIDES, NO_PROGRESSIVE
js/core/              pure logic, unit-tested
  answer.js           accent/case-insensitive answer check
  days.js             local day numbers
  srs.js              card ids "verb|tense|i", Leitner boxes [0,1,3,7,14,30,60]
  units.js            10 units, rounds (15/40/all verbs), completion at 80% box>=3
  session.js          builders for Hoy / drills / Mezcla + session runner + summary
  hard.js             "hard" detection (30 days, <70%, not 3-right-in-a-row) + practice
  streak.js           daily streak with freezes (1 per 7 days, max 2)
  torneo.js           El Torneo: 10 rivals (1 per unit), round rules (hit/miss), belts, map status
  store.js            state shape, load/save, export/import
  data.js             verbOf, formIds, shuffle
js/ui/dom.js          h() DOM builder (text only, never innerHTML)
js/ui/fx.js           confetti, cheers, synthesized sounds (state.settings.sound)
js/ui/arena.js        the fight above the question: SVG fighters, moves, queued animations
js/ui/screens/        welcome, hoy, session, summary, camino, mezcla, dificiles, settings
tests/                node --test suites for js/core and the data
docs/superpowers/     design spec and implementation plan
```

## Architecture

- `main.js` loads the data and state, then `app.go(screen, params)` renders one screen into `#app`.
  Screens are functions `(app, params) => HTMLElement`; they mutate `app.state` and call `app.save()`.
- Tabs: Hoy (daily), Torneo (screen `camino`: units as a tournament ladder), Mezcla (mixed quiz), Difíciles (hard items).
- Every session is a round against a rival (`createFight`); a rival is beaten for good when its unit is mastered. Settings via ⚙️ on Hoy.
- A card is one verb × tense × form index. Every answer in any mode updates the card's box and 30-day history.
- Never render user text with innerHTML; use `h()`.

## BMad Method Integration

This project uses BMad Method Module (BMM) for AI-driven development workflows. Slash commands are available for planning, architecture, story creation, and implementation workflows. See `_bmad/bmm/docs/quick-start.md` for workflow guidance.
