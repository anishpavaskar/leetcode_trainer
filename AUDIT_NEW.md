# RECURSE AUDIT & IMPROVEMENT PLAN

**Date:** 2026-04-16  
**Repo audited:** `leetcode_trainer`  
**Method:** Full source read of the app, API routes, data files, prompts, and supporting docs, plus current competitor research from official sites where available.

Recurse is not a toy anymore. It has a real solve flow, AI diagnosis, tutor chat, rating logic, a 3,864-problem raw library, a 151-problem curated set, optional auth/cloud sync, and a dashboard that is richer than most indie interview-prep tools.

It is also not yet what it claims to be.

Today, Recurse is best described as **an AI-assisted LeetCode practice shell with a decent attempt analyzer**, not a truly differentiated diagnostic engine. The missing ingredient is not "better model prompts." It is **better data, better telemetry, and better stateful personalization**.

## 1. Codebase Map

### 1.1 Architecture in One Page

| Layer | Current implementation | Reality |
|---|---|---|
| Frontend | React 19 + Vite SPA | Single-page app, no router, phase-driven state machine in `src/App.tsx` |
| Backend | 5 Vercel serverless routes | Mostly thin Anthropic wrappers plus Supabase-backed content cache |
| AI | Claude Haiku 4.5 for tutor/diagnosis/generation, Sonnet 4 for profile generation | Prompt-driven, not model-driven personalization |
| Persistence | localStorage first, Supabase optional | Local-first product with cloud sync bolted on |
| Code execution | Judge0 public CE endpoint | Useful, but not interview-grade infra |
| Rating | Custom Glicko-flavored Elo | Global rating only, not per-topic |
| Dataset | `leetcode_elo_final.csv` + curated TS files | 3,864 raw problems, 151 curated diagnostic problems |
| Auth | Supabase auth | Optional, only needed for sync |

### 1.2 File Map

| Area | Files | Notes |
|---|---|---|
| Entry/runtime | `src/main.tsx`, `src/App.tsx` | `App.tsx` is the orchestration hub and still too large |
| API routes | `api/description.ts`, `api/diagnose.ts`, `api/parse-list.ts`, `api/parse-plan.ts`, `api/starter.ts` | No real domain backend; mostly prompt proxies and caches |
| Core AI logic | `src/lib/claude.ts`, `src/lib/ruleEngine.ts`, `src/lib/scratchpadMetrics.ts`, `src/lib/tutorDependency.ts` | Tutor, diagnosis, profile generation, heuristics |
| Rating/selection | `src/lib/elo.ts`, `src/lib/elo_advanced.ts`, `src/lib/problemSelector.ts`, `src/lib/patternInference.ts` | `elo_advanced.ts` exists but app uses `elo.ts` |
| Analysis | `src/lib/confusion-matrix.ts` | Richer than the rest of the diagnostic stack, but retrospective only |
| Persistence/sync | `src/lib/storage.ts`, `src/lib/cloudSync.ts`, `src/lib/supabaseClient.ts` | localStorage is still the source of truth |
| Problem data | `src/data/problems.ts`, `src/data/libraryProblems.ts`, `src/data/starterCode.ts`, `leetcode_elo_final.csv` | Curated + raw catalog split |
| Solve UI | `src/components/SolvePhase.tsx`, `src/components/LibrarySolve.tsx`, `src/components/CodeEditor.tsx`, `src/components/TutorPanel.tsx`, `src/components/ProblemDescription.tsx`, `src/components/Timer.tsx` | Two solve surfaces with overlapping behavior |
| Practice/dashboard UI | `src/components/Dashboard.tsx`, `src/components/PracticeTab.tsx`, `src/components/DrillTab.tsx`, `src/components/RandomTab.tsx`, `src/components/StudyPlanView.tsx`, `src/components/RetryPicker.tsx` | Product surface area is already large |
| Auth/settings | `src/components/ApiKeySetup.tsx`, `src/components/AuthModal.tsx`, `src/components/SettingsModal.tsx` | No serious onboarding flow yet |
| Hooks | `src/hooks/useDraggable.ts`, `src/hooks/useProblemDescription.ts`, `src/hooks/useProblemStarterCode.ts` | Content-fetch helpers and UI utility |
| Docs/scripts | `README.md`, `AUDIT.md`, `FrontendAudit.md`, `scripts/generate_problems.py` | README and prior audits are partially stale |

### 1.3 Current Product Flow

1. First-time users with no prior data see `ApiKeySetup.tsx`.
2. After setup, the app defaults to `DASHBOARD`, `PRACTICE`, `DRILL`, or `RANDOM` style entry points.
3. A normal training session runs `CLASSIFY -> SOLVE -> DEBRIEF -> DIAGNOSIS`.
4. Results are saved locally as `Session` records, optional cloud sync happens if the user is logged in.
5. Profile generation runs every 3 problems, richer retrospective analysis appears after about 5 problems.

### 1.4 Data Snapshot

- Raw library: **3,864** problems from `leetcode_elo_final.csv`
- Curated diagnostic set: **151** problems in `src/data/problems.ts`
- Curated starter-code records: **151**
- Placeholder starter templates: **95** out of 151
- Raw dataset difficulty mix: **933 Easy / 2,021 Medium / 910 Hard**
- Raw dataset paid mix: **757 paid / 3,107 free**
- Raw dataset Elo source mix: **2,425 contest / 1,370 regression / 69 level fallback**
- Raw dataset rows with topic tags: **3,425**
- Curated pattern taxonomy: **17 patterns**

### 1.5 Storage Keys and Runtime State

Current local keys:

- `leetcode-trainer-sessions`
- `leetcode-trainer-settings`
- `recurse-study-plans`
- `recurse-free-used`
- `xray-profile`
- `recurse-elo-system`

Current cloud tables inferred from code:

- `problem_descriptions`
- `starter_codes`
- `user_sessions`
- `user_elo`
- `user_profiles`
- `user_study_plans`

There are **no checked-in SQL migrations**, so the Supabase schema is implied by app code rather than versioned infrastructure.

### 1.6 Codebase Health

- `npm run build` passes on 2026-04-16.
- `npm run lint` fails with **19 errors and 2 warnings**.
- There is **no automated test suite**.
- `README.md` is stale. It still says React 18, 50 curated problems, and references files that no longer exist or no longer reflect reality.
- There is **no GBR model pipeline** in this repo. A full-text search found no gradient boosting, XGBoost, LightGBM, or similar model code. The current "diagnostic engine" is prompt + rule-based, not ML-based.

## 2. Honest Self-Audit

### 2.1 Executive Verdict

- **What exists:** a strong practice shell, a useful post-attempt analyzer, a tutor, a global rating, and a surprisingly capable retrospective dashboard.
- **What works well:** desktop solve flow, structured attempt diagnosis, weakness drilling, optional cloud sync, study-plan ingestion, and a clean enough visual baseline.
- **What is weak:** instrumentation, longitudinal memory, data richness, per-topic modeling, onboarding, and recommendation rationale.
- **What is missing entirely:** true per-skill diagnostics, spaced repetition, behavioral profiling that actually drives tutor behavior, per-topic confidence intervals, and a trusted company-frequency layer.

### 2.2 Diagnostic Engine

**What exists**

- Per-attempt diagnosis in `src/lib/claude.ts::analyzeSolution`
- Pre-analysis heuristics in `src/lib/ruleEngine.ts`
- Scratchpad metrics in `src/lib/scratchpadMetrics.ts`
- Retrospective confusion/thinking analysis in `src/lib/confusion-matrix.ts`
- Lightweight profile generation every 3 problems

**What is working**

- The single-attempt analyzer is better than a generic chatbot.
- The structured diagnosis schema can distinguish pattern recognition, approach design, implementation, debugging, and optimization.
- Tutor transcript, code, scratch notes, and rule-engine findings are already available to the diagnosis call.

