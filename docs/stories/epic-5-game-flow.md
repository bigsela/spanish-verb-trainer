# Epic 5: Core Game Flow

**Epic ID:** EPIC-005
**Priority:** High
**Status:** Ready for Development

## Epic Overview

Implement the core gameplay loop: question generation, answer validation, feedback, and game completion flow.

## Business Value

- Core product functionality
- Enables learning through immediate feedback
- Creates satisfying game loop

## Dependencies

- Epic 1 (Player Identity) - for player name display
- Epic 2 (Difficulty System) - for tense selection
- Epic 3 (Scoring System) - for points calculation
- Epic 4 (Leaderboard) - for score saving

## Acceptance Criteria

- [ ] 10 questions per game session
- [ ] Random verb/tense/pronoun selection
- [ ] Answer validation with normalization
- [ ] Correct/incorrect feedback
- [ ] Example sentences available
- [ ] Results screen at completion
- [ ] Play again and main menu options

---

## Stories

### Story 5.1: Start Game Flow

**Story ID:** STORY-5.1
**Points:** 2
**Priority:** Must Have

#### Description

As a player, I want to start a new game with my chosen settings so I can begin practicing.

#### Acceptance Criteria

```gherkin
GIVEN I am on the start screen with name and difficulty selected
WHEN I click "Start Game"
THEN the game screen is shown
AND session state is reset to 0

GIVEN I click "Start Game"
WHEN the game begins
THEN I see the first question immediately
```

#### Implementation

```javascript
function startGame() {
  // Reset session state
  state.session = {
    isActive: true,
    questionNumber: 0,
    score: 0,
    streak: 0,
    maxStreak: 0,
    correctAnswers: 0,
    answers: []
  };

  // Save player preferences
  state.player.name = getPlayerName();
  Storage.savePlayer();

  // Start gameplay
  UI.showScreen('game');
  generateQuestion();
}
```

#### Tasks

- [ ] Implement startGame() function
- [ ] Reset all session state
- [ ] Save player name and difficulty
- [ ] Transition to game screen
- [ ] Generate first question

---

### Story 5.2: Question Generation

**Story ID:** STORY-5.2
**Points:** 3
**Priority:** Must Have

#### Description

As a player, I want to see random conjugation questions so I can practice various verbs and tenses.

#### Acceptance Criteria

```gherkin
GIVEN a game is in progress
WHEN a question is generated
THEN a random verb is selected from the database
AND a random tense is selected (filtered by difficulty)
AND a random pronoun is selected

GIVEN a question is displayed
WHEN I view it
THEN I see: verb infinitive, tense name, tense explanation, pronoun

GIVEN the same game session
WHEN questions are generated
THEN there should be variety (not same verb/tense repeated consecutively)
```

#### Implementation

```javascript
function generateQuestion() {
  state.session.questionNumber++;

  const { verbs, pronouns, tenseExplanations } = state.data;
  const availableTenses = DIFFICULTY[state.config.difficulty].tenses;

  // Random selections
  const verb = verbs[Math.floor(Math.random() * verbs.length)];
  const tense = availableTenses[Math.floor(Math.random() * availableTenses.length)];
  const pronounIndex = Math.floor(Math.random() * pronouns.length);
  const pronoun = pronouns[pronounIndex];

  // Get correct answer
  const correctAnswer = verb.conjugations[tense][pronounIndex];

  // Update state
  state.question = {
    verb,
    tense,
    pronoun,
    pronounIndex,
    correctAnswer,
    isAnswered: false
  };

  // Update UI
  renderQuestion();
}

function renderQuestion() {
  const { verb, tense, pronoun } = state.question;
  const { tenseExplanations } = state.data;

  document.getElementById('verb-infinitive').textContent = verb.infinitive;
  document.getElementById('verb-meaning').textContent = verb.meaning ? `(${verb.meaning})` : '';
  document.getElementById('tense-name').textContent = tense;
  document.getElementById('tense-explanation').textContent = tenseExplanations[tense];
  document.getElementById('pronoun').textContent = pronoun;

  // Reset input
  const input = document.getElementById('answer-input');
  input.value = '';
  input.disabled = false;
  input.focus();

  // Update progress
  document.getElementById('progress').textContent =
    `Question ${state.session.questionNumber}/${CONFIG.maxQuestions}`;

  // Hide feedback, show check button
  document.getElementById('feedback-area').innerHTML = '';
  document.getElementById('btn-check').classList.remove('hidden');
  document.getElementById('btn-next').classList.add('hidden');

  // Reset example
  document.getElementById('example-container').classList.add('hidden');
  document.getElementById('btn-example').classList.remove('hidden');
}
```

