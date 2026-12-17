# Spanish Verb Trainer — Daily Practice Redesign

**Date:** 2026-12-17 · **Status:** Draft for approval · **Mockups:** `.superpowers/brainstorm/76543-1797500085/content/` (`visual-style.html` option A, `session-flow.html`, `mixed-mode.html`, `hard-ones.html`)

## 1. Intent

**Outcome the user wants:** "I open it every day for 10 minutes, I enjoy it, and I get better."

Today the app is a 10-question random quiz (random verb × tense × pronoun), with a name, difficulty buttons and a local leaderboard. It has no memory of what you got wrong, so it can't drive improvement over days. This redesign turns it into a daily practice tool. It stays a free, static, backend-free site, and all progress is kept in the browser.

## 2. Goals, non-goals, anti-goals

**Goals**
- A ~10 minute daily session that mixes reviews of what you're forgetting with a few new forms.
- A path of units for structure, plus free practice (Mezcla) for people who already know several tenses.
- The app remembers mistakes, and you can flag things as hard. A dedicated tab practices them.
- 60–80 of the most common verbs, ordered by frequency, Latin-American Spanish.
- A clean, warm, beautiful UI ("Mercado" style), mobile-first, that also works well on desktop.
- Free hosting on GitHub Pages (repo `github.com/bigsela/spanish-verb-trainer`).

**Non-goals**
- No *vosotros* forms anywhere (the user learns Latin-American Spanish).
- No accounts, backend, sync or analytics.
- No audio or speech recognition.
- No negative imperative, compound subjunctives or other tenses beyond the 10 units below.

**Anti-goals (failure even if it "works")**
- It feels like a chore or a wall of flashcards instead of a game.
- It punishes missing a day so hard that the user quits.
- It marks answers wrong because the user's keyboard has no accents.
- It loses the user's progress.

## 3. Constraints

- Static files only. No server, no build step required to run, and it must work from GitHub Pages and `python3 -m http.server`.
- Progress lives in `localStorage`.
- Answer checking ignores accents and case, and trims and collapses spaces. Feedback always shows the correct, accented form. This is the existing `normalizeString` behavior, kept.
- Pronouns (5): yo, tú, él/ella/usted, nosotros, ellos/ellas/ustedes.

## 4. Approaches considered

1. **Daily review deck (Anki-style):** spaced repetition only. The most efficient for memory, but it feels like flashcards.
2. **Level path (Duolingo-style):** units in order with stars. Feels like a game, but it doesn't adapt to weak spots, and older material fades.
3. **Hybrid (chosen):** the path decides what's *new*, spaced repetition decides what comes *back*, and Mezcla and Difíciles give free and targeted practice. **The user picked this.** It keeps the fun of a path and streak, and still gets the improvement that spaced repetition brings.

Research basis: conjugation apps (Verb Dojo, Verbos, Ella Verbs, ConjuGato) all use spaced repetition. The most frequent Spanish verbs are mostly irregular. Duolingo reports that streaks drive daily return, and that forgiving streaks (freezes) work better than rigid ones.

## 5. What the user decided

- **Approach:** the hybrid.
- **Visual style:** "Mercado": cream `#FFF7EC` background, terracotta CTA `#E2572C`, marigold `#F4B63F`, green `#2F9E7A`, dark brown text `#3B2416`. Rounded cards and chunky buttons with a bottom shadow. See `visual-style.html`, option A.
- **Navigation:** four bottom tabs: **Hoy** (today) · **Camino** (path) · **Mezcla** (mixed) · **Difíciles** (hard ones).
- **Verbs:** 60–80 common verbs, ordered by frequency.
- **No vosotros. Accents optional.**
- **Mezcla:** choose tenses (multi-select), a verb pool (Top 25 / Top 50 / All) and a length (10 / 20 / 30). The summary shows a score per tense and a "Work on this" list of weak tenses, with the missed verbs and a **Practice ▸** link for each.
- **Difíciles:** mistakes are tracked automatically per verb, per tense and per verb+tense pair. The user can 🚩 flag a verb (from any question) or a tense (from the tab). Three practice buttons: **Pairs** (worst verb+tense pairs; this is what the user meant by "both"), **Verbs** and **Tenses**.

## 6. Design

### 6.1 Units (Camino)

