# Epic 4: Leaderboard

**Epic ID:** EPIC-004
**Priority:** High
**Status:** Ready for Development

## Epic Overview

Implement a local leaderboard that persists top scores, enabling players to track their progress and compete with themselves.

## Business Value

- Creates replay incentive (beat your high score)
- Shows progress over time
- Adds competitive element
- Makes achievements tangible

## Dependencies

- Epic 1 (Player Identity) - for player name
- Epic 2 (Difficulty System) - for difficulty tracking
- Epic 3 (Scoring System) - for score values

## Acceptance Criteria

- [ ] Top 10 scores saved to localStorage
- [ ] Leaderboard accessible from start screen
- [ ] Scores sorted by points (descending)
- [ ] New high scores highlighted
- [ ] Option to clear leaderboard

---

## Stories

### Story 4.1: Save Score to Leaderboard

**Story ID:** STORY-4.1
**Points:** 3
**Priority:** Must Have

#### Description

As a player, I want my score automatically saved after each game so I can track my progress.

#### Acceptance Criteria

```gherkin
GIVEN I complete a game with score 125
WHEN the game ends
THEN my score is saved to localStorage

GIVEN the leaderboard has fewer than 10 scores
WHEN I complete a game
THEN my score is added to the list

GIVEN the leaderboard has 10 scores
WHEN I complete a game with a higher score than the lowest
THEN my score replaces the lowest score

GIVEN the leaderboard has 10 scores
WHEN I complete a game with a lower score than all existing
THEN my score is not saved (no change to leaderboard)
```

#### Technical Notes

- localStorage key: `svt_scores`
- Store as JSON array
- Keep only top 10

#### Implementation

```javascript
const Storage = {
  loadScores() {
    const data = localStorage.getItem('svt_scores');
    return data ? JSON.parse(data) : [];
  },

  saveScore(entry) {
    let scores = this.loadScores();

    // Add new entry
    scores.push(entry);

    // Sort by score descending
    scores.sort((a, b) => b.score - a.score);

    // Keep only top 10
    scores = scores.slice(0, 10);

    localStorage.setItem('svt_scores', JSON.stringify(scores));

    // Return position (1-indexed) or null if not in top 10
    const position = scores.findIndex(s => s.id === entry.id);
    return position >= 0 ? position + 1 : null;
  }
};

function endGame() {
  const entry = {
    id: generateUUID(),
    playerName: state.player.name,
    score: state.session.score,
    difficulty: state.config.difficulty,
    correctAnswers: state.session.correctAnswers,
    maxStreak: state.session.maxStreak,
    date: new Date().toISOString()
  };

  const position = Storage.saveScore(entry);
  state.session.leaderboardPosition = position;

  UI.showScreen('results');
}
```

#### Tasks

- [ ] Implement Storage.loadScores()
- [ ] Implement Storage.saveScore()
- [ ] Create score entry object with all fields
- [ ] Sort by score descending
- [ ] Limit to 10 entries
- [ ] Return position for high score highlight

---

### Story 4.2: Leaderboard Display

**Story ID:** STORY-4.2
**Points:** 3
**Priority:** Must Have

#### Description

As a player, I want to view the leaderboard so I can see top scores.

#### Acceptance Criteria

```gherkin
GIVEN I am on the start screen
WHEN I click "Leaderboard"
THEN a modal opens showing the leaderboard

GIVEN the leaderboard is displayed
WHEN I view it
THEN I see: Rank, Name, Score, Difficulty, Date

GIVEN there are scores in localStorage
WHEN I view the leaderboard
THEN scores are sorted by points (highest first)

GIVEN there are no scores yet
WHEN I view the leaderboard
THEN I see a message "No scores yet. Play a game!"
```

#### Technical Notes

- Modal overlay
- Table format with columns
- Close button (X)

#### Implementation

```html
<div id="modal-leaderboard" class="modal hidden fixed inset-0 bg-black/50 flex items-center justify-center">
  <div class="bg-gray-800 rounded-lg p-6 max-w-lg w-full mx-4">
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-bold">🏆 Leaderboard</h2>
      <button id="btn-close-leaderboard" class="text-gray-400 hover:text-white">✕</button>
    </div>
    <div id="leaderboard-content">
      <!-- Table or empty message -->
    </div>
  </div>
</div>
```