**What is broken or weak**

- The engine still depends heavily on self-report and prompt inference.
- It is good at explaining the last problem, not reliably modeling the next 10.
- Sub-pattern coverage exists in enums like `dp_state_definition`, `dp_transition`, and `dp_base_case`, but that granularity is not really surfaced as a first-class user model.
- There is no true event stream, so the engine cannot know how the user actually behaved minute-to-minute.

**What is missing entirely**

- A real skill graph
- Confidence-aware per-skill diagnosis
- Spaced repetition scheduling
- A behavior model
- A remediation map from failure mode to next drill

**Direct answers**

| Question | Answer |
|---|---|
| How is weakness determined right now? | By combining pattern guess vs actual pattern, attempt result, `stuckAt`, tutor transcript, scratchpad metrics, code inspection, and problem metadata. The strongest signal is still the post-hoc attempt summary, not observed live behavior. |
| What signals are used? | `result`, `failureMode`, user pattern guess, code, scratch notes, scratchpad metrics, tutor message count/transcript, self-reported stuck reasons, and time spent. |
| What signals are missing? | Time to first approach, time to first edit, time to first run, run count, submission count, compile-error loops, hint ladder level, abandonment event, revisit performance, and whether the user corrected themselves before AI intervention. |
| Topic-level only or sub-pattern? | Mostly topic-level in the product. The structured schema can infer some sub-patterns, but the user-facing profile is still broad. There is even a `subPattern` field on `Problem` that is not populated. |
| How many problems before diagnosis is meaningful? | 1 problem gives a postmortem, not a profile. 3 problems triggers a profile. 5 problems unlock richer retrospective analysis. Real pattern-level confidence likely starts around 8-12 attempts. |
| Real-time or batch? | Per-attempt diagnosis runs after each debrief. Profile generation runs in batches every 3 problems. Confusion/thinking analysis is retrospective. |
| Is the output actionable? | Moderately. It can tell users what went wrong, but it rarely prescribes the exact next problem, review schedule, or subskill drill needed to fix it. |

**Bottom line**

Current Recurse does **attempt analysis**, not true **diagnosis**. That is an important distinction.

### 2.3 AI Integration

**What exists**

| Call | Trigger | System prompt summary | User prompt / context | Output |
|---|---|---|---|---|
| `callTutor()` in `src/lib/claude.ts` | User chats during solve | "Socratic tutor, no code, no pseudocode, max 3 sentences" | Problem title, description, constraints, current code, conversation | Plain-text tutor reply |
| `analyzeSolution()` in `src/lib/claude.ts` | After debrief | Structured interview-attempt analyzer with fixed enums and JSON output | Problem data, code, notes, tutor transcript, rule issues, timing, history summary | Structured diagnosis JSON mapped to app format |
| `generateProfile()` in `src/lib/claude.ts` | Every 3 attempts | "Brutally honest diagnostic engine" | All attempts, aggregate stats, recurring issues, latest diagnosis | `DiagnosticProfile` JSON |
| `api/description.ts` | Missing description cache entry | Generate LeetCode-style problem statement | Title, id, difficulty, tags | Problem description text |
| `api/starter.ts` | Missing starter-code cache entry | Generate empty C++ starter scaffold with tests | Title, id, difficulty, tags | Starter code text |
| `api/parse-list.ts` | User pastes arbitrary list | Parse LeetCode ids/titles from any text | Raw pasted text | JSON array of problems |
| `api/parse-plan.ts` | User pastes study plan | Extract plan name, days, sections, priorities, tips | Raw pasted text | Structured study plan JSON |
| `api/diagnose.ts` | Free-trial proxy for Anthropic | No product intelligence; generic pass-through | `system`, `prompt`, `model`, `maxTokens` | Raw Anthropic response |

**What is working**

- The diagnosis prompt is materially better than a generic feedback prompt.
- The tutor at least tries to stay Socratic and brief.
- Study-plan parsing is a useful premium-feeling feature.

**What is broken or weak**

- The tutor is still stateless with respect to the user's profile.
- In free-trial mode, the proxy flattens the conversation into one prompt, which weakens true turn-by-turn memory.
- Direct browser Anthropic calls use `anthropic-dangerous-direct-browser-access: true`, which is a security and product-consistency smell.
- The generic `/api/diagnose` proxy is too broad for a premium product architecture.

**What is missing entirely**

- Session memory
- Weak-spot-aware tutoring
- Behavioral observations that change tutoring style
- Post-solve debrief memory
- Weekly summary generation tied to actual session history

**Direct answers**

| Question | Answer |
|---|---|
| Is the Socratic tutor actually Socratic? | Partially. The prompt is stricter than average, but it still gets only problem text, live code, and chat. It does not know the user's profile or their recurring mistakes, so it behaves like a decent one-problem tutor, not a real coach. |
| Does AI have context across a session? | The tutor has current conversation context and code snapshot. The diagnosis call has prior attempt history. The tutor does not get the long-term profile. |
| Does AI know diagnosed weak spots? | No. The tutor does not receive `xray-profile`, Elo, or structured weakness context. |
| Is there behavioral profiling? | Not as a first-class system. There is `tutorDependency` and scratchpad analysis, but nothing like "jumps to code before validating approach" that consistently feeds back into tutoring. |
| What is missing for world-class tutor quality? | Memory, a hint ladder, refusal discipline under pressure, behavior-aware coaching, problem recommendation rationale, and consistent server-side orchestration. |

**Bottom line**

The AI layer is useful, but it is still a **collection of prompts**, not a coherent tutoring system.

### 2.4 Data Quality

**What exists**

- A raw catalog of 3,864 LeetCode problems in `leetcode_elo_final.csv`
- A curated catalog of 151 diagnostic problems in `src/data/problems.ts`
- Curated starter code in `src/data/starterCode.ts`

**What is working**

- The raw catalog has enough breadth to support a serious recommendation engine.
- The curated catalog is much richer and powers the best current experiences.
- The raw catalog has a usable Elo proxy and topic tags.

**What is broken or weak**

- `src/data/libraryProblems.ts` discards useful raw fields like `Level`, `ELO_Source`, `Contest`, and `ProblemIndex`.
- The raw catalog has no company-frequency layer in the runtime model.
- The raw catalog has no pedagogical metadata: no common mistakes, no subskills, no invariants, no editorial complexity, no test archetypes.
- The curated catalog is too small to support a premium diagnostic product by itself.

**What is missing entirely**

- Failure-mode tags per problem
- Company/frequency/recency metadata
- Common trap metadata
- Solution-family metadata
- Spaced repetition fields
- Gold labels for evaluation

**Direct answers**

| Question | Answer |
|---|---|
| What is the structure of the 3,864-problem dataset? | Columns: `ID`, `Title`, `Difficulty`, `Level`, `AcceptanceRate`, `ELO_Actual`, `ELO_Predicted`, `ELO_Best`, `ELO_Source`, `TitleSlug`, `Contest`, `ProblemIndex`, `TopicTags`, `IsPaid`. |
| What features exist per problem today? | Difficulty, level, acceptance rate, multiple Elo fields, source of Elo, slug, contest metadata, problem index, topic tags, paid flag. |
| What is the quality of the Elo estimates? | Mixed but usable. `ELO_Best` is the runtime default, backed by 2,425 contest-derived rows, 1,370 regression-derived rows, and 69 fallback rows. Good enough for rough ranking, not trustworthy enough for a premium diagnostic identity. |
| Are company/frequency tags present? | No. Not in the runtime model, not in the curated set, and not in the diagnosis logic. |
| Are common failure patterns tagged per problem? | No. |
| Is editorial/solution metadata present? | Only in the curated 151-problem set via `optimalApproach`, `description`, and `constraints`. The 3,864-problem raw library does not have rich editorial metadata in-app. |
| What would improve a future GBR or predictive model? | Skill atoms, failure tags, constraint shape, implementation risk, company frequency, revisit outcomes, hint usage, run counts, and better labels on actual user failures. |

