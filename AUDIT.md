# RECURSE -- Full Codebase Audit

**Date:** 2026-03-12
**Auditor:** Claude (code-analyzer agent)
**Commit scope:** All files in repository as of audit date

## Progress Update (2026-04-20)

This audit was written before the current stabilization/refactor pass. The following items have now been completed and should be treated as the current repo status:

- `npm run lint` passes after a React correctness cleanup across the solve flow, timer, and data hooks.
- `npm run build` passes.
- The shared solve shell has been extracted into `src/components/SolveWorkspace.tsx`.
- Shared execution/editor infrastructure now lives in `src/hooks/useCodeRunner.ts` and `src/hooks/useEditableCode.ts`.
- `SolvePhase.tsx` and `LibrarySolve.tsx` are no longer near-clones; they are now thin mode-specific wrappers over the shared solve workspace.
- A retry metadata bug in `App.tsx` was fixed, and invalid whitespace in `src/data/problems.ts` was cleaned up.

---

## A. ARCHITECTURE OVERVIEW

### Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 19.2 + Vite 7.3 |
| Language | TypeScript 5.9 (strict mode via tsconfig) |
| Styling | Tailwind CSS 4.2 (v4 `@theme` syntax, no tailwind.config) |
| Code Editor | Monaco Editor (`@monaco-editor/react` 4.7) |
| AI | Anthropic Claude API (Haiku 4.5 for diagnosis/tutor, Sonnet 4 for profiles) |
| Code Execution | Judge0 CE (public `ce.judge0.com`, no API key) |
| Hosting | Vercel (serverless functions in `/api`) |
| Database | Supabase (cache layer only -- descriptions + starter codes) |
| Auth | None. API key stored in localStorage. |
| State | React `useState` in `App.tsx`. No external state manager. |
| Persistence | 100% localStorage. No server-side user data. |

### File/Folder Structure

```
leetcode_trainer/
  api/
    diagnose.ts          -- Vercel serverless: Claude proxy for free trial
    description.ts       -- Vercel serverless: generate/cache problem descriptions
    starter.ts           -- Vercel serverless: generate/cache starter code
  public/
    favicon.svg
    leetcode_elo_final.csv  -- 3,864 LeetCode problems with ELO ratings
  src/
    main.tsx             -- Entry point
    App.tsx              -- Root component, all phase routing, session state machine
    index.css            -- Global styles, Tailwind theme, dark mode
    types/index.ts       -- Core type definitions
    components/
      ApiKeySetup.tsx    -- Landing page / API key entry / free trial
      ClassifyPhase.tsx  -- Pattern classification form
      SolvePhase.tsx     -- Session solve wrapper around shared SolveWorkspace
      SolveWorkspace.tsx -- Shared solve shell (layout, tutor, output, tabs)
      DebriefPhase.tsx   -- Post-solve self-assessment
      DiagnosisPhase.tsx -- AI diagnosis display + thinking trace
      Dashboard.tsx      -- Stats, ELO card, analytics, session history
      Library.tsx        -- Browse all 3,864 LC problems
      LibrarySolve.tsx   -- Library solve wrapper around shared SolveWorkspace
      SessionSetup.tsx   -- Pre-session config (random/pick/drill modes)
      RetryPicker.tsx    -- Select failed problems to retry
      SessionLog.tsx     -- Collapsible bottom bar showing session progress
      SettingsModal.tsx   -- API key management
      PatternSelector.tsx -- Pattern button grid
      ProblemDescription.tsx -- Renders LC-style problem text
      CodeEditor.tsx     -- Monaco wrapper (C++ mode)
      Timer.tsx          -- Countdown timer with audio alerts
      TutorPanel.tsx     -- Socratic AI tutor chat
    data/
      problems.ts        -- 151 curated problems with descriptions, patterns, ELO
      libraryProblems.ts -- CSV loader for all 3,864 problems
      starterCode.ts     -- 151 curated C++ starter code templates
    hooks/
      useDraggable.ts    -- Generic drag-to-resize hook
      useCodeRunner.ts   -- Shared code execution/output state machine
      useEditableCode.ts -- Shared starter-code/draft-code sync helper
      useProblemDescription.ts -- Fetch/cache problem descriptions
      useProblemStarterCode.ts -- Fetch/cache starter code
    lib/
      claude.ts          -- All Claude API calls (diagnosis, profile, tutor)
      elo.ts             -- ELO rating system (primary, used by App.tsx)
      elo_advanced.ts    -- Extended ELO system with CSV/export analysis (unused by app)
      confusion-matrix.ts -- Confusion matrix + thinking trace analytics
      judge0.ts          -- Code execution via Judge0 + Godbolt link builder
      problemSelector.ts -- Problem selection algorithm (weighted random)
      ruleEngine.ts      -- Pre-API rule-based diagnosis (saves API calls)
      scratchpadMetrics.ts -- Scratchpad text analysis
      shareRating.ts     -- Canvas-based rating card generation + clipboard
      storage.ts         -- All localStorage operations
      problemDescription.ts -- Legacy description fetcher (superseded by hook)
      starterCode.ts     -- Legacy starter code fetcher (superseded by hook)
```

### Data Flow: Problem Attempt Lifecycle

```
SESSION_START (user picks count/mode)
  |
  v
CLASSIFY (user reads problem, picks pattern, writes approach + scratchpad)
  |
  v
SOLVE (user writes code in Monaco, runs via Judge0, optionally asks AI tutor)
  |
  v
DEBRIEF (user self-reports: solved/stuck/timed_out, failure mode, LC result)
  |
  v
DIAGNOSIS (rule engine pre-filters --> Claude API analyzes --> ELO updated)
  |
  v
[Next Problem or End Session --> DASHBOARD]
```

State flows entirely through `App.tsx` via `useState`. The `phase` state variable (`AppPhase`) drives which component renders. Each phase passes data forward through callbacks.

### Environment Variables

