---
stepsCompleted: [1, 2, 3]
inputDocuments: ['docs/prd-spanish-verb-trainer-gamification.md', 'docs/architecture-gamification.md']
project_name: 'spanish-verb-trainer'
date: '2025-12-17'
status: 'ready-for-dev'
---

# Spanish Verb Trainer - Epic & Story Breakdown

## Overview

This document provides the complete epic and story breakdown for the Spanish Verb Trainer Gamification MVP, decomposing the PRD and Architecture requirements into implementation-ready stories.

---

## Requirements Inventory

### Functional Requirements

- FR-101: Display name input field on start screen
- FR-102: Store player name in localStorage
- FR-103: Pre-fill name field if previously stored
- FR-104: Display player name during gameplay
- FR-105: Use "Player" as default if no name entered
- FR-106: Name input max 20 characters
- FR-201: Provide 4 difficulty levels: Easy/Medium/Hard/Expert
- FR-202: Easy difficulty includes only presente
- FR-203: Medium includes presente, pretérito, imperfecto
- FR-204: Hard adds futuro, condicional
- FR-205: Expert includes all 6 tenses
- FR-206: Display difficulty selection on start screen
- FR-207: Remember last selected difficulty
- FR-208: Display current difficulty during gameplay
- FR-301: Award 10 base points per correct answer
- FR-302: Apply difficulty multiplier to base points
- FR-303: Award streak bonus (+5 per streak level)
- FR-304: Reset streak to 0 on incorrect answer
- FR-305: Display current streak during gameplay
- FR-306: Display running score during gameplay
- FR-307: Track maximum streak in session
- FR-401: Store top 10 scores in localStorage
- FR-402: Score entry includes name, score, difficulty, date, maxStreak, correctAnswers
- FR-403: Sort scoreboard by score descending
- FR-404: Display scoreboard accessible from start screen
- FR-405: Highlight new high score on results screen
- FR-501: 10 questions per session
- FR-502: Random verb/tense/pronoun selection
- FR-503: Filter tenses by difficulty
- FR-504: Display progress indicator (X/10)
- FR-505: Show correct answer when incorrect
- FR-506: Normalize answers (ignore accents/case)
- FR-507: Support Enter key to submit
- FR-508: Auto-focus input field

### Non-Functional Requirements

- NFR-101: Page load < 2 seconds
- NFR-102: Answer validation < 100ms
- NFR-103: localStorage operations < 50ms
- NFR-104: Screen transitions < 300ms
- NFR-201: Support Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
- NFR-202: Responsive design (mobile 320px+, tablet 768px+, desktop 1024px+)
- NFR-203: Work offline after initial load
- NFR-204: No JS framework dependencies
- NFR-301: Single HTML file with embedded CSS/JS
- NFR-302: Verb data externalized in questions.json

### Additional Requirements (Architecture)

- Three-screen pattern: START → GAME → RESULTS with hidden class toggling
- localStorage keys: `svt_player` and `svt_scores`
- DIFFICULTY config object with tenses array and multiplier
- Scoring formula: (10 × multiplier) + (streak × 5)
- Preserve existing answer normalization logic

---

## FR Coverage Map

| FR | Epic | Story |
|----|------|-------|
| FR-101, FR-102, FR-103, FR-105, FR-106 | Epic 1 | Story 1.1 |
| FR-104 | Epic 1 | Story 1.2 |
| FR-201, FR-206 | Epic 2 | Story 2.1 |
| FR-202, FR-203, FR-204, FR-205, FR-503 | Epic 2 | Story 2.2 |
| FR-207, FR-208 | Epic 2 | Story 2.3 |
| FR-301, FR-302 | Epic 3 | Story 3.1 |
| FR-303, FR-304, FR-305, FR-307 | Epic 3 | Story 3.2 |
| FR-306 | Epic 3 | Story 3.3 |
| FR-401, FR-402, FR-403 | Epic 4 | Story 4.1 |
| FR-404 | Epic 4 | Story 4.2 |
| FR-405 | Epic 4 | Story 4.3 |
| FR-501, FR-502, FR-504, FR-505, FR-506, FR-507, FR-508 | Epic 5 | Story 5.1 |
| Screen architecture | Epic 5 | Story 5.2 |
| Results screen | Epic 5 | Story 5.3 |

---

## Epic List

