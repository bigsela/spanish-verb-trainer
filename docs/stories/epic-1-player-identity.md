# Epic 1: Player Identity

**Epic ID:** EPIC-001
**Priority:** High
**Status:** Ready for Development

## Epic Overview

Enable players to personalize their experience by entering and storing their name, creating ownership and investment in their progress.

## Business Value

- Creates emotional investment in the game
- Enables personalized leaderboard entries
- Increases return visits (players want to see their name)

## Dependencies

- None (foundational epic)

## Acceptance Criteria

- [ ] Player can enter their name on start screen
- [ ] Name persists across browser sessions
- [ ] Name displays during gameplay
- [ ] Name appears on leaderboard entries

---

## Stories

### Story 1.1: Name Input Field

**Story ID:** STORY-1.1
**Points:** 2
**Priority:** Must Have

#### Description

As a player, I want to enter my name when I start playing so that my scores are personalized.

#### Acceptance Criteria

```gherkin
GIVEN I am on the start screen
WHEN I view the interface
THEN I see a text input field with placeholder "Enter your name"

GIVEN the name input field
WHEN I type my name
THEN the input accepts up to 20 characters

GIVEN I have entered a name
WHEN I click "Start Game"
THEN the name is used for my session
```

#### Technical Notes

- Input element: `<input type="text" id="player-name" maxlength="20" placeholder="Enter your name">`
- Trim whitespace on save
- Default to "Player" if empty after trim

#### Tasks

- [ ] Add name input field to start screen HTML
- [ ] Add maxlength="20" attribute
- [ ] Style input with Tailwind (dark theme compatible)
- [ ] Add placeholder text

---

### Story 1.2: Name Persistence

**Story ID:** STORY-1.2
**Points:** 2
**Priority:** Must Have

#### Description

As a returning player, I want my name to be remembered so I don't have to type it every time.

#### Acceptance Criteria

```gherkin
GIVEN I have previously entered my name
WHEN I return to the game later
THEN the name input is pre-filled with my previous name

GIVEN the name is stored in localStorage
WHEN localStorage is cleared
THEN the name input shows the placeholder again
```

#### Technical Notes

- localStorage key: `svt_player`
- Save on game start, not on every keystroke
- Load on page init

#### Implementation

```javascript
const Storage = {
  loadPlayer() {
    const data = localStorage.getItem('svt_player');
    if (data) {
      const player = JSON.parse(data);
      state.player.name = player.name || '';
      state.player.lastDifficulty = player.lastDifficulty || 'easy';
    }
  },

  savePlayer() {
    localStorage.setItem('svt_player', JSON.stringify({
      name: state.player.name,
      lastDifficulty: state.config.difficulty
    }));
  }
};
```

#### Tasks

- [ ] Implement `Storage.loadPlayer()` function
- [ ] Implement `Storage.savePlayer()` function
- [ ] Call `loadPlayer()` on DOMContentLoaded
- [ ] Call `savePlayer()` when game starts
- [ ] Pre-fill input field with loaded name

---

### Story 1.3: Name Display During Game

**Story ID:** STORY-1.3
**Points:** 1
**Priority:** Must Have

#### Description

As a player, I want to see my name during gameplay so I feel personally invested.

#### Acceptance Criteria

```gherkin
GIVEN I am playing a game
WHEN I look at the game header
THEN I see my name displayed

GIVEN my name is "Or"
WHEN I start the game
THEN the header shows "Player: Or"
```

#### Technical Notes

- Display in game screen header
- Truncate with ellipsis if > 12 chars for mobile

#### Tasks

- [ ] Add player name display element to game header
- [ ] Update display when game starts
- [ ] Handle long names (truncate/ellipsis)

---

### Story 1.4: Name Change Before Game

**Story ID:** STORY-1.4
**Points:** 1
**Priority:** Should Have

#### Description

As a player, I want to be able to change my name before starting a new game so multiple people can use the same device.

#### Acceptance Criteria

```gherkin
GIVEN I am on the start screen with a pre-filled name
WHEN I modify the name input
THEN I can enter a different name

GIVEN I changed my name
WHEN I start the game
THEN the new name is saved and used
```

#### Tasks

- [ ] Ensure input field is editable (not readonly)
- [ ] Save new name when game starts
- [ ] Update localStorage with new name

---

### Story 1.5: Default Player Name

**Story ID:** STORY-1.5
**Points:** 1
**Priority:** Must Have

#### Description

As a player, I want a default name if I don't enter one so I can start playing immediately.

#### Acceptance Criteria

```gherkin
GIVEN I am on the start screen
WHEN I click "Start Game" without entering a name
THEN my name defaults to "Player"

GIVEN my name is whitespace only
WHEN I click "Start Game"
THEN my name defaults to "Player"
```

#### Implementation

```javascript
function getPlayerName() {
  const input = document.getElementById('player-name').value.trim();
  return input || 'Player';
}
```

#### Tasks

- [ ] Implement name validation on game start
- [ ] Default to "Player" if empty/whitespace
- [ ] Do not save "Player" as preferred name (only save custom names)

---

## Epic Summary

| Story | Points | Priority | Status |
|-------|--------|----------|--------|
| 1.1 Name Input Field | 2 | Must Have | Ready |
| 1.2 Name Persistence | 2 | Must Have | Ready |
| 1.3 Name Display During Game | 1 | Must Have | Ready |
| 1.4 Name Change Before Game | 1 | Should Have | Ready |
| 1.5 Default Player Name | 1 | Must Have | Ready |

**Total Points:** 7