#### Tasks

- [ ] Implement generateQuestion() function
- [ ] Select random verb from data
- [ ] Filter tenses by difficulty
- [ ] Select random pronoun
- [ ] Look up correct answer
- [ ] Update question state
- [ ] Implement renderQuestion() to update DOM

---

### Story 5.3: Answer Validation

**Story ID:** STORY-5.3
**Points:** 3
**Priority:** Must Have

#### Description

As a player, I want my answer checked against the correct answer so I know if I'm right.

#### Acceptance Criteria

```gherkin
GIVEN I type "hablo" when the answer is "hablo"
WHEN I submit
THEN it is marked correct

GIVEN I type "HABLO" when the answer is "hablo"
WHEN I submit
THEN it is marked correct (case insensitive)

GIVEN I type "hable" when the answer is "habló"
WHEN I submit
THEN it is marked correct (accent insensitive)

GIVEN I type " hablo " when the answer is "hablo"
WHEN I submit
THEN it is marked correct (whitespace trimmed)

GIVEN I type "hable" when the answer is "hablo"
WHEN I submit
THEN it is marked incorrect
```

#### Implementation

```javascript
function normalizeString(str) {
  if (!str) return '';
  return str
    .normalize('NFD')                    // Decompose accents
    .replace(/[\u0300-\u036f]/g, '')     // Remove accent marks
    .replace(/\s+/g, '')                 // Remove all whitespace
    .toLowerCase();                       // Lowercase
}

function checkAnswer() {
  const userInput = document.getElementById('answer-input').value;
  const { correctAnswer } = state.question;

  const userNormalized = normalizeString(userInput);
  const correctNormalized = normalizeString(correctAnswer);

  const isCorrect = userNormalized === correctNormalized;

  // Calculate and add points
  const points = calculatePoints(isCorrect);
  state.session.score += points;

  if (isCorrect) {
    state.session.correctAnswers++;
  }

  // Record answer
  state.session.answers.push({
    verb: state.question.verb.infinitive,
    tense: state.question.tense,
    pronoun: state.question.pronoun,
    userAnswer: userInput,
    correctAnswer,
    isCorrect,
    points
  });

  state.question.isAnswered = true;

  // Show feedback
  showFeedback(isCorrect, correctAnswer, points);
}
```

#### Tasks

- [ ] Implement normalizeString() function
- [ ] Implement checkAnswer() function
- [ ] Compare normalized strings
- [ ] Track correct answers count
- [ ] Record answer history
- [ ] Call calculatePoints

---

### Story 5.4: Answer Feedback

**Story ID:** STORY-5.4
**Points:** 2
**Priority:** Must Have

#### Description

As a player, I want immediate feedback so I learn from my answers.

#### Acceptance Criteria

```gherkin
GIVEN I answered correctly
WHEN feedback is shown
THEN I see green "Correct!" message
AND I see points earned

GIVEN I answered incorrectly
WHEN feedback is shown
THEN I see red "Incorrect" message
AND I see the correct answer displayed

GIVEN feedback is shown
WHEN I view the interface
THEN the input is disabled
AND a "Next" button appears
```

#### Implementation

```javascript
function showFeedback(isCorrect, correctAnswer, points) {
  const feedbackEl = document.getElementById('feedback-area');

  // Disable input
  document.getElementById('answer-input').disabled = true;

  // Hide check, show next
  document.getElementById('btn-check').classList.add('hidden');
  document.getElementById('btn-next').classList.remove('hidden');

  if (isCorrect) {
    feedbackEl.innerHTML = `
      <div class="text-green-400 font-bold text-lg">✓ Correct!</div>
      <div class="text-green-300">+${points} points</div>
    `;
  } else {
    feedbackEl.innerHTML = `
      <div class="text-red-400 font-bold text-lg">✗ Incorrect</div>
      <div class="text-gray-300">Correct answer: <span class="text-yellow-300 font-bold">${correctAnswer}</span></div>
    `;
  }

  // Update score and streak displays
  updateScoreDisplay();
  updateStreakDisplay();
}
```