| Variable | Where Used | Purpose |
|----------|-----------|---------|
| `VITE_ANTHROPIC_API_KEY` | Client (`storage.ts`) | Optional: embed API key at build time |
| `ANTHROPIC_API_KEY` | Server (`api/*.ts`) | Required for free trial / description gen |
| `NEXT_PUBLIC_SUPABASE_URL` / `SUPABASE_URL` | Server (`api/description.ts`, `api/starter.ts`) | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` / `SUPABASE_SECRET_KEY` / `SUPABASE_SERVICE_KEY` | Server | Supabase service key for cache |

### External Service Dependencies

1. **Anthropic Claude API** -- diagnosis, profiles, tutor, description generation, starter code generation
2. **Judge0 CE** (`ce.judge0.com`) -- C++ compilation and execution (public, no auth, rate-limited)
3. **Supabase** -- optional cache for AI-generated descriptions and starter codes
4. **Vercel** -- hosting + serverless functions
5. **Godbolt/Compiler Explorer** -- fallback link when Judge0 fails

---

## B. FEATURE INVENTORY

### 1. Session-Based Training Flow

**Status:** `SHIPPED`

**Files:** `App.tsx`, `SessionSetup.tsx`, `ClassifyPhase.tsx`, `SolvePhase.tsx`, `DebriefPhase.tsx`, `DiagnosisPhase.tsx`, `SessionLog.tsx`

**Description:** The core loop. User starts a session with N problems, progresses through Classify -> Solve -> Debrief -> Diagnosis for each problem. Session state machine in `App.tsx` manages all transitions.

**Data model:** `Session` { sessionId, date, problems: ProblemAttempt[] }. Each `ProblemAttempt` captures everything: pattern guess, approach, code, time, result, failure mode, AI diagnosis, tutor transcript, scratchpad metrics.

**UI surface:** Full-screen phases with transitions. Header shows session progress (problem N/M), mode badge (DRILL/RETRY), and "End Session" button. Bottom has collapsible session log.

**Known issues:**
- No "pause and resume" -- closing the browser mid-session loses the current problem's progress (completed problems within the session are saved)
- Timer starts immediately in SolvePhase with no way to pause
- The `timed_out` result is mapped to `stuck` in ELO processing, which is correct but means timed-out and stuck get identical ELO treatment

### 2. Session Setup (Random / Pick / Drill)

**Status:** `SHIPPED`

**Files:** `SessionSetup.tsx`

**Description:** Three modes for starting a session:
- **Random:** Filter by ELO range, difficulty, pattern from the 151 curated problems. Quick presets for Warmup/Comfortable/Stretch ranges.
- **Pick Problems:** Browse all 3,864 LC problems from the CSV, search/filter, select up to 15 for a session. Falls back to a minimal `Problem` object for non-curated problems.
- **Drill Weaknesses:** Auto-selects 5 problems targeting patterns with <50% classification accuracy.

**UI surface:** Tab-switcher at top (Random/Pick/Drill), each with its own filter UI. Pick mode loads the full CSV (lazy, cached).

**Known issues:**
- Pick mode creates a minimal `Problem` object for non-curated problems with `pattern: 'Hashmap'` hardcoded and empty `description` / `optimalApproach`. This means diagnosis quality degrades for non-curated picks.
- No ability to mix modes (e.g., 3 random + 2 picked)

### 3. Pattern Classification

**Status:** `SHIPPED`

**Files:** `ClassifyPhase.tsx`, `PatternSelector.tsx`

**Description:** User reads the problem, selects a pattern from 16 options (via `PatternSelector`), writes their approach, sets expected time/space complexity, and uses a scratchpad for notes.

**Data model:** `classifyData` state in `App.tsx`: `{ userPattern, userApproach, expectedTimeComplexity, expectedSpaceComplexity }`

**UI surface:** Split-pane (draggable divider). Top: problem description. Bottom: pattern buttons, approach textarea, scratchpad textarea, complexity dropdowns.

**Known issues:**
- `PatternSelector` shows 16 patterns but `PatternType` in types defines 17 (includes "Bit Manipulation"). "Bit Manipulation" is missing from the selector.
- No "I don't know" pattern option -- forces a guess even when genuinely unsure

### 4. Code Editor + Execution

**Status:** `SHIPPED`

**Files:** `SolvePhase.tsx`, `LibrarySolve.tsx`, `CodeEditor.tsx`, `judge0.ts`

**Description:** Monaco editor (C++ mode, vs-dark theme) with:
- Code/Scratchpad tabs
- "Run" button that sends code to Judge0 CE public API
- Output panel (expandable, draggable height, shows status/time/memory)
- "Code changed since last run" warning
- Godbolt fallback link on execution failure
- Run counter and relative timestamp

**Data model:** Code is local state in SolvePhase. Execution results are ephemeral.

**UI surface:** 3-column layout: Problem | Code+Scratch | Tutor. Column widths are draggable. Responsive: on narrow screens (<1200px), toggles between problem and tutor panels.

**Known issues:**
- Judge0 CE is a public API with no API key -- subject to rate limiting, potentially unreliable
- C++ only (hardcoded language ID 54, `#include <bits/stdc++.h>` templates)
- No stdin input field -- test cases must be hardcoded in main()
- 30-second execution timeout, 1 retry
- The prior `SolvePhase` / `LibrarySolve` duplication called out in the original audit was addressed on 2026-04-20 via `SolveWorkspace`, `useCodeRunner`, and `useEditableCode`

### 5. AI Tutor (Socratic)

**Status:** `SHIPPED`

**Files:** `TutorPanel.tsx`, `claude.ts` (callTutor)

**Description:** Right-panel chat during solve phase. The tutor uses a Socratic system prompt: it gives hints and guiding questions but never the full solution. It receives the problem context and user's current code with each message.

**Data model:** `TutorMessage[]` (role + content), tracked in `tutorMessages` state. Count stored in `ProblemAttempt.tutorMessages` and full transcript in `tutorTranscript`.

**UI surface:** Chat panel with "Assist" meter (5 blocks). After 5 user messages, shows warning. Messages rendered with user/tutor labels.

**System prompt (TUTOR_SYSTEM in claude.ts):**
> "You are a Socratic coding tutor. The user is solving a LeetCode problem. NEVER give the full solution or complete code. Instead: If they ask 'what pattern is this?' give a one-word hint... Keep responses under 3 sentences. Be direct but helpful."

**Known issues:**
- The 5-message "limit" is just a UI warning -- there is no actual enforcement, users can keep sending messages
- Tutor usage impacts "self-sufficiency rate" stat on Dashboard but does NOT currently affect ELO scoring (the comment "Additional messages will impact your diagnostic score" is misleading)
- For free trial users, tutor calls go through the proxy but consume the same rate limit as diagnosis calls
- Multi-turn conversation for direct API uses proper message history; proxy mode flattens to a single message

### 6. AI Diagnosis

**Status:** `SHIPPED`

**Files:** `claude.ts` (analyzeSolution), `ruleEngine.ts`, `DiagnosisPhase.tsx`

**Description:** After debrief, the system analyzes the user's attempt:
1. **Rule engine** (`ruleEngine.ts`) runs first -- handles trivial cases (skipped, no code, fast solves) without API calls
2. **Claude API** (Haiku 4.5) analyzes code, approach, pattern, and provides structured JSON diagnosis
3. **DiagnosisPhase** renders: pattern correctness, failure mode badge, approach assessment, code issues, code diff (your code vs fixed), key lesson, optimal approach, thinking trace

