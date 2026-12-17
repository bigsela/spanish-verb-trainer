# Epic 3: Scoring System

**Epic ID:** EPIC-003
**Priority:** High
**Status:** Ready for Development

## Epic Overview

Implement a rewarding points system with difficulty multipliers and streak bonuses to gamify the learning experience.

## Business Value

- Makes correct answers feel rewarding
- Encourages accuracy through streak bonuses
- Rewards playing on harder difficulties
- Creates competitive element for leaderboard

## Dependencies

- Epic 2 (Difficulty System) - for multipliers

## Acceptance Criteria

- [ ] Base points awarded for correct answers
- [ ] Difficulty multiplier applied
- [ ] Streak bonus calculated and applied
- [ ] Running score displayed during game
- [ ] Final score shown on results

---

## Scoring Formula

```
points_per_question = (base_points × difficulty_multiplier) + (streak × streak_bonus)

Where:
- base_points = 10
- difficulty_multiplier = {easy: 1, medium: 1.5, hard: 2, expert: 3}
- streak = consecutive correct answers (0 if previous was wrong)
- streak_bonus = 5
```

---

## Stories

### Story 3.1: Base Points System

**Story ID:** STORY-3.1
**Points:** 2
**Priority:** Must Have

#### Description

As a player, I want to earn points for each correct answer so I feel rewarded.

#### Acceptance Criteria

```gherkin
GIVEN I answer a question correctly
WHEN the answer is validated
THEN I earn base points (10)

GIVEN I answer a question incorrectly
WHEN the answer is validated
THEN I earn 0 points for that question
```

#### Implementation

```javascript
const CONFIG = {
  basePoints: 10,
  streakBonus: 5,
  maxQuestions: 10
};

function calculatePoints(isCorrect) {
  if (!isCorrect) {
    return 0;
  }
  return CONFIG.basePoints;
}
```

#### Tasks

- [ ] Define CONFIG with basePoints constant
- [ ] Implement basic calculatePoints function
- [ ] Return 0 for incorrect answers
- [ ] Return basePoints for correct answers

---

### Story 3.2: Difficulty Multiplier

**Story ID:** STORY-3.2
**Points:** 2
**Priority:** Must Have

#### Description

As a player on hard difficulty, I want to earn more points so I'm rewarded for the extra challenge.

#### Acceptance Criteria

```gherkin
GIVEN I am playing on Easy (1x multiplier)
WHEN I answer correctly
THEN I earn 10 × 1 = 10 base points

GIVEN I am playing on Medium (1.5x multiplier)
WHEN I answer correctly
THEN I earn 10 × 1.5 = 15 base points

GIVEN I am playing on Hard (2x multiplier)
WHEN I answer correctly
THEN I earn 10 × 2 = 20 base points

GIVEN I am playing on Expert (3x multiplier)
WHEN I answer correctly
THEN I earn 10 × 3 = 30 base points
```

#### Implementation

```javascript
function calculatePoints(isCorrect) {
  if (!isCorrect) {
    return 0;
  }

  const multiplier = DIFFICULTY[state.config.difficulty].multiplier;
  return Math.floor(CONFIG.basePoints * multiplier);
}
```

#### Tasks

- [ ] Get multiplier from DIFFICULTY config
- [ ] Multiply base points by difficulty multiplier
- [ ] Use Math.floor for clean integers
- [ ] Test each difficulty level

---

### Story 3.3: Streak Tracking

**Story ID:** STORY-3.3
**Points:** 2
**Priority:** Must Have

#### Description

As a player, I want to build a streak of correct answers to earn bonus points.

#### Acceptance Criteria

```gherkin
GIVEN I have answered 0 questions
WHEN I answer correctly
THEN my streak becomes 1

GIVEN my streak is 3
WHEN I answer correctly
THEN my streak becomes 4

GIVEN my streak is 5
WHEN I answer incorrectly
THEN my streak resets to 0

GIVEN I complete a game
WHEN I view results
THEN I see my maximum streak for the session
```

#### Implementation

```javascript
function checkAnswer() {
  const isCorrect = normalizeString(userAnswer) === normalizeString(correctAnswer);

  if (isCorrect) {
    state.session.streak++;
    state.session.maxStreak = Math.max(state.session.maxStreak, state.session.streak);
  } else {
    state.session.streak = 0;
  }

  // ... continue with scoring
}
```

#### Tasks

- [ ] Add streak to session state
- [ ] Add maxStreak to session state
- [ ] Increment streak on correct answer
- [ ] Reset streak to 0 on incorrect
- [ ] Track maxStreak (highest during session)

---

### Story 3.4: Streak Bonus Points

**Story ID:** STORY-3.4
**Points:** 2
**Priority:** Must Have

#### Description

As a player with a streak, I want to earn bonus points so maintaining accuracy is rewarded.

#### Acceptance Criteria

```gherkin
GIVEN my streak is 0 (first correct answer)
WHEN I answer correctly
THEN I earn base × multiplier + (0 × 5) = base only

GIVEN my streak is 3
WHEN I answer correctly
THEN I earn base × multiplier + (3 × 5) = base + 15 bonus

GIVEN I am on Expert with streak of 5
WHEN I answer correctly
THEN I earn (10 × 3) + (5 × 5) = 30 + 25 = 55 points
```

#### Implementation

