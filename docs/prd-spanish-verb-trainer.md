---
stepsCompleted: [1, 2, 3, 4, 5, 6]
inputDocuments: ['docs/analysis/product-brief-spanish-verb-trainer-2025-12-10.md']
workflowType: 'prd'
lastStep: 6
project_name: 'spanish-verb-trainer'
user_name: 'Or'
date: '2025-12-10'
version: '1.0'
status: 'approved'
---

# Product Requirements Document: Spanish Verb Trainer

**Author:** Or
**Date:** 2025-12-10
**Version:** 1.0
**Status:** Approved for Development

---

## Table of Contents

1. [Introduction](#1-introduction)
2. [Product Overview](#2-product-overview)
3. [Functional Requirements](#3-functional-requirements)
4. [Non-Functional Requirements](#4-non-functional-requirements)
5. [User Interface Requirements](#5-user-interface-requirements)
6. [Data Requirements](#6-data-requirements)
7. [User Stories](#7-user-stories)
8. [Technical Specifications](#8-technical-specifications)
9. [Acceptance Criteria](#9-acceptance-criteria)
10. [Out of Scope](#10-out-of-scope)

---

## 1. Introduction

### 1.1 Purpose

This PRD defines the detailed requirements for transforming the Spanish Verb Trainer from a simple quiz application into an engaging, gamified learning experience. The document serves as the authoritative source for all development decisions.

### 1.2 Scope

This MVP covers:
- Player identity and personalization
- Local scoreboard with persistent storage
- Four difficulty levels with progressive tense complexity
- Points system with multipliers and streaks
- Gamification elements (visual feedback, progression indicators)

### 1.3 References

- Product Brief: `docs/analysis/product-brief-spanish-verb-trainer-2025-12-10.md`
- Current Implementation: `index.html`, `questions.json`

### 1.4 Definitions

| Term | Definition |
|------|------------|
| Streak | Consecutive correct answers in a session |
| Session | One complete game of 10 questions |
| Difficulty Multiplier | Score multiplier based on selected difficulty |
| localStorage | Browser API for persistent client-side storage |

---

## 2. Product Overview

### 2.1 Product Vision

Transform Spanish verb conjugation practice from tedious memorization into an engaging game that motivates consistent practice through personalization, progress tracking, and gamification.

### 2.2 Target Users

**Primary:** Spanish learners seeking focused conjugation practice
**Secondary:** Students preparing for Spanish exams

### 2.3 Key Value Propositions

1. Zero friction (no accounts, instant play)
2. Deep conjugation focus (not surface-level vocabulary)
3. Progressive challenge (4 difficulty levels)
4. Local-first privacy (all data on device)

---

## 3. Functional Requirements

### 3.1 Player Identity (FR-100)

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-101 | System SHALL display a name input field on the start screen | Must Have |
| FR-102 | System SHALL store player name in localStorage | Must Have |
| FR-103 | System SHALL pre-fill name field if previously stored | Must Have |
| FR-104 | System SHALL display player name during gameplay | Must Have |
| FR-105 | System SHALL allow name to be changed before starting a new game | Should Have |
| FR-106 | System SHALL use "Player" as default if no name entered | Must Have |

### 3.2 Difficulty Levels (FR-200)

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-201 | System SHALL provide 4 difficulty levels: Easy, Medium, Hard, Expert | Must Have |
| FR-202 | Easy difficulty SHALL include only: presente | Must Have |
| FR-203 | Medium difficulty SHALL include: presente, pretérito, imperfecto | Must Have |
| FR-204 | Hard difficulty SHALL include: presente, pretérito, imperfecto, futuro, condicional | Must Have |
| FR-205 | Expert difficulty SHALL include: all tenses (presente, pretérito, imperfecto, futuro, condicional, perfecto) | Must Have |
| FR-206 | System SHALL display difficulty selection on start screen | Must Have |
| FR-207 | System SHALL remember last selected difficulty | Should Have |
| FR-208 | System SHALL display current difficulty during gameplay | Must Have |

### 3.3 Points System (FR-300)

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-301 | System SHALL award base points (10) for each correct answer | Must Have |
| FR-302 | System SHALL apply difficulty multiplier to base points | Must Have |
| FR-303 | Difficulty multipliers SHALL be: Easy=1x, Medium=1.5x, Hard=2x, Expert=3x | Must Have |
| FR-304 | System SHALL award streak bonus (5 points per streak level) | Must Have |
| FR-305 | System SHALL reset streak to 0 on incorrect answer | Must Have |
| FR-306 | System SHALL display current streak during gameplay | Must Have |
| FR-307 | System SHALL display running score during gameplay | Must Have |
| FR-308 | System SHALL calculate final score as: SUM(base × multiplier + streak_bonus) | Must Have |

**Scoring Formula:**
```
points_per_question = (base_points × difficulty_multiplier) + (streak × streak_bonus)

Where:
- base_points = 10
- difficulty_multiplier = {easy: 1, medium: 1.5, hard: 2, expert: 3}
- streak = consecutive correct answers (0 if previous answer wrong)
- streak_bonus = 5
```

**Example Calculation (Hard difficulty, 3-streak):**
```
points = (10 × 2) + (3 × 5) = 20 + 15 = 35 points
```

### 3.4 Local Scoreboard (FR-400)

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-401 | System SHALL store top 10 scores in localStorage | Must Have |
| FR-402 | Each score entry SHALL include: player_name, score, difficulty, date, streak_max | Must Have |
| FR-403 | System SHALL sort scoreboard by score (descending) | Must Have |
| FR-404 | System SHALL display scoreboard accessible from main menu | Must Have |
| FR-405 | System SHALL highlight new high score after game completion | Should Have |
| FR-406 | System SHALL allow clearing scoreboard (with confirmation) | Should Have |
| FR-407 | System SHALL persist scoreboard across browser sessions | Must Have |

### 3.5 Gameplay Flow (FR-500)

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-501 | Each game session SHALL consist of 10 questions | Must Have |
| FR-502 | System SHALL randomly select verb, tense, and pronoun for each question | Must Have |
| FR-503 | System SHALL only select tenses available for current difficulty | Must Have |
| FR-504 | System SHALL display: verb infinitive, tense name, tense explanation, pronoun | Must Have |
| FR-505 | System SHALL accept user answer via text input | Must Have |
| FR-506 | System SHALL normalize answers (ignore accents and case) for comparison | Must Have |
| FR-507 | System SHALL display correct/incorrect feedback after each answer | Must Have |
| FR-508 | System SHALL show correct answer when user is incorrect | Must Have |
| FR-509 | System SHALL display final results at end of session | Must Have |
| FR-510 | System SHALL allow starting new game from results screen | Must Have |
| FR-511 | System SHALL support Enter key to submit answer | Must Have |
| FR-512 | System SHALL provide "Show Example" button for current tense | Should Have |

### 3.6 Game Statistics (FR-600)

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-601 | System SHALL track total games played (stored in localStorage) | Should Have |
| FR-602 | System SHALL track total questions answered | Should Have |
| FR-603 | System SHALL track overall accuracy percentage | Should Have |
| FR-604 | System SHALL display stats accessible from main menu | Should Have |

---

## 4. Non-Functional Requirements

### 4.1 Performance (NFR-100)

| ID | Requirement | Target |
|----|-------------|--------|
| NFR-101 | Page load time | < 2 seconds |
| NFR-102 | Answer validation response | < 100ms |
| NFR-103 | localStorage operations | < 50ms |
| NFR-104 | Screen transitions | < 300ms |

### 4.2 Compatibility (NFR-200)

| ID | Requirement |
|----|-------------|
| NFR-201 | Support Chrome 90+, Firefox 88+, Safari 14+, Edge 90+ |
| NFR-202 | Responsive design: mobile (320px+), tablet (768px+), desktop (1024px+) |
| NFR-203 | Work offline after initial load |
| NFR-204 | Function without JavaScript framework dependencies |

### 4.3 Usability (NFR-300)

| ID | Requirement |
|----|-------------|
| NFR-301 | Input field auto-focused on question display |
| NFR-302 | Keyboard-only navigation supported |
| NFR-303 | Color contrast ratio minimum 4.5:1 (WCAG AA) |
| NFR-304 | Touch targets minimum 44x44px on mobile |

### 4.4 Security (NFR-400)

| ID | Requirement |
|----|-------------|
| NFR-401 | No user data transmitted to external servers |
| NFR-402 | All data stored client-side only |
| NFR-403 | Input sanitized to prevent XSS |

### 4.5 Maintainability (NFR-500)

| ID | Requirement |
|----|-------------|
| NFR-501 | Single HTML file with embedded CSS/JS |
| NFR-502 | Verb data externalized in questions.json |
| NFR-503 | Code commented for key logic sections |

---

## 5. User Interface Requirements

### 5.1 Screen Flow

```
┌─────────────────┐
│   Start Screen  │
│  - Name Input   │
│  - Difficulty   │
│  - Start Button │
│  - Leaderboard  │
│  - Stats        │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   Game Screen   │◄────┐
│  - Question     │     │
│  - Answer Input │     │ Next Question
│  - Score/Streak │     │ (if < 10)
│  - Progress     │─────┘
└────────┬────────┘
         │ (after Q10)
         ▼
┌─────────────────┐
│  Results Screen │
│  - Final Score  │
│  - High Score?  │
│  - Play Again   │
│  - Main Menu    │
└─────────────────┘
```

### 5.2 Start Screen (UI-100)

| Element | Specification |
|---------|--------------|
| Title | "Spanish Verb Trainer" - h1, centered |
| Name Input | Text field, placeholder "Enter your name", max 20 chars |
| Difficulty Selector | 4 buttons (Easy/Medium/Hard/Expert), selected state highlighted |
| Start Button | Primary action, "Start Game", disabled until name entered |
| Leaderboard Button | Secondary action, opens leaderboard modal |
| Stats Button | Secondary action, opens stats modal |

### 5.3 Game Screen (UI-200)

| Element | Specification |
|---------|--------------|
| Header | Player name, current score, current streak (flame icon) |
| Progress | "Question X/10" progress indicator |
| Question Card | Verb infinitive (large), Tense name + explanation, Pronoun |
| Answer Input | Text field, auto-focused, placeholder "Type conjugation..." |
| Submit Button | "Check" button, or Enter key |
| Example Button | "Show Example" - reveals example sentence |
| Feedback Area | Shows correct/incorrect with animation |

### 5.4 Results Screen (UI-300)

| Element | Specification |
|---------|--------------|
| Title | "Game Over!" or "Great Job!" based on score |
| Score Display | Large score number with difficulty badge |
| Performance | "X/10 correct" with accuracy percentage |
| Best Streak | "Best streak: X" |
| High Score Alert | Highlighted if new personal best |
| Action Buttons | "Play Again" (primary), "Main Menu" (secondary) |

### 5.5 Leaderboard Modal (UI-400)

| Element | Specification |
|---------|--------------|
| Title | "Leaderboard" |
| Table Headers | Rank, Name, Score, Difficulty, Date |
| Rows | Top 10 scores, current player's scores highlighted |
| Clear Button | "Clear All" with confirmation dialog |
| Close Button | "X" or "Close" |

### 5.6 Visual Design

| Property | Specification |
|----------|--------------|
| Color Scheme | Dark theme (#1a202c background, #2d3748 cards) |
| Accent Colors | Blue (#3b82f6) primary, Green (#34d399) correct, Red (#f87171) incorrect, Yellow (#fbbf24) streak |
| Typography | Inter font family, responsive sizing |
| Animations | 300ms transitions, subtle scale on hover |
| Icons | Flame for streak, trophy for high score |

---

## 6. Data Requirements

### 6.1 Questions Data (questions.json)

Current structure maintained with additions:

```json
{
  "pronouns": ["yo", "tú", "él/ella/usted", "nosotros/nosotras", "ellos/ellas/ustedes"],
  "tenses": ["presente", "preterito", "imperfecto", "futuro", "condicional", "perfecto"],
  "tenseExplanations": { ... },
  "tensesExamples": { ... },
  "maxQuestions": 10,
  "verbs": [
    {
      "infinitive": "hablar",
      "meaning": "to speak",  // NEW: English meaning
      "conjugations": {
        "presente": [...],
        "preterito": [...],
        ...
      }
    }
  ]
}
```

**Verb Count:** Current 25 verbs sufficient for MVP

### 6.2 localStorage Schema

**Key: `spanishVerbTrainer_player`**
```json
{
  "name": "string",
  "lastDifficulty": "easy|medium|hard|expert"
}
```

**Key: `spanishVerbTrainer_scores`**
```json
[
  {
    "id": "uuid",
    "playerName": "string",
    "score": "number",
    "difficulty": "easy|medium|hard|expert",
    "correctAnswers": "number",
    "maxStreak": "number",
    "date": "ISO8601 string"
  }
]
```

**Key: `spanishVerbTrainer_stats`**
```json
{
  "totalGames": "number",
  "totalQuestions": "number",
  "totalCorrect": "number",
  "gamesPerDifficulty": {
    "easy": "number",
    "medium": "number",
    "hard": "number",
    "expert": "number"
  }
}
```

---

## 7. User Stories

### Epic 1: Player Identity

**US-101: Enter Player Name**
> As a player, I want to enter my name so that my scores are personalized.

**Acceptance Criteria:**
- [ ] Name input field displayed on start screen
- [ ] Name stored in localStorage on game start
- [ ] Name pre-filled on return visits
- [ ] Default "Player" used if empty
- [ ] Maximum 20 characters enforced

**US-102: See My Name During Game**
> As a player, I want to see my name during gameplay so I feel personally invested.

**Acceptance Criteria:**
- [ ] Player name displayed in game header
- [ ] Name appears on results screen
- [ ] Name associated with score entries

---

### Epic 2: Difficulty Levels

**US-201: Select Difficulty**
> As a player, I want to choose my difficulty level so I can practice at my skill level.

**Acceptance Criteria:**
- [ ] Four difficulty buttons displayed
- [ ] Visual indication of selected difficulty
- [ ] Selection persists across sessions
- [ ] Default to Easy for new players

**US-202: Progressive Tense Complexity**
> As a player, I want harder difficulties to include more tenses so I'm challenged appropriately.

**Acceptance Criteria:**
- [ ] Easy: presente only
- [ ] Medium: presente, pretérito, imperfecto
- [ ] Hard: adds futuro, condicional
- [ ] Expert: includes all 6 tenses

---

### Epic 3: Points & Scoring

**US-301: Earn Points**
> As a player, I want to earn points for correct answers so I feel rewarded.

**Acceptance Criteria:**
- [ ] 10 base points per correct answer
- [ ] Difficulty multiplier applied
- [ ] Running score displayed during game
- [ ] Final score shown on results

**US-302: Streak Bonuses**
> As a player, I want bonus points for answer streaks so I'm motivated to maintain accuracy.

**Acceptance Criteria:**
- [ ] Streak counter increments on correct answer
- [ ] Streak resets to 0 on incorrect
- [ ] Bonus: streak × 5 points added
- [ ] Visual streak indicator (flame icon)

---

### Epic 4: Leaderboard

**US-401: View Leaderboard**
> As a player, I want to see top scores so I can compete with myself.

**Acceptance Criteria:**
- [ ] Leaderboard shows top 10 scores
- [ ] Displays: rank, name, score, difficulty, date
- [ ] Sorted by score descending
- [ ] Accessible from main menu

**US-402: Save High Score**
> As a player, I want my score saved automatically so I can track progress.

**Acceptance Criteria:**
- [ ] Score saved to localStorage after each game
- [ ] Only top 10 retained
- [ ] New high score highlighted

---

### Epic 5: Game Flow

**US-501: Play Complete Session**
> As a player, I want to play a 10-question session so I have a meaningful practice experience.

**Acceptance Criteria:**
- [ ] 10 questions per game
- [ ] Random verb/tense/pronoun selection
- [ ] Tenses filtered by difficulty
- [ ] Progress indicator (X/10)

**US-502: Receive Feedback**
> As a player, I want immediate feedback so I learn from mistakes.

**Acceptance Criteria:**
- [ ] Correct: green feedback, points shown
- [ ] Incorrect: red feedback, correct answer displayed
- [ ] Visual/color distinction clear
- [ ] Next button to proceed

---

## 8. Technical Specifications

### 8.1 Architecture

```
┌─────────────────────────────────────────┐
│              index.html                  │
│  ┌─────────────────────────────────┐    │
│  │         Tailwind CSS            │    │
│  │      (CDN or embedded)          │    │
│  └─────────────────────────────────┘    │
│  ┌─────────────────────────────────┐    │
│  │        Game Logic (JS)          │    │
│  │  - State Management             │    │
│  │  - DOM Manipulation             │    │
│  │  - localStorage Interface       │    │
│  └─────────────────────────────────┘    │
└─────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────┐
│           questions.json                 │
│  - Verbs, conjugations, examples        │
└─────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────┐
│           localStorage                   │
│  - Player data                          │
│  - Scores                               │
│  - Statistics                           │
└─────────────────────────────────────────┘
```

### 8.2 State Management

```javascript
const gameState = {
  // Player
  playerName: '',

  // Game Settings
  difficulty: 'easy',

  // Current Session
  currentQuestion: 0,
  score: 0,
  streak: 0,
  maxStreak: 0,
  correctAnswers: 0,
  currentAnswer: '',

  // Question Data
  currentVerb: null,
  currentTense: '',
  currentPronoun: '',
  currentPronounIndex: 0,

  // UI State
  screen: 'start', // 'start' | 'game' | 'results'
  isAnswered: false
};
```

### 8.3 Key Functions

| Function | Purpose |
|----------|---------|
| `initGame()` | Load saved data, setup event listeners |
| `startGame()` | Reset session state, begin questions |
| `generateQuestion()` | Select random verb/tense/pronoun |
| `checkAnswer()` | Validate input, update score/streak |
| `calculatePoints()` | Apply multiplier and streak bonus |
| `endGame()` | Calculate final score, save to leaderboard |
| `saveScore()` | Persist score to localStorage |
| `loadLeaderboard()` | Retrieve and display scores |
| `normalizeString()` | Remove accents/whitespace for comparison |

### 8.4 Difficulty Configuration

```javascript
const difficultyConfig = {
  easy: {
    tenses: ['presente'],
    multiplier: 1,
    label: 'Easy',
    color: 'green'
  },
  medium: {
    tenses: ['presente', 'preterito', 'imperfecto'],
    multiplier: 1.5,
    label: 'Medium',
    color: 'yellow'
  },
  hard: {
    tenses: ['presente', 'preterito', 'imperfecto', 'futuro', 'condicional'],
    multiplier: 2,
    label: 'Hard',
    color: 'orange'
  },
  expert: {
    tenses: ['presente', 'preterito', 'imperfecto', 'futuro', 'condicional', 'perfecto'],
    multiplier: 3,
    label: 'Expert',
    color: 'red'
  }
};
```

---

## 9. Acceptance Criteria

### 9.1 MVP Completion Checklist

**Player Identity:**
- [ ] Name input on start screen works
- [ ] Name persists in localStorage
- [ ] Name displays during gameplay
- [ ] Default "Player" when empty

**Difficulty Levels:**
- [ ] All 4 levels selectable
- [ ] Each level uses correct tenses
- [ ] Selection persists
- [ ] Visual indication of current level

**Points System:**
- [ ] Base points (10) awarded correctly
- [ ] Difficulty multipliers applied
- [ ] Streak bonus calculated correctly
- [ ] Score displays in real-time

**Leaderboard:**
- [ ] Top 10 scores saved
- [ ] Sorted by score descending
- [ ] All fields displayed (name, score, difficulty, date)
- [ ] Accessible from menu

**Gameplay:**
- [ ] 10 questions per session
- [ ] Random selection within difficulty constraints
- [ ] Correct/incorrect feedback shown
- [ ] Final results displayed

**Technical:**
- [ ] Works in Chrome, Firefox, Safari, Edge
- [ ] Responsive on mobile/tablet/desktop
- [ ] Works offline after initial load
- [ ] No console errors

---

## 10. Out of Scope

The following are explicitly excluded from this MVP:

| Feature | Reason | Future Phase |
|---------|--------|--------------|
| Cloud sync | Complexity, requires backend | Phase 2 |
| User accounts | Friction, not needed for MVP | Phase 2 |
| Global leaderboard | Requires backend | Phase 2 |
| Audio pronunciation | Scope creep | Phase 3 |
| Achievements/badges | Nice-to-have | Phase 2 |
| Timed mode | Scope creep | Phase 2 |
| Multiple languages | Major expansion | Phase 3 |
| Mobile app | Web-first approach | Phase 3 |
| Subjunctive tenses | Content expansion | Phase 2 |

---

## Appendix A: Scoring Examples

| Scenario | Calculation | Points |
|----------|-------------|--------|
| Easy, no streak | 10 × 1 + 0 | 10 |
| Easy, 3 streak | 10 × 1 + 15 | 25 |
| Medium, no streak | 10 × 1.5 + 0 | 15 |
| Medium, 5 streak | 10 × 1.5 + 25 | 40 |
| Hard, no streak | 10 × 2 + 0 | 20 |
| Hard, 7 streak | 10 × 2 + 35 | 55 |
| Expert, no streak | 10 × 3 + 0 | 30 |
| Expert, 10 streak | 10 × 3 + 50 | 80 |

**Maximum possible score (Expert, perfect 10-streak on all):**
Q1: 30, Q2: 35, Q3: 40, Q4: 45, Q5: 50, Q6: 55, Q7: 60, Q8: 65, Q9: 70, Q10: 75 = **525 points**

---

## Appendix B: Wireframes Reference

### Start Screen Layout
```
┌────────────────────────────────────┐
│     🎯 Spanish Verb Trainer        │
│                                    │
│  ┌──────────────────────────────┐  │
│  │  Your Name: [____________]   │  │
│  └──────────────────────────────┘  │
│                                    │
│  Select Difficulty:                │
│  ┌────┐ ┌────┐ ┌────┐ ┌────┐      │
│  │Easy│ │Med │ │Hard│ │Exp │      │
│  └────┘ └────┘ └────┘ └────┘      │
│                                    │
│        ┌──────────────┐            │
│        │  Start Game  │            │
│        └──────────────┘            │
│                                    │
│  [Leaderboard]    [Stats]          │
└────────────────────────────────────┘
```

### Game Screen Layout
```
┌────────────────────────────────────┐
│  Player: Or     Score: 45  🔥 3    │
│  ─────────────────────────────────  │
│  Question 4/10           [Medium]  │
├────────────────────────────────────┤
│                                    │
│          HABLAR                    │
│          (to speak)                │
│                                    │
│     Tense: Pretérito               │
│     (completed past action)        │
│                                    │
│     Pronoun: él/ella/usted         │
│                                    │
│  ┌──────────────────────────────┐  │
│  │  Type conjugation...         │  │
│  └──────────────────────────────┘  │
│                                    │
│    [Show Example]    [Check]       │
│                                    │
└────────────────────────────────────┘
```

---

**PRD Complete** ✅

**Document:** `docs/prd-spanish-verb-trainer.md`