**System prompt:** "You are a sharp, direct LeetCode coach. Write like a smart friend explaining over coffee..." Instructs JSON-only output.

**Two prompt variants:**
- **Short prompt:** For solved+accepted+correct pattern -- just looks for optimization opportunities (800 max tokens)
- **Full prompt:** Everything else -- includes user history, tutor transcript, scratchpad metrics (1500 max tokens)

**Data model:** `DiagnosisResult` { patternCorrect, correctPattern, approachAssessment, codeIssues[], failureMode, lesson, optimalApproach, correctedCode? }

**Known issues:**
- JSON parsing has a regex fallback (`text.match(/\{[\s\S]*\}/)`) which could match nested objects incorrectly
- Retry logic: 2 retries with exponential backoff for 429/5xx/network errors
- The diagnosis screen has a "Retry" button for API failures that re-runs the analysis (correctly replaces the last attempt)

### 7. Diagnostic Profile (Xray)

**Status:** `SHIPPED`

**Files:** `claude.ts` (generateProfile), `storage.ts` (DiagnosticProfile), `Dashboard.tsx`

**Description:** Every 3rd problem, generates a comprehensive diagnostic profile using Claude Sonnet 4. Includes: primary bottleneck, evidence, pattern weaknesses, improvement trajectory, next action.

**System prompt:** "You are Xray, a brutally honest diagnostic engine for algorithmic problem-solving... Be BRUTALLY specific."

**Data model:** `DiagnosticProfile` stored in localStorage under key `xray-profile`. Updated every 3 problems. Includes confidence level (low/medium/high) and timestamp.

**UI surface:** Dashboard shows it as a left-bordered card with bottleneck, evidence, pattern weakness badges, trajectory indicator, and "What to Work On Next" section.

**Known issues:**
- Generation happens async in `triggerProfileGeneration` -- errors are shown as a dismissible toast at the bottom of the diagnosis screen
- Uses Sonnet 4 (more expensive) -- this could add up for users doing many sessions
- The `latestDiagnosis` parameter is passed to avoid re-analyzing the most recent problem, which is a nice optimization

### 8. ELO Rating System

**Status:** `SHIPPED`

**Files:** `elo.ts` (primary), `elo_advanced.ts` (standalone/export version)

**Description:** Glicko-inspired ELO system. Each problem attempt is a "match" between the user and the problem's ELO. Detailed scoring based on result quality, not just pass/fail.

**UI surface:** Hero card on Dashboard with rating number, progress bar (800-2400), percentile, confidence, solve/clean/pattern accuracy stats, trajectory chart (last 8 attempts), ELO leak diagnostics, recommended practice ranges.

**Known issues:**
- Two nearly-identical ELO implementations exist: `elo.ts` (used by the app) and `elo_advanced.ts` (standalone version with CSV loading, export processing). Major code duplication.
- See section E for full ELO audit.

### 9. Problem Library

**Status:** `SHIPPED`

**Files:** `Library.tsx`, `LibrarySolve.tsx`, `libraryProblems.ts`, `public/leetcode_elo_final.csv`

**Description:** Browse all 3,864 LeetCode problems with:
- Search by name/number/tag
- Filter by difficulty, tag (19 quick-filter tags), premium toggle, solved-only toggle
- Sort by ID/ELO/acceptance rate
- Pagination (50 per page)
- Click to solve with code editor + tutor (no training session tracking)

**Data model:** `LibraryProblem` { id, title, difficulty, acceptanceRate, elo, slug, tags[], isPaid }. Parsed from CSV at runtime, cached in memory.

**UI surface:** Two views: Library (table browser) and LibrarySolve (3-column editor). Separate from the training flow -- no diagnosis, no ELO impact, no session tracking.

**Known issues:**
- Library problems are NOT tracked in session history -- they are "practice only"
- LibrarySolve has no timer, no debrief, no diagnosis
- `LibrarySolve` creates a fake `Problem` object with `pattern: 'Hashmap'` to satisfy `TutorPanel`'s typing -- tutor gets wrong pattern context

### 10. Share Rating Card

**Status:** `SHIPPED`

**Files:** `shareRating.ts`, `Dashboard.tsx` (EloHeroCard)

**Description:** Generates a 1200x630 canvas image with:
- RECURSE logo, rating number, percentile, progress bar
- Stats row (problems, solve rate, pattern accuracy)
- "Roast line" -- the most dramatic diagnostic insight
- Footer with URL (recurse-nine.vercel.app)

Actions: "Copy Image" (clipboard) and "Download PNG".

**Known issues:**
- Canvas uses `letterSpacing` property which is non-standard and may not render in all browsers
- `pickRoastLine` selects from confusion matrix, ELO leaks, thinking traces, and pattern accuracy -- picks highest-scored candidate

### 11. Confusion Matrix

**Status:** `SHIPPED`

**Files:** `confusion-matrix.ts` (buildConfusionMatrix), `Dashboard.tsx` (PatternConfusionSection)

**Description:** Builds a full pattern confusion matrix from all attempts. Shows:
- Top confusions (what you guessed vs what it actually was)
- Blind spots (patterns you consistently miss)
- Strong patterns (never misidentified, 2+ attempts)
- Per-pattern precision/recall

**UI surface:** Dashboard section "Pattern Confusion" -- visible after 5+ classified problems. Lists top 6 confusions with badges, blind spots with miss rates, strong patterns.

### 12. Thinking Traces

**Status:** `SHIPPED`

**Files:** `confusion-matrix.ts` (buildThinkingTraces, buildSingleTraceFromAttempt), `Dashboard.tsx` (ThinkingTraceSection), `DiagnosisPhase.tsx` (ThinkingTraceDisplay)

**Description:** Reconstructs the user's thinking process from behavioral signals:
- Scratchpad usage (chars, lines, pseudocode, examples)
- Pattern recognition accuracy
- Stuck points
- Time behavior

Produces a timeline: READ -> PLAN -> RECOGNIZE -> CODE -> DEBUG -> STUCK -> BAIL

