# Daily Practice Redesign — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the 10-question random quiz into a daily-practice app (Hoy / Camino / Mezcla / Difíciles) with spaced repetition, ~74 frequency-ordered verbs, and the "Mercado" look. It stays a static, backend-free site.

**Architecture:** Plain static files, no build step. `index.html` loads `js/main.js` as an ES module. Pure logic lives in `js/core/*.js` and is unit-tested with Node's built-in test runner. Screens live in `js/ui/*.js` and build DOM with a tiny `h()` helper that only ever sets text through `textContent`. Verb data is generated once by `tools/build_verbs.py` (using the `verbecc` library) into `data/verbs.json`, and that file is committed.

**Tech Stack:** HTML, hand-written CSS, vanilla ES modules, `localStorage`, Node 20 `node --test`, and Python 3 + `verbecc` for data generation only (in a throwaway venv, not a project dependency).

**Spec:** `docs/superpowers/specs/2026-12-17-daily-practice-redesign-design.md`

## Global Constraints

- No backend, no build step. It must run from GitHub Pages and from `python3 -m http.server`.
- No *vosotros* anywhere. The 5 persons are `yo, tú, él/ella/usted, nosotros, ellos/ellas/ustedes`; imperativo uses `tú, usted, ustedes`.
- Answer check ignores accents, case and spacing; feedback always shows the accented form.
- Mercado tokens: bg `#FFF7EC`, CTA `#E2572C` (shadow `#A83C1B`), marigold `#F4B63F`, green `#2F9E7A`, text `#3B2416`, card border/shadow `#F1DEC8`, muted `#F3E7D9`.
- Leitner intervals by box: `[0, 1, 3, 7, 14, 30, 60]` days.
- Hoy ≈ 25 cards: ≤18 due reviews. New cards: 8 when ≤15 are due, 3 when 16–30 are due, 0 when >30 are due.
- Rounds: verb tiers `[15, 40, Infinity]`. A unit is complete at ≥80% of its cards at box ≥3.
- Hard: last 30 days, ≥3 attempts, accuracy <70%, AND the last 3 attempts are not all correct.
- Streak: +1 per day on which a Hoy session is completed. One freeze is earned per 7-day streak, max 2. Freezes are used automatically to cover missed days.
- Storage: a single `localStorage` key, `svt_v2`. User text goes into the page only through `textContent`.

## Review Focus

1. **First visit with empty storage, or corrupted / old JSON in `svt_v2`** → the app starts fresh and doesn't crash. (`store.test.js`: `loadState handles garbage`.)
2. **Importing a backup file that isn't ours** (e.g. a random JSON file) → it's rejected with a message, and current progress is left untouched. (`store.test.js`: `importState rejects foreign json`.)
3. **Answers with extra spaces, capitals, or the progressive's two words** ("Estamos  comiendo ") → counted as correct. (`answer.test.js`.)
4. **Opening the app after several days away** → the streak uses freezes or resets correctly, and the review backlog is capped so the session stays ~25 cards. (`streak.test.js`, `session.test.js`: `hoy caps backlog`.)
5. **A brand-new user opening Difíciles or Camino** (no history) → empty states, no NaN. (`hard.test.js`: `no history -> empty`; `units.test.js`: `progress of empty state is 0`.)

---

## File Structure

```
index.html              shell: <main id="app">, bottom tab bar, loads css + js/main.js
css/styles.css          Mercado tokens + components
data/verbs.json         generated: { persons, tenses, verbs }
tools/build_verbs.py    generator (dev only), verb list + glosses + groups
package.json            {"type":"module","scripts":{"test":"node --test tests/"}}
js/core/answer.js       normalize / isCorrect
js/core/days.js         local day numbers
js/core/srs.js          card ids, Leitner box updates
js/core/units.js        UNITS, rounds, unit cards, completion, recommendation
js/core/store.js        default state, load/save, export/import
js/core/session.js      building card lists for each mode + the session runner + points
js/core/hard.js         hard-group detection, practice card picking
js/core/streak.js       daily streak + freezes
js/ui/dom.js            h() helper, mount(), toast
js/ui/screens/*.js      hoy, session, summary, camino, mezcla, dificiles, settings, welcome
js/main.js              load data + state, router, tab bar
tests/*.test.js         node tests for js/core and data
```

Old `questions.json` and the inline script in `index.html` are removed in Task 6.