#### Tasks

- [ ] Implement showFeedback() function
- [ ] Show correct/incorrect styling
- [ ] Display points earned (if correct)
- [ ] Display correct answer (if incorrect)
- [ ] Disable input field
- [ ] Show Next button

---

### Story 5.5: Next Question Flow

**Story ID:** STORY-5.5
**Points:** 1
**Priority:** Must Have

#### Description

As a player, I want to proceed to the next question after seeing feedback.

#### Acceptance Criteria

```gherkin
GIVEN I am viewing feedback for question 5
WHEN I click "Next"
THEN question 6 is generated and displayed

GIVEN I am on question 10
WHEN I answer and click "Next"
THEN the game ends and results are shown
```

#### Implementation

```javascript
function handleNextClick() {
  if (state.session.questionNumber >= CONFIG.maxQuestions) {
    endGame();
  } else {
    generateQuestion();
  }
}
```

#### Tasks

- [ ] Implement Next button handler
- [ ] Check if max questions reached
- [ ] Call generateQuestion or endGame

---

### Story 5.6: Submit with Enter Key

**Story ID:** STORY-5.6
**Points:** 1
**Priority:** Must Have

#### Description

As a player, I want to submit my answer by pressing Enter so I can play faster.

#### Acceptance Criteria

```gherkin
GIVEN I have typed an answer
WHEN I press Enter
THEN the answer is submitted (same as clicking Check)

GIVEN I have already submitted
WHEN I press Enter
THEN nothing happens (prevent double submit)
```

#### Implementation

```javascript
document.getElementById('answer-input').addEventListener('keypress', (e) => {
  if (e.key === 'Enter' && !state.question.isAnswered) {
    checkAnswer();
  }
});
```

#### Tasks

- [ ] Add keypress listener to input
- [ ] Check for Enter key
- [ ] Prevent double submission

---

### Story 5.7: Show Example Sentence

**Story ID:** STORY-5.7
**Points:** 2
**Priority:** Should Have

#### Description

As a player, I want to see an example sentence for the tense so I understand when to use it.

#### Acceptance Criteria

```gherkin
GIVEN I am answering a presente tense question
WHEN I click "Show Example"
THEN I see an example sentence in Spanish and English

GIVEN I click "Show Example"
WHEN the example is shown
THEN the button is hidden (can't click again)
```

#### Implementation

```javascript
function showExample() {
  const { tense } = state.question;
  const example = state.data.tensesExamples[tense];

  if (example) {
    const container = document.getElementById('example-container');
    container.innerHTML = `
      <p class="text-gray-100 italic">${example.spanish}</p>
      <p class="text-gray-400 text-sm">${example.english}</p>
    `;
    container.classList.remove('hidden');
    document.getElementById('btn-example').classList.add('hidden');
  }
}
```

#### Tasks

- [ ] Implement showExample() function
- [ ] Look up example from data
- [ ] Display Spanish and English
- [ ] Hide button after click

---

### Story 5.8: Game End & Results

**Story ID:** STORY-5.8
**Points:** 3
**Priority:** Must Have

#### Description

As a player, I want to see my final results after 10 questions so I know how I did.

#### Acceptance Criteria

```gherkin
GIVEN I complete all 10 questions
WHEN the results screen shows
THEN I see my final score
AND I see accuracy (X/10 correct)
AND I see my best streak
AND I see my difficulty level

GIVEN I am on the results screen
WHEN I view my options
THEN I can "Play Again" or "Main Menu"
```

#### Implementation

