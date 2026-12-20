# El Torneo: the practice as a fighting tournament

## Why
The daily 10 minutes should feel like a game, not a quiz: every answer makes something happen,
and you can see how far you've come. Learning stays exactly as it is (same cards, same spaced repetition).

## Approaches (chosen: A)
- **A. El Torneo (chosen):** you are an underdog fighter climbing a tournament; each unit is a rival.
  Fits the Camino's units 1:1 and gives a clear "where am I" ladder.
- B. Car race (overtake on right answers): fun per answer, but no natural link to units and mastery.
- C. Dunk contest / arcade mini-games per level: more variety, but many separate games to build and keep up.

## Decided with the user (from the playable demos)
- Original characters only: no real actors, films or their characters.
- Cartoon SVG fighters in a small arena above the question card.
- Your move grows with your combo: 1 jab "¡GOLPE!", 2 front kick "¡PATADA!", 3–4 flying kick
  "¡PATADA VOLADORA!", 5–7 spinning "¡TORNADO!", 8+ dash + fire flurry "¡PUÑO DE FUEGO!".
- A wrong answer: the rival attacks with one of its own moves; 2 misses in a row (or by chance for
  tougher rivals) = its signature special (×1.6 damage). Reactions: pushed, tripped or launched.
- You can lose: your health hits 0 → you're K.O.'d → "DERROTA", the rival taunts → revancha.
- Tournament progress is visible: "PELEA n/10" trail in the arena and a tournament map.
- Feet stay inside the arena.

## My calls (correct me if wrong)
- **10 rivals = the 10 Camino units**, getting bigger and hitting harder:
  El Gallo, La Cobra, La Avispa, El Escorpión, El Lobo, La Pantera, El Toro, El Tiburón, El Halcón, El Coloso (champion).
- **Two levels of fighting:**
  - *A round* = one session. The rival's round health = 75% of the session's cards (min 3); each right
    answer hits for 1 (2 at combo 8+). Knock them out before the cards run out to win the round.
    Your health is 100; each miss costs the rival's hit (12 for El Gallo … 26 for El Coloso).
    If you're K.O.'d, the round restarts on the spot (both at full health, a loss is counted) and you keep answering.
  - *The rival itself* falls for good when its unit is mastered (the existing 80% rule). The map shows
    each rival's health = how much of the unit is still unlearned, and a K.O. stamp once mastered.
- Learning progress is never lost; losing only costs the round.
- The fight is always against the current tournament rival (the recommended unit), except a Camino
  unit drill, which fights that unit's rival.
- **The Camino tab becomes the tournament map** ("EL GRAN TORNEO"): the 10 rungs (champion on top), the
  current rival highlighted with "Pelear ▸", tap any rung to train that unit. The 3 Camino rounds
  (15 / 40 / all verbs) become Torneo 1, 2 and 3 ("Torneo de Campeones").
- **Belts** from rivals beaten across all three tournaments (30 in total): blanco 0, amarillo 3,
  naranja 6, verde 10, azul 15, marrón 22, negro 30. Stats: rounds won, rounds lost, best combo (saved in `state.torneo`).
- Summary shows the round result ("¡VICTORIA!" / "DERROTA" / "Sin K.O.").
- Per-answer effects: the fight replaces the confetti burst and combo banner on the card;
  the card bounce/wobble, "+points" and sounds stay. Reduced motion: moves jump straight to the end pose.
- Phones: the arena is ~150px tall and shrinks to ~96px while the keyboard is open, so the question
  and the answer box stay visible.

## Non-goals
No new verbs or SRS changes, no backend, no sound files, no character art beyond SVG drawn in code.

## Builder notes
- Pure rules (rivals, round state, belts, map status) in `js/core/torneo.js`, unit-tested.
- Drawing and animation in `js/ui/arena.js`, ported from the brainstorm demo v3.
- Answers can arrive faster than animations: queue the animations.