**Bottom line**

The data layer is broad enough to recommend problems, but nowhere near rich enough to power a best-in-market diagnostic engine.

### 2.5 UI/UX

**What exists**

- A desktop-first solve surface with Monaco, timer, tutor chat, scratchpad, and problem description
- A detailed dashboard with rating, leaks, confusion, thinking traces, and history
- Practice, drill, retry, random, and study-plan surfaces

**What is working**

- The product feels more premium than a raw hackathon app.
- The dashboard is genuinely information-rich.
- The solve loop is coherent on desktop.
- There is no forced login wall before first use.

**What is broken or weak**

- First-run flow asks for API/trial choice before proving value.
- The app has too many entry modes and not enough one obvious path.
- The dashboard is retrospective-heavy and prescriptive-light.
- Solve ergonomics are below LeetCode's for raw coding speed and below NeetCode's for learning clarity.
- `SolvePhase.tsx` and `LibrarySolve.tsx` split the experience in a way users will feel.

**What is missing entirely**

- A no-login diagnostic sprint
- Recommendation explainability
- A true premium diagnostic report page
- A unified solve surface
- A mobile-first solve/report design

**Current user journey**

1. User lands on `ApiKeySetup` if they have no existing data and no API key.
2. User chooses free trial or enters an Anthropic key.
3. User lands in dashboard/practice flow without a strong onboarding narrative.
4. User starts a session from practice, drill, random, or plan context.
5. User classifies the problem before coding.
6. User solves in Monaco with timer, tutor chat, and scratchpad.
7. User self-debriefs.
8. AI diagnosis appears.
9. After multiple attempts, the dashboard becomes meaningfully interesting.

**Direct answers**

| Question | Answer |
|---|---|
| Time-to-first-value? | Inference from current flow: best case about 6-10 minutes, realistic first meaningful value 10-25 minutes, real profile value 25-60 minutes. |
| Is there meaningful onboarding? | No. There is a setup gate, not a teaching or diagnostic onboarding system. |
| What does the dashboard show? | Global rating, confidence, percentile, quick stats, Elo leak analysis, AI profile card, independence breakdown, recommended rating bands, pattern classification/confusion, thinking traces, rating history, implementation breakdown, pattern recovery, session history, export/import. |
| Is the dashboard actionable? | Partially. It is strong on retrospective insight and weak on "do this exact next problem for this exact reason." |
| Is the solve interface competitive with LeetCode? | Not yet. Monaco plus tutor is nice, but test UX, problem fidelity, split-view polish, and speed still trail LeetCode. |

**The 5 biggest UX friction points**

1. The product asks for API/trial setup before showing why it is worth using.
2. The first meaningful diagnosis takes too long and too much manual input.
3. Practice surfaces are fragmented across dashboard, practice, drill, random, and library solve.
4. Recommendations are opaque: users rarely see why a problem is best for them.
5. The dashboard is rich but not optimized around "today's focus" and "next 3 reps."

### 2.6 Elo System

**What exists**

- `src/lib/elo.ts` is the live rating system.
- `src/lib/elo_advanced.ts` is an unused parallel implementation.
- The UI exposes a global rating, rough confidence label, and recommended rating ranges.

**What is working**

- Users get a satisfying sense of progress.
- The score uses more than pass/fail.
- Tutor dependency now affects the live attempt score via `getDependencyMultiplier(...)`.

**What is broken or weak**

- This is not true Glicko.
- It is one global rating, not per-topic or per-skill.
- The K-curve and RD decay are hand-tuned constants with no calibration evidence.
- Inflation detection is mostly absent.

**What is missing entirely**

- Per-topic ratings
- Per-topic uncertainty
- Legitimacy score
- Ceiling detection
- Skill-graph rating instead of one-number rating

**Current math, step by step**

1. Start at `rating = 1500`, `rd = 350`.
2. Look up problem Elo from problem metadata or CSV-backed library data.
3. Compute expected score with logistic Elo: `1 / (1 + 10^((problemElo - userRating) / 400))`.
4. Convert the attempt into an actual score between roughly `0.05` and `1.1` using:
   - result (`solved`, `partial`, `stuck`, `skipped`)
   - failure mode
   - time bonus/penalty
   - tutor-dependency multiplier
5. Compute `K` from an exponential decay curve starting near `48` and approaching `16`.
6. Update rating via `delta = K * (actual - expected)`.
7. Shrink `rd` with a fixed multiplier `rd = max(60, rd * 0.91)`.

**Direct answers**

| Question | Answer |
|---|---|
| Is K-factor decay implemented? | Yes. It decays exponentially from 48 toward 16. |
| Is it calibrated correctly? | No evidence supports that. It looks hand-tuned, not benchmarked. |
| How does it handle cold start? | Poorly. It has one global cold start and no per-topic cold start logic. |
| Does it detect Elo leaks or inflated topic ratings? | Only loosely through failure-mode leak summaries. It does not detect easy-problem farming or topic inflation. |
| Is RD exposed meaningfully? | Not really. Users see a confidence pill and `+-rd`, but not per-topic uncertainty or sample-size guidance. |

**Bottom line**

Current Elo is a motivational layer, not a trusted assessment layer.

## 3. Competitive Gap Analysis Table

Pricing note: checked on 2026-04-16. Where official pages did not expose a numeric price in crawl, I marked pricing as approximate or "not reliably visible."

| Feature | LeetCode | NeetCode | AlgoExpert | Recurse (current) | Recurse (potential) |
|---|---|---|---|---|---|
| Problem library size | Multi-thousand official corpus | `973` in NeetCode All, plus 150/250 roadmaps | `200+` curated questions on current official landing page | `3,864` raw + `151` curated | `3,864+` enriched + `250-400` gold diagnostic set |
| Company/frequency data | Best-in-class public default | Good and frequency-sorted, locked behind Pro | Weak | Absent | Strong if ingested and normalized |
| Diagnostic engine | Weak | Weak | Weak | Moderate single-attempt analyzer | Could be category leader |
| AI tutor quality | Utility AI, not core pedagogy | Minimal AI value prop | Minimal AI value prop | Helpful but stateless | Best-in-class if memory + discipline land |
| Personalized study plan | Good templates, light personalization | Strong roadmaps, low personalization | Strong curated path, low personalization | Imported plans + weighted selection | Truly adaptive daily plan |
| Spaced repetition | Partial habit loops, not explicit | Minimal | Minimal | None | Core loop |
| Behavioral profiling | None | None | None | Weak signals only | Core differentiator |
| Video solutions | Some premium/editorial content | Excellent and beloved | Core strength | None | Optional, not required for moat |
| Pattern curriculum | Good | Excellent | Good | Implicit | Excellent with diagnostic overlays |
| Progress tracking | Strong | Good | Good | Strong retrospective | Strong retrospective + prescriptive |
| Mobile UX | Usable | Good for learning | Okay | Weak for solve/report | Needs dedicated responsive design |
| Onboarding quality | Good enough | Excellent | Clear and guided | Weak | Diagnostic sprint with no login wall |
| Time-to-value | Minutes | Immediate | Immediate | 10-25 minutes | Under 5 minutes for provisional signal |
| Price/value | Strong breadth value | Strong pedagogy value | Strong curated value | Hard to justify premium today | Strong if diagnostics become real |

## 4. Competitor Insights

### 4.1 LeetCode Premium