## Data shape (`data/verbs.json`)

```json
{
  "persons": ["yo","tú","él/ella/usted","nosotros","ellos/ellas/ustedes"],
  "tenses": {
    "presente": {"name":"Presente","english":"Present","when":"…","signals":["hoy","siempre"],"persons":[0,1,2,3,4]},
    "imperativo": {"name":"Imperativo","persons":[1,2,4], "…":"…"}
  },
  "verbs": [{"infinitive":"ser","english":"to be (permanent)","rank":1,"group":"irregular",
             "forms":{"presente":["soy","eres","es","somos","son"], "imperativo":["sé","sea","sean"], "…":[]},
             "notes":{"preterito":"ser & ir share the pretérito"}}]
}
```

Tense ids, in order: `presente, preterito, imperfecto, progresivo, futuro, condicional, perfecto, imperativo, subjuntivo`. `forms[t]` has one entry per `tenses[t].persons` entry, in that order. `progresivo` is stored fully built (`"estoy comiendo"`). A tense's `persons` lists indexes into the top-level `persons`.

---

### Task 1: Verb data

**Files:**
- Create: `tools/build_verbs.py`, `data/verbs.json`, `package.json`, `tests/data.test.js`

**Interfaces:**
- Produces: `data/verbs.json` in the shape above, with 70–75 verbs. Every one of the current 25 verbs in `questions.json` is included.

- [ ] **Step 1: Write `tests/data.test.js`** (loads JSON with `fs.readFileSync`)
  - `every verb has every tense with the right length`: for each verb and each tense id, `forms[t].length === tenses[t].persons.length`, and each form is a non-empty string with no "vosotros".
  - `ranks are unique 1..N and groups are valid`: `group ∈ {regular, irregular, stem}`.
  - `matches the old questions.json`: for each verb in `questions.json`, for `presente, preterito, imperfecto, futuro, condicional, perfecto`, the forms are equal.
  - `irregular spot checks`: `ir.preterito[4]==='fueron'`, `ser.imperfecto[0]==='era'`, `tener.imperativo[0]==='ten'`, `hacer.imperativo[0]==='haz'`, `decir.subjuntivo[0]==='diga'`, `poder.progresivo[0]==='estoy pudiendo'`, `dormir.progresivo[3]==='estamos durmiendo'`, `leer.progresivo[0]==='estoy leyendo'`, `ver.perfecto[0]==='he visto'`, `ir.subjuntivo[3]==='vayamos'`.
  - `tense metadata`: every tense has `name`, `english`, `when`, `signals`, `persons`.
- [ ] **Step 2: Run `npm test`** → FAIL (file missing).
- [ ] **Step 3: Write `tools/build_verbs.py`.**
  - A hard-coded `VERBS` list of `(infinitive, english, group)` in frequency order. Ranks are the list positions. The list is approximate, based on published frequency lists; it keeps the current 25 verbs and leans toward everyday verbs.
  - Groups are assigned by hand according to how the verb behaves in the present: `irregular` = ser, estar, ir, tener, hacer, decir, ver, dar, saber, venir, oír; `stem` = stem-changers and yo-go / -zco verbs; everything else `regular`.
  - Use `verbecc.CompleteConjugator('es')`. Mapping:
    - presente = `indicativo/presente`
    - preterito = `pretérito-perfecto-simple`
    - imperfecto = `pretérito-imperfecto`
    - futuro = `futuro`
    - condicional = `condicional/presente`
    - perfecto = `pretérito-perfecto-compuesto`
    - subjuntivo = `subjuntivo/presente`
    - imperativo = `imperativo/afirmativo`, entries `tú, usted, ustedes`
    - progresivo = estar's present + `gerundio`
  - Pick entries by `pr` ∈ `yo, tú, él, nosotros, ellos` (`usted`/`ustedes` for the imperativo). Strip the leading pronoun (and any `que `), and take `c[0]`.
  - Write the tense metadata (name, English name, a one-line "when to use", 2–3 signal words, persons) and `notes` for the known traps (ser/ir pretérito; and stem changes in the pretérito for e→i verbs such as pedir).
- [ ] **Step 4: Run it** (venv in the scratchpad): `python -I tools/build_verbs.py > data/verbs.json`, then `npm test` → PASS.
- [ ] **Step 5: Manual review:** print the irregular and stem verbs' tables and read them against standard Spanish. Fix any wrong form with an override dict in the script. Rerun.
- [ ] **Step 6: Commit** `feat: generated verb data (74 verbs, 9 tenses)`.