| # | Unit | Forms asked |
|---|------|-------------|
| 1 | Presente · regular verbs | 5 pronouns |
| 2 | Presente · big irregulars (ser, estar, ir, tener, hacer, decir…) | 5 |
| 3 | Presente · stem-changers & yo-go (quiero, puedo, pido, salgo) | 5 |
| 4 | Pretérito (regular + irregular) | 5 |
| 5 | Imperfecto | 5 |
| 6 | Estar + gerundio (estoy comiendo) | 5 (answer is the full phrase, e.g. "estamos comiendo") |
| 7 | Futuro & condicional | 5 each |
| 8 | Pretérito perfecto (he comido) | 5 |
| 9 | Imperativo afirmativo | tú, usted, ustedes only |
| 10 | Presente de subjuntivo | 5 |

Each unit covers a tense, or a slice of the present tense, and introduces verbs in frequency order. Units 1–3 filter the present tense by verb group (regular / irregular / stem-change).

**Rounds (the user decided: a quick tour first).** A unit is a tense filter plus a verb tier.
- **Round 1:** every unit uses only the top 15 verbs by frequency that fit it. For units 1–3, that means the top 15 within that unit's verb group.
- **Round 2:** adds verbs 16–40.
- **Round 3:** adds verbs 41–72.

Camino shows the current round. When every unit of a round is complete, the next round starts at unit 1 with the new verbs. At ~8 new forms a day, one unit takes about 10 days, and round 1 takes about 3 months. Mezcla and the Difíciles tab always use the full verb list, whatever the round.

**No unit is locked.** The path highlights a *recommended next* unit, which is the first one not yet complete. A unit is **complete** when ≥80% of its cards have reached box 3 or higher (see 6.3). The user can open any unit to drill it (a 20-card session of that unit, missed and weak cards first).

### 6.2 Data

`questions.json` is replaced by a verb data file with, per verb: `infinitive`, `english`, `rank` (frequency order), `group` (`regular` / `irregular` / `stem`), and conjugations for every tense above (5 forms each; imperativo 3; gerundio as a single form from which the progressive is built with *estar* in the present). Every per-tense list must follow the same pronoun order. The file also keeps per-tense metadata: an English name, a one-line "when to use" note, and signal words (e.g. *ayer, la semana pasada*). Optionally, a short note on a verb+tense pattern can be added for common traps (e.g. "ir & ser share the pretérito"); it's shown on the miss screen when present.

**Correctness matters more than anything else in the data:** a wrong form teaches a mistake. The builder generates the data however they like (a conjugation library, or rules plus irregular overrides). It must then pass an automated consistency check (every verb has every tense and the right number of forms) and a manual spot-check of all irregular verbs against a reliable reference.

### 6.3 Learning engine

