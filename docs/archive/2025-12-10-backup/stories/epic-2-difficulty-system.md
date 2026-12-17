# Epic 2: Difficulty System

**Epic ID:** EPIC-002
**Priority:** High
**Status:** Ready for Development

## Epic Overview

Implement a four-tier difficulty system that progressively introduces more tenses, allowing players to practice at their skill level and grow.

## Business Value

- Accommodates beginners and advanced learners
- Creates sense of progression and achievement
- Increases replay value

## Dependencies

- Epic 1 (Player Identity) - for storing difficulty preference

## Acceptance Criteria

- [ ] Four difficulty levels available: Easy, Medium, Hard, Expert
- [ ] Each level uses appropriate tenses
- [ ] Selection persists across sessions
- [ ] Current difficulty visible during gameplay

---

## Difficulty Configuration

| Level | Tenses | Multiplier |
|-------|--------|------------|
| Easy | presente | 1x |
| Medium | presente, pretérito, imperfecto | 1.5x |
| Hard | presente, pretérito, imperfecto, futuro, condicional | 2x |
| Expert | All 6 tenses | 3x |

---

## Stories

### Story 2.1: Difficulty Selector UI

**Story ID:** STORY-2.1
**Points:** 2
**Priority:** Must Have

#### Description

As a player, I want to see and select my difficulty level so I can play at my skill level.

#### Acceptance Criteria

```gherkin
GIVEN I am on the start screen
WHEN I view the interface
THEN I see 4 difficulty buttons: Easy, Medium, Hard, Expert

GIVEN the difficulty buttons are displayed
WHEN I click a difficulty button
THEN that button shows a selected/active state
AND other buttons show unselected state

GIVEN a difficulty is selected
WHEN I look at the buttons
THEN I can clearly see which one is selected (visual distinction)
```

#### Technical Notes

- Use data attributes: `data-difficulty="easy"`
- Active state: different background color, border, or scale
- Colors: Easy=green, Medium=yellow, Hard=orange, Expert=red

#### Implementation

```html
<div id="difficulty-selector" class="flex gap-2">
  <button data-difficulty="easy" class="btn-difficulty">Easy</button>
  <button data-difficulty="medium" class="btn-difficulty">Medium</button>
  <button data-difficulty="hard" class="btn-difficulty">Hard</button>
  <button data-difficulty="expert" class="btn-difficulty">Expert</button>
</div>
```

```javascript
function handleDifficultySelect(e) {
  const difficulty = e.target.dataset.difficulty;
  if (!difficulty) return;

  state.config.difficulty = difficulty;

  // Update UI
  document.querySelectorAll('[data-difficulty]').forEach(btn => {
    btn.classList.toggle('selected', btn.dataset.difficulty === difficulty);
  });
}
```

#### Tasks

- [ ] Add 4 difficulty buttons to start screen
- [ ] Add data-difficulty attributes
- [ ] Style buttons with appropriate colors
- [ ] Add selected state styling
- [ ] Implement click handler to update selection

---

### Story 2.2: Difficulty Persistence

**Story ID:** STORY-2.2
**Points:** 1
**Priority:** Should Have

#### Description

As a returning player, I want my last difficulty to be remembered so I can continue at my preferred level.

#### Acceptance Criteria

```gherkin
GIVEN I previously played on Hard difficulty
WHEN I return to the game
THEN Hard is pre-selected on the start screen

GIVEN I am a new player
WHEN I see the start screen for the first time
THEN Easy is selected by default
```

#### Technical Notes

- Store in `svt_player` localStorage key
- Default to 'easy' if no stored preference

#### Implementation

```javascript
// In Storage.loadPlayer()
state.config.difficulty = player.lastDifficulty || 'easy';

// In Storage.savePlayer()
localStorage.setItem('svt_player', JSON.stringify({
  name: state.player.name,
  lastDifficulty: state.config.difficulty  // Save current difficulty
}));
```

#### Tasks

- [ ] Load lastDifficulty from localStorage on init
- [ ] Pre-select the saved difficulty button
- [ ] Save difficulty when game starts
- [ ] Default to 'easy' for new players

---

### Story 2.3: Tense Filtering by Difficulty

**Story ID:** STORY-2.3
**Points:** 3
**Priority:** Must Have