```javascript
function calculatePoints(isCorrect) {
  if (!isCorrect) {
    state.session.streak = 0;
    return 0;
  }

  const multiplier = DIFFICULTY[state.config.difficulty].multiplier;
  const baseWithMultiplier = Math.floor(CONFIG.basePoints * multiplier);
  const streakBonus = state.session.streak * CONFIG.streakBonus;

  // Increment streak AFTER calculating (current streak applies to this question)
  state.session.streak++;
  state.session.maxStreak = Math.max(state.session.maxStreak, state.session.streak);

  return baseWithMultiplier + streakBonus;
}
```

#### Tasks

- [ ] Calculate streak bonus (streak × 5)
- [ ] Add streak bonus to base points
- [ ] Increment streak after calculation
- [ ] Test various streak/difficulty combinations

---

### Story 3.5: Running Score Display

**Story ID:** STORY-3.5
**Points:** 2
**Priority:** Must Have

#### Description

As a player, I want to see my current score during the game so I know how I'm doing.

#### Acceptance Criteria

```gherkin
GIVEN I am playing a game
WHEN I look at the game header
THEN I see my current score displayed

GIVEN I answer a question correctly
WHEN the points are awarded
THEN the displayed score updates immediately

GIVEN I start a new game
WHEN I see the game screen
THEN the score shows 0
```

#### Technical Notes

- Display in game header
- Update after each answer
- Animate score increase (optional enhancement)

#### Implementation

```javascript
function updateScoreDisplay() {
  document.getElementById('display-score').textContent = state.session.score;
}

// Call after checkAnswer
state.session.score += calculatePoints(isCorrect);
updateScoreDisplay();
```

#### Tasks

- [ ] Add score display element to game header
- [ ] Initialize display to 0 on game start
- [ ] Update display after each answer
- [ ] Format score nicely (no decimals)

---

### Story 3.6: Streak Display

**Story ID:** STORY-3.6
**Points:** 2
**Priority:** Must Have

#### Description

As a player, I want to see my current streak so I'm motivated to maintain it.

#### Acceptance Criteria

```gherkin
GIVEN I have a streak of 3
WHEN I look at the game header
THEN I see a streak indicator showing "3" with a flame icon

GIVEN my streak is 0
WHEN I look at the game header
THEN the streak indicator shows "0" or is hidden

GIVEN I break my streak
WHEN the streak resets
THEN the display updates to 0
```

#### Technical Notes

- Use flame emoji 🔥 or icon
- Highlight when streak is high (5+)
- Animate on increase (optional)

#### Implementation

```html
<span id="display-streak" class="flex items-center gap-1">
  <span>🔥</span>
  <span id="streak-value">0</span>
</span>
```

```javascript
function updateStreakDisplay() {
  const streakEl = document.getElementById('streak-value');
  streakEl.textContent = state.session.streak;

  // Highlight high streaks
  const container = document.getElementById('display-streak');
  container.classList.toggle('text-yellow-400', state.session.streak >= 5);
}
```

#### Tasks

- [ ] Add streak display element with flame icon
- [ ] Update display after each answer
- [ ] Highlight when streak >= 5
- [ ] Reset display on game start

---

### Story 3.7: Points Feedback

**Story ID:** STORY-3.7
**Points:** 1
**Priority:** Should Have

#### Description

As a player, I want to see how many points I earned per question so I understand the scoring.

#### Acceptance Criteria

```gherkin
GIVEN I answer correctly
WHEN the feedback shows
THEN I see "+X points" where X is the points earned

GIVEN I earned 35 points (hard, 3 streak)
WHEN I see the feedback
THEN it shows "+35 points" or breaks it down
```

#### Implementation

```javascript
function showPointsFeedback(points) {
  const feedbackEl = document.getElementById('points-feedback');
  if (points > 0) {
    feedbackEl.textContent = `+${points}`;
    feedbackEl.classList.add('text-green-400', 'animate-bounce');
  } else {
    feedbackEl.textContent = '';
  }
}
```

#### Tasks

- [ ] Add points feedback element
- [ ] Show points earned on correct answer
- [ ] Animate the feedback (bounce/fade)
- [ ] Clear on next question

---

## Epic Summary

| Story | Points | Priority | Status |
|-------|--------|----------|--------|
| 3.1 Base Points System | 2 | Must Have | Ready |
| 3.2 Difficulty Multiplier | 2 | Must Have | Ready |
| 3.3 Streak Tracking | 2 | Must Have | Ready |
| 3.4 Streak Bonus Points | 2 | Must Have | Ready |
| 3.5 Running Score Display | 2 | Must Have | Ready |
| 3.6 Streak Display | 2 | Must Have | Ready |
| 3.7 Points Feedback | 1 | Should Have | Ready |

**Total Points:** 13

---

## Scoring Examples Reference

| Difficulty | Streak | Calculation | Points |
|------------|--------|-------------|--------|
| Easy | 0 | 10×1 + 0×5 | 10 |
| Easy | 5 | 10×1 + 5×5 | 35 |
| Medium | 0 | 10×1.5 + 0×5 | 15 |
| Medium | 3 | 10×1.5 + 3×5 | 30 |
| Hard | 0 | 10×2 + 0×5 | 20 |
| Hard | 7 | 10×2 + 7×5 | 55 |
| Expert | 0 | 10×3 + 0×5 | 30 |
| Expert | 10 | 10×3 + 10×5 | 80 |

**Max Score (Expert, perfect):** 525 points
