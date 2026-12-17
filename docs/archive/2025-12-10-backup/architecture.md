---
project_name: 'spanish-verb-trainer'
date: '2025-12-10'
version: '1.0'
status: 'approved'
references:
  - 'docs/analysis/product-brief-spanish-verb-trainer-2025-12-10.md'
  - 'docs/prd-spanish-verb-trainer.md'
---

# Architecture Document: Spanish Verb Trainer

## Table of Contents

1. [Overview](#1-overview)
2. [System Architecture](#2-system-architecture)
3. [Component Design](#3-component-design)
4. [Data Architecture](#4-data-architecture)
5. [State Management](#5-state-management)
6. [UI Architecture](#6-ui-architecture)
7. [Technical Decisions](#7-technical-decisions)
8. [File Structure](#8-file-structure)

---

## 1. Overview

### 1.1 Architecture Goals

| Goal | Approach |
|------|----------|
| Simplicity | Single HTML file, no build tools |
| Zero Dependencies | Vanilla JS, Tailwind via CDN |
| Offline Capable | Static files, localStorage persistence |
| Maintainability | Clear separation of concerns in code |
| Performance | Minimal DOM manipulation, efficient selectors |

### 1.2 Architecture Style

**Client-Side Single Page Application (SPA)**
- No server-side rendering
- No framework (React, Vue, etc.)
- Screen-based navigation via DOM show/hide
- All state managed in JavaScript

### 1.3 Technology Stack

| Layer | Technology | Rationale |
|-------|------------|-----------|
| Markup | HTML5 | Standard, semantic |
| Styling | Tailwind CSS (CDN) | Rapid development, responsive |
| Logic | Vanilla JavaScript (ES6+) | No dependencies, full control |
| Persistence | localStorage API | Built-in, no backend needed |
| Data | JSON file | Easy to maintain verb database |

---

## 2. System Architecture

### 2.1 High-Level Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        Browser                               │
│  ┌───────────────────────────────────────────────────────┐  │
│  │                    index.html                          │  │
│  │  ┌─────────────┐  ┌─────────────┐  ┌──────────────┐   │  │
│  │  │   <head>    │  │   <body>    │  │  <script>    │   │  │
│  │  │  Tailwind   │  │   Screens   │  │  Game Logic  │   │  │
│  │  │   Styles    │  │   & Modals  │  │              │   │  │
│  │  └─────────────┘  └─────────────┘  └──────────────┘   │  │
│  └───────────────────────────────────────────────────────┘  │
│                              │                               │
│                              ▼                               │
│  ┌───────────────────────────────────────────────────────┐  │
│  │                   JavaScript Runtime                   │  │
│  │  ┌─────────────┐  ┌─────────────┐  ┌──────────────┐   │  │
│  │  │   State     │  │    DOM      │  │  Storage     │   │  │
│  │  │  Manager    │  │  Controller │  │  Interface   │   │  │
│  │  └─────────────┘  └─────────────┘  └──────────────┘   │  │
│  └───────────────────────────────────────────────────────┘  │
│                              │                               │
│              ┌───────────────┴───────────────┐              │
│              ▼                               ▼              │
│  ┌─────────────────────┐         ┌─────────────────────┐   │
│  │   questions.json    │         │    localStorage     │   │
│  │   (fetch on load)   │         │   (persist data)    │   │
│  └─────────────────────┘         └─────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### 2.2 Data Flow

```
User Action → Event Handler → State Update → DOM Update → Visual Feedback
                                   │
                                   ▼
                            localStorage (if persistence needed)
```

### 2.3 Screen Navigation

```
                    ┌──────────────┐
                    │ Start Screen │◄─────────────────┐
                    └──────┬───────┘                  │
                           │ [Start Game]             │
                           ▼                          │
                    ┌──────────────┐                  │
              ┌────►│ Game Screen  │                  │
              │     └──────┬───────┘                  │
              │            │ [After Q10]              │
   [Next Q]   │            ▼                          │
              │     ┌──────────────┐                  │
              └─────│   Question   │                  │
                    │   Answered   │                  │
                    └──────┬───────┘                  │
                           │                          │
                           ▼                          │
                    ┌──────────────┐    [Main Menu]   │
                    │Results Screen│──────────────────┘
                    └──────────────┘
                           │
                    [Play Again]
                           │
                           ▼
                    (Reset & Start)
```

---

## 3. Component Design

### 3.1 Logical Components

```
┌─────────────────────────────────────────────────────────────┐
│                      Game Application                        │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │   Config    │  │    Data     │  │       Utils         │  │
│  │  - settings │  │  - verbs    │  │  - normalizeString  │  │
│  │  - scoring  │  │  - tenses   │  │  - generateUUID     │  │
│  │  - storage  │  │  - pronouns │  │  - formatDate       │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │   State     │  │   Storage   │  │     Game Logic      │  │
│  │  - player   │  │  - save     │  │  - generateQuestion │  │
│  │  - session  │  │  - load     │  │  - checkAnswer      │  │
│  │  - screen   │  │  - clear    │  │  - calculateScore   │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │    UI       │  │   Events    │  │      Screens        │  │
│  │  - render   │  │  - handlers │  │  - start            │  │
│  │  - update   │  │  - bindings │  │  - game             │  │
│  │  - animate  │  │             │  │  - results          │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### 3.2 Component Responsibilities

| Component | Responsibility |
|-----------|----------------|
| **Config** | Game constants, difficulty settings, scoring rules |
| **Data** | Verb database loaded from JSON |
| **Utils** | Pure helper functions (string normalization, UUID, dates) |
| **State** | Central game state object, state transitions |
| **Storage** | localStorage read/write operations |
| **Game Logic** | Core game mechanics (questions, scoring, streaks) |
| **UI** | DOM manipulation, rendering, animations |
| **Events** | Event listener setup, handler functions |
| **Screens** | Screen-specific logic and transitions |

---

## 4. Data Architecture

### 4.1 External Data (questions.json)

```json
{
  "pronouns": ["yo", "tú", "él/ella/usted", "nosotros/nosotras", "ellos/ellas/ustedes"],
  "tenses": ["presente", "preterito", "imperfecto", "futuro", "condicional", "perfecto"],
  "tenseExplanations": {
    "presente": "Used for actions happening now...",
    ...
  },
  "tensesExamples": {
    "presente": { "spanish": "...", "english": "..." },
    ...
  },
  "maxQuestions": 10,
  "verbs": [
    {
      "infinitive": "hablar",
      "meaning": "to speak",
      "conjugations": {
        "presente": ["hablo", "hablas", "habla", "hablamos", "hablan"],
        ...
      }
    }
  ]
}
```

### 4.2 localStorage Schema

**Key: `svt_player`**
```typescript
interface PlayerData {
  name: string;           // Player's display name
  lastDifficulty: string; // Last selected difficulty
}
```

**Key: `svt_scores`**
```typescript
interface ScoreEntry {
  id: string;             // UUID
  playerName: string;     // Name at time of score
  score: number;          // Final score
  difficulty: string;     // easy|medium|hard|expert
  correctAnswers: number; // Out of 10
  maxStreak: number;      // Best streak in session
  date: string;           // ISO 8601 timestamp
}
type Scores = ScoreEntry[]; // Max 10 entries
```

**Key: `svt_stats`**
```typescript
interface Stats {
  totalGames: number;
  totalQuestions: number;
  totalCorrect: number;
  gamesPerDifficulty: {
    easy: number;
    medium: number;
    hard: number;
    expert: number;
  };
}
```

### 4.3 Data Flow Diagram

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│  questions.json │────►│   Game State    │────►│   localStorage  │
│  (read-only)    │     │   (runtime)     │     │   (persist)     │
└─────────────────┘     └─────────────────┘     └─────────────────┘
        │                       │                       │
        │                       │                       │
        ▼                       ▼                       ▼
   Verb Data              Current Session          Player Data
   Tenses                 Score/Streak             Leaderboard
   Pronouns               Question State           Statistics
```

---

## 5. State Management

### 5.1 State Object Structure

```javascript
const state = {
  // ─── Player Data ───────────────────────────────
  player: {
    name: '',              // Current player name
    lastDifficulty: 'easy' // Persisted preference
  },

  // ─── Game Configuration ────────────────────────
  config: {
    difficulty: 'easy',    // Current game difficulty
    maxQuestions: 10,      // Questions per session
    basePoints: 10,        // Points per correct answer
    streakBonus: 5         // Bonus per streak level
  },

  // ─── Session State ─────────────────────────────
  session: {
    isActive: false,       // Game in progress?
    questionNumber: 0,     // Current question (1-10)
    score: 0,              // Running total
    streak: 0,             // Current streak
    maxStreak: 0,          // Best streak this session
    correctAnswers: 0,     // Total correct
    answers: []            // History of answers
  },

  // ─── Current Question ──────────────────────────
  question: {
    verb: null,            // Current verb object
    tense: '',             // Selected tense
    pronoun: '',           // Selected pronoun
    pronounIndex: 0,       // Index for lookup
    correctAnswer: '',     // Expected answer
    isAnswered: false      // Has user submitted?
  },

  // ─── UI State ──────────────────────────────────
  ui: {
    currentScreen: 'start', // start|game|results
    modalOpen: null,        // leaderboard|stats|null
    showExample: false      // Example sentence visible?
  },

  // ─── Loaded Data ───────────────────────────────
  data: {
    verbs: [],             // From questions.json
    pronouns: [],
    tenses: [],
    tenseExplanations: {},
    tensesExamples: {}
  }
};
```

### 5.2 State Transitions

```
┌─────────────────────────────────────────────────────────────┐
│                    State Machine                             │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  IDLE ──[load data]──► READY                                │
│                          │                                   │
│                    [start game]                              │
│                          │                                   │
│                          ▼                                   │
│                       PLAYING ◄────────────┐                │
│                          │                 │                 │
│                   [submit answer]     [next question]        │
│                          │                 │                 │
│                          ▼                 │                 │
│                      ANSWERED ─────────────┘                │
│                          │                                   │
│                   [question 10]                              │
│                          │                                   │
│                          ▼                                   │
│                      GAME_OVER                               │
│                          │                                   │
│              ┌───────────┴───────────┐                      │
│        [play again]            [main menu]                   │
│              │                       │                       │
│              ▼                       ▼                       │
│           PLAYING                  READY                     │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### 5.3 State Update Pattern

```javascript
// Immutable-style updates (but mutable for simplicity)
function updateState(path, value) {
  // path: 'session.score' or 'ui.currentScreen'
  const keys = path.split('.');
  let obj = state;
  for (let i = 0; i < keys.length - 1; i++) {
    obj = obj[keys[i]];
  }
  obj[keys[keys.length - 1]] = value;

  // Trigger re-render if needed
  renderCurrentScreen();
}
```

---

## 6. UI Architecture

### 6.1 DOM Structure

```html
<body>
  <!-- Main Container -->
  <div id="app" class="game-container">

    <!-- Start Screen -->
    <div id="screen-start" class="screen">
      <h1>Spanish Verb Trainer</h1>
      <input id="player-name" />
      <div id="difficulty-selector">
        <button data-difficulty="easy">Easy</button>
        <button data-difficulty="medium">Medium</button>
        <button data-difficulty="hard">Hard</button>
        <button data-difficulty="expert">Expert</button>
      </div>
      <button id="btn-start">Start Game</button>
      <button id="btn-leaderboard">Leaderboard</button>
      <button id="btn-stats">Stats</button>
    </div>

    <!-- Game Screen -->
    <div id="screen-game" class="screen hidden">
      <header id="game-header">
        <span id="display-player"></span>
        <span id="display-score"></span>
        <span id="display-streak"></span>
      </header>
      <div id="progress-bar"></div>
      <div id="question-card">
        <p id="verb-infinitive"></p>
        <p id="verb-meaning"></p>
        <p id="tense-name"></p>
        <p id="tense-explanation"></p>
        <p id="pronoun"></p>
      </div>
      <input id="answer-input" />
      <button id="btn-check">Check</button>
      <button id="btn-example">Show Example</button>
      <div id="example-container" class="hidden"></div>
      <div id="feedback-area"></div>
      <button id="btn-next" class="hidden">Next</button>
    </div>

    <!-- Results Screen -->
    <div id="screen-results" class="screen hidden">
      <h2 id="results-title"></h2>
      <p id="results-score"></p>
      <p id="results-accuracy"></p>
      <p id="results-streak"></p>
      <div id="high-score-alert" class="hidden"></div>
      <button id="btn-play-again">Play Again</button>
      <button id="btn-main-menu">Main Menu</button>
    </div>

  </div>

  <!-- Modals -->
  <div id="modal-leaderboard" class="modal hidden">...</div>
  <div id="modal-stats" class="modal hidden">...</div>
</body>
```

### 6.2 Screen Management

```javascript
const screens = {
  start: document.getElementById('screen-start'),
  game: document.getElementById('screen-game'),
  results: document.getElementById('screen-results')
};

function showScreen(screenName) {
  Object.values(screens).forEach(s => s.classList.add('hidden'));
  screens[screenName].classList.remove('hidden');
  state.ui.currentScreen = screenName;
}
```

### 6.3 Component Render Functions

| Function | Purpose |
|----------|---------|
| `renderStartScreen()` | Player name, difficulty, buttons |
| `renderGameScreen()` | Question, input, score, streak |
| `renderResultsScreen()` | Final score, stats, high score |
| `renderLeaderboard()` | Top 10 scores table |
| `renderStats()` | Lifetime statistics |
| `renderFeedback(correct)` | Correct/incorrect animation |

---

## 7. Technical Decisions

### 7.1 Decision Log

| Decision | Options Considered | Choice | Rationale |
|----------|-------------------|--------|-----------|
| Framework | React, Vue, Vanilla | Vanilla JS | Simplicity, no build step, learning exercise |
| CSS | Custom, Bootstrap, Tailwind | Tailwind CDN | Rapid development, responsive utilities |
| Storage | localStorage, IndexedDB | localStorage | Simpler API, sufficient for needs |
| State | Redux-like, simple object | Simple object | Overkill for small app, direct mutation OK |
| File structure | Multi-file, single HTML | Single HTML | Easy deployment, no bundler needed |

### 7.2 Browser APIs Used

| API | Purpose |
|-----|---------|
| `localStorage` | Persist player data, scores, stats |
| `fetch` | Load questions.json |
| `querySelector` / `getElementById` | DOM access |
| `addEventListener` | Event handling |
| `classList` | CSS class manipulation |
| `crypto.randomUUID()` | Generate unique IDs (with fallback) |

### 7.3 Performance Considerations

1. **Minimize DOM queries** - Cache element references at init
2. **Event delegation** - Single listener on parent for similar elements
3. **Efficient rendering** - Only update changed elements
4. **Lazy modal rendering** - Don't render until opened

---

## 8. File Structure

### 8.1 Current Structure

```
spanish-verb-trainer/
├── index.html          # Main application (HTML + CSS + JS)
├── questions.json      # Verb database
└── docs/
    ├── analysis/
    │   └── product-brief-spanish-verb-trainer-2025-12-10.md
    ├── prd-spanish-verb-trainer.md
    ├── architecture.md          # This document
    ├── bmm-workflow-status.yaml
    └── stories/
        ├── epic-1-player-identity.md
        ├── epic-2-difficulty-system.md
        ├── epic-3-scoring-system.md
        ├── epic-4-leaderboard.md
        └── epic-5-game-flow.md
```

### 8.2 index.html Internal Structure

```html
<!DOCTYPE html>
<html>
<head>
  <!-- Meta, Title, Tailwind CDN -->
  <style>
    /* Custom styles beyond Tailwind */
  </style>
</head>
<body>
  <!-- Screen: Start -->
  <!-- Screen: Game -->
  <!-- Screen: Results -->
  <!-- Modal: Leaderboard -->
  <!-- Modal: Stats -->

  <script>
    // ═══════════════════════════════════════════════
    // CONFIGURATION
    // ═══════════════════════════════════════════════
    const CONFIG = { ... };
    const DIFFICULTY = { ... };

    // ═══════════════════════════════════════════════
    // STATE
    // ═══════════════════════════════════════════════
    let state = { ... };

    // ═══════════════════════════════════════════════
    // UTILS
    // ═══════════════════════════════════════════════
    function normalizeString(str) { ... }
    function generateUUID() { ... }
    function formatDate(date) { ... }

    // ═══════════════════════════════════════════════
    // STORAGE
    // ═══════════════════════════════════════════════
    const Storage = {
      loadPlayer() { ... },
      savePlayer() { ... },
      loadScores() { ... },
      saveScore(entry) { ... },
      loadStats() { ... },
      updateStats() { ... }
    };

    // ═══════════════════════════════════════════════
    // GAME LOGIC
    // ═══════════════════════════════════════════════
    function startGame() { ... }
    function generateQuestion() { ... }
    function checkAnswer() { ... }
    function calculatePoints() { ... }
    function endGame() { ... }

    // ═══════════════════════════════════════════════
    // UI / RENDERING
    // ═══════════════════════════════════════════════
    const UI = {
      elements: { ... },  // Cached DOM refs
      showScreen(name) { ... },
      renderQuestion() { ... },
      renderFeedback(correct) { ... },
      renderResults() { ... },
      renderLeaderboard() { ... },
      renderStats() { ... }
    };

    // ═══════════════════════════════════════════════
    // EVENT HANDLERS
    // ═══════════════════════════════════════════════
    function setupEventListeners() { ... }
    function handleStartClick() { ... }
    function handleCheckClick() { ... }
    function handleNextClick() { ... }
    function handleDifficultySelect(e) { ... }

    // ═══════════════════════════════════════════════
    // INITIALIZATION
    // ═══════════════════════════════════════════════
    async function init() {
      await loadQuestions();
      Storage.loadPlayer();
      setupEventListeners();
      UI.showScreen('start');
    }

    document.addEventListener('DOMContentLoaded', init);
  </script>
</body>
</html>
```

---

## Appendix A: Scoring Algorithm

```javascript
function calculatePoints(isCorrect) {
  if (!isCorrect) {
    state.session.streak = 0;
    return 0;
  }

  const { basePoints, streakBonus } = CONFIG;
  const multiplier = DIFFICULTY[state.config.difficulty].multiplier;
  const streak = state.session.streak;

  const points = Math.floor(basePoints * multiplier) + (streak * streakBonus);

  state.session.streak++;
  state.session.maxStreak = Math.max(state.session.maxStreak, state.session.streak);

  return points;
}
```

---

## Appendix B: localStorage Keys

| Key | Type | Max Size |
|-----|------|----------|
| `svt_player` | Object | ~100 bytes |
| `svt_scores` | Array[10] | ~2 KB |
| `svt_stats` | Object | ~200 bytes |

Total estimated: < 3 KB (well under 5MB localStorage limit)

---

**Architecture Document Complete** ✅