#### Description

As a player on Easy, I want to only see presente tense questions so I'm not overwhelmed.

#### Acceptance Criteria

```gherkin
GIVEN I am playing on Easy difficulty
WHEN a question is generated
THEN the tense is always "presente"

GIVEN I am playing on Medium difficulty
WHEN a question is generated
THEN the tense is one of: presente, pretérito, imperfecto

GIVEN I am playing on Hard difficulty
WHEN a question is generated
THEN the tense is one of: presente, pretérito, imperfecto, futuro, condicional

GIVEN I am playing on Expert difficulty
WHEN a question is generated
THEN the tense can be any of the 6 available tenses
```

#### Technical Notes

- Define tense arrays per difficulty
- Filter before random selection

#### Implementation

```javascript
const DIFFICULTY = {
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

function generateQuestion() {
  const difficultyConfig = DIFFICULTY[state.config.difficulty];
  const availableTenses = difficultyConfig.tenses;

  // Random tense from available
  const tense = availableTenses[Math.floor(Math.random() * availableTenses.length)];

  // ... rest of question generation
}
```

#### Tasks

- [ ] Create DIFFICULTY configuration object
- [ ] Implement tense filtering in generateQuestion()
- [ ] Verify each difficulty uses correct tenses
- [ ] Add unit test / manual verification

---

### Story 2.4: Difficulty Display During Game

**Story ID:** STORY-2.4
**Points:** 1
**Priority:** Should Have

#### Description

As a player, I want to see my current difficulty during the game so I remember what level I'm playing.

#### Acceptance Criteria

```gherkin
GIVEN I am playing a game on Hard difficulty
WHEN I look at the game screen
THEN I see a badge or label showing "Hard"

GIVEN the difficulty is displayed
WHEN I view it
THEN it uses the difficulty's associated color
```

#### Technical Notes

- Small badge in corner of game screen or header
- Use difficulty color for the badge

#### Implementation

```html
<span id="difficulty-badge" class="px-2 py-1 rounded text-sm font-bold"></span>
```

```javascript
function showDifficultyBadge() {
  const config = DIFFICULTY[state.config.difficulty];
  const badge = document.getElementById('difficulty-badge');
  badge.textContent = config.label;
  badge.className = `px-2 py-1 rounded text-sm font-bold bg-${config.color}-600`;
}
```

#### Tasks

- [ ] Add difficulty badge element to game screen
- [ ] Update badge text on game start
- [ ] Style badge with difficulty color
- [ ] Position badge appropriately (header or corner)

---

### Story 2.5: Difficulty in Score Entry

**Story ID:** STORY-2.5
**Points:** 1
**Priority:** Must Have

#### Description

As a player, I want my score to show what difficulty I played so I can compare fair scores.

#### Acceptance Criteria

```gherkin
GIVEN I complete a game on Expert difficulty
WHEN my score is saved
THEN the difficulty "expert" is stored with the score

GIVEN I view the leaderboard
WHEN I see a score entry
THEN I can see what difficulty it was earned on
```

#### Technical Notes

- Include `difficulty` field in score entry
- Display in leaderboard table

#### Implementation

```javascript
function saveScore() {
  const entry = {
    id: generateUUID(),
    playerName: state.player.name,
    score: state.session.score,
    difficulty: state.config.difficulty,  // Store difficulty
    correctAnswers: state.session.correctAnswers,
    maxStreak: state.session.maxStreak,
    date: new Date().toISOString()
  };
  // ... save to localStorage
}
```

#### Tasks

- [ ] Add difficulty field to score entry object
- [ ] Display difficulty in leaderboard (Story 4.x)
- [ ] Display difficulty on results screen

---

## Epic Summary

| Story | Points | Priority | Status |
|-------|--------|----------|--------|
| 2.1 Difficulty Selector UI | 2 | Must Have | Ready |
| 2.2 Difficulty Persistence | 1 | Should Have | Ready |
| 2.3 Tense Filtering by Difficulty | 3 | Must Have | Ready |
| 2.4 Difficulty Display During Game | 1 | Should Have | Ready |
| 2.5 Difficulty in Score Entry | 1 | Must Have | Ready |

**Total Points:** 8