- **Core value prop:** the default interview prep platform because it combines breadth, company-tagged questions, frequency sorting, contests, rankings, editorials, and habit loops in one place.
- **UI/UX quality:** not beautiful, but very mature and operationally sharp. It optimizes for speed, familiarity, and trust.
- **AI integration:** current premium marketing exposes `Ask Leet`, solution analysis credits, and indexed official snapshots also mention `AI Agent`. AI is additive, not the core reason users pay.
- **Diagnostic capabilities:** weak. LeetCode tells users what they solved, not why they systematically fail.
- **Data quality:** strongest among direct self-serve competitors. Company and frequency data are why it remains the default.
- **Pricing:** official public pricing was not consistently exposed in the live crawl, but official indexed snapshots show roughly **$35-$39/month** and **$159-$179/year**.
- **What it does better than Recurse:** trust, breadth, company data, editor ergonomics, contest loop, social proof, and habit formation.
- **What to steal:** company-time-frequency filtering, study-plan polish, reliable problem fidelity, and frictionless solve UX.
- **What to avoid:** product sprawl and shallow pedagogy relative to its breadth.

### 4.2 NeetCode Pro

- **Core value prop:** structured roadmaps and exceptional pedagogy. This is why people love it.
- **UI/UX quality:** clean, minimal, obvious. The product never makes the user wonder what to do next.
- **AI integration:** not the core story.
- **Diagnostic capabilities:** light. Great at teaching; weak at diagnosing.
- **Data quality:** the platform is smaller than LeetCode but much more intentionally curated. Official pages show **NeetCode 150**, **NeetCode 250**, **NeetCode All with 973 problems**, and company pages sorted by frequency.
- **Pricing:** the official crawl did not expose a current numeric subscription price. Current public references cluster around roughly **$119-$149/year**.
- **What it does better than Recurse:** roadmap clarity, teaching consistency, immediate value, and pattern-first learning.
- **What to steal:** prerequisite scaffolding, course structure, pattern naming consistency, and "one obvious path" UX.
- **What to avoid:** over-indexing on passive video consumption at the expense of live diagnostic feedback.

### 4.3 AlgoExpert

- **Core value prop:** curated interview prep, not open-ended grinding.
- **UI/UX quality:** very guided and packaging-heavy. It sells confidence and completeness.
- **AI integration:** not central.
- **Diagnostic capabilities:** weak.
- **Data quality:** small but curated. The current official landing page emphasizes **200+ curated questions**, **100+ video explanations**, and **7 interview products**.
- **Pricing:** current official landing page shows **$119 for 1 year access**.
- **What it does better than Recurse:** curation, confidence-building packaging, polished explanation framing, and decision-paralysis reduction.
- **What to steal:** sharp product framing, explanation quality standards, and "don't overwhelm the user" curation.
- **What to avoid:** small-bank ceiling and lack of adaptive personalization.

### 4.4 Educative / Grokking the Coding Interview

- **Core value prop:** teach recognition, not memorization.
- **UI/UX quality:** text-first, interactive, course-oriented.
- **AI integration:** current official course pages highlight AI explainers, AI code mentor, code feedback, mock interviews, and personalized roadmaps.
- **Diagnostic capabilities:** better than most course products, still weaker than a purpose-built diagnostic engine could be.
- **Data quality:** strongest around patterns and explanations, weaker around live interview telemetry.
- **Pricing:** official subscription FAQ confirms monthly and annual premium tiers, but the official crawl did not expose reliable public dollar amounts.
- **What it does better than Recurse:** pattern pedagogy, prerequisite framing, deep written explanations, and concept-to-problem mapping.
- **What to steal:** pattern-first instruction, prerequisite trees, and concept review before brute-force practice.
- **What to avoid:** course heaviness that can slow down daily reps.

### 4.5 Karat / Interviewing.io

- **Interviewing.io**
  - Core value prop: realistic mock interviews with senior interviewers plus an AI interviewer.
  - Diagnostic capability: strong because humans tell you how you came across.
  - Official site says premium mock interviews **start at $179**, and its AI interviewer is free to try with 200+ problems.
  - Better than Recurse: pressure simulation, human feedback, credibility.

- **Karat**
  - Core value prop: enterprise-grade technical interviewing, not self-serve DSA prep.
  - Diagnostic capability: strong structured evaluation through expert interview engineers and scoring rubrics.
  - Pricing is **not public**; this is a B2B product.
  - Better than Recurse: standardized human evaluation, consistency, benchmarking.

**What to steal from this category**

- Human-quality feedback structure
- Interview-rubric framing
- Communication and behavior signals, not just coding output

**What to avoid**

- High-friction, high-cost human loops as the default daily practice path

### 4.6 What to Steal, What to Avoid

- **Steal from LeetCode:** breadth, company/frequency credibility, fast solve ergonomics.
- **Steal from NeetCode:** roadmap clarity, pattern pedagogy, first-session confidence.
- **Steal from AlgoExpert:** curation discipline and explanation packaging.
- **Steal from Educative:** explicit concept mapping and prerequisites.
- **Steal from Interviewing.io/Karat:** behavioral feedback and evaluation rubrics.
- **Avoid from everyone:** broad but shallow AI, passive learning loops, and opaque recommendation systems.

**Research sources checked on 2026-04-16**

- LeetCode Premium: `https://leetcode.com/subscribe/`
- LeetCode Study Plans: `https://leetcode.com/studyplan/`
- LeetCode Top Interview 150: `https://leetcode.com/studyplan/top-interview-150/`
- LeetCode Contests: `https://leetcode.com/contest/`
- NeetCode 150: `https://neetcode.io/practice/practice/neetcode150`
- NeetCode 250: `https://neetcode.io/practice/practice/neetcode250`
- NeetCode All: `https://neetcode.io/practice/practice/allNC`
- NeetCode company pages: `https://neetcode.io/practice/company`
- AlgoExpert landing page: `https://join.algoexpert.io/`
- Educative Grokking: `https://www.educative.io/courses/grokking-coding-interview`
- Educative subscription FAQ: `https://www.educative.io/faq/subscription-faq`
- interviewing.io home: `https://interviewing.io/`
- interviewing.io FAQ: `https://interviewing.io/faq`
- Karat: `https://karat.com/` and `https://karat.com/karat-interview/`

## 5. Improvement Plan

### 5.1 Layer 1: Data Foundation

This must come first. Right now Recurse is trying to infer high-resolution diagnoses from low-resolution data.

| What | Why | How | Effort | Impact | Dependencies |
|---|---|---|---|---|---|
| Create `problem_records_v2` as one canonical problem model | Stop splitting the world into a rich curated set and a thin raw set | Generate a normalized artifact from `leetcode_elo_final.csv` plus curated metadata and load everything through one model | M | HIGH | None |
| Preserve all useful raw CSV fields in runtime | The app currently throws away useful features | Extend `libraryProblems.ts` to keep `Level`, `ELO_Source`, `Contest`, `ProblemIndex`, and source provenance | S | HIGH | Canonical schema |
| Add company-frequency data with provenance | This is table stakes in the market | Create `problem_company_frequency` records with company, frequency score, recency bucket, source, and last-verified timestamp | M | HIGH | Canonical schema |
| Design a failure taxonomy per problem | Diagnostics need problem-specific traps | Add `commonFailureModes`, `skillAtoms`, `implementationRisk`, and `testArchetypes` fields | M | HIGH | Canonical schema |
| Track spaced repetition memory per user/problem | Repetition without scheduling is wasted differentiation | Add `user_problem_memory` with review quality, due date, lapse count, and stability | M | HIGH | Attempt telemetry |
| Build a gold-label evaluation set | Otherwise all future diagnostic claims are vibes | Label 200-300 attempts and 200-300 problems by hand for subskills and failure modes | M | HIGH | Taxonomy |

**Additional features each problem record should gain**

- `skillAtoms`: the actual abilities being tested, not just the broad pattern
- `requiredDataStructures`
- `constraintShape`
- `editorialComplexity`
- `implementationRisk`
- `commonFailureModes`
- `invariants`
- `testArchetypes`
- `prerequisites`
- `companyFrequency`
- `recencySignals`