1. **Epic 1: Player Identity** - Personalize the experience with player name
2. **Epic 2: Difficulty System** - Four-level difficulty with tense filtering
3. **Epic 3: Scoring System** - Points, multipliers, and streaks
4. **Epic 4: Leaderboard** - Local top 10 scoreboard
5. **Epic 5: Game Flow & UI** - Start screen, game screen, results screen

---

## Epic 1: Player Identity

**Goal:** Enable players to personalize their experience with a stored name that persists across sessions.

**Dependencies:** None (foundational)
**Effort:** Small

---

### Story 1.1: Player Name Input and Storage

As a **player**,
I want to **enter my name on the start screen**,
So that **my game experience feels personalized**.

**Acceptance Criteria:**

**Given** the player opens the app for the first time
**When** the start screen loads
**Then** a name input field is displayed with placeholder "Enter your name"
**And** the field accepts up to 20 characters

**Given** the player has previously entered a name
**When** the start screen loads
**Then** the name field is pre-filled with the stored name

**Given** the player starts a game without entering a name
**When** the game begins
**Then** the name defaults to "Player"

**Given** the player enters/changes their name
**When** they start a game
**Then** the name is saved to localStorage key `svt_player`

**Technical Notes:**
- localStorage schema: `{ name: string, lastDifficulty: string }`
- Use `Storage.getPlayer()` and `Storage.setPlayer()` interface

**Covers:** FR-101, FR-102, FR-103, FR-105, FR-106

---

### Story 1.2: Display Player Name During Gameplay

As a **player**,
I want to **see my name displayed during the game**,
So that **I feel personally invested in my performance**.

**Acceptance Criteria:**

**Given** the player has entered their name
**When** the game screen is displayed
**Then** the player's name appears in the game header

**Given** the player uses the default name "Player"
**When** the game screen is displayed
**Then** "Player" appears in the game header

**Technical Notes:**
- Add name display to game screen header alongside score/streak
- Pull from `state.player.name`

**Covers:** FR-104

---

## Epic 2: Difficulty System

**Goal:** Allow players to select from 4 difficulty levels that progressively introduce more tenses.

**Dependencies:** Epic 1 (player storage for lastDifficulty)
**Effort:** Medium

---

### Story 2.1: Difficulty Selection UI

As a **player**,
I want to **select my difficulty level on the start screen**,
So that **I can practice at my skill level**.

**Acceptance Criteria:**

**Given** the player is on the start screen
**When** the screen loads
**Then** four difficulty buttons are displayed: Easy, Medium, Hard, Expert
**And** one difficulty is visually highlighted as selected
**And** Easy is selected by default for new players

**Given** the player clicks a difficulty button
**When** a different difficulty is selected
**Then** the new difficulty is visually highlighted
**And** the previous selection is unhighlighted

**Technical Notes:**
- Use Tailwind classes for selected state (e.g., `bg-blue-600` vs `bg-gray-600`)
- Store selection in `state.difficulty`

**Covers:** FR-201, FR-206

---

### Story 2.2: Tense Filtering by Difficulty

As a **player**,
I want to **only see tenses appropriate for my difficulty level**,
So that **I'm challenged appropriately**.

**Acceptance Criteria:**

**Given** the player selects Easy difficulty
**When** questions are generated
**Then** only "presente" tense is used

**Given** the player selects Medium difficulty
**When** questions are generated
**Then** only "presente", "preterito", "imperfecto" tenses are used

**Given** the player selects Hard difficulty
**When** questions are generated
**Then** "presente", "preterito", "imperfecto", "futuro", "condicional" tenses are used

**Given** the player selects Expert difficulty
**When** questions are generated
**Then** all 6 tenses are used (including "perfecto")

**Technical Notes:**
```javascript
const DIFFICULTY = {
  easy: { tenses: ['presente'], multiplier: 1 },
  medium: { tenses: ['presente', 'preterito', 'imperfecto'], multiplier: 1.5 },
  hard: { tenses: ['presente', 'preterito', 'imperfecto', 'futuro', 'condicional'], multiplier: 2 },
  expert: { tenses: ['presente', 'preterito', 'imperfecto', 'futuro', 'condicional', 'perfecto'], multiplier: 3 }
};
```
- Modify `generateQuestion()` to filter tenses array

**Covers:** FR-202, FR-203, FR-204, FR-205, FR-503

---

### Story 2.3: Persist Difficulty Selection

As a **player**,
I want to **have my last difficulty remembered**,
So that **I don't have to reselect it every time**.

**Acceptance Criteria:**

**Given** the player selects a difficulty and plays a game
**When** they return to the app later
**Then** their last selected difficulty is pre-selected

