---
project_name: 'spanish-verb-trainer'
date: '2025-12-17'
version: '1.0'
status: 'draft'
author: 'Or'
references:
  - 'docs/analysis/brainstorming-session-2025-12-17.md'
---

# Product Requirements Document: Spanish Verb Trainer Gamification MVP

**Author:** Or
**Date:** 2025-12-17
**Version:** 1.0
**Status:** Ready for Development

---

## Table of Contents

1. [Introduction](#1-introduction)
2. [Product Overview](#2-product-overview)
3. [Functional Requirements](#3-functional-requirements)
4. [Non-Functional Requirements](#4-non-functional-requirements)
5. [User Interface Requirements](#5-user-interface-requirements)
6. [Data Requirements](#6-data-requirements)
7. [User Stories](#7-user-stories)
8. [Acceptance Criteria](#8-acceptance-criteria)
9. [Out of Scope](#9-out-of-scope)

---

## 1. Introduction

### 1.1 Purpose

This PRD defines the requirements for enhancing the Spanish Verb Trainer with gamification features. The goal is to transform the application from an anonymous practice tool into a personalized, engaging learning game.

### 1.2 Scope

This MVP covers:
- Player identity and personalization
- Local scoreboard with persistent storage
- Four difficulty levels with tense progression
- Points system with difficulty multipliers and streak bonuses
- Enhanced UI with start screen and results screen

### 1.3 References

- Brainstorming Session: `docs/analysis/brainstorming-session-2025-12-17.md`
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

Transform Spanish verb conjugation practice from anonymous memorization into a personalized game that motivates consistent practice through identity, progress tracking, and gamification.

### 2.2 Target Users

| Persona | Description | Key Motivation |
|---------|-------------|----------------|
| **Busy Professional** | 5-10 min sessions, learning for travel/work | Efficiency, visible progress |
| **Student** | Exam prep, needs mastery | Achievement, completeness |
| **Achiever** | Loves games, wants high scores | Competition, streaks, records |

### 2.3 Key Value Propositions

1. **Zero friction** - No accounts, instant play
2. **Personalized** - Your name, your scores, your progress
3. **Progressive challenge** - 4 difficulty levels to grow into
4. **Local-first privacy** - All data stays on your device

---

## 3. Functional Requirements

### 3.1 Player Identity (FR-100)

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-101 | System SHALL display a name input field on the start screen | Must Have |
| FR-102 | System SHALL store player name in localStorage | Must Have |
| FR-103 | System SHALL pre-fill name field if previously stored | Must Have |
| FR-104 | System SHALL display player name during gameplay | Must Have |
| FR-105 | System SHALL use "Player" as default if no name entered | Must Have |
| FR-106 | Name input SHALL have maximum 20 characters | Should Have |

**localStorage key:** `svt_player`
```json
{
  "name": "string",
  "lastDifficulty": "easy|medium|hard|expert"
}
```

### 3.2 Difficulty Levels (FR-200)

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-201 | System SHALL provide 4 difficulty levels: Easy, Medium, Hard, Expert | Must Have |
| FR-202 | Easy difficulty SHALL include only: presente | Must Have |
| FR-203 | Medium difficulty SHALL include: presente, pretérito, imperfecto | Must Have |
| FR-204 | Hard difficulty SHALL include: presente, pretérito, imperfecto, futuro, condicional | Must Have |
| FR-205 | Expert difficulty SHALL include all 6 tenses | Must Have |
| FR-206 | System SHALL display difficulty selection on start screen | Must Have |
| FR-207 | System SHALL remember last selected difficulty | Should Have |
| FR-208 | System SHALL display current difficulty during gameplay | Should Have |

**Difficulty Configuration:**
```javascript
const DIFFICULTY = {
  easy: { tenses: ['presente'], multiplier: 1, label: 'Easy' },
  medium: { tenses: ['presente', 'preterito', 'imperfecto'], multiplier: 1.5, label: 'Medium' },
  hard: { tenses: ['presente', 'preterito', 'imperfecto', 'futuro', 'condicional'], multiplier: 2, label: 'Hard' },
  expert: { tenses: ['presente', 'preterito', 'imperfecto', 'futuro', 'condicional', 'perfecto'], multiplier: 3, label: 'Expert' }
};
```

### 3.3 Scoring System (FR-300)

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-301 | System SHALL award 10 base points for each correct answer | Must Have |
| FR-302 | System SHALL apply difficulty multiplier to base points | Must Have |
| FR-303 | System SHALL award streak bonus (+5 points per streak level) | Must Have |
| FR-304 | System SHALL reset streak to 0 on incorrect answer | Must Have |
| FR-305 | System SHALL display current streak during gameplay | Must Have |
| FR-306 | System SHALL display running score during gameplay | Must Have |
| FR-307 | System SHALL track maximum streak achieved in session | Should Have |

**Scoring Formula:**
```
points_per_question = (10 × difficulty_multiplier) + (streak × 5)

Examples:
- Easy, no streak: (10 × 1) + (0 × 5) = 10 points
- Medium, 3-streak: (10 × 1.5) + (3 × 5) = 30 points
- Expert, 5-streak: (10 × 3) + (5 × 5) = 55 points

Maximum possible: 525 points (Expert, perfect 10-question game)
```

### 3.4 Local Scoreboard (FR-400)

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-401 | System SHALL store top 10 scores in localStorage | Must Have |
| FR-402 | Each score entry SHALL include: playerName, score, difficulty, date, maxStreak, correctAnswers | Must Have |
| FR-403 | System SHALL sort scoreboard by score (descending) | Must Have |
| FR-404 | System SHALL display scoreboard accessible from start screen | Must Have |
| FR-405 | System SHALL highlight new high score on results screen | Should Have |
| FR-406 | System SHALL allow clearing scoreboard (with confirmation) | Could Have |

**localStorage key:** `svt_scores`
```json
[
  {
    "id": "uuid",
    "playerName": "string",
    "score": 285,
    "difficulty": "hard",
    "correctAnswers": 8,
    "maxStreak": 5,
    "date": "2025-12-17T10:30:00Z"
  }
]
```

### 3.5 Game Flow (FR-500)

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-501 | Each game session SHALL consist of 10 questions | Must Have |
| FR-502 | System SHALL randomly select verb, tense, and pronoun for each question | Must Have |
| FR-503 | System SHALL only select tenses available for current difficulty | Must Have |
| FR-504 | System SHALL display progress indicator (Question X/10) | Must Have |
| FR-505 | System SHALL display correct answer when user is incorrect | Must Have |
| FR-506 | System SHALL normalize answers (ignore accents/case) for comparison | Must Have |
| FR-507 | System SHALL support Enter key to submit answer | Must Have |
| FR-508 | System SHALL auto-focus input field on each question | Should Have |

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

### 4.3 Maintainability (NFR-300)

| ID | Requirement |
|----|-------------|
| NFR-301 | Single HTML file with embedded CSS/JS |
| NFR-302 | Verb data externalized in questions.json |
| NFR-303 | Clear separation of concerns in code structure |

---

## 5. User Interface Requirements

### 5.1 Screen Flow

```
┌─────────────────────┐
│    START SCREEN     │
│  ┌───────────────┐  │
│  │ Your Name: __ │  │
│  └───────────────┘  │
│                     │
│  [Easy][Med][Hard]  │
│      [Expert]       │
│                     │
│   [ Start Game ]    │
│   [Leaderboard]     │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│    GAME SCREEN      │
│  Name: Or  🔥3      │
│  Score: 45  Q: 4/10 │
│  ─────────────────  │
│      HABLAR         │
│   Tense: Pretérito  │
│   Pronoun: yo       │
│  [____________]     │
│     [Check]         │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│   RESULTS SCREEN    │
│                     │
│    🎉 Great Job!    │
│    Score: 285       │
│    8/10 correct     │
│    Best streak: 5   │
│                     │
│  ⭐ NEW HIGH SCORE! │
│                     │
│   [Play Again]      │
│   [Main Menu]       │
└─────────────────────┘
```

### 5.2 Start Screen (UI-100)

| Element | Specification |
|---------|---------------|
| Title | "Spanish Verb Trainer" - h1, centered |
| Name Input | Text field, placeholder "Enter your name", max 20 chars, pre-filled if stored |
| Difficulty Selector | 4 buttons (Easy/Medium/Hard/Expert), selected state highlighted |
| Start Button | Primary action, "Start Game" |
| Leaderboard Button | Secondary action, opens leaderboard modal/section |

### 5.3 Game Screen (UI-200)

| Element | Specification |
|---------|---------------|
| Header | Player name, current score, streak indicator (🔥 + number) |
| Progress | "Question X/10" |
| Question Card | Verb infinitive (large), Tense name + explanation, Pronoun |
| Answer Input | Text field, auto-focused, placeholder "Type conjugation..." |
| Submit Button | "Check" button (or Enter key) |
| Feedback Area | Green for correct, Red for incorrect + correct answer |
| Next Button | Appears after answer, proceeds to next question |

### 5.4 Results Screen (UI-300)

| Element | Specification |
|---------|---------------|
| Title | "Game Over!" or celebratory message |
| Score Display | Large score number with difficulty badge |
| Stats | "X/10 correct", "Best streak: X" |
| High Score Alert | Highlighted banner if new personal best |
| Play Again Button | Primary action, restarts with same settings |
| Main Menu Button | Secondary action, returns to start screen |

### 5.5 Leaderboard (UI-400)

| Element | Specification |
|---------|---------------|
| Title | "Leaderboard" or "Top Scores" |
| Table | Rank, Name, Score, Difficulty, Date |
| Rows | Top 10 scores, sorted by score descending |
| Close Button | Returns to start screen |

---

## 6. Data Requirements

### 6.1 localStorage Schema

**Key: `svt_player`**
```typescript
interface Player {
  name: string;           // Max 20 chars
  lastDifficulty: 'easy' | 'medium' | 'hard' | 'expert';
}
```

**Key: `svt_scores`**
```typescript
interface ScoreEntry {
  id: string;             // UUID
  playerName: string;
  score: number;
  difficulty: string;
  correctAnswers: number; // Out of 10
  maxStreak: number;
  date: string;           // ISO 8601
}
type Scores = ScoreEntry[]; // Max 10 entries, sorted by score desc
```

### 6.2 questions.json (Existing)

No changes required to the existing verb data structure.

---

## 7. User Stories

### Epic 1: Player Identity

**US-101: Enter Player Name**
> As a player, I want to enter my name so that my scores are personalized.

**Acceptance Criteria:**
- [ ] Name input field on start screen
- [ ] Name stored in localStorage on game start
- [ ] Name pre-filled on return visits
- [ ] Default "Player" if empty
- [ ] Max 20 characters

**US-102: See My Name During Game**
> As a player, I want to see my name during gameplay so I feel invested.

**Acceptance Criteria:**
- [ ] Player name displayed in game header
- [ ] Name appears on results screen
- [ ] Name saved with score entries

---

### Epic 2: Difficulty System

**US-201: Select Difficulty**
> As a player, I want to choose my difficulty level to practice at my skill level.

**Acceptance Criteria:**
- [ ] Four difficulty buttons on start screen
- [ ] Visual indication of selected difficulty
- [ ] Selection persists across sessions
- [ ] Default to Easy for new players

**US-202: Progressive Tense Complexity**
> As a player, I want harder difficulties to include more tenses.

**Acceptance Criteria:**
- [ ] Easy: presente only
- [ ] Medium: presente, pretérito, imperfecto
- [ ] Hard: + futuro, condicional
- [ ] Expert: all 6 tenses

---

### Epic 3: Scoring System

**US-301: Earn Points**
> As a player, I want to earn points for correct answers.

**Acceptance Criteria:**
- [ ] 10 base points per correct answer
- [ ] Difficulty multiplier applied (1x/1.5x/2x/3x)
- [ ] Running score displayed during game
- [ ] Final score shown on results

**US-302: Streak Bonuses**
> As a player, I want bonus points for answer streaks.

**Acceptance Criteria:**
- [ ] Streak counter increments on correct answer
- [ ] Streak resets to 0 on incorrect
- [ ] Bonus: streak × 5 points added
- [ ] Visual streak indicator (🔥 + number)

---

### Epic 4: Leaderboard

**US-401: View Leaderboard**
> As a player, I want to see top scores to compete with myself.

**Acceptance Criteria:**
- [ ] Leaderboard shows top 10 scores
- [ ] Displays: rank, name, score, difficulty, date
- [ ] Sorted by score descending
- [ ] Accessible from start screen

**US-402: Save Score**
> As a player, I want my score saved automatically.

**Acceptance Criteria:**
- [ ] Score saved to localStorage after each game
- [ ] Only top 10 retained
- [ ] New high score highlighted on results

---

### Epic 5: Game Flow

**US-501: Play Complete Session**
> As a player, I want to play a 10-question session.

**Acceptance Criteria:**
- [ ] 10 questions per game
- [ ] Random verb/tense/pronoun selection
- [ ] Tenses filtered by difficulty
- [ ] Progress indicator (X/10)

**US-502: Receive Feedback**
> As a player, I want immediate feedback on my answers.

**Acceptance Criteria:**
- [ ] Correct: green feedback, points shown
- [ ] Incorrect: red feedback, correct answer displayed
- [ ] Next button to proceed

---

## 8. Acceptance Criteria

### 8.1 MVP Completion Checklist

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

**Scoring System:**
- [ ] Base points (10) awarded correctly
- [ ] Difficulty multipliers applied
- [ ] Streak bonus calculated correctly
- [ ] Score displays in real-time

**Leaderboard:**
- [ ] Top 10 scores saved
- [ ] Sorted by score descending
- [ ] All fields displayed
- [ ] Accessible from start screen

**Game Flow:**
- [ ] 10 questions per session
- [ ] Random selection within difficulty
- [ ] Feedback shown correctly
- [ ] Results displayed at end

---

## 9. Out of Scope

The following are explicitly excluded from this MVP:

| Feature | Reason |
|---------|--------|
| User accounts / cloud sync | Complexity, requires backend |
| Global leaderboard | Requires backend |
| Audio pronunciation | Scope creep |
| Achievements / badges | Phase 2 |
| Timed mode | Phase 2 |
| Additional languages | Phase 2 |
| Subjunctive tenses | Content expansion for Phase 2 |

---

## Appendix A: Scoring Examples

| Scenario | Calculation | Points |
|----------|-------------|--------|
| Easy, no streak | (10 × 1) + (0 × 5) | 10 |
| Easy, 3 streak | (10 × 1) + (3 × 5) | 25 |
| Medium, no streak | (10 × 1.5) + (0 × 5) | 15 |
| Medium, 5 streak | (10 × 1.5) + (5 × 5) | 40 |
| Hard, no streak | (10 × 2) + (0 × 5) | 20 |
| Hard, 7 streak | (10 × 2) + (7 × 5) | 55 |
| Expert, no streak | (10 × 3) + (0 × 5) | 30 |
| Expert, 9 streak | (10 × 3) + (9 × 5) | 75 |

**Maximum possible (Expert, perfect game):** 525 points

---

**PRD Complete** ✅

**Document:** `docs/prd-spanish-verb-trainer-gamification.md`
**Ready for:** Architecture review and implementation