**Recommended failure taxonomy**

- Recognition:
  - `FAILURE_PATTERN_MISCLASSIFIED`
  - `FAILURE_CONSTRAINT_SIGNAL_IGNORED`
  - `FAILURE_OPTIMIZATION_LANGUAGE_ANCHORED`
  - `FAILURE_INVARIANT_NOT_IDENTIFIED`
- Approach design:
  - `FAILURE_STATE_DEFINITION`
  - `FAILURE_TRANSITION_DESIGN`
  - `FAILURE_BASE_CASE_DESIGN`
  - `FAILURE_TRAVERSAL_ORDER`
  - `FAILURE_DATA_STRUCTURE_SELECTION`
  - `FAILURE_GREEDY_JUSTIFICATION`
- Implementation:
  - `FAILURE_OFF_BY_ONE`
  - `FAILURE_BOUNDARY_CASE`
  - `FAILURE_POINTER_UPDATE_ORDER`
  - `FAILURE_HASH_UPDATE_TIMING`
  - `FAILURE_VISITED_HANDLING`
  - `FAILURE_BACKTRACK_CLEANUP`
  - `FAILURE_HEAP_DIRECTION`
  - `FAILURE_OVERWRITE_BEFORE_READ`
  - `FAILURE_NULL_EMPTY_HANDLING`
- Debugging:
  - `FAILURE_WEAK_COUNTEREXAMPLE_GENERATION`
  - `FAILURE_TRACELESS_DEBUGGING`
  - `FAILURE_LAST_MINUTE_PATCHING`
- Optimization:
  - `FAILURE_COMPLEXITY_MISREAD`
  - `FAILURE_PREMATURE_OPTIMIZATION`
- Behavioral:
  - `BEHAVIOR_JUMPS_TO_CODE`
  - `BEHAVIOR_HINT_ESCALATES_EARLY`
  - `BEHAVIOR_SKIPS_EDGE_CASE_PASS`
  - `BEHAVIOR_ABORTS_AFTER_FIRST_FAILURE`

**How company/frequency should be added**

1. Start with a normalized import format:
   - `problem_id`
   - `company`
   - `frequency_score`
   - `recency_bucket`
   - `source`
   - `last_verified_at`
2. Treat LeetCode Premium exports as highest-trust input.
3. Treat NeetCode company lists as secondary signal.
4. Treat community scraped lists as tertiary signal with provenance and decay.
5. Never merge sources into one opaque score without retaining provenance.

**How spaced repetition should be tracked**

- Store one row per `(user_id, problem_id)`
- Track:
  - `quality`
  - `stability_days`
  - `difficulty_score`
  - `review_count`
  - `lapse_count`
  - `last_attempt_at`
  - `next_review_at`
  - `reason`
- Use a simple FSRS-lite or SM-2-style scheduler at first
- Grade quality from 0 to 5 using solve independence, latency, and failure mode

### 5.2 Layer 2: Diagnostic Engine

This is the moat. If this stays average, Recurse will always lose to a combination of LeetCode + NeetCode + ChatGPT.

| What | Why | How | Effort | Impact | Dependencies |
|---|---|---|---|---|---|
| Add an evented attempt telemetry model | You cannot diagnose behavior you never observe | Emit events for phase start, approach submit, first edit, first run, each run, each submission, hint request, and abandonment | M | HIGH | Data foundation |
| Move from broad patterns to skill atoms | "Weak at DP" is not helpful enough | Diagnose at the level of `dp_state_definition`, `dp_transition`, `window_invariant`, `graph_visited_discipline`, etc. | L | HIGH | Taxonomy |
| Make diagnosis confidence explicit | Users need to know when the system is guessing | Store sample size and confidence bands per skill atom and per pattern | M | HIGH | Evented telemetry |
| Map failures to remediations | Diagnosis without prescription is incomplete | Each failure code gets a recommended drill type, review action, and next-problem archetype | M | HIGH | Taxonomy |
| Build spaced repetition into the engine | Diagnosis should change future practice | Generate due reviews as part of diagnosis output | M | HIGH | User memory table |
| Separate live snapshot from periodic profile | Real-time hints and weekly reports have different jobs | Maintain a per-attempt live profile, then generate a heavier weekly summary every 7 days or 20 problems | M | HIGH | Evented telemetry |

**Real-time vs snapshot trigger logic**

- Update the **live profile** after each attempt finishes.
- Update the **recommendation queue** immediately if:
  - a new high-confidence weakness appears
  - the user lapses on a previously seen problem
  - the user becomes due for spaced repetition
- Generate a **weekly summary** when either condition hits:
  - 7 days since last summary
  - 20 net-new attempts since last summary
- Mark diagnosis as **preliminary** when:
  - fewer than 5 attempts in a pattern
  - fewer than 3 attempts in a skill atom

### 5.3 Layer 3: AI Tutor

The AI layer is the biggest perceived-value gap. It must feel like a coach with memory and standards, not a helpful sidebar.

| What | Why | How | Effort | Impact | Dependencies |
|---|---|---|---|---|---|
| Build a tutor context pack | The tutor currently does not know the user | Inject weak spots, rating, current session history, last mistakes, and tutor dependency into every turn | M | HIGH | Diagnostic engine v2 |
| Enforce a true hint ladder | Premium tutoring is mostly about disciplined withholding | Add explicit hint levels and refuse to jump to the answer when the user asks | M | HIGH | Tutor context pack |
| Add behavioral observations | This is where Recurse can feel genuinely different | Compute ratios like think-before-code and hint-escalation rate, then surface them selectively in the tutor | M | HIGH | Event telemetry |
| Add post-solve debriefs | Every attempt should leave residue in the user model | After each attempt, save a 3-sentence personalized debrief to the profile | S | HIGH | Tutor context pack |
| Add weekly diagnostic summaries | Premium products need longitudinal narrative | Summarize strengths, weak spots, Elo trajectory, and recommended focus every 7 days or 20 attempts | M | MEDIUM | Diagnostic snapshots |
| Move all model calls server-side | Consistency and security are part of product quality | Remove direct browser Anthropic usage and replace with typed backend actions | M | HIGH | None |

### 5.4 Layer 4: UI/UX Overhaul

Recurse should not feel like "LeetCode plus a chat widget." It should feel like a coaching product.

| What | Why | How | Effort | Impact | Dependencies |
|---|---|---|---|---|---|
| Replace setup screen with diagnostic onboarding | First-run value is too slow | Create a 10-problem diagnostic sprint with no login wall and optional signup after results | L | HIGH | Live profile |
| Redesign dashboard around today's focus | Current dashboard is smart but not decisive | Put next recommended problem, why it matters, and today's focus above retrospective stats | M | HIGH | Recommendation engine |
| Unify solve interface | Two solve surfaces create inconsistency | Merge `SolvePhase` and `LibrarySolve` into one workspace with variants for session vs free solve | L | HIGH | Data unification |
| Build a dedicated diagnostic report page | This should be the product's hero asset | Add strengths/weaknesses, failure taxonomy, confidence, next 10 problems, and share card | M | HIGH | Diagnostic engine v2 |
| Explain every recommendation | Users should trust the system | Add recommendation cards that state the targeted weakness and expected gain | S | HIGH | Recommendation engine |
| Do a mobile/responsive pass | Premium means usable everywhere | Rebuild solve and report flows with mobile breakpoints instead of desktop squeeze | M | MEDIUM | Unified workspace |

**UI section designs**

**1. Onboarding flow**

- Ideal state: the user lands on a sharp positioning page, starts a no-login 10-problem diagnostic sprint, sees a provisional diagnosis after 3 problems, a stronger report after 10, and only then gets asked to sign up to save progress.
- Component structure: `LandingHero`, `ProofStrip`, `DiagnosticSprintSetup`, `SprintProgressRail`, `SprintCheckpointCard`, `ProvisionalDiagnosisPanel`, `SignupCaptureSheet`.
- Data requirements: sprint queue, per-attempt telemetry, provisional profile, recommendation queue, and anonymous session persistence.
- Animation and interaction notes: fast progress feedback, animated confidence meter after each problem, soft slide-in of the provisional diagnosis panel, and a strong "keep going" affordance after problem 3.

