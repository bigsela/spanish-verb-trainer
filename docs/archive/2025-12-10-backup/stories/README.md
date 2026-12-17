# Epics & Stories Summary

## Overview

This folder contains all epics and user stories for the Spanish Verb Trainer gamification MVP.

## Epic Summary

| Epic | Stories | Points | Priority |
|------|---------|--------|----------|
| [Epic 1: Player Identity](epic-1-player-identity.md) | 5 | 7 | High |
| [Epic 2: Difficulty System](epic-2-difficulty-system.md) | 5 | 8 | High |
| [Epic 3: Scoring System](epic-3-scoring-system.md) | 7 | 13 | High |
| [Epic 4: Leaderboard](epic-4-leaderboard.md) | 5 | 10 | High |
| [Epic 5: Core Game Flow](epic-5-game-flow.md) | 10 | 19 | High |
| **Total** | **32** | **57** | |

## Implementation Order

### Phase 1: Foundation (Must Have)
1. **Epic 5** - Core Game Flow (base gameplay works)
2. **Epic 2** - Difficulty System (tense filtering)
3. **Epic 3** - Scoring System (points and streaks)

### Phase 2: Personalization (Must Have)
4. **Epic 1** - Player Identity (name input/storage)
5. **Epic 4** - Leaderboard (score persistence)

### Phase 3: Polish (Should Have)
- Remaining "Should Have" stories from each epic
- UI animations and polish
- Edge case handling

## Story Status Legend

| Status | Meaning |
|--------|---------|
| Ready | Ready for development |
| In Progress | Currently being implemented |
| Done | Completed and tested |
| Blocked | Waiting on dependency |

## Dependencies Graph

```
Epic 1 (Player)
    │
    └──► Epic 4 (Leaderboard)
              │
Epic 2 (Difficulty) ──┬──► Epic 3 (Scoring)
                      │         │
                      └─────────┴──► Epic 5 (Game Flow)
```

## Acceptance Criteria Checklist

### MVP Complete When:
- [ ] Player can enter name and see it displayed
- [ ] 4 difficulty levels with correct tenses
- [ ] Points system with multipliers and streaks
- [ ] Local leaderboard with top 10 scores
- [ ] 10-question game sessions
- [ ] Correct/incorrect feedback
- [ ] Results screen with stats
- [ ] Works on Chrome, Firefox, Safari, Edge
- [ ] Responsive on mobile/tablet/desktop

## Quick Reference

### Scoring Formula
```
points = (10 × multiplier) + (streak × 5)
```

### Difficulty Multipliers
- Easy: 1x (presente only)
- Medium: 1.5x (+pretérito, imperfecto)
- Hard: 2x (+futuro, condicional)
- Expert: 3x (all 6 tenses)

### localStorage Keys
- `svt_player` - Player name and preferences
- `svt_scores` - Top 10 leaderboard
- `svt_stats` - Lifetime statistics