### Task 2: Answer checking, days, SRS

**Files:** Create `js/core/answer.js`, `js/core/days.js`, `js/core/srs.js`, `tests/answer.test.js`, `tests/srs.test.js`

**Interfaces (produces):**
- `normalize(s: string): string`: NFD, strip combining marks, lowercase, collapse whitespace, trim.
- `isCorrect(input: string, expected: string): boolean`
- `dayNumber(date = new Date()): number`: the local calendar day as an integer (days since epoch in local time).
- `INTERVALS = [0,1,3,7,14,30,60]`
- `cardId(verb, tense, i): string` → `"verb|tense|i"`; `parseCardId(id): {verb, tense, i}`
- `isDue(card, today): boolean` → `card.due <= today`
- `applyAnswer(card | undefined, correct: boolean, today: number, now: number, mode: 'learn'|'review'|'practice'): Card`, where `Card = {box, due, history: [ms, 0|1][]}`. Rules from spec 6.3:
  - undefined + `learn` → box 1
  - undefined + other mode, correct → box 3
  - undefined + wrong → box 1
  - existing + wrong → box 1
  - existing + correct → box+1 (max 6) only if due; otherwise box unchanged

  `due = today + INTERVALS[box]`, except when the box is unchanged (then `due` stays the same). Append `[now, correct?1:0]` to the history and drop entries older than 30 days.

- [ ] **Step 1: Tests:**
  - `isCorrect('Estamos  comiendo ', 'estamos comiendo')`, `isCorrect('hable','hablé')`, and `!isCorrect('hablo','hablas')`.
  - `applyAnswer` cases, one per rule above, including: "correct on a not-due card keeps its box and due day"; "box caps at 6"; "history trims entries older than 30 days".
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Simplify pass, then commit `feat: answer check and spaced repetition core`.

### Task 3: Units and storage

**Files:** Create `js/core/units.js`, `js/core/store.js`, `tests/units.test.js`, `tests/store.test.js`

**Interfaces (produces):**
- `UNITS`: an array of `{id, title, subtitle, tenses: string[], group?: string}`, the 10 units from spec 6.1, ids `u1`…`u10`.
- `TIERS = [15, 40, Infinity]`
- `unitVerbs(data, unit, round): Verb[]`: verbs filtered by `unit.group` (if set), sorted by rank, `slice(0, TIERS[round-1])`.
- `unitCards(data, unit, round): string[]`: card ids for every verb × tense × person index, in the order used for introducing them: by verb, then by tense, then by person.
- `unitProgress(data, state, unit, round): number`: share of cards at box ≥3 (0 when none).
- `isUnitComplete(...)` → progress ≥ 0.8.
- `currentRound(data, state): 1|2|3`: the lowest round with an incomplete unit (3 if all are done).
- `recommendedUnit(data, state): {unit, round}`: the first incomplete unit in the current round.
- `defaultState(): State`, with `State = {version:2, profile:{name:''}, cards:{}, flags:{verbs:[], tenses:[]}, streak:{count:0, lastDay:null, freezes:0}, totals:{points:0}, records:{longestStreak:0, bestAccuracy:0}, mezcla:{tenses:['presente'], pool:25, length:20}}`
- `loadState(storage = localStorage): State`: parses `svt_v2`; on a missing key, a parse error or `version !== 2`, returns `defaultState()`. It fills in missing keys from the defaults.
- `saveState(state, storage = localStorage)`
- `exportState(state): string` (JSON)
- `importState(json: string): State`: throws `Error('Not a Spanish Verb Trainer backup')` unless `version===2` and `cards` is an object.

- [ ] **Step 1: Tests** (a fake `storage` object with getItem/setItem):
  - `unitVerbs u1 round1 → 15 regular verbs`
  - `u2 round1 → all irregulars (≤15)`
  - `u4 round 2 → 40 verbs`
  - `unitCards u9 → 3 per verb`
  - `progress of empty state is 0`
  - `complete at 80%`
  - `recommendedUnit skips complete units`
  - `currentRound advances when every round-1 unit is complete`
  - `loadState handles garbage`
  - `loadState fills missing keys`
  - `round-trip export/import`
  - `importState rejects foreign json`