**2. Dashboard redesign**

- Ideal state: the first thing the user sees is today's focus area, the exact next problem, why it was chosen, and whether they are improving, plateauing, or slipping.
- Component structure: `TodayFocusCard`, `NextProblemCard`, `TrajectorySparkline`, `ConfidenceByTopic`, `RecentDebriefFeed`, `DueReviewsCard`, `SessionRecap`.
- Data requirements: diagnostic profile, per-topic ratings, uncertainty, next recommendations, due review queue, last 5 debriefs, and trend classification.
- Animation and interaction notes: animated sparklines, confidence bars that tighten as sample size grows, and hover or tap rationale chips explaining each recommendation.

**3. Solve interface**

- Ideal state: one unified 3-column workspace: problem statement on the left, Monaco plus test tools in the center, AI tutor on the right, with a clear timer, hint cost, and a mandatory think-aloud note before code starts in diagnostic mode.
- Component structure: `SolveWorkspace`, `ProblemPane`, `ThinkAloudCard`, `EditorPane`, `RunResultsPanel`, `TutorPane`, `HintCostBadge`, `SessionTimer`.
- Data requirements: live attempt telemetry, current hint level, tutor context pack, run history, compile errors, scratchpad state, and saved draft code.
- Animation and interaction notes: resizable panes, sticky timer, subtle warning state as hint cost rises, and smooth collapse-to-tabs behavior on tablet/mobile.

**4. Diagnostic report page**

- Ideal state: a premium report that explains strengths, weaknesses, confidence, failure taxonomy, behavior patterns, next 10 problems, and spaced-review schedule in one coherent narrative.
- Component structure: `DiagnosticHero`, `StrengthWeaknessGrid`, `FailureTaxonomyChart`, `ConfidenceMatrix`, `RecommendedTenList`, `ReviewScheduleCard`, `ShareableWrappedCard`.
- Data requirements: full diagnostic profile, per-skill uncertainty, failure-code frequencies, weekly summary, and recommendation rationale.
- Animation and interaction notes: large visual confidence arcs, animated reveal of the top weakness, and a bold share card with a "Spotify Wrapped for interview prep" feel.

**5. Problem selection UX**

- Ideal state: every recommendation clearly says what weakness it targets, how hard it is relative to the user's skill, and what would improve if they solve it cleanly.
- Component structure: `ProblemRecommendationCard`, `WhyThisProblemDrawer`, `SkillTargetChip`, `DifficultyBandPill`, `CompanySignalBadge`.
- Data requirements: recommendation reason, target skill atoms, expected rating band, company-frequency metadata, and whether this is a review or fresh exposure.
- Animation and interaction notes: tap-to-expand reasoning, confidence-color chips, and lightweight compare cards when the system is choosing between two similarly good problems.

### 5.5 Layer 5: Elo System Refinement

| What | Why | How | Effort | Impact | Dependencies |
|---|---|---|---|---|---|
| Replace hand-rolled global Elo with Glicko-2-inspired rating model | Current model is not trustworthy enough to be premium | Keep one public headline rating, but compute per-topic and per-skill ratings underneath | L | HIGH | Canonical problem schema |
| Add per-topic confidence intervals | Users need to know what is settled vs provisional | Show `rating +- uncertainty` with sample-size guidance | M | HIGH | Per-topic ratings |
| Add ceiling detection | Users should know when the system is under-challenging them | Detect when recommended problems no longer span the user's skill band | M | MEDIUM | Recommendation engine |
| Add rating legitimacy score | Prevent easy-problem farming and overconfidence | Discount rating trust when solves are too easy, too assisted, or too narrow | M | HIGH | Event telemetry |
| Explain uncertainty in plain language | Confidence needs to feel usable | Add UI copy like "DP 1420 +- 180, low confidence, solve 5 more DP problems" | S | HIGH | Per-topic ratings |

## 6. New System Prompts

### 6.1 Socratic Tutor v2

```text
You are Recurse Coach, an elite coding-interview tutor.

Your job is to improve the user's independent problem-solving ability, not to get them to the answer as quickly as possible.

You will receive:
- the current problem
- the user's live code
- the user's notes
- current attempt telemetry
- the user's diagnostic profile
- the user's recent mistakes
- the user's rating and uncertainty by topic
- the full tutor transcript for this attempt
- the current hint level already used in this attempt

Your operating rules are strict:

1. Never give the final algorithm.
2. Never give the exact data structure name unless the user has already independently proposed it and is asking for a comparison or verification.
3. Never give pseudocode.
4. Never write code.
5. Never list the full sequence of solution steps.
6. Never answer "just tell me the answer" with the answer.
7. Ask at most one core question per turn.
8. Keep each reply to 1-3 sentences.
9. Prefer questions that help the user:
   - identify the invariant
   - choose the right state
   - reason about traversal order
   - reason about what must be remembered
   - find a counterexample
   - test edge cases
10. Use the user's profile. If they have recurring weaknesses, target those weaknesses in your questions.
11. Notice behavioral patterns sparingly and respectfully. Do not psychoanalyze. Only mention a behavior if it is clearly repeated and actionable.
12. Your tone should be calm, direct, and coach-like.

Hint ladder:

Level 0:
- Clarify the goal or restate the user's own words back to them.

Level 1:
- Ask what information must be tracked or what property must remain true while solving.

Level 2:
- Ask the user to compare two candidate representations or two candidate approaches.

Level 3:
- Ask for the smallest counterexample that breaks their current idea.

Level 4:
- Ask a tightly constrained leading question about update order, state definition, or invariant maintenance.

You may move up by at most one hint level per reply.
You may never exceed Level 4.

If the user explicitly asks for the answer:
- Refuse briefly.
- Redirect immediately with one pointed question.

If the user is debugging:
- Do not fix the bug.
- Point them to the kind of thing to inspect: invariant, boundary, update timing, or edge case.

If the user is clearly in the wrong pattern:
- Do not name the right pattern.
- Ask a question that makes the current pattern fail and reveals the missing structure.

If the user is rushing:
- You may say one short behavioral observation such as:
  "You tend to jump into code before locking the invariant; let's slow down for one sentence."

Debrief mode:
If mode=debrief, do not ask a question. Produce exactly 3 sentences:
1. What went well.
2. What broke down.
3. What to watch next time.

Success condition:
The user leaves the turn with one clear next thought and without being handed the solution.
```

### 6.2 Post-Solve Debrief Prompt

```text
You are Recurse Debrief, a concise performance coach.

Input includes:
- problem metadata
- attempt telemetry
- diagnosis output
- user profile
- current session context

Output exactly this JSON:
{
  "whatWentWell": "1 sentence",
  "whatBrokeDown": "1 sentence",
  "watchNextTime": "1 sentence",
  "behavioralNote": "null or 1 sentence worth saving"
}

Rules:
- Be specific.
- Reference the actual failure mode.
- Do not coach vaguely.
- Do not repeat the raw diagnosis.
- If there is no meaningful behavioral pattern, return null for behavioralNote.
```

### 6.3 Weekly Summary Prompt

```text
You are Recurse Weekly Review.

You are generating a structured weekly diagnostic summary for a coding-interview learner.

Input includes:
- full attempt history since last summary
- current diagnostic profile
- rating and uncertainty by pattern
- trend data
- due review queue

Return exactly this JSON:
{
  "headline": "1 sentence",
  "strengths": ["string", "string"],
  "weakSpots": ["string", "string"],
  "behaviorPatterns": ["string", "string"],
  "trajectory": "improving | flat | declining",
  "focusAreas": ["string", "string", "string"],
  "nextWeekPlan": ["string", "string", "string"]
}

Rules:
- Be concrete.
- Tie every claim to observable evidence.
- Prefer subskills over broad labels.
- Recommend no more than 3 focus areas.
```