**Behavioral signals detected:**
- `rushedStart`: no scratchpad + fast first code
- `noPlanning`: zero scratchpad usage
- `correctButSlow`: solved but >3x expected time (hardcoded 120s threshold, which doesn't match per-difficulty expected times)
- `patternGuessWasClose`: related pattern family
- `stuckEarlyBailedLate`: stuck at approach but kept grinding
- `cleanExecution`: no stuckAt, clean failure mode

**Aggregate behavioral profile:** Planning rate, pseudocode rate, rush rate, pattern accuracy. Generates natural-language insights like "You skip planning on most problems -- this is your biggest process leak."

**UI surface:** Two places:
1. Dashboard: "How You Think" section with aggregate stats, behavioral profile bullets, and expandable per-problem traces
2. DiagnosisPhase: "Your Thinking Trace" vertical timeline for the current problem

### 13. Data Export/Import

**Status:** `SHIPPED`

**Files:** `storage.ts` (exportAllData, importData), `Dashboard.tsx`

**Description:**
- **Export:** JSON file with sessions, profile, ELO system state, timestamp
- **Import:** Merges sessions by ID (deduplicates), uses newer profile, imports ELO state if local is empty

**UI surface:** Dashboard footer has "Import Data" (file picker) and "Export Data (JSON)" buttons. Import shows success/error messages.

### 14. Free Trial

**Status:** `SHIPPED`

**Files:** `storage.ts` (free trial functions), `ApiKeySetup.tsx`, `claude.ts`, `api/diagnose.ts`

**Description:** 3 free problem diagnoses without an API key. Uses the Vercel proxy (`/api/diagnose`) which has its own server-side API key. Rate limited to 10 requests per IP per day.

**Data model:** `recurse-free-used` counter in localStorage.

**UI surface:** Landing page shows "Start Free Session" (if not exhausted) or "Free trial complete" message. After exhaustion, redirects to API key setup.

### 15. Starter Code Generation

**Status:** `SHIPPED`

**Files:** `useProblemStarterCode.ts`, `starterCode.ts` (lib), `starterCode.ts` (data), `api/starter.ts`

**Description:** Multi-tier starter code resolution:
1. Curated `starterCodes` map (151 problems, handwritten with test cases)
2. localStorage cache
3. API fetch -> Claude Haiku generates starter code -> Supabase cache -> localStorage
4. Basic template fallback

**Known issues:**
- Two files named `starterCode.ts` (one in `src/lib/`, one in `src/data/`) -- the lib version is superseded by the hook but still exists
- Localhost detection skips API fetch, so local dev only gets curated or template code

### 16. Problem Description Generation

**Status:** `SHIPPED`

**Files:** `useProblemDescription.ts`, `problemDescription.ts` (lib), `api/description.ts`

**Description:** Similar multi-tier resolution as starter code:
1. `problem.description` (from curated data)
2. localStorage cache
3. API fetch -> Supabase cache -> Claude Haiku generation
4. "Description not available" fallback

**Known issues:**
- `problemDescription.ts` in `src/lib/` is the legacy version, superseded by the hook -- it's still imported nowhere but exists in the codebase (`DEAD_CODE`)
- On localhost, shows "Description not available locally. View on LeetCode."

### 17. Scratchpad Metrics

**Status:** `SHIPPED`

**Files:** `scratchpadMetrics.ts`

**Description:** Analyzes scratchpad text for:
- Total chars typed
- Line count
- Contains examples (regex: `input|output|example|=>|->|result`)
- Contains pseudocode (regex: `if|else|for|while|return|loop|iterate|...`)
- Contains complexity analysis (regex: `O\(|time|space|complexity|...`)
- First/last edit timestamps

Used by: Claude prompts, thinking traces, behavioral profile.

### 18. Rule Engine

**Status:** `SHIPPED`

**Files:** `ruleEngine.ts`

**Description:** Pre-filters before AI API calls to save tokens:
- **Skip API entirely:** Skipped problems, <10s attempts, stuck with no code
- **Short prompt:** Solved + Accepted + correct pattern
- **Code scanning:** Missing return statements, variable shadowing, off-by-one (array[n])
- **Pattern interchangeability:** BFS/DFS, DFS/Topological Sort treated as equivalent

**Data model:** Returns `RuleResult` with `skipApi`, `diagnosis`, `maxTokens`, `shortPrompt`.

### 19. Retry Failures Flow

**Status:** `SHIPPED`

**Files:** `RetryPicker.tsx`, `problemSelector.ts` (getRetryableProblemIds), `App.tsx`

**Description:** Shows all past failed attempts (stuck, timed_out, RECOGNITION, or APPROACH failure modes). User selects which to retry. Goes through the full training flow again. Shows "RETRY" badge and previous attempt info (date, failure mode).

### 20. Storage Management

**Status:** `SHIPPED`

**Files:** `storage.ts`

**Description:**
- Storage usage estimation (bytes)
- Near-full warning at 4MB (5MB typical limit)
- Warning banner on Dashboard

---

## C. DATA MODEL AUDIT

### Supabase Tables

The app uses Supabase purely as a cache layer. Two tables referenced:

| Table | Schema (inferred from code) | Writers |
|-------|---------------------------|---------|
| `problem_descriptions` | `{ problem_id: int (PK), description: text }` | `api/description.ts` (upsert) |
| `starter_codes` | `{ problem_id: int (PK), code: text }` | `api/starter.ts` (upsert) |

No user data is stored in Supabase. The tables are write-once caches -- once a description or starter code is generated, subsequent requests hit the cache.

### localStorage Keys

| Key | Shape | Written By | Read By |
|-----|-------|-----------|---------|
| `leetcode-trainer-sessions` | `Session[]` | `saveSession()` | `getSessions()`, `getAllAttempts()` |
| `leetcode-trainer-settings` | `{ apiKey: string }` | `saveApiKey()` | `getApiKey()` |
| `xray-profile` | `DiagnosticProfile` | `saveDiagnosticProfile()` | `getDiagnosticProfile()` |
| `recurse-elo-system` | `{ rating, rd, history[] }` | `saveEloSystem()` | `loadEloSystem()` |
| `recurse-free-used` | `number (string)` | `incrementFreeTrial()` | `getFreeTrialUsed()` |
| `recurse-desc-{id}` | `string` | Description hook | Description hook |
| `recurse-starter-{id}` | `string` | Starter code hook | Starter code hook |

### Type/Interface Alignment

The types in `types/index.ts` match what is actually stored in `ProblemAttempt`:

```typescript
ProblemAttempt {
  problemId, title, actualPattern, userPattern,
  userApproach, expectedTimeComplexity, expectedSpaceComplexity,
  timeSpent, result, stuckAt[], leetcodeResult,
  code, scratchNotes, scratchpadMetrics?,
  failureMode, aiDiagnosis?,
  tutorMessages, tutorTranscript[]
}
```

One mismatch: `ProblemAttempt.result` uses `'timed_out'` in the app type system but the ELO system maps this to `'stuck'` via an adapter. This is intentional and handled correctly.

### Export Format

```json
{
  "sessions": [{ "sessionId": "...", "date": "YYYY-MM-DD", "problems": [...] }],
  "profile": { "primaryBottleneck": "...", ... },
  "eloSystem": { "rating": 1500, "rd": 350, "history": [...] },
  "exportedAt": "ISO timestamp"
}
```

---

## D. AI INTEGRATION AUDIT

### Claude API Calls

| Call | Location | Model | Max Tokens | Purpose |
|------|----------|-------|-----------|---------|
| `analyzeSolution` | `claude.ts:209` | `claude-haiku-4-5-20251001` | 800-1500 | Problem diagnosis |
| `generateProfile` | `claude.ts:326` | `claude-sonnet-4-20250514` | 1500 | Diagnostic profile |
| `callTutor` | `claude.ts:156` | `claude-haiku-4-5-20251001` | 300 | Socratic tutoring |
| Description gen | `api/description.ts` | `claude-haiku-4-5-20251001` | 2000 | Problem descriptions |
| Starter code gen | `api/starter.ts` | `claude-haiku-4-5-20251001` | 1500 | C++ starter code |

### API Call Routing

Two paths:
1. **Direct:** User has API key -> browser calls `api.anthropic.com` with `anthropic-dangerous-direct-browser-access: true` header
2. **Proxy:** No API key (free trial) -> browser calls `/api/diagnose` -> Vercel function calls Claude with server key

### System Prompts (Full)

**Diagnosis system prompt:**
> "You are a sharp, direct LeetCode coach. Write like a smart friend explaining over coffee -- use 'you' a lot, short sentences. If they made a dumb mistake, say it plainly but explain WHY. Respond ONLY in valid JSON. No markdown, no backticks, no preamble."

**Tutor system prompt:**
> "You are a Socratic coding tutor. The user is solving a LeetCode problem. NEVER give the full solution or complete code. Instead: If they ask 'what pattern is this?' give a one-word hint, then ask what made them consider other patterns. If they ask about approach, ask them what they've tried first, then nudge toward the right direction. If they're stuck on implementation, point to the specific line/concept that's wrong, don't rewrite it. If they ask you to just give them the answer, refuse and ask a guiding question instead. Keep responses under 3 sentences. Be direct but helpful."

**Profile system prompt:**
> "You are Xray, a brutally honest diagnostic engine for algorithmic problem-solving. Respond ONLY in valid JSON. No markdown, no backticks, no preamble."

**Description generation prompt:**
> "Write the LeetCode problem description for: {title} (#{id}). Difficulty: {difficulty}. Tags: {tags}. Include: Problem statement, 2-3 examples with Input/Output/Explanation, Constraints section. Format it EXACTLY like a real LeetCode problem..."

**Starter code generation prompt:**
> "Generate C++ starter code for LeetCode problem: {title} (#{id}). IMPORTANT: Do NOT solve the problem. Only provide: includes, struct definitions, class Solution with EXACT function signature but EMPTY body, main() with 2-3 test cases..."

### Response Parsing

All diagnosis/profile responses are parsed via `parseJSON<T>()` which:
1. Tries `JSON.parse(text)` directly
2. Falls back to regex extraction: `text.match(/\{[\s\S]*\}/)`
3. Throws if neither works

### Error Handling

- 2 retries with exponential backoff (1s, 2s) for 429/5xx/network errors
- Non-retryable: 4xx (except 429), FREE_TRIAL_EXHAUSTED
- On diagnosis failure: saves attempt without AI diagnosis, uses `inferFailureMode()` as fallback
- DiagnosisPhase shows error with "Retry" and "Skip Diagnosis" buttons

### Token Usage / Cost

Per-session estimate (3 problems, user has API key):
- 3x diagnosis calls (Haiku): ~3,000 input + 1,000 output tokens each = ~12,000 total tokens
- 1x profile call (Sonnet): ~2,000 input + 1,500 output = ~3,500 tokens
- 0-15 tutor calls (Haiku): ~500 tokens each
- **Rough cost per 3-problem session:** $0.005-0.02 (Haiku is cheap, Sonnet adds ~$0.01)

---

## E. ELO SYSTEM AUDIT

### Problem ELO Loading

Problem ELO ratings come from two sources:
1. **Curated problems:** ELO baked into `problems.ts` (e.g., `elo: 1288` for Two Sum). These come from the CSV's `ELO_Best` field.
2. **Library problems:** ELO parsed from `leetcode_elo_final.csv` at runtime (`parseFloat(row[7]) || parseFloat(row[6]) || parseFloat(row[5])`)

The `EloRatingSystem.loadFromProblems()` method builds a `Map<string, { elo, difficulty }>` from the problems array at startup.

### Personal ELO Calculation -- Step by Step

**1. Expected Score (logistic function):**
```
E = 1 / (1 + 10^((problemElo - playerRating) / 400))
```
Standard ELO formula. A 400-point gap = 91% expected win/loss.

**2. Actual Score (multi-factor):**

| Result | Condition | Score |
|--------|-----------|-------|
| Solved + CLEAN | Clean solve | 1.0 |
| Solved + ALMOST_CLEAN | Minor hiccups | 0.95 |
| Solved + wrong pattern | Got it but misidentified | 0.70 |
| Solved + DEBUGGING | Got there eventually | 0.80 |
| Solved + LOGIC_BUG_MASKED | Sketchy but works | 0.75 |
| Solved + other | General solve | 0.85 |
| Partial + Accepted | Half credit | 0.45 |
| Partial + not accepted | Made progress | 0.30 |
| Stuck | Could not solve | 0.10 |
| Skipped | Honest bail | 0.05 |

**3. Time Modifier (solves only):**
```
ratio = timeSpent / EXPECTED_TIME[difficulty]
if ratio < 0.5: score += 0.10   (fast bonus)
if ratio > 3.0: score -= 0.08   (slow penalty)
```
Expected times: Easy=15min, Medium=30min, Hard=50min.

Score is clamped to [0, 1.1].

**IMPORTANT BUG:** `timeSpent` in the app is stored in **seconds** (from the timer), but `EXPECTED_TIME` is in **minutes**. The time modifier compares seconds to minutes, so the ratio is always ~60x too high. A 15-minute Easy solve (900s) gets ratio = 900/15 = 60, which is >>3.0, so the user gets a -0.08 penalty on every solve. This means the time bonus is effectively **never awarded** and the slow penalty is **always applied** for solved problems.

**4. K-Factor (decay curve):**
```
K = 16 + (48 - 16) * e^(-0.04 * attemptCount)
```
- K starts at ~48 (first attempt) and decays toward 16
- After 10 attempts: K ~39.5
- After 25 attempts: K ~27.8
- After 50 attempts: K ~19.3
- Never goes below 16

**5. Rating Update:**
```
delta = K * (actualScore - expectedScore)
newRating = oldRating + delta
```

**6. Rating Deviation (RD) Decay:**
```
newRD = max(60, oldRD * 0.91)
```
- Starts at 350, decays by 9% per attempt
- After 10 attempts: ~122
- After 25 attempts: ~35 (hits floor of 60 around attempt 20)
- Floor of 60 means confidence eventually stabilizes

**7. Confidence Intervals:**
```
ci90 = [rating - 1.645 * RD, rating + 1.645 * RD]
ci95 = [rating - 1.96 * RD, rating + 1.96 * RD]
```

**8. Confidence Label:**
```
RD < 80  -> "high"
RD < 150 -> "medium"
else     -> "low"
```

### Where ELO is Displayed

1. **Dashboard ELO Hero Card:** Giant rating number, progress bar, percentile, confidence, stats, trajectory chart, leak diagnostics, recommended ranges
2. **SolvePhase header:** Problem's ELO badge (color-coded: <1400 green, <1700 blue, <1700 yellow, 2000+ red)
3. **DiagnosisPhase:** "This was a ~{elo} rated problem" + "Rating: +/-{delta}"
4. **SessionSetup:** "Your rating: ~{rating}" with ELO range filter
5. **Library table:** Problem ELO column

### How ELO Drives Problem Selection

In `selectNextProblem()`: problems within the ELO `comfortable` range (rating +/- 50) get a 2x weight multiplier. This makes ~70% of random picks fall within +/-50 of the user's rating.

In `SessionSetup.tsx` (Random mode): Quick presets for Warmup/Comfortable/Stretch ranges based on current rating.

### Edge Cases

- **0 attempts:** Rating = 1500, RD = 350, confidence = "low"
- **1 attempt:** Rating adjusts by K*delta (~48 * difference), RD drops to 318.5
- **Repeat attempts:** Same problem can be attempted multiple times. Each attempt gets independent ELO processing. The deduplication in `deduplicateAttempts` uses `problemId-timeSpent` as key, so truly identical re-saves are filtered, but retries (with different timeSpent) are kept.
- **Skipped problems:** Score = 0.05, so they cost ELO but minimally

---

## F. ANALYTICS SYSTEM AUDIT

### Confusion Matrix

**Builder:** `confusion-matrix.ts:buildConfusionMatrix()`
**Input:** `RecurseExport` (adapted from app's `Session[]` via `sessionsToExport()`)
**Output:** `ConfusionMatrix` with:
- Full matrix[guessed][actual] with problem lists
- Per-pattern precision and recall
- Top confusions sorted by frequency
- Strong patterns (100% recall, 2+ attempts)
- Blind spots (patterns with >0% miss rate)

**Where displayed:** Dashboard "Pattern Confusion" section (visible after 5+ classified problems)

### Thinking Trace

**Builder:** `confusion-matrix.ts:buildSingleTrace()` and `buildThinkingTraces()`
**Input:** Each `RecurseProblem` (adapted from `ProblemAttempt`)
**Signals read:**
- `scratchpadMetrics`: chars typed, line count, pseudocode presence, example presence, thinking time
- `stuckAt[]`: where user reported getting stuck
- `failureMode`: from AI diagnosis or rule engine
- `result`: solved/partial/stuck/skipped
- `timeSpent`: for fast/slow detection
- `userPattern` vs `actualPattern`: for recognition assessment

**How traces are reconstructed:** Each trace is a sequence of `ThinkingStep` objects with phases (READ, PLAN, RECOGNIZE, CODE, DEBUG, STUCK, BAIL). Steps are added based on:
1. READ (always)
2. PLAN (scratchpad usage? quality assessment based on pseudocode and line count)
3. RECOGNIZE (pattern correct? close enough via family matching?)
4. CODE (if result is solved/partial)
5. STUCK (if stuckAt includes approach/implementation)
6. DEBUG (if stuckAt includes debugging or failureMode is DEBUGGING/LOGIC_BUG_MASKED)
7. BAIL (if skipped)

**Pattern families for "close enough" matching:**
- traversal: BFS, DFS, Graph
- sliding: Sliding Window, Two Pointers
- dp: Dynamic Programming, Backtracking, Greedy
- stack: Stack, Monotonic Stack
- hash: Hashmap, Prefix Sum, Array
- heap: Heap, Binary Search
- interval: Interval, Greedy, Sliding Window

Note: `Greedy` appears in both `dp` and `interval` families. `getFamily()` returns the first match, so `Greedy` maps to `dp`.

### Behavioral Profile

Generated from aggregate trace data:
- Planning rate: % of attempts with scratchpad usage
- Pseudocode rate: % that wrote pseudocode
- Rush rate: % that started coding with no planning + minimal time
- Pattern accuracy: exact match %
- Close accuracy: including family matches

Profile generates natural-language insights with specific thresholds:
- <40% planning rate -> "You skip planning on most problems"
- >70% planning rate -> "You consistently plan before coding"
- <20% pseudocode rate -> "You rarely write pseudocode"
- <10% example rate -> "You almost never trace examples"
- >30% rush rate -> "You frequently rush into problems"
- <50% recognition rate -> "Pattern recognition is your bottleneck"
- "Without planning: X solved, Y failed" comparison

### ELO Leak Diagnostics

**Source:** `elo.ts:getDiagnostics()`
**What it shows:** For each failure mode, total ELO lost and count. Sorted by total loss.

**Example:** "RECOGNITION costs you 45.2 Elo (3x)", "APPROACH costs you 23.1 Elo (2x)"

**UI:** Dashboard ELO card shows top 3 leaks with proportional bars.

### Recommended Practice Ranges

Based on current rating (+/- 150 default):
- Stretch: rating+50 to rating+150
- Comfortable: rating-50 to rating+50
- Warmup: rating-150 to rating-50

---

## G. UI/UX AUDIT

### Pages/Routes/Views

The app is a single-page application with phase-based routing via `App.tsx` state. No URL routing.

| Phase | Component | Description |
|-------|-----------|-------------|
| DASHBOARD | `Dashboard` | Stats, ELO, analytics, session history |
| LIBRARY | `Library` | Browse all 3,864 problems |
| LIBRARY_SOLVE | `LibrarySolve` | Standalone code editor for library problems |
| SESSION_START | `SessionSetup` | Configure session (Random/Pick/Drill) |
| CLASSIFY | `ClassifyPhase` | Read problem, classify pattern, plan |
| SOLVE | `SolvePhase` | Write and run code |
| DEBRIEF | `DebriefPhase` | Self-report results |
| DIAGNOSIS | `DiagnosisPhase` | View AI diagnosis |
| RETRY_PICKER | `RetryPicker` | Select failed problems to retry |

Additionally: `ApiKeySetup` (landing page), `SettingsModal` (overlay).

### Component Hierarchy

```
App
  ApiKeySetup (conditional)
  Header (inline in App)
  SettingsModal (conditional overlay)
  [Phase Component] (one of:)
    Dashboard
      EloHeroCard
      PatternConfusionSection
      ThinkingTraceSection
        ThinkingTimeline
      EmptyState (when no data)
    Library
    LibrarySolve
      SolveWorkspace
        CodeEditor
        TutorPanel
    SessionSetup
      RandomMode
      PickMode
      DrillMode
    ClassifyPhase
      ProblemDescription
      PatternSelector
    SolvePhase
      SolveWorkspace
        ProblemDescription
        CodeEditor
        TutorPanel
      Timer
    DebriefPhase
    DiagnosisPhase
      ThinkingTraceDisplay
    RetryPicker
  SessionLog (conditional footer)
  Keyboard hint (conditional)
```

### State Management

All state lives in `App.tsx` as `useState` calls:
- `phase` (AppPhase)
- `session` (Session | null)
- `currentProblem` (Problem | null)
- `classifyData`, `solveData`, `scratchNotes` (accumulated across phases)
- `diagnosis`, `diagnosisLoading`, `diagnosisError`
- `eloSystem` (initialized once from localStorage)
- `tutorData`
- `sessionMode`, `sessionTarget`, `problemQueue`, `retryInfo`

No React Context, no Redux, no Zustand. This is a strength for a project this size -- simple and traceable.

### Loading States

- **Diagnosis:** Full-screen "Analyzing..." with pulse animation
- **Description loading:** Spinner in description area
- **Starter code loading:** Toast notification "Loading starter code..."
- **Library loading:** "Loading library..." centered with pulse
- **Code execution:** "Compiling..." button state with pulse animation
- **Tutor:** "thinking..." text with pulse
- **Rating card generation:** "Generating..." button state

### Error Handling

- **Diagnosis failure:** Full error screen with Retry/Skip/End Session buttons
- **Tutor error:** Red error text in chat panel
- **Execution error:** Red text in output panel + Godbolt fallback link
- **Import error:** "Invalid Recurse export file" inline message
- **Profile generation failure:** Dismissible toast at bottom of screen
- **Storage near full:** Warning banner on Dashboard

### Mobile Responsiveness

- **Responsive breakpoint:** 1200px width
- Below 1200px: SolvePhase and LibrarySolve toggle between problem panel and tutor panel (cannot show both)
- No explicit mobile layout -- the app is designed for desktop use
- `overflow: hidden` on html/body -- no scrolling of the page itself
- Dashboard scrolls within its container

---

## H. INFRASTRUCTURE AUDIT

### Supabase Configuration

Supabase is used only as a server-side cache in Vercel functions. The `@supabase/supabase-js` client is created per-request in API handlers. If Supabase env vars are not set, the functions gracefully degrade (generate without caching).

Required tables (must be created manually):
- `problem_descriptions` with `problem_id` (int, primary key) and `description` (text)
- `starter_codes` with `problem_id` (int, primary key) and `code` (text)

No RLS policies needed since only the service key is used.

### Vercel Deployment

- Project config: `.vercel/project.json` with project ID
- Serverless functions in `/api` directory (Vercel Node.js runtime via `@vercel/node`)
- Build: `tsc -b && vite build`
- No `vercel.json` for custom config -- uses defaults
- Production URL: `recurse-nine.vercel.app` (referenced in shareRating.ts)

### Caching Layers

1. **Browser localStorage:** Problem descriptions, starter codes, sessions, ELO, profile
2. **Supabase tables:** AI-generated descriptions and starter codes (server-side)
3. **In-memory:** Library CSV parsed once, cached in module variable (`cached` in libraryProblems.ts)
4. **Rate limiter:** In-memory `Map<string, { count, resetAt }>` in diagnose.ts (resets on cold start)

### Rate Limiting

- `/api/diagnose`: 10 requests per IP per 24 hours (in-memory, resets on cold start)
- No rate limiting on `/api/description` or `/api/starter` (they cost less and cache results)
- Judge0 CE: Subject to their public rate limits (not controlled by Recurse)
- Anthropic API: Subject to user's API key rate limits

---

## I. GAP ANALYSIS

### 1. Features Referenced in Types but Not Implemented

- `PatternType` includes `"Bit Manipulation"` but `PatternSelector` component omits it from the selectable list (16 shown vs 17 defined)
- `ProblemAttempt.result` includes `"partial"` but there is no UI path that naturally leads to a `partial` result -- the user must manually select it in DebriefPhase. The Classify->Solve flow results in `solved`, `stuck`, `timed_out`, or `skipped`.
- `Problem.subPattern` is defined in the type but never set in any problem data or used anywhere

### 2. Data Collected but Never Used

- `expectedTimeComplexity` and `expectedSpaceComplexity` from ClassifyPhase: stored in every `ProblemAttempt`, included in the Claude prompt, but never compared against the actual optimal complexity anywhere in the UI
- `scratchpadMetrics.containsComplexity`: computed and stored but not surfaced in thinking traces or behavioral profile (only appears in the Claude prompt via `formatMetricsForPrompt`)
- `ScratchpadMetrics.firstEditTimestamp` and `lastEditTimestamp`: stored but thinking trace uses them only for `thinkingTime` calculation, which is computed but never displayed

### 3. UI That Exists but Is Not Connected to Real Data

- `LibrarySolve` creates a fake `Problem` with `pattern: 'Hashmap'` -- the tutor panel gets incorrect pattern context for every non-Hashmap problem
- The percentile map in `elo.ts:getPercentile()` is completely arbitrary (not based on real data). It maps: 1100->Top 90%, 1500->Top 35%, 2100->Top 1%. These numbers have no grounding.

### 4. Obvious Next Features the Architecture is Set Up For

- **Multi-language support:** The architecture (starter code generation, Judge0 integration) already supports language IDs. Adding Python/Java would require changing language ID in judge0.ts and template code.
- **Spaced repetition:** The retry system and problem history are already structured for SRS scheduling. Adding last-seen timestamps and interval calculation would be straightforward.
- **Server-side persistence:** The export/import format is a complete snapshot. Adding Supabase user auth + syncing sessions to a `user_sessions` table would replace localStorage.
- **Complexity scoring:** Expected complexity is already collected but not scored. Adding a comparison against `optimalComplexity` in the diagnosis would be trivial.
- **Problem difficulty auto-adjust:** The ELO range in session setup already drives problem selection. Making it automatically narrow the range based on performance would be natural.

### 5. Highest-Impact Next Feature

**Fix the time-scoring bug, then add spaced repetition.**

The time modifier bug (seconds vs minutes) means every solved problem gets an undeserved -0.08 slow penalty. Fixing this single line would immediately improve ELO accuracy for all users. This is the highest-ROI change in the codebase -- 1 line fix with system-wide impact.

After that, spaced repetition would be the highest-impact feature. The data structure for "when did I last see this problem, how did I do, when should I see it again" is almost already there in `ProblemAttempt`. Adding a `nextReviewDate` field and an SRS scheduling algorithm would turn Recurse from a practice tool into a long-term retention system.

---

## J. CODE QUALITY

### TypeScript Strictness

`tsconfig.app.json` uses `"strict": true`. The codebase generally adheres well. A few `any` or `as` casts:
- `starterCodes[curatedKey] ?? null` -- key access on `Record<string, string>` with dynamic key
- Various `as PatternType` casts when converting from less-typed sources
- `@vercel/node` types for API handlers

### Error Handling Patterns

Generally solid:
- API calls have try/catch with user-visible error messages
- localStorage operations have try/catch (for SSR/quota errors)
- Async operations have proper error propagation
- The rule engine gracefully handles edge cases before hitting the API

Weak spots:
- `parseJSON` regex fallback could match wrong JSON in edge cases
- `Promise.resolve(supabase.upsert(...)).catch(() => {})` in API handlers silently swallows Supabase errors
- Several `catch {}` blocks with no logging

### Duplicate Logic

**Current duplication status:**
1. Resolved on 2026-04-20: the old `SolvePhase.tsx` / `LibrarySolve.tsx` duplication was consolidated behind `SolveWorkspace.tsx`, `useCodeRunner.ts`, and `useEditableCode.ts`.
2. `elo.ts` and `elo_advanced.ts` are still two implementations of the same system. `elo.ts` is used by the app; `elo_advanced.ts` has additional standalone analysis functions but duplicates all core logic.
3. `useProblemStarterCode.ts` (hook) and `starterCode.ts` (lib) overlap -- the lib version is dead code.
4. `useProblemDescription.ts` (hook) and `problemDescription.ts` (lib) overlap -- the lib version is dead code.

### Files That Are Too Large

| File | Lines | Issue |
|------|-------|-------|
| `Dashboard.tsx` | 1291 | Contains 10+ sub-components and substantial analytics/rendering logic. Still the biggest split candidate in the repo. |
| `App.tsx` | 875 | All app state + routing. Still workable, but the session state machine is getting heavy. |
| `confusion-matrix.ts` | 810 | Contains confusion matrix + thinking traces + adapters. Could still be 3 files. |
| `elo_advanced.ts` | 556 | Dead code (standalone version not used by app). |
| `SolveWorkspace.tsx` | 395 | New shared solve shell. Good extraction, but it should stay generic and avoid absorbing mode-specific logic. |

### Dead Code / Unused

| File/Export | Status | Notes |
|------------|--------|-------|
| `src/lib/elo_advanced.ts` | `DEAD_CODE` | Entire file. Not imported by any app code. Contains a standalone `analyzeExport()` function and CSV-based `buildEloLookup()`. May have been used for an external analysis tool. |
| `src/lib/problemDescription.ts` | `DEAD_CODE` | Legacy fetcher, superseded by `useProblemDescription` hook. Not imported anywhere in the app. |
| `src/lib/starterCode.ts` | `PARTIAL` | The `getStarterCode()` function is not imported by any component (superseded by hook), but the file imports `starterCodes` from data, and its resolution logic overlaps with the hook. |
| `Problem.subPattern` | `STUB` | Type field exists but never populated or used |
| `PatternType: "Bit Manipulation"` | `PARTIAL` | Defined in types, present in 0 curated problems, missing from PatternSelector |

### Test Coverage

**Zero test files exist.** No `__tests__` directory, no `.test.ts` files, no testing framework in dependencies. The `package.json` has no `test` script.

Given the complexity of the ELO system, confusion matrix, and rule engine, this is a significant gap. At minimum, the ELO scoring math and the time-modifier bug should have unit tests.

### Notable Code Quality Strengths

1. **Clean type system:** Well-defined interfaces that match actual data shapes
2. **Rule engine:** Smart optimization that avoids unnecessary API calls for trivial cases
3. **Deduplication logic:** `deduplicateAttempts` prevents double-counting in history
4. **Graceful degradation:** Every external dependency (Supabase, Judge0, Claude) has fallback behavior
5. **Audio feedback:** Timer has beep alerts at 5min, 1min, and 0 using Web Audio API
6. **Draggable panels:** Both horizontal and vertical resize implemented cleanly via `useDraggable` hook
7. **Scratchpad pre-fetch:** During ClassifyPhase, starter code is pre-fetched so it's cached by SolvePhase

---

## Critical Bugs Found

### BUG 1: Time Modifier -- Seconds vs Minutes (HIGH)

**File:** `src/lib/elo.ts`, line 207-211 (and identical code in `elo_advanced.ts` line 307-311)

`timeSpent` is in **seconds** (set by timer in `SolvePhase.tsx`). `EXPECTED_TIME` is in **minutes** (15/30/50). The ratio `timeSpent / expectedTime` is therefore ~60x too high. Every solved problem gets the slow penalty (-0.08), and the fast bonus is unreachable.

**Fix:** Either `const ratio = (timeSpent / 60) / expectedTime` or change EXPECTED_TIME to seconds.

### BUG 2: Thinking Trace `correctButSlow` Threshold (LOW)

**File:** `src/lib/confusion-matrix.ts`, line 404

```typescript
correctButSlow: problem.result === 'solved' && problem.timeSpent > 120,
```

This checks `timeSpent > 120` (seconds = 2 minutes). But the comment says "3x expected time." For a Medium problem, 3x expected time would be 90 minutes = 5400 seconds. The hardcoded 120s threshold is way too low -- nearly every solve would be flagged as "correct but slow."

---

## Summary Statistics

- **Total source files:** 47 TypeScript/TSX files
- **Total lines of code:** ~12,000 (excluding data files)
- **Curated problems:** 151 (with descriptions, patterns, ELO, starter code)
- **Library problems:** 3,864 (from CSV)
- **External API integrations:** 3 (Anthropic, Judge0, Supabase)
- **Vercel serverless functions:** 3
- **React components:** 17
- **Custom hooks:** 3
- **Library modules:** 10
- **Test files:** 0
- **Dead code files:** 2 (elo_advanced.ts, problemDescription.ts)
- **Critical bugs:** 1 (time modifier seconds/minutes mismatch)