- [ ] **Step 2–4:** FAIL → implement → PASS.
- [ ] **Step 5:** Simplify, then commit `feat: units, rounds and local storage`.

### Task 4: Sessions, points, streak, hard items

**Files:** Create `js/core/session.js`, `js/core/streak.js`, `js/core/hard.js`, and tests for each.

**Interfaces (produces):**
- `buildHoy(data, state, today): {cards: Item[], dueCount, newCount}`, where `Item = {id, mode:'review'|'learn'}`:
  - Due cards come first (most overdue first, up to 18), plus new cards from `recommendedUnit` per the backlog rule.
  - If the unit runs out of new cards, take them from the following units.
  - If the session would be empty, fill it with the least-recently-seen cards (up to 25).
- `buildUnitDrill(data, state, unit, round, today)`: 20 items; weakest first (lowest box, then due), then unseen cards; mode `practice`.
- `buildMezcla(data, {tenses, pool, length}, rng = Math.random)`: random distinct cards among the top-`pool` verbs (`pool` 25 | 50 | Infinity); mode `practice`.
- `buildTenseDrill(data, state, tense, priorityVerbs, today)`: 20 items; cards of `priorityVerbs` first.
- `createSession(items, kind)` → `{items, pos:0, results:[], streak:0, points:0, kind, requeues:{}}`
- `current(session)` → `Item | null`
- `submit(session, data, state, input, today, now): {correct, expected, item, points}`:
  - Applies `applyAnswer` to `state.cards`.
  - A wrong answer re-inserts the item 5 positions later, at most twice per card.
  - Points for a correct answer: `10 + 5 * min(session.streak, 5)`.
- `advance(session)`
- `summarize(session, data)` → `{total, correct, accuracy, points, newLearned, byTense: {[t]: {correct, total, missedVerbs: string[]}}, stronger: string[], needsWork: string[]}`
- `recordDay(streak, today): streak`. Same day → no change. Gap of 1 day → +1. Gap of `g > 1` days with `g-1 <= freezes` → use `g-1` freezes, then +1. Otherwise → reset to 1. On reaching a multiple of 7 → `freezes = min(2, freezes + 1)`.
- `displayStreak(streak, today): number`: the count if it's still alive today, otherwise 0.
- `hardGroups(data, state, now): {pairs, verbs, tenses}`: each an array of `{key, accuracy, attempts}`, sorted by accuracy ascending, using the rule in Global Constraints. Flags are merged in by the UI.
- `buildHardPractice(data, state, kind: 'pairs'|'verbs'|'tenses', now, rng)`: 20 practice items drawn from the hard groups plus the flagged ones. For `verbs`, use the tenses the user has seen (presente if none). For `tenses`, use all verbs, with missed cards first.

- [ ] **Step 1: Tests:**
  - `hoy: new user gets 8 new from u1`
  - `hoy caps backlog` (40 due → 18 reviews + 0 new)
  - `hoy with 20 due → 18 + 3`
  - `wrong answer is requeued 5 later, max twice`
  - `correct points grow with streak`
  - `summarize byTense and missedVerbs`
  - `mezcla only uses chosen tenses and pool`
  - `recordDay` cases: same day, consecutive, gap with a freeze, gap too big, freeze earned at 7 and capped at 2
  - `no history -> empty`
  - `pair hard at 1/4`
  - `3 correct in a row clears`
  - `old attempts (>30 days) ignored`
- [ ] **Step 2–4:** FAIL → implement → PASS.
- [ ] **Step 5:** Simplify, then commit `feat: session builder, streak and hard-item detection`.

### Task 5: UI shell, styles, Hoy and the session flow

**Files:** Rewrite `index.html`. Create `css/styles.css`, `js/main.js`, `js/ui/dom.js`, `js/ui/screens/welcome.js`, `hoy.js`, `session.js`, `summary.js`.