```javascript
function renderLeaderboard() {
  const scores = Storage.loadScores();
  const content = document.getElementById('leaderboard-content');

  if (scores.length === 0) {
    content.innerHTML = '<p class="text-gray-400 text-center">No scores yet. Play a game!</p>';
    return;
  }

  const rows = scores.map((s, i) => `
    <tr class="border-b border-gray-700">
      <td class="py-2">${i + 1}</td>
      <td class="py-2">${escapeHtml(s.playerName)}</td>
      <td class="py-2 font-bold">${s.score}</td>
      <td class="py-2 capitalize">${s.difficulty}</td>
      <td class="py-2 text-sm text-gray-400">${formatDate(s.date)}</td>
    </tr>
  `).join('');

  content.innerHTML = `
    <table class="w-full text-left">
      <thead>
        <tr class="text-gray-400 text-sm">
          <th>#</th>
          <th>Name</th>
          <th>Score</th>
          <th>Diff</th>
          <th>Date</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}
```

#### Tasks

- [ ] Create leaderboard modal HTML
- [ ] Implement renderLeaderboard()
- [ ] Add Leaderboard button to start screen
- [ ] Add close button functionality
- [ ] Handle empty state
- [ ] Escape HTML in player names (security)

---

### Story 4.3: High Score Highlight

**Story ID:** STORY-4.3
**Points:** 2
**Priority:** Should Have

#### Description

As a player, I want to know if I got a high score so I feel accomplished.

#### Acceptance Criteria

```gherkin
GIVEN I complete a game
WHEN my score is in the top 10
THEN the results screen shows "New High Score! #X"

GIVEN I achieve the #1 spot
WHEN I see results
THEN I see special celebration "🏆 New #1 Score!"

GIVEN my score is not in top 10
WHEN I see results
THEN no high score message is shown
```

#### Implementation

```javascript
function renderResults() {
  const position = state.session.leaderboardPosition;

  let highScoreHtml = '';
  if (position === 1) {
    highScoreHtml = '<div class="text-yellow-400 text-xl animate-pulse">🏆 New #1 Score!</div>';
  } else if (position) {
    highScoreHtml = `<div class="text-green-400">New High Score! #${position}</div>`;
  }

  document.getElementById('high-score-alert').innerHTML = highScoreHtml;
}
```

#### Tasks

- [ ] Track leaderboard position after save
- [ ] Show high score message on results
- [ ] Special styling for #1
- [ ] Add animation for celebration

---

### Story 4.4: Clear Leaderboard

**Story ID:** STORY-4.4
**Points:** 1
**Priority:** Should Have

#### Description

As a player, I want to clear the leaderboard so I can start fresh.

#### Acceptance Criteria

```gherkin
GIVEN I am viewing the leaderboard
WHEN I click "Clear All"
THEN a confirmation dialog appears

GIVEN the confirmation dialog is shown
WHEN I click "Yes, Clear"
THEN all scores are deleted and leaderboard shows empty state

GIVEN the confirmation dialog is shown
WHEN I click "Cancel"
THEN scores remain unchanged
```

#### Implementation

```javascript
function clearLeaderboard() {
  if (confirm('Clear all scores? This cannot be undone.')) {
    localStorage.removeItem('svt_scores');
    renderLeaderboard();
  }
}
```

#### Tasks

- [ ] Add "Clear All" button to leaderboard modal
- [ ] Implement confirmation dialog
- [ ] Clear localStorage on confirm
- [ ] Re-render leaderboard after clear

---

### Story 4.5: Leaderboard Entry Details

**Story ID:** STORY-4.5
**Points:** 1
**Priority:** Should Have

#### Description

As a player, I want to see additional details for each score entry.

#### Acceptance Criteria

```gherkin
GIVEN I view a leaderboard entry
WHEN I look at the data
THEN I can see the max streak achieved

GIVEN I view a leaderboard entry
WHEN I look at the data
THEN I can see correct answers (X/10)
```

#### Technical Notes

- Show on hover or in expanded view
- Or add extra columns if space permits

#### Tasks

- [ ] Add maxStreak to leaderboard display
- [ ] Add correctAnswers to display
- [ ] Format nicely (e.g., "8/10", "🔥 5")

---

## Epic Summary

| Story | Points | Priority | Status |
|-------|--------|----------|--------|
| 4.1 Save Score to Leaderboard | 3 | Must Have | Ready |
| 4.2 Leaderboard Display | 3 | Must Have | Ready |
| 4.3 High Score Highlight | 2 | Should Have | Ready |
| 4.4 Clear Leaderboard | 1 | Should Have | Ready |
| 4.5 Leaderboard Entry Details | 1 | Should Have | Ready |

**Total Points:** 10

---

## localStorage Schema

**Key: `svt_scores`**
```json
[
  {
    "id": "a1b2c3d4-...",
    "playerName": "Or",
    "score": 285,
    "difficulty": "expert",
    "correctAnswers": 9,
    "maxStreak": 7,
    "date": "2025-12-10T14:30:00.000Z"
  },
  ...
]
```