**Given** the game is in progress
**When** the game screen is displayed
**Then** the current difficulty level is visible (badge or label)

**Technical Notes:**
- Save to `svt_player.lastDifficulty`
- Load on init and set as selected

**Covers:** FR-207, FR-208

---

## Epic 3: Scoring System

**Goal:** Implement points system with difficulty multipliers and streak bonuses.

**Dependencies:** Epic 2 (difficulty multipliers)
**Effort:** Medium

---

### Story 3.1: Base Points and Difficulty Multiplier

As a **player**,
I want to **earn more points for harder difficulties**,
So that **I'm rewarded for challenging myself**.

**Acceptance Criteria:**

**Given** the player answers correctly on Easy
**When** points are calculated
**Then** they receive 10 × 1 = 10 base points

**Given** the player answers correctly on Medium
**When** points are calculated
**Then** they receive 10 × 1.5 = 15 base points

**Given** the player answers correctly on Hard
**When** points are calculated
**Then** they receive 10 × 2 = 20 base points

**Given** the player answers correctly on Expert
**When** points are calculated
**Then** they receive 10 × 3 = 30 base points

**Technical Notes:**
```javascript
const basePoints = 10;
const points = Math.floor(basePoints * DIFFICULTY[state.difficulty].multiplier);
```

**Covers:** FR-301, FR-302

---

### Story 3.2: Streak Tracking and Bonus

As a **player**,
I want to **earn bonus points for consecutive correct answers**,
So that **I'm motivated to maintain accuracy**.

**Acceptance Criteria:**

**Given** the player answers correctly
**When** they already have a streak of N
**Then** they receive bonus points of N × 5
**And** streak increments to N+1

**Given** the player answers incorrectly
**When** they had any streak
**Then** streak resets to 0
**And** no bonus points awarded

**Given** the player is on the game screen
**When** they have a streak > 0
**Then** a streak indicator (🔥 + number) is displayed

**Given** the player completes a game
**When** results are calculated
**Then** the maximum streak achieved is tracked

**Technical Notes:**
- Track `state.streak` (current) and `state.maxStreak` (session best)
- Display: `🔥${state.streak}` in header

**Covers:** FR-303, FR-304, FR-305, FR-307

---

### Story 3.3: Real-Time Score Display

As a **player**,
I want to **see my score update in real-time**,
So that **I know how well I'm doing**.

**Acceptance Criteria:**

**Given** the game is in progress
**When** the player answers a question
**Then** the score display updates immediately

**Given** the player earns points
**When** the score updates
**Then** the new score is visible in the game header

**Technical Notes:**
- Update `scoreEl.textContent = state.score` after each answer
- Position in header: "Score: XXX"

**Covers:** FR-306

---

## Epic 4: Leaderboard

**Goal:** Store and display top 10 local scores for self-competition.

**Dependencies:** Epic 3 (scoring system)
**Effort:** Medium

---

### Story 4.1: Score Storage

As a **player**,
I want to **have my scores saved automatically**,
So that **I can track my progress over time**.

**Acceptance Criteria:**

**Given** the player completes a game
**When** the results screen is shown
**Then** the score is saved to localStorage

**Given** there are already 10 scores saved
**When** a new score is added
**Then** scores are sorted by score descending
**And** only top 10 are retained

**Given** a score is saved
**When** the entry is created
**Then** it includes: playerName, score, difficulty, correctAnswers, maxStreak, date

**Technical Notes:**
```javascript
const entry = {
  id: crypto.randomUUID(),
  playerName: state.player.name,
  score: state.score,
  difficulty: state.difficulty,
  correctAnswers: state.correctAnswers,
  maxStreak: state.maxStreak,
  date: new Date().toISOString()
};
Storage.addScore(entry);
```

**Covers:** FR-401, FR-402, FR-403

---

### Story 4.2: Leaderboard Display

As a **player**,
I want to **view my top scores**,
So that **I can see my best performances**.

**Acceptance Criteria:**

**Given** the player is on the start screen
**When** they click "Leaderboard" button
**Then** a leaderboard view is displayed

**Given** the leaderboard is displayed
**When** scores exist
**Then** a table shows: Rank, Name, Score, Difficulty, Date
**And** scores are sorted by score descending

**Given** the leaderboard is displayed
**When** no scores exist
**Then** a message "No scores yet. Play a game!" is shown

**Technical Notes:**
- Modal or expandable section on start screen
- Close button to return to start screen

**Covers:** FR-404

---

### Story 4.3: High Score Celebration

