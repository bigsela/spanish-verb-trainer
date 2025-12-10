---
stepsCompleted: [1, 2, 3, 4, 5, 6]
inputDocuments: []
workflowType: 'product-brief'
lastStep: 6
project_name: 'spanish-verb-trainer'
user_name: 'Or'
date: '2025-12-10'
initialContext: |
  User wants to make the game more fun with:
  - Player name input
  - Local scoreboard (client-side only)
  - Different difficulty levels
  - More gamification elements
---

# Product Brief: spanish-verb-trainer

**Date:** 2025-12-10
**Author:** Or

---

## Executive Summary

Spanish Verb Trainer transforms conjugation practice from rote memorization into an engaging game. By adding player identity, score tracking, progressive difficulty, and gamification elements, learners stay motivated and see measurable progress—all without requiring accounts or server infrastructure.

The product addresses the gap between wanting to learn Spanish verb conjugation and having an enjoyable way to practice consistently. Current solutions are either too academic (boring flashcards) or too gamified but shallow (Duolingo-style apps that don't go deep on conjugation mastery).

---

## Core Vision

### Problem Statement

Spanish verb conjugation requires consistent practice, but traditional methods feel tedious. Learners abandon practice because it lacks the feedback loops and progression that make activities engaging. Without consistent practice, learners plateau and lose motivation.

### Problem Impact

- Learners start with enthusiasm but quit due to boredom
- The gap between "knowing" conjugation rules and confidently using them in conversation widens
- Existing tools either require accounts/subscriptions (friction) or lack depth in verb mastery

### Why Existing Solutions Fall Short

| Solution Type | Problem |
|---------------|---------|
| Academic flashcards | No engagement, feels like homework |
| Duolingo-style apps | Too gamified, shallow on conjugation depth, requires accounts |
| Textbook exercises | Static, no immediate feedback, no progression |
| Generic quiz apps | Not specialized for Spanish verb conjugation |

### Proposed Solution

A client-side verb trainer that:
- **Asks for player name** to create ownership and personalization
- **Tracks scores locally** with a leaderboard showing personal bests
- **Offers difficulty levels** (easy → expert) with progressive tense complexity
- **Uses gamification** (points, streaks, levels, XP) to reward consistency and mastery

### Key Differentiators

1. **Zero friction**: No accounts, works offline, instant play
2. **Deep focus**: Conjugation mastery across all major tenses, not surface-level vocabulary
3. **Progressive challenge**: Difficulty levels that unlock based on performance
4. **Local-first**: Privacy-respecting, all data stays on device
5. **Clean, modern UI**: Enjoyable to use, not visually cluttered

---

## Target Users

### Primary Users

**Persona: Maria (Committed Learner)**
- Age 28, software developer
- Learning Spanish for an upcoming move to Barcelona
- Wants to practice conjugation during lunch breaks or commute
- Currently uses Duolingo but feels it's too slow on verb mastery
- Success: Confidently conjugate any common verb in conversation

**Persona: Carlos (Student)**
- Age 19, university student taking Spanish 201
- Needs to drill conjugation for exams
- Wants something more engaging than textbook exercises
- Limited budget, prefers free tools
- Success: Ace conjugation sections on exams

### Secondary Users

**Teachers/Tutors**: May recommend to students as supplemental practice
**Self-learners**: Picking up Spanish informally through various resources

### User Journey

1. **Discovery**: Find via search ("Spanish verb practice game") or recommendation
2. **First Play**: Enter name, start at Easy difficulty, play 10 questions
3. **Engagement**: See score, want to beat it, try again or increase difficulty
4. **Habit Formation**: Return daily to maintain streak, climb leaderboard
5. **Mastery**: Unlock Expert mode, master all tenses, feel accomplished

---

## Success Metrics

### User Success Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| Game completion rate | >80% | Users who finish a 10-question session |
| Return rate | >40% | Users who play more than once |
| Difficulty progression | >30% | Users who try Medium or higher |
| Session frequency | 3+ per week | For engaged users |

### Business Objectives

For this MVP (personal/portfolio project):
- Demonstrate gamification skills
- Create useful tool for Spanish learners
- Foundation for potential future SaaS expansion

### Key Performance Indicators

1. **Engagement**: Average sessions per user
2. **Retention**: 7-day return rate
3. **Progression**: % users attempting harder difficulties
4. **Satisfaction**: Qualitative feedback, shares/recommendations

---

## MVP Scope

### Core Features

**Must Have (MVP):**

1. **Player Name Input**
   - Simple text input on start
   - Stored in localStorage
   - Displayed during gameplay

2. **Local Scoreboard**
   - Top 10 scores stored locally
   - Shows player name, score, difficulty, date
   - Persistent across sessions

3. **Difficulty Levels**
   - Easy: presente tense only
   - Medium: presente, pretérito, imperfecto
   - Hard: Add futuro, condicional
   - Expert: Add perfecto, subjuntivo

4. **Points System**
   - Base points per correct answer
   - Difficulty multiplier (1x → 3x)
   - Streak bonus for consecutive correct

5. **Basic Gamification**
   - Current streak display
   - Session score tracking
   - Visual feedback (correct/incorrect)

### Out of Scope for MVP

- Cloud database / backend sync
- User accounts / authentication
- Social features (sharing, competing with friends)
- Audio pronunciation
- Multiple languages
- Verb conjugation explanations/tutorials
- Achievements/badges system
- Timed mode
- Mobile app (web-only for MVP)

### MVP Success Criteria

- [ ] Player can enter name and see it displayed
- [ ] Scores persist locally between sessions
- [ ] All 4 difficulty levels functional
- [ ] Points system with difficulty multipliers working
- [ ] Streak bonus calculation correct
- [ ] Leaderboard shows top 10 local scores
- [ ] Clean, responsive UI on desktop and mobile browsers

### Future Vision

**Phase 2 (Post-MVP):**
- Cloud sync with Firebase/Supabase
- Global leaderboard
- Achievements and badges
- XP-based leveling system

**Phase 3 (Long-term):**
- Audio pronunciation
- Verb explanations and tips
- Spaced repetition algorithm
- Multiple languages (Portuguese, French, Italian)
- Mobile apps (PWA or native)

---

## Technical Constraints

- **Client-side only**: No backend for MVP
- **localStorage**: All persistence via browser storage
- **Single HTML file**: Keep deployment simple
- **Tailwind CSS**: For rapid, responsive styling
- **Vanilla JS**: No framework dependency for simplicity

---

## Risks and Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| localStorage limits | Data loss if cleared | Document limitation, plan for cloud sync |
| Browser compatibility | Broken experience | Test on major browsers, use polyfills if needed |
| Scope creep | Delayed delivery | Strict MVP definition, defer nice-to-haves |

---

## Summary

Spanish Verb Trainer MVP will transform a simple conjugation quiz into an engaging game through:
- **Personalization** (player name)
- **Progress tracking** (local scoreboard)
- **Progressive challenge** (4 difficulty levels)
- **Gamification** (points, streaks, multipliers)

All client-side, zero friction, ready to play instantly.

---

**Product Brief Complete** ✅

**Recommended Next Steps:**
1. `prd` workflow - Create detailed requirements
2. `create-ux-design` workflow - Design the game UI/UX
3. Implementation - Build the gamified version