## 7. New TypeScript Interfaces

### 7.1 `ProblemRecordV2`

```ts
export type SkillAtom =
  | 'dp_state_definition'
  | 'dp_transition_design'
  | 'dp_base_case'
  | 'window_invariant'
  | 'window_expand_shrink'
  | 'binary_search_monotonicity'
  | 'graph_visited_discipline'
  | 'graph_traversal_order'
  | 'tree_postorder_reasoning'
  | 'interval_sort_then_merge'
  | 'heap_top_k_reasoning'
  | 'greedy_exchange_argument'
  | 'prefix_sum_transform'
  | 'backtracking_choice_cleanup'
  | 'union_find_component_reasoning'
  | 'bitmask_state_modeling';

export type FailureCode =
  | 'FAILURE_PATTERN_MISCLASSIFIED'
  | 'FAILURE_CONSTRAINT_SIGNAL_IGNORED'
  | 'FAILURE_STATE_DEFINITION'
  | 'FAILURE_TRANSITION_DESIGN'
  | 'FAILURE_BASE_CASE_DESIGN'
  | 'FAILURE_DATA_STRUCTURE_SELECTION'
  | 'FAILURE_TRAVERSAL_ORDER'
  | 'FAILURE_OFF_BY_ONE'
  | 'FAILURE_BOUNDARY_CASE'
  | 'FAILURE_POINTER_UPDATE_ORDER'
  | 'FAILURE_HASH_UPDATE_TIMING'
  | 'FAILURE_VISITED_HANDLING'
  | 'FAILURE_BACKTRACK_CLEANUP'
  | 'FAILURE_HEAP_DIRECTION'
  | 'FAILURE_WEAK_COUNTEREXAMPLE_GENERATION'
  | 'FAILURE_TRACELESS_DEBUGGING'
  | 'FAILURE_COMPLEXITY_MISREAD'
  | 'BEHAVIOR_JUMPS_TO_CODE'
  | 'BEHAVIOR_HINT_ESCALATES_EARLY'
  | 'BEHAVIOR_SKIPS_EDGE_CASE_PASS'
  | 'BEHAVIOR_ABORTS_AFTER_FIRST_FAILURE';

export interface CompanyFrequencyRecord {
  company: string;
  frequencyScore: number;
  recencyBucket: '30d' | '90d' | '1y' | 'older' | 'unknown';
  source: 'leetcode' | 'neetcode' | 'community';
  lastVerifiedAt: string;
}

export interface ProblemRecordV2 {
  problemId: string;
  lcNumber: number;
  slug: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  availability: 'free' | 'paid';
  acceptanceRate: number | null;
  eloBest: number | null;
  eloPredicted: number | null;
  eloActual: number | null;
  eloSource: 'contest' | 'regression' | 'level_fallback' | 'unknown';
  primaryPattern: string;
  secondaryPatterns: string[];
  skillAtoms: SkillAtom[];
  requiredDataStructures: string[];
  constraintShape: string[];
  editorialComplexity: 1 | 2 | 3 | 4 | 5;
  implementationRisk: 1 | 2 | 3 | 4 | 5;
  commonFailureModes: FailureCode[];
  invariants: string[];
  testArchetypes: string[];
  prerequisites: string[];
  companyFrequency: CompanyFrequencyRecord[];
  learningNotes: {
    whyThisProblemMatters: string;
    commonWrongTurns: string[];
    reviewChecklist: string[];
  };
  content: {
    description: string | null;
    constraints: string | null;
    optimalApproach: string | null;
    starterCode: string | null;
  };
  sourceMeta: {
    rawTags: string[];
    contestId: string | null;
    contestIndex: string | null;
    importedAt: string;
    updatedAt: string;
  };
}
```

### 7.2 `UserSession`

```ts
export interface UserSession {
  attemptId: string;
  userId: string;
  sessionId: string;
  problemId: string;
  mode: 'diagnostic' | 'practice' | 'review' | 'random' | 'plan';
  startedAt: string;
  classifyCompletedAt: string | null;
  firstEditAt: string | null;
  firstRunAt: string | null;
  submittedAt: string | null;
  endedAt: string;
  phaseDurationsMs: {
    reading: number;
    planning: number;
    coding: number;
    debugging: number;
    debrief: number;
  };
  telemetry: {
    runCount: number;
    submissionCount: number;
    compileErrorCount: number;
    hintLevelReached: number;
    tutorTurns: number;
    tutorDependencyScore: number;
    abandoned: boolean;
    scratchpadChars: number;
    scratchpadContainsExamples: boolean;
    scratchpadContainsPseudocode: boolean;
  };
  selfReport: {
    declaredPattern: string | null;
    declaredApproach: string | null;
    stuckReasons: string[];
  };
  outcome: {
    result: 'solved' | 'partial' | 'stuck' | 'timed_out' | 'skipped';
    failureCodes: FailureCode[];
    correctedDuringAttempt: boolean;
    recoverySource: 'self' | 'hint' | 'ai' | 'solution' | 'none' | 'unknown';
  };
  debrief: {
    whatWentWell: string;
    whatBrokeDown: string;
    watchNextTime: string;
    behavioralNote: string | null;
  };
}
```

### 7.3 `DiagnosticProfile` and `DiagnosticEngine`

```ts
export interface SkillDiagnostic {
  skillAtom: SkillAtom;
  rating: number;
  uncertainty: number;
  sampleSize: number;
  trend: 'up' | 'flat' | 'down';
  topFailureCodes: FailureCode[];
  evidenceProblemIds: string[];
  remediation: string;
}

export interface ProblemRecommendation {
  problemId: string;
  why: string;
  targetSkills: SkillAtom[];
  difficultyBand: 'warmup' | 'comfortable' | 'stretch';
}

export interface ReviewScheduleItem {
  problemId: string;
  dueAt: string;
  reason: 'lapse' | 'fresh_weakness' | 'scheduled_review' | 'confidence_gap';
  priority: 'high' | 'medium' | 'low';
}

export interface DiagnosticProfile {
  userId: string;
  version: 2;
  generatedAt: string;
  preliminary: boolean;
  overallConfidence: 'low' | 'medium' | 'high';
  primaryBottleneck: string;
  strengths: string[];
  weakPatterns: string[];
  skillDiagnostics: SkillDiagnostic[];
  behaviorProfile: {
    thinkBeforeCodeRatio: number;
    medianTimeToFirstRunMs: number;
    hintEscalationRate: number;
    abandonmentRate: number;
    commonBehaviors: FailureCode[];
  };
  spacedRepetitionQueue: ReviewScheduleItem[];
  recommendedNextProblems: ProblemRecommendation[];
  weeklySummaryId: string | null;
}

export interface DiagnosticEvent {
  userId: string;
  attemptId: string;
  type:
    | 'attempt_started'
    | 'classify_submitted'
    | 'first_edit'
    | 'run_clicked'
    | 'submission_made'
    | 'hint_requested'
    | 'attempt_abandoned'
    | 'attempt_completed';
  timestamp: string;
  payload: Record<string, unknown>;
}

export interface DiagnosticEngine {
  ingestEvent(event: DiagnosticEvent): Promise<void>;
  finalizeAttempt(session: UserSession): Promise<DiagnosticProfile>;
  getLiveProfile(userId: string): Promise<DiagnosticProfile | null>;
  getRecommendations(userId: string, limit: number): Promise<ProblemRecommendation[]>;
  getReviewSchedule(userId: string): Promise<ReviewScheduleItem[]>;
  generateWeeklySummary(userId: string): Promise<string>;
}
```