```javascript
function endGame() {
  state.session.isActive = false;

  // Save score to leaderboard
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

  // Update stats
  Storage.updateStats(state.session, state.config.difficulty);

  // Show results
  UI.showScreen('results');
  renderResults();
}

function renderResults() {
  const { score, correctAnswers, maxStreak, leaderboardPosition } = state.session;
  const { difficulty } = state.config;
  const accuracy = Math.round((correctAnswers / CONFIG.maxQuestions) * 100);

  // Title based on performance
  let title = 'Game Over!';
  if (accuracy >= 90) title = '🌟 Excellent!';
  else if (accuracy >= 70) title = '👏 Great Job!';
  else if (accuracy >= 50) title = '👍 Good Effort!';

  document.getElementById('results-title').textContent = title;
  document.getElementById('results-score').innerHTML =
    `<span class="text-4xl font-bold">${score}</span> <span class="text-gray-400">points</span>`;
  document.getElementById('results-accuracy').textContent =
    `${correctAnswers}/${CONFIG.maxQuestions} correct (${accuracy}%)`;
  document.getElementById('results-streak').textContent = `Best streak: 🔥 ${maxStreak}`;
  document.getElementById('results-difficulty').textContent =
    `Difficulty: ${DIFFICULTY[difficulty].label}`;

  // High score message
  const highScoreEl = document.getElementById('high-score-alert');
  if (leaderboardPosition === 1) {
    highScoreEl.innerHTML = '<div class="text-yellow-400 text-xl mt-4 animate-pulse">🏆 New #1 Score!</div>';
    highScoreEl.classList.remove('hidden');
  } else if (leaderboardPosition) {
    highScoreEl.innerHTML = `<div class="text-green-400 mt-4">🎉 New High Score! #${leaderboardPosition}</div>`;
    highScoreEl.classList.remove('hidden');
  } else {
    highScoreEl.classList.add('hidden');
  }
}
```

#### Tasks

- [ ] Implement endGame() function
- [ ] Create score entry and save
- [ ] Update statistics
- [ ] Implement renderResults() function
- [ ] Display score, accuracy, streak
- [ ] Show high score alert if applicable
- [ ] Add "Play Again" button
- [ ] Add "Main Menu" button

---

### Story 5.9: Play Again

**Story ID:** STORY-5.9
**Points:** 1
**Priority:** Must Have

#### Description

As a player, I want to quickly play again with the same settings.

#### Acceptance Criteria

```gherkin
GIVEN I am on the results screen
WHEN I click "Play Again"
THEN a new game starts immediately
AND my name and difficulty are preserved
```

#### Implementation

```javascript
function handlePlayAgain() {
  startGame();
}
```

#### Tasks

- [ ] Add Play Again button to results
- [ ] Call startGame() on click

---

### Story 5.10: Return to Main Menu

**Story ID:** STORY-5.10
**Points:** 1
**Priority:** Must Have

#### Description

As a player, I want to return to the main menu to change settings.

#### Acceptance Criteria

```gherkin
GIVEN I am on the results screen
WHEN I click "Main Menu"
THEN I return to the start screen
AND I can change name or difficulty
```

#### Implementation

```javascript
function handleMainMenu() {
  UI.showScreen('start');
}
```

#### Tasks

- [ ] Add Main Menu button to results
- [ ] Return to start screen on click

---

## Epic Summary

| Story | Points | Priority | Status |
|-------|--------|----------|--------|
| 5.1 Start Game Flow | 2 | Must Have | Ready |
| 5.2 Question Generation | 3 | Must Have | Ready |
| 5.3 Answer Validation | 3 | Must Have | Ready |
| 5.4 Answer Feedback | 2 | Must Have | Ready |
| 5.5 Next Question Flow | 1 | Must Have | Ready |
| 5.6 Submit with Enter Key | 1 | Must Have | Ready |
| 5.7 Show Example Sentence | 2 | Should Have | Ready |
| 5.8 Game End & Results | 3 | Must Have | Ready |
| 5.9 Play Again | 1 | Must Have | Ready |
| 5.10 Return to Main Menu | 1 | Must Have | Ready |

**Total Points:** 19

---

## Game Flow State Machine

```
┌─────────┐     startGame()     ┌─────────┐
│  IDLE   │────────────────────►│ PLAYING │◄──────────┐
└─────────┘                     └────┬────┘           │
                                     │                │
                              checkAnswer()           │
                                     │           generateQuestion()
                                     ▼                │
                               ┌──────────┐           │
                               │ ANSWERED │───────────┘
                               └────┬─────┘     (if < 10)
                                    │
                              (if = 10)
                                    │
                                    ▼
                              ┌──────────┐
                              │ GAME_END │
                              └────┬─────┘
                                   │
                    ┌──────────────┼──────────────┐
                    │              │              │
              playAgain()    mainMenu()          │
                    │              │              │
                    ▼              ▼              │
               ┌─────────┐   ┌─────────┐         │
               │ PLAYING │   │  IDLE   │         │
               └─────────┘   └─────────┘         │
```
