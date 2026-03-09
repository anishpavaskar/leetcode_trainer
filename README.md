# LeetCode Diagnostic Trainer

A focused, single-page React app for deliberate LeetCode practice. Classify problems by pattern, solve under a timer, then get brutally honest AI-powered diagnosis of your approach.

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `VITE_ANTHROPIC_API_KEY` | Yes (for AI diagnosis) | Your Anthropic API key |

Create a `.env.local` file:

```
VITE_ANTHROPIC_API_KEY=sk-ant-...
```

You can also enter your API key in the app's setup screen on first launch.

## How It Works

The app runs a **6-phase loop** per problem:

1. **Session Start** - Configure session length (number of problems)
2. **Classify** - Read the full problem description (fetched from LeetCode), identify the pattern (e.g. Sliding Window, DP, BFS), describe your approach, and predict time/space complexity
3. **Solve** - Write your solution in a Monaco code editor (C++) with a 30-minute countdown timer and scratch notes panel
4. **Debrief** - Self-report: did you solve it, get stuck, or time out? What went wrong?
5. **Diagnosis** - Claude analyzes your code, approach, and self-report to identify failure modes and give targeted feedback
6. **Dashboard** - Session summary with solve rate, pattern accuracy, failure mode distribution, and weakness callouts

## Problem Selection

50 curated problems across 14 pattern categories (Hashmap, Sliding Window, Two Pointers, Binary Search, BFS, DFS, Topological Sort, Heap, DP, Greedy, Monotonic Stack, Trie, Interval, Prefix Sum) in 3 difficulty tiers.

Selection uses weighted randomization:
- **Tier weights**: Tier 1 (60%), Tier 2 (30%), Tier 3 (10%)
- **Weakness boost**: Patterns with <50% solve rate get 1.5x weight
- **Hard pattern boost**: DP and Trie get 1.3x weight
- **No repeats** within a session or from the last 2 sessions
- **Pattern interleaving** to avoid consecutive same-pattern problems

## LeetCode Integration

Full problem descriptions are fetched from LeetCode's GraphQL API and rendered with dark-theme styling. Results are cached in localStorage to avoid repeated requests. A CORS proxy fallback is used when direct requests are blocked.

## Tech Stack

- **Vite** + **React 18** + **TypeScript** (strict mode)
- **Tailwind CSS v4** with custom dark theme
- **Monaco Editor** for C++ code editing
- **Claude API** (claude-sonnet-4-20250514) for post-solve diagnosis
- **localStorage** for session persistence and problem caching

## Project Structure

```
src/
  App.tsx              # Main state machine (phase transitions)
  index.css            # Tailwind config + dark theme + LeetCode HTML overrides
  types/index.ts       # All TypeScript types
  data/problems.ts     # 50 curated problems with metadata
  lib/
    claude.ts          # Claude API integration for diagnosis
    leetcode.ts        # LeetCode GraphQL API client
    problemSelector.ts # Weighted random problem selection
    storage.ts         # localStorage helpers
    useProblemDetail.ts # React hook for fetching problem details
  components/
    ApiKeySetup.tsx    # First-run API key input
    ClassifyPhase.tsx  # Pattern classification + approach planning
    CodeEditor.tsx     # Monaco editor wrapper
    Dashboard.tsx      # Session summary + stats
    DebriefPhase.tsx   # Post-solve self-report
    DiagnosisPhase.tsx # AI diagnosis display
    PatternSelector.tsx # 4x4 pattern grid
    SessionLog.tsx     # Collapsible footer with attempt history
    SolvePhase.tsx     # Editor + timer + problem panel
    Timer.tsx          # Countdown with color states
```

## Build

```bash
npm run build    # Production build to dist/
npm run preview  # Preview production build locally
```

## Design

Dark industrial aesthetic. JetBrains Mono for code/UI labels, IBM Plex Sans for body text. No rounded corners, no gradients - flat surfaces with subtle borders.