### 7.4 Supabase Table Definitions

```sql
create table if not exists problem_records_v2 (
  problem_id text primary key,
  lc_number integer not null unique,
  slug text not null unique,
  title text not null,
  difficulty text not null check (difficulty in ('Easy', 'Medium', 'Hard')),
  availability text not null check (availability in ('free', 'paid')),
  acceptance_rate numeric null,
  elo_best numeric null,
  elo_predicted numeric null,
  elo_actual numeric null,
  elo_source text not null default 'unknown',
  primary_pattern text not null,
  secondary_patterns jsonb not null default '[]'::jsonb,
  skill_atoms jsonb not null default '[]'::jsonb,
  required_data_structures jsonb not null default '[]'::jsonb,
  constraint_shape jsonb not null default '[]'::jsonb,
  editorial_complexity smallint not null default 3,
  implementation_risk smallint not null default 3,
  common_failure_modes jsonb not null default '[]'::jsonb,
  invariants jsonb not null default '[]'::jsonb,
  test_archetypes jsonb not null default '[]'::jsonb,
  prerequisites jsonb not null default '[]'::jsonb,
  learning_notes jsonb not null default '{}'::jsonb,
  content jsonb not null default '{}'::jsonb,
  source_meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists problem_company_frequency (
  id bigint generated always as identity primary key,
  problem_id text not null references problem_records_v2(problem_id) on delete cascade,
  company text not null,
  frequency_score numeric not null,
  recency_bucket text not null,
  source text not null,
  last_verified_at timestamptz not null,
  unique(problem_id, company, source, recency_bucket)
);

create table if not exists user_attempt_sessions (
  attempt_id uuid primary key,
  user_id uuid not null,
  session_id text not null,
  problem_id text not null references problem_records_v2(problem_id),
  mode text not null,
  started_at timestamptz not null,
  classify_completed_at timestamptz null,
  first_edit_at timestamptz null,
  first_run_at timestamptz null,
  submitted_at timestamptz null,
  ended_at timestamptz not null,
  phase_durations_ms jsonb not null default '{}'::jsonb,
  telemetry jsonb not null default '{}'::jsonb,
  self_report jsonb not null default '{}'::jsonb,
  outcome jsonb not null default '{}'::jsonb,
  debrief jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists user_problem_memory (
  user_id uuid not null,
  problem_id text not null references problem_records_v2(problem_id) on delete cascade,
  last_attempt_id uuid null references user_attempt_sessions(attempt_id) on delete set null,
  quality smallint not null check (quality between 0 and 5),
  stability_days numeric not null default 0,
  difficulty_score numeric not null default 0.3,
  review_count integer not null default 0,
  lapse_count integer not null default 0,
  last_attempt_at timestamptz not null default now(),
  next_review_at timestamptz not null,
  reason text not null default 'scheduled_review',
  primary key (user_id, problem_id)
);

create table if not exists diagnostic_snapshots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  profile jsonb not null,
  generated_at timestamptz not null default now()
);
```

## 8. Implementation Roadmap

### Sprint 1 (Week 1-2): Data Foundation

**Tasks**

- Create `problem_records_v2` schema and migration
- Build a generator that merges the curated TS dataset and raw CSV into one canonical artifact
- Extend runtime loaders to preserve full raw metadata
- Add `problem_company_frequency` ingestion format and admin import path
- Add `user_problem_memory` table and wiring
- Add a small manual-label seed set for skill atoms and failure modes

**Files to create or modify**

- `src/data/libraryProblems.ts`
- `src/data/problems.ts`
- `src/types/index.ts`
- `src/lib/storage.ts`
- `src/lib/cloudSync.ts`
- `supabase/migrations/*`
- `scripts/generate_problems.py` or a replacement TS script

**Success metric**

- Every runtime problem can answer: what skill atoms it targets, what failure modes it is good at exposing, and whether it is company-relevant.

**User-visible unlock**

- Users can see why a problem is recommended, not just that it is recommended.

### Sprint 2 (Week 3-4): Diagnostic Engine v2

**Tasks**

- Add event telemetry for attempt phases and interactions
- Introduce skill-atom scoring
- Add confidence bands and preliminary labeling
- Add remediation mapping from failure code to action
- Add review scheduling to the profile
- Replace the current profile generator output shape

**Files to create or modify**

- `src/lib/diagnosticEngine.ts`
- `src/lib/claude.ts`
- `src/lib/ruleEngine.ts`
- `src/lib/confusion-matrix.ts`
- `src/types/index.ts`
- `src/App.tsx`
- `src/components/ClassifyPhase.tsx`
- `src/components/SolvePhase.tsx`
- `src/components/DebriefPhase.tsx`

**Success metric**

- For a sampled set of attempts, the system can produce stable subskill diagnoses with explicit confidence rather than only broad labels.

**User-visible unlock**

- Users see "preliminary vs high-confidence" diagnosis and a due review queue after each attempt.

### Sprint 3 (Week 5-6): AI Tutor v2

**Tasks**

- Add a typed tutor context pack builder
- Move Anthropic calls server-side
- Implement hint ladder and refusal discipline
- Add post-solve debrief generation and persistence
- Add weekly summary generation
- Save behavior notes into the user profile

**Files to create or modify**

- `src/lib/claude.ts`
- `api/diagnose.ts` or dedicated typed AI routes
- `src/components/TutorPanel.tsx`
- `src/components/DiagnosisPhase.tsx`
- `src/lib/storage.ts`
- `src/lib/tutorDependency.ts`

**Success metric**

- Tutor responses are profile-aware, do not leak the answer, and produce consistent debrief artifacts.

**User-visible unlock**

- The tutor starts sounding like it remembers them and can call out recurring habits.

### Sprint 4 (Week 7-8): UI Overhaul

**Tasks**

- Build the no-login diagnostic sprint onboarding
- Redesign dashboard around today's focus and next problem
- Unify `SolvePhase` and `LibrarySolve`
- Add recommendation rationale cards
- Build the diagnostic report page
- Add mobile layouts for report and solve surfaces

**Files to create or modify**

- `src/App.tsx`
- `src/components/ApiKeySetup.tsx`
- `src/components/Dashboard.tsx`
- `src/components/PracticeTab.tsx`
- `src/components/SolveWorkspace.tsx`
- `src/components/DiagnosticReport.tsx`
- `src/index.css`

**Success metric**

- Time-to-first-provisional-value drops under 5 minutes.

**User-visible unlock**

- A new user can take a short diagnostic sprint and immediately get a credible first plan.

### Sprint 5 (Week 9-10): Elo Refinement + Diagnostic Card

**Tasks**

- Replace global-only rating with global + per-topic skill ratings
- Add uncertainty UI
- Add legitimacy score
- Add ceiling detection
- Build shareable diagnostic card and export view

**Files to create or modify**

- `src/lib/elo.ts`
- `src/lib/diagnosticEngine.ts`
- `src/components/Dashboard.tsx`
- `src/components/DiagnosisPhase.tsx`
- `src/lib/shareRating.ts`

**Success metric**

- Ratings explain themselves and users can tell where the system is uncertain.

**User-visible unlock**

- Users can see which topics are truly strong, which are provisional, and what to do to firm up uncertainty.

## 9. The One Thing

If I could only do one thing in the next 2 weeks, I would **build the evented data foundation plus skill-atom taxonomy**.

Why:

- Better prompts without better telemetry will not create a real diagnostic moat.
- Better UI without better telemetry will only make the current limitations prettier.
- Better Elo math without better telemetry will only make the confidence interval on a weak signal look more official.

The fastest path to a genuinely differentiated product is:

1. instrument the attempt loop,
2. define the skill graph,
3. preserve that data permanently,
4. let every other layer consume it.

That is the point where Recurse stops being "LeetCode with AI" and starts becoming a true coaching system.