As a **player**,
I want to **know when I achieve a new high score**,
So that **I feel accomplished**.

**Acceptance Criteria:**

**Given** the player completes a game
**When** their score is higher than all stored scores
**Then** a "⭐ NEW HIGH SCORE!" message is prominently displayed

**Given** the player completes a game
**When** their score is not a new high
**Then** no high score message is shown

**Technical Notes:**
- Compare `state.score` with `Storage.getScores()[0]?.score`
- Show celebration element on results screen

**Covers:** FR-405

---

## Epic 5: Game Flow & UI

**Goal:** Implement three-screen architecture with proper navigation and enhanced UI.

**Dependencies:** Epics 1-4 (all features integrate into UI)
**Effort:** Large

---

### Story 5.1: Start Screen Implementation

As a **player**,
I want to **see a proper start screen**,
So that **I can configure my game before playing**.

**Acceptance Criteria:**

**Given** the app loads
**When** initialization completes
**Then** the start screen is displayed (not game screen)

**Given** the start screen is displayed
**When** the player views it
**Then** they see: title, name input, difficulty buttons, Start Game button, Leaderboard button

**Given** the player clicks "Start Game"
**When** the game begins
**Then** the start screen hides and game screen shows

**Technical Notes:**
- Add `<div id="screen-start" class="screen">` with all elements
- Use `showScreen('start')` on init instead of `startGame()`

**Covers:** FR-501, FR-507, FR-508, Screen Architecture

---

### Story 5.2: Game Screen Enhancement

As a **player**,
I want to **see all game information clearly**,
So that **I can focus on answering questions**.

**Acceptance Criteria:**

**Given** the game screen is displayed
**When** a question is shown
**Then** the header shows: player name, score, streak indicator
**And** progress shows "Question X/10"
**And** question card shows verb, tense (with explanation), pronoun
**And** input is auto-focused

**Given** the player submits an answer
**When** the answer is correct
**Then** green feedback is shown with points earned

**Given** the player submits an answer
**When** the answer is incorrect
**Then** red feedback shows correct answer
**And** streak indicator resets visually

**Technical Notes:**
- Preserve existing question/answer flow
- Add header section with name/score/streak
- Add progress indicator

**Covers:** FR-504, FR-505, FR-506, FR-507, FR-508

---

### Story 5.3: Results Screen Implementation

As a **player**,
I want to **see a summary of my performance**,
So that **I know how well I did**.

**Acceptance Criteria:**

**Given** the player completes 10 questions
**When** the game ends
**Then** the results screen is displayed

**Given** the results screen is displayed
**When** the player views it
**Then** they see: final score, correct answers (X/10), best streak, difficulty played
**And** "Play Again" button and "Main Menu" button are visible

**Given** the player clicks "Play Again"
**When** a new game starts
**Then** settings are preserved and game begins immediately

**Given** the player clicks "Main Menu"
**When** returning to start
**Then** the start screen is displayed

**Technical Notes:**
- Add `<div id="screen-results" class="screen hidden">`
- `showScreen('results')` at end of game
- "Play Again" calls `startGame()`, "Main Menu" calls `showScreen('start')`

**Covers:** Results screen, Game flow

---

## Implementation Order

**Recommended sequence for development:**

| Order | Story | Reason |
|-------|-------|--------|
| 1 | 5.1 | Start screen foundation - changes app structure |
| 2 | 1.1 | Player name input on start screen |
| 3 | 2.1 | Difficulty selection UI |
| 4 | 2.2 | Tense filtering logic |
| 5 | 3.1 | Base scoring with multipliers |
| 6 | 3.2 | Streak system |
| 7 | 5.2 | Enhanced game screen with all displays |
| 8 | 5.3 | Results screen |
| 9 | 4.1 | Score storage |
| 10 | 4.2 | Leaderboard display |
| 11 | 4.3 | High score celebration |
| 12 | 1.2 | Name display during game |
| 13 | 2.3 | Persist difficulty |
| 14 | 3.3 | Real-time score (likely done with 5.2) |

---

## Definition of Done

Each story is complete when:

- [ ] All acceptance criteria pass
- [ ] Code follows existing patterns (Tailwind, vanilla JS)
- [ ] localStorage operations work correctly
- [ ] UI is responsive (mobile/tablet/desktop)
- [ ] No console errors
- [ ] Manual testing confirms functionality

---

**Epics & Stories Complete** ✅

**Total:** 5 Epics, 14 Stories
**Ready for:** Sprint planning and development
