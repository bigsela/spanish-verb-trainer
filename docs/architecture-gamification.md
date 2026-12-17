---
project_name: 'spanish-verb-trainer'
date: '2025-12-17'
version: '1.0'
status: 'approved'
references:
  - 'docs/prd-spanish-verb-trainer-gamification.md'
---

# Architecture Document: Spanish Verb Trainer Gamification

## 1. Overview

### 1.1 Architecture Style
**Client-Side Single Page Application (SPA)**
- Single HTML file with embedded CSS/JS
- No backend, no build tools
- Screen-based navigation via DOM show/hide
- localStorage for all persistence

### 1.2 Technology Stack

| Layer | Technology |
|-------|------------|
| Markup | HTML5 |
| Styling | Tailwind CSS (CDN) |
| Logic | Vanilla JavaScript (ES6+) |
| Persistence | localStorage API |
| Data | JSON file (questions.json) |

---

## 2. System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                      Browser                             │
│  ┌─────────────────────────────────────────────────┐    │
│  │                  index.html                      │    │
│  │  ┌───────────┐ ┌───────────┐ ┌───────────────┐  │    │
│  │  │  <style>  │ │  <body>   │ │   <script>    │  │    │
│  │  │ Tailwind  │ │  Screens  │ │  Game Logic   │  │    │
│  │  └───────────┘ └───────────┘ └───────────────┘  │    │
│  └─────────────────────────────────────────────────┘    │
│                          │                               │
│          ┌───────────────┴───────────────┐              │
│          ▼                               ▼              │
│  ┌───────────────┐               ┌───────────────┐      │
│  │questions.json │               │  localStorage │      │
│  │  (read-only)  │               │  (persist)    │      │
│  └───────────────┘               └───────────────┘      │
└─────────────────────────────────────────────────────────┘
```

---

## 3. Screen Architecture

### 3.1 Three-Screen Pattern

```
START SCREEN ──► GAME SCREEN ──► RESULTS SCREEN
     ▲                                  │
     └──────────────────────────────────┘
```

### 3.2 Screen Switching
```javascript
// All screens exist in DOM, toggle with 'hidden' class
function showScreen(screenName) {
  document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
  document.getElementById(`screen-${screenName}`).classList.remove('hidden');
}
```

---

## 4. State Management

### 4.1 Game State Object
```javascript
const state = {
  // Player
  player: { name: '', lastDifficulty: 'easy' },

  // Session
  difficulty: 'easy',
  questionNumber: 0,
  score: 0,
  streak: 0,
  maxStreak: 0,
  correctAnswers: 0,

  // Current Question
  currentVerb: null,
  currentTense: '',
  currentPronoun: '',
  currentAnswer: '',
  isAnswered: false
};
```

---

## 5. localStorage Schema

### 5.1 Keys and Structure

| Key | Structure | Max Size |
|-----|-----------|----------|
| `svt_player` | `{ name, lastDifficulty }` | ~100 bytes |
| `svt_scores` | `[{ id, playerName, score, difficulty, correctAnswers, maxStreak, date }]` | ~2 KB |

### 5.2 Storage Interface
```javascript
const Storage = {
  getPlayer: () => JSON.parse(localStorage.getItem('svt_player')) || { name: '', lastDifficulty: 'easy' },
  setPlayer: (player) => localStorage.setItem('svt_player', JSON.stringify(player)),
  getScores: () => JSON.parse(localStorage.getItem('svt_scores')) || [],
  addScore: (entry) => {
    const scores = Storage.getScores();
    scores.push(entry);
    scores.sort((a, b) => b.score - a.score);
    localStorage.setItem('svt_scores', JSON.stringify(scores.slice(0, 10)));
  }
};
```

---

## 6. Difficulty Configuration

```javascript
const DIFFICULTY = {
  easy:   { tenses: ['presente'], multiplier: 1 },
  medium: { tenses: ['presente', 'preterito', 'imperfecto'], multiplier: 1.5 },
  hard:   { tenses: ['presente', 'preterito', 'imperfecto', 'futuro', 'condicional'], multiplier: 2 },
  expert: { tenses: ['presente', 'preterito', 'imperfecto', 'futuro', 'condicional', 'perfecto'], multiplier: 3 }
};
```

---

## 7. Scoring Algorithm

```javascript
function calculatePoints(isCorrect) {
  if (!isCorrect) {
    state.streak = 0;
    return 0;
  }
  const basePoints = 10;
  const multiplier = DIFFICULTY[state.difficulty].multiplier;
  const streakBonus = state.streak * 5;

  state.streak++;
  state.maxStreak = Math.max(state.maxStreak, state.streak);

  return Math.floor(basePoints * multiplier) + streakBonus;
}
```

---

## 8. Key Functions

| Function | Purpose |
|----------|---------|
| `initApp()` | Load saved data, setup event listeners, show start screen |
| `startGame()` | Reset session state, show game screen, generate first question |
| `generateQuestion()` | Select random verb/tense/pronoun based on difficulty |
| `checkAnswer()` | Validate input, update score/streak, show feedback |
| `endGame()` | Calculate final score, save to leaderboard, show results |
| `showScreen(name)` | Toggle between start/game/results screens |

---

## 9. DOM Structure

```html
<body>
  <!-- Start Screen -->
  <div id="screen-start" class="screen">
    <input id="player-name" />
    <div id="difficulty-buttons">...</div>
    <button id="btn-start">Start Game</button>
    <button id="btn-leaderboard">Leaderboard</button>
  </div>

  <!-- Game Screen -->
  <div id="screen-game" class="screen hidden">
    <div id="game-header"><!-- name, score, streak --></div>
    <div id="question-card"><!-- verb, tense, pronoun --></div>
    <input id="answer-input" />
    <button id="btn-check">Check</button>
  </div>

  <!-- Results Screen -->
  <div id="screen-results" class="screen hidden">
    <div id="final-score">...</div>
    <button id="btn-play-again">Play Again</button>
    <button id="btn-main-menu">Main Menu</button>
  </div>

  <!-- Leaderboard Modal -->
  <div id="modal-leaderboard" class="hidden">...</div>
</body>
```

---

## 10. Implementation Notes

### 10.1 Preserve Existing Functionality
- Keep current answer normalization (strips accents)
- Keep current question generation logic
- Keep existing Tailwind styling patterns

### 10.2 New Code Organization
```javascript
// ═══ CONFIGURATION ═══
const DIFFICULTY = { ... };

// ═══ STATE ═══
const state = { ... };

// ═══ STORAGE ═══
const Storage = { ... };

// ═══ GAME LOGIC ═══
function startGame() { ... }
function generateQuestion() { ... }
function checkAnswer() { ... }

// ═══ UI ═══
function showScreen(name) { ... }
function renderQuestion() { ... }
function renderResults() { ... }

// ═══ INIT ═══
document.addEventListener('DOMContentLoaded', initApp);
```

---

**Architecture Complete** ✅