- **Card** = verb × tense × pronoun (the progressive, imperative and subjunctive are their own "tenses").
- **Leitner boxes** with review intervals: box 0 = again this session, 1 = 1 day, 2 = 3 days, 3 = 7 days, 4 = 14 days, 5 = 30 days, 6 = 60 days. Correct → move up one box. Wrong → back to box 1, and the card is re-asked later in the same session.
- **Hoy session** ≈ 25 cards: first the due review cards (most overdue first, up to ~18), then new cards from the recommended unit to fill the rest. Cards are introduced in verb-frequency order, all pronouns of a verb+tense before moving on. Cards missed in the session are re-queued ~5 cards later. When nothing is due, the session is all new cards; when everything is mastered, it's the least-recently-seen cards.
- **Review backlog (builder's call, confirmed in conversation):** reviews always come first. The number of new cards shrinks as reviews pile up: ~8 new when ≤15 are due, 3 new when 16–30 are due, 0 new when more than 30 are due. Due cards beyond the session size simply wait for tomorrow, most overdue first. Ten minutes stays ten minutes.
- **Running out of new cards:** when the recommended unit has no new cards left but isn't complete yet, new cards come from the next unit in the path. Its reviews keep running until it's complete.
- **Mezcla, unit drills and Difíciles practice also update cards (builder's call, confirmed in conversation):**
  - Never-seen card, correct answer → it enters the system at box 3 ("already known"). This is how someone who knows a tense skips ahead; it counts toward unit completion, but not as "new forms learned".
  - Never-seen card, wrong answer → box 1.
  - Card already in the system, wrong answer → box 1.
  - Card already in the system, correct answer → it moves up a box only if it's due; otherwise its box is unchanged. So cramming doesn't skip the spacing.
  - A miss in any mode therefore shows up in a later Hoy.
- **Mistake tracking:** keep a per-card attempt history (timestamp + correct?), trimmed to the last 30 days, plus each card's box. "Hard" is **computed** from that history every time, never stored as a flag. A group (one verb+tense pair, one verb across all tenses, or one tense across all verbs) is *hard* when **both** are true:
  1. Its accuracy over the last 30 days is below 70%, over at least 3 attempts.
  2. Its 3 most recent attempts, on any card in that group, are not all correct.

  So 3 correct answers in a row clears it right away. One later miss can make it hard again, if its 30-day accuracy is still below 70%. User 🚩 flags are stored separately, and stay until the user removes them.

### 6.4 Screens & flow (see mockups)

- **First visit:** ask for a name (optional), then land on Hoy.
- **Hoy:** greeting, streak, "Today's practice · ~10 min" card (N to review · M new) with **Empezar**, current-unit progress, this week's practice days.
- **Question:** tense chip, new/review chip, verb plus English meaning, pronoun with a blank, the tense's "when to use" line, a text input, and **Comprobar** (Enter also submits). A 🚩 button flags the verb. The progress bar shows the current card / total, plus the session streak.
- **Correct:** a short positive feedback (green, with points); Enter goes to the next card.
- **Miss:** "You wrote X · Answer: **Y**", the optional pattern note, and the full 5-row table for that verb+tense with the asked row highlighted. **Seguir** continues.
- **Session summary:** streak (+1 for the day), % correct, new forms learned, points, "Getting stronger" and "Needs work" lists. Offers **Back to Hoy** and **10 bonus cards**.
- **Camino:** a list of units with status (done / recommended / in progress / new) and progress bars; tap one to drill it.
- **Mezcla:** setup → quiz (same question and miss screens) → summary with the per-tense score and "Work on this" links. Each link opens a drill of that tense with the missed verbs first.
- **Difíciles:** "Worst pairs", "Hard verbs" and "Hard tenses" lists with accuracy, and 🚩 toggles for tenses (and verbs). Pairs / Verbs / Tenses practice buttons start 20-card sessions. Shows a friendly empty state when nothing is hard yet.

### 6.5 Gamification

- **Daily streak:** +1 the first time a Hoy session is completed on a calendar day (local time). The user earns a **streak freeze** for every 7-day streak, holds at most 2, and one is used automatically when a day is missed.
- **Points:** kept, with the current formula style (base per correct answer plus a bonus for the in-session streak). Shown per session and as a lifetime total.
- **Personal records:** longest streak, best session accuracy, total forms mastered (box ≥ 4).
- **Removed:** the Easy/Medium/Hard/Expert buttons (replaced by Mezcla's tense picker) and the local leaderboard (on one person's browser it only lists themselves; personal records replace it).

### 6.6 Storage & safety

- One versioned `localStorage` object (e.g. key `svt_v2`) holding profile, cards, stats, flags, streak and records. Old `svt_*` keys from the MVP are ignored (there's no real history worth migrating).
- **Backup:** "Export progress" downloads a JSON file and "Import progress" restores it, from a small settings panel. This is cheap protection against cleared browser storage, which would kill a long streak.
- Render all user text (the name) with `textContent`, never `innerHTML`. This fixes the existing injection bug in the leaderboard.

### 6.7 Housekeeping

- Fix `run.sh` (it opens the non-existent `the_spanish_game.html`; make it open `index.html`, using `open` on macOS or `xdg-open` on Linux).
- Add `.superpowers/` to `.gitignore`.
- Update `CLAUDE.md` to describe the new structure.
- Add a short README section on enabling GitHub Pages.

## 7. Left to the builder

- **File structure.** The Tailwind Play CDN isn't meant for production. Prefer hand-written CSS with the Mercado tokens. Splitting JS into a few plain ES modules (no build step) is fine and lets the learning engine be tested.
- **How the verb data is generated**, subject to the correctness rule in 6.2.
- **The exact 60–80 verb list**, chosen from published frequency lists, keeping the current 25 verbs.
- **Exact point values, animations, micro-copy and the summary emoji.**
- **Tests:** at minimum, automated tests for answer normalization, the Leitner scheduler, session building, hard-item detection, streak/freeze logic and data consistency (Node's built-in test runner is enough). Plus a manual browser check of every screen at phone and desktop widths.
