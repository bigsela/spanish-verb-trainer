# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Spanish Verb Trainer is a client-side single-page application for practicing Spanish verb conjugations. It's a simple gamified quiz that runs entirely in the browser with no backend.

## Technology Stack

- **HTML5** with embedded CSS and JavaScript (single-file architecture)
- **Tailwind CSS** via CDN for styling
- **Vanilla JavaScript (ES6+)** - no frameworks
- **localStorage** for persistence (player data, scores, stats)
- **JSON file** for verb conjugation data

## Running the Application

```bash
# Start local server (macOS)
python3 -m http.server 8000
# Then open http://localhost:8000/index.html

# Or use the run script (Linux - uses xdg-open)
./run.sh
```

## Project Structure

```
spanish-verb-trainer/
├── index.html          # Main application (all HTML/CSS/JS)
├── questions.json      # Verb conjugation database
├── run.sh              # Dev server launcher
├── _bmad/              # BMad Method module (planning framework)
└── docs/               # Project documentation
    ├── archive/        # Previous PRD and architecture docs
    └── sprint-artifacts/
```

## Architecture

The app uses a screen-based navigation pattern with three screens:
- **Start Screen**: Player name input, difficulty selection (Easy/Medium/Hard/Expert)
- **Game Screen**: 10 questions per session with verb/tense/pronoun combinations
- **Results Screen**: Final score with streak and accuracy stats

Key architectural patterns:
- State managed in a single JavaScript object
- DOM elements cached at initialization
- Screen switching via CSS class toggling (`hidden` class)
- Answer normalization strips diacritical marks for comparison

## Data Files

**questions.json** contains:
- `pronouns`: 5 Spanish pronouns (yo, tú, él/ella/usted, etc.)
- `tenses`: 6 tenses (presente, preterito, imperfecto, futuro, condicional, perfecto)
- `tenseExplanations`: English descriptions of each tense
- `tensesExamples`: Example sentences per tense
- `verbs`: Array of 25 verbs with conjugation tables

**localStorage keys** (prefix `spanishVerbTrainer_` or `svt_`):
- `player`: name, last difficulty
- `scores`: top 10 leaderboard entries
- `stats`: lifetime statistics

## Difficulty Levels

| Level | Tenses Included | Score Multiplier |
|-------|-----------------|------------------|
| Easy | presente | 1x |
| Medium | presente, preterito, imperfecto | 1.5x |
| Hard | + futuro, condicional | 2x |
| Expert | all 6 tenses | 3x |

## Scoring System

```
points = (10 × difficulty_multiplier) + (streak × 5)
```

Max possible score: 525 points (Expert difficulty, perfect 10-streak throughout)

## BMad Method Integration

This project uses BMad Method Module (BMM) for AI-driven development workflows. Slash commands are available for planning, architecture, story creation, and implementation workflows. See `_bmad/bmm/docs/quick-start.md` for workflow guidance.