**Interfaces:**
- `h(tag, props, ...children)`: string children become text nodes; `props` supports `class`, `on<Event>`, `attrs`. There's no innerHTML anywhere.
- `main.js` exports `app = {data, state, save(), go(screen, params)}`. Screens are functions `(app, params) => HTMLElement`. The tab bar shows on hoy, camino, mezcla and dificiles; it's hidden during a session.
- **Session screen:**
  - Header: ✕ (back with a confirm-less exit), `pos+1 / total`, 🔥 session streak, progress bar.
  - The card shows the tense chip, a `new` or `review` chip, the infinitive, the English gloss, the person label + blank, the tense's `when` line, and a 🚩 button to toggle the verb flag.
  - Input + **Comprobar**; Enter submits, and Enter again continues.
  - Correct → a green banner with `+points`.
  - Miss → "You wrote X · Answer: **Y**", the optional note, and the full table with the asked row highlighted. **Seguir** continues.
- **Summary (Hoy kind):**
  - Calls `recordDay`, updates records, and adds the points to `totals`.
  - Shows the streak, the stats row, the stronger / needs-work lists, **Back to Hoy** and **10 bonus cards** (a `buildHoy`-style batch of practice items).
  - For Mezcla and drill kinds, the summary shows the per-tense bars and a "Work on this" list with Practice ▸ (opens `buildTenseDrill`). No streak change for these kinds.
- **Hoy:**
  - The greeting, the gear (settings), the streak pill (`displayStreak`).
  - A "Today's practice" card showing `dueCount` to review and `newCount` new, plus **Empezar**.
  - The recommended unit's progress bar.
  - "This week": Mon–Sun dots, from `state.practiceDays`, the last 14 day numbers with a completed Hoy (added to `defaultState` as `practiceDays: []`, updated in the summary).
- **Welcome:** first visit only (empty name and no cards): a name input (optional) and a **Vamos** button.

- [ ] **Step 1:** Implement the shell, the CSS, Hoy, the session and the summary, matching `visual-style.html` option A and `session-flow.html`.
- [ ] **Step 2: Verify in a browser** (`python3 -m http.server 8000`, then Playwright) at 390×844 and 1280×800. Check:
  - welcome → Hoy → a full session with right and wrong answers → summary → Hoy shows streak 1;
  - a reload keeps the progress;
  - no console errors.
- [ ] **Step 3:** `npm test` still passes.
- [ ] **Step 4:** Simplify, then commit `feat: Mercado UI shell, Hoy and session flow`.

### Task 6: Camino, Mezcla, Difíciles, settings, cleanup

**Files:** Create `js/ui/screens/camino.js`, `mezcla.js`, `dificiles.js`, `settings.js`. Delete `questions.json`. Update `run.sh`, `CLAUDE.md`, and the `README.md` that's created here.

- **Camino:** the round label; the 10 units with status (done ✓ / recommended / in progress % / new); tapping one starts `buildUnitDrill`.
- **Mezcla:** tense chips (multi-select; at least one required), pool segment (25 / 50 / All), length segment (10 / 20 / 30). The choice is saved in `state.mezcla`. **Empezar mezcla** starts the quiz.
- **Difíciles:**
  - Three lists ("Worst pairs", "Hard verbs", "Hard tenses"), with the accuracy % and 🚩 markers for flagged items.
  - Tense flag toggles, and verb flags removable from here.
  - Pairs / Verbs / Tenses buttons are disabled when their list is empty.
  - Empty state: "Nothing hard yet — keep practicing!"
- **Settings** (a gear on Hoy): edit the name; **Export progress** (downloads `spanish-verbs-backup-YYYY-MM-DD.json`); **Import progress** (file input → `importState`; shows the error message on failure); personal records.
- **Cleanup:**
  - Make `run.sh` open `index.html` (use `open` if available, else `xdg-open`).
  - Update `CLAUDE.md` for the new structure.
  - Write a README with how to run it, `npm test`, and how to enable GitHub Pages (Settings → Pages → deploy from branch `main` / root).

- [ ] **Step 1:** Implement the screens.
- [ ] **Step 2: Browser verification at both sizes:**
  - Camino drill;
  - a Mezcla with 2 tenses, with deliberate misses → summary → Practice ▸ → a tense drill;
  - Difíciles lists fill after the misses; Pairs practice runs;
  - flag/unflag;
  - export, then import of that file restores the state; importing a bogus file shows an error;
  - no console errors.
- [ ] **Step 3:** `npm test` passes.
- [ ] **Step 4:** Simplify, then commit `feat: Camino, Mezcla, Difíciles, backup; remove old quiz`.

### Task 7: Final review

- [ ] Whole-branch review against the spec (a fresh reviewer). Fix the real findings, rerun the tests and the browser check, and commit.
