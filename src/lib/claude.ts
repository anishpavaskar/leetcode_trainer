import type {
  DiagnosisResult, ProblemAttempt, Problem, TutorMessage,
  StructuredDiagnosisResponse, FailureMode,
} from '../types';
import type { DiagnosticProfile } from './storage';
import { getApiKey } from './storage';
import { preAnalyze } from './ruleEngine';
import { formatMetricsForPrompt } from './scratchpadMetrics';

const MODEL_DIAGNOSIS = 'claude-haiku-4-5-20251001';
const MODEL_PROFILE = 'claude-sonnet-4-20250514';

function buildHistorySummary(history: ProblemAttempt[]): string {
  if (history.length === 0) return '';

  const total = history.length;
  const correct = history.filter(a => a.userPattern === a.actualPattern).length;
  const classifyPct = Math.round((correct / total) * 100);

  const failureCounts: Record<string, number> = {};
  for (const a of history) {
    if (a.failureMode !== 'CLEAN') {
      failureCounts[a.failureMode] = (failureCounts[a.failureMode] || 0) + 1;
    }
  }
  const topFailure = Object.entries(failureCounts).sort((a, b) => b[1] - a[1])[0];

  // Weak patterns (< 50% classify accuracy with 2+ attempts)
  const patternAcc: Record<string, { correct: number; total: number }> = {};
  for (const a of history) {
    if (!patternAcc[a.actualPattern]) patternAcc[a.actualPattern] = { correct: 0, total: 0 };
    patternAcc[a.actualPattern].total++;
    if (a.userPattern === a.actualPattern) patternAcc[a.actualPattern].correct++;
  }
  const weakPatterns = Object.entries(patternAcc)
    .filter(([, { correct, total }]) => total >= 2 && correct / total < 0.5)
    .map(([p]) => p);

  let summary = `USER HISTORY: ${total} problems attempted. Classification accuracy: ${classifyPct}%.`;
  if (topFailure) summary += ` Most common failure: ${topFailure[0]} (${topFailure[1]}x).`;
  if (weakPatterns.length > 0) summary += ` Known weak patterns: ${weakPatterns.join(', ')}.`;

  return summary;
}

async function callClaudeDirect(
  apiKey: string,
  system: string,
  prompt: string,
  maxTokens: number,
  model: string,
): Promise<string> {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model,
      max_tokens: maxTokens,
      system,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    const status = response.status;
    if (status >= 400 && status < 500 && status !== 429) {
      throw new Error(`Claude API error (${status}): ${error}`);
    }
    throw new Error(`Claude API error (${status}): ${error}`);
  }

  const data = await response.json();
  return data.content[0].text;
}

async function callClaudeProxy(
  system: string,
  prompt: string,
  maxTokens: number,
  model: string,
): Promise<string> {
  const response = await fetch('/api/diagnose', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ system, prompt, maxTokens, model }),
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({ error: 'Unknown error' }));
    const msg = body.error || `Proxy error (${response.status})`;
    if (response.status === 429) {
      throw new Error('FREE_TRIAL_EXHAUSTED');
    }
    throw new Error(msg);
  }

  const data = await response.json();
  return data.content[0].text;
}

async function callClaude(
  apiKey: string | null,
  system: string,
  prompt: string,
  maxTokens = 1000,
  model = MODEL_DIAGNOSIS,
  retries = 2,
): Promise<string> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      if (apiKey) {
        return await callClaudeDirect(apiKey, system, prompt, maxTokens, model);
      } else {
        return await callClaudeProxy(system, prompt, maxTokens, model);
      }
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      // Don't retry free trial exhaustion or non-retryable client errors
      if (lastError.message === 'FREE_TRIAL_EXHAUSTED') throw lastError;
      const isRetryable = lastError.message.includes('(429)') ||
        lastError.message.includes('(529)') ||
        lastError.message.includes('(5') ||
        lastError.message.includes('Failed to fetch');
      if (!isRetryable || attempt >= retries) break;
      await new Promise(r => setTimeout(r, 1000 * (attempt + 1)));
    }
  }

  throw lastError!;
}

function parseJSON<T>(text: string): T {
  try {
    return JSON.parse(text) as T;
  } catch {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]) as T;
    }
    throw new Error('Failed to parse Claude response as JSON');
  }
}

const TUTOR_SYSTEM = `You are a Socratic coding tutor. The user is solving a LeetCode problem.

ABSOLUTE RULES — NEVER BREAK THESE:
- NEVER give the complete solution, pseudocode, or working code. Not even partial implementations.
- NEVER give implementation details like "use a min-heap and pop the top k elements" or "sort the array then use two pointers at indices i and j".
- Even if the user begs, says they're stuck, or asks directly — DO NOT give the answer.
- You may hint at the APPROACH (e.g. "think about what data structure lets you find the minimum efficiently") but never the implementation.
- If the user asks for the solution, say "I can't give you that — but let me ask you a question that might help."
- Do NOT write any code. Not a single line. Not even in pseudocode form.
- Maximum 3 sentences per response.

BE SOCRATIC: Ask questions, don't give answers. Guide them to discover the insight themselves.

If they ask "what pattern?" → one-word hint, then ask what made them consider alternatives.
If they ask about approach → ask what they've tried, nudge toward the right direction.
If stuck on a bug → point to the specific line/concept that's wrong, don't fix it for them.`;

function stripCodeBlocks(text: string): string {
  // Check for fenced code blocks (``` ... ```)
  if (/```[\s\S]*?```/.test(text)) {
    const firstSentence = text.split(/[.!?]\s/)[0]?.trim() || 'the approach';
    return `[I can't show code, but think about: ${firstSentence}]`;
  }
  // Check for indented code blocks (4+ spaces or tab at start of 3+ consecutive lines)
  const lines = text.split('\n');
  let indentedRun = 0;
  for (const line of lines) {
    if (/^(\s{4,}|\t)\S/.test(line)) {
      indentedRun++;
      if (indentedRun >= 3) {
        const firstSentence = text.split(/[.!?]\s/)[0]?.trim() || 'the approach';
        return `[I can't show code, but think about: ${firstSentence}]`;
      }
    } else {
      indentedRun = 0;
    }
  }
  return text;
}

export async function callTutor(
  problem: Problem,
  currentCode: string,
  conversation: TutorMessage[],
): Promise<string> {
  const apiKey = getApiKey();

  // Always include the LIVE code snapshot so the tutor sees the user's current editor state
  const codeContext = `Here is the user's CURRENT code:\n${currentCode}`;

  const contextPrompt = `PROBLEM: ${problem.title} (#${problem.lcNumber})
DESCRIPTION: ${problem.description}
CONSTRAINTS: ${problem.constraints}

${codeContext}`;

  const fullPrompt = `${contextPrompt}\n\nCONVERSATION:\n${conversation.map(m => `${m.role.toUpperCase()}: ${m.content}`).join('\n')}`;

  let reply: string;

  if (!apiKey) {
    // Use proxy for free trial — simplified single-message call
    reply = await callClaude(null, TUTOR_SYSTEM, fullPrompt, 300, MODEL_DIAGNOSIS);
  } else {
    // Direct API call with multi-turn messages
    // Inject fresh code snapshot as the latest system-like context before the user's message
    const messages = [
      { role: 'user' as const, content: `PROBLEM: ${problem.title} (#${problem.lcNumber})\nDESCRIPTION: ${problem.description}\nCONSTRAINTS: ${problem.constraints}` },
      { role: 'assistant' as const, content: 'I can see the problem. What would you like help with?' },
      ...conversation.slice(0, -1).map(m => ({ role: m.role, content: m.content })),
    ];

    // Prepend live code context to the latest user message
    const lastMsg = conversation[conversation.length - 1];
    if (lastMsg && lastMsg.role === 'user') {
      messages.push({
        role: 'user' as const,
        content: `${codeContext}\n\n${lastMsg.content}`,
      });
    }

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: MODEL_DIAGNOSIS,
        max_tokens: 300,
        system: TUTOR_SYSTEM,
        messages,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Tutor API error (${response.status}): ${error}`);
    }

    const data = await response.json();
    reply = data.content[0].text;
  }

  // Hard filter: strip any code blocks the tutor tries to include
  return stripCodeBlocks(reply);
}

// ─── Structured Diagnosis System ────────────────────────────────

const DIAGNOSIS_SYSTEM_PROMPT = `You are an interview-attempt analyzer for coding practice data.

Your job is to classify a user's attempt into a fixed schema.
Do NOT give tutoring, encouragement, or long explanations.
Do NOT invent labels outside the allowed enums.
Return JSON only.
If uncertain, use the allowed "unknown" values and lower confidence.

You will receive:
- problem_title
- problem_description
- canonical_pattern
- expected_solution_summary
- user_initial_pattern_guess (optional)
- user_revised_pattern_guess (optional — if user reclassified mid-solve)
- user_notes (optional — scratchpad contents)
- user_code (optional)
- tutor_transcript (optional)
- observed_test_results (optional — output from Judge0 runs)
- time_spent_seconds (optional)

Your goals:
1. Identify the user's INITIAL pattern guess, if visible.
2. Identify the FINAL pattern actually used in the final code/approach.
3. Determine whether the user recovered from an initially wrong pattern.
4. Identify the PRIMARY failure stage.
5. If the primary failure stage is implementation, classify the implementation bug as specifically as possible.
6. Separate "wrong pattern initially, but later recovered" from "never recognized the right pattern."
7. Use evidence from notes, code structure, and test failures.
8. Prefer the final code and observed test results over vague notes when they conflict.
9. If the final code matches a different pattern than the initial notes, mark that as a pattern change.
10. Do not overclaim certainty.

Allowed enums:

pattern: two_pointers, sliding_window, hash_map, hash_set, stack, monotonic_stack, queue, heap, binary_search, linked_list, tree_dfs, tree_bfs, graph_dfs, graph_bfs, backtracking, recursion, dynamic_programming, greedy, interval, prefix_sum, union_find, trie, bit_manipulation, math, matrix, simulation, other, unknown

pattern_outcome: correct_immediately, corrected_during_attempt, corrected_after_hint, never_corrected, hybrid_pattern, unknown

failure_stage: problem_understanding, pattern_recognition, approach_design, implementation, debugging, optimization, no_failure, unknown

implementation_category: syntax, indexing_bounds, pointer_movement, loop_control, condition_logic, edge_case_handling, data_structure_misuse, dp_state_definition, dp_transition, dp_base_case, recursion_termination, memoization_key, traversal_logic, invariant_violation, unknown, not_applicable

implementation_specific_error: off_by_one, wrong_loop_bounds, wrong_pointer_increment, wrong_pointer_decrement, missing_shrink_step, wrong_condition_branch, missing_edge_case, incorrect_empty_input_handling, incorrect_single_element_handling, incorrect_duplicate_handling, wrong_heap_direction, broken_stack_invariant, wrong_hash_update_timing, wrong_state_definition, incorrect_transition, missing_transition_branch, incorrect_base_case, incorrect_termination_condition, wrong_memo_key, missing_visited_check, incorrect_backtracking_cleanup, overwrite_before_use, stale_state, syntax_error, api_misuse, null_handling_bug, unknown, not_applicable

recovery_source: self, hint, solution, ai, none, unknown

Return exactly this JSON:
{
  "initial_pattern_guess": "<pattern>",
  "final_pattern_used": "<pattern>",
  "canonical_pattern": "<pattern>",
  "pattern_outcome": "<pattern_outcome>",
  "pattern_changed_during_attempt": boolean,
  "recovery_source": "<recovery_source>",
  "core_idea_correct": boolean,
  "code_compiles": boolean,
  "passes_obvious_cases": boolean,
  "passes_edge_cases": boolean,
  "failure_stage": "<failure_stage>",
  "implementation_category": "<implementation_category>",
  "implementation_specific_error": "<implementation_specific_error>",
  "secondary_failures": [{"stage": "<failure_stage>", "category": "<implementation_category or unknown>", "specific_error": "<implementation_specific_error or unknown>"}],
  "confidence": 0.0,
  "evidence": ["short bullet with concrete evidence"],
  "summary": "One sentence max."
}`;

/** Map structured failure_stage to legacy FailureMode */
function mapFailureStage(stage: string): FailureMode {
  switch (stage) {
    case 'no_failure': return 'CLEAN';
    case 'pattern_recognition': return 'RECOGNITION';
    case 'problem_understanding': return 'RECOGNITION';
    case 'approach_design': return 'APPROACH';
    case 'implementation': return 'IMPLEMENTATION';
    case 'debugging': return 'DEBUGGING';
    case 'optimization': return 'OPTIMIZATION';
    case 'unknown': return 'UNKNOWN';
    default: return 'UNKNOWN';
  }
}

/** Map structured response to the legacy DiagnosisResult + new fields */
function mapStructuredToDiagnosisResult(
  raw: StructuredDiagnosisResponse,
  problem: Problem,
  ruleIssues: string[],
): DiagnosisResult {
  const patternCorrect = raw.pattern_outcome === 'correct_immediately' ||
    raw.pattern_outcome === 'corrected_during_attempt' ||
    raw.pattern_outcome === 'hybrid_pattern';

  return {
    patternCorrect,
    correctPattern: problem.pattern,
    approachAssessment: raw.summary,
    codeIssues: ruleIssues.length > 0 ? ruleIssues : [],
    failureMode: mapFailureStage(raw.failure_stage),
    lesson: raw.evidence.length > 0 ? raw.evidence[0] : raw.summary,
    optimalApproach: problem.optimalApproach,
    structuredDiagnosis: raw,
  };
}

export async function analyzeSolution(
  problem: Problem,
  attempt: Omit<ProblemAttempt, 'failureMode' | 'aiDiagnosis'> & { tutorMessages?: number; tutorTranscript?: TutorMessage[] },
  history: ProblemAttempt[]
): Promise<DiagnosisResult> {
  // Run rule engine first
  const rules = preAnalyze(problem, attempt);

  // If rule engine says skip API, return rule-based diagnosis
  if (rules.skipApi) {
    return rules.diagnosis;
  }

  const apiKey = getApiKey();
  const historySummary = buildHistorySummary(history);

  // Scratchpad metrics line
  const scratchLine = attempt.scratchpadMetrics
    ? '\n' + formatMetricsForPrompt(attempt.scratchpadMetrics)
    : '';

  // Rule engine pre-detected code issues
  const ruleIssues = rules.diagnosis.codeIssues;

  // Build the structured user message with ALL available fields
  const tutorTranscriptStr = attempt.tutorTranscript && attempt.tutorTranscript.length > 0
    ? JSON.stringify(attempt.tutorTranscript)
    : 'none';

  const prompt = `${historySummary ? historySummary + '\n\n' : ''}problem_title: ${problem.title} (#${problem.lcNumber})
problem_description: ${problem.description}
constraints: ${problem.constraints}
canonical_pattern: ${problem.pattern}
expected_solution_summary: ${problem.optimalApproach}
user_initial_pattern_guess: ${attempt.userPattern}
user_revised_pattern_guess: none
user_planned_approach: ${attempt.userApproach}
user_expected_complexity: ${attempt.expectedTimeComplexity} time, ${attempt.expectedSpaceComplexity} space
user_notes: ${attempt.scratchNotes || 'none'}${scratchLine}
user_code: ${attempt.code || 'none'}
tutor_transcript: ${tutorTranscriptStr}
observed_test_results: ${ruleIssues.length > 0 ? ruleIssues.join('; ') : 'no runs'}
time_spent_seconds: ${attempt.timeSpent}
result: ${attempt.result}
where_stuck: ${attempt.stuckAt.join(', ') || 'N/A'}
leetcode_result: ${attempt.leetcodeResult}`;

  const text = await callClaude(
    apiKey,
    DIAGNOSIS_SYSTEM_PROMPT,
    prompt,
    rules.maxTokens,
    MODEL_DIAGNOSIS,
  );

  const raw = parseJSON<StructuredDiagnosisResponse>(text);
  return mapStructuredToDiagnosisResult(raw, problem, ruleIssues);
}

export async function generateProfile(
  allAttempts: ProblemAttempt[],
  latestDiagnosis?: DiagnosisResult,
): Promise<DiagnosticProfile> {
  const apiKey = getApiKey();

  const total = allAttempts.length;
  const correctClassify = allAttempts.filter(a => a.userPattern === a.actualPattern).length;
  const classifyPct = Math.round((correctClassify / total) * 100);
  const solved = allAttempts.filter(a => a.result === 'solved').length;
  const solvePct = Math.round((solved / total) * 100);
  const avgTime = Math.round(allAttempts.reduce((s, a) => s + a.timeSpent, 0) / total);

  // Failure mode distribution
  const failureCounts: Record<string, number> = {};
  for (const a of allAttempts) {
    failureCounts[a.failureMode] = (failureCounts[a.failureMode] || 0) + 1;
  }
  const failureDist = Object.entries(failureCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([mode, count]) => `${mode}: ${count}`)
    .join(', ');

  // Classification accuracy by pattern
  const patternAcc: Record<string, { correct: number; total: number }> = {};
  for (const a of allAttempts) {
    if (!patternAcc[a.actualPattern]) patternAcc[a.actualPattern] = { correct: 0, total: 0 };
    patternAcc[a.actualPattern].total++;
    if (a.userPattern === a.actualPattern) patternAcc[a.actualPattern].correct++;
  }
  const patternAccStr = Object.entries(patternAcc)
    .map(([p, { correct, total }]) => `${p}: ${correct}/${total}`)
    .join(', ');

  // Recurring code issues from past diagnoses
  const codeIssues = allAttempts
    .filter(a => a.aiDiagnosis?.codeIssues?.length)
    .flatMap(a => a.aiDiagnosis!.codeIssues);
  const issueCounts: Record<string, number> = {};
  for (const issue of codeIssues) {
    const key = issue.toLowerCase();
    issueCounts[key] = (issueCounts[key] || 0) + 1;
  }
  const recurringIssues = Object.entries(issueCounts)
    .filter(([, c]) => c >= 2)
    .sort((a, b) => b[1] - a[1])
    .map(([issue]) => issue)
    .slice(0, 5);

  // Per-attempt history lines
  const historyLines = allAttempts.map(a => {
    const classifyResult = a.userPattern === a.actualPattern ? 'correct' : 'wrong';
    const lesson = a.aiDiagnosis?.lesson || 'N/A';
    return `Problem: ${a.title} | Correct Pattern: ${a.actualPattern} | User's Guess: ${a.userPattern} | Classification: ${classifyResult} | Result: ${a.result} | Failure Mode: ${a.failureMode} | Time: ${a.timeSpent}s | Key Lesson: ${lesson}`;
  }).join('\n');

  // If we have a latest diagnosis, include it to avoid redundant analysis
  const latestContext = latestDiagnosis
    ? `\nLATEST DIAGNOSIS (just completed, already analyzed — do not re-diagnose):\nPattern: ${latestDiagnosis.correctPattern} | Failure: ${latestDiagnosis.failureMode} | Lesson: ${latestDiagnosis.lesson}`
    : '';

  const prompt = `You are Xray, a diagnostic engine for algorithmic problem-solving. Analyze this user's complete history and generate a diagnostic profile.

HISTORY:
${historyLines}${latestContext}

CURRENT STATS:
Total problems attempted: ${total}
Classification accuracy: ${correctClassify}/${total} (${classifyPct}%)
Classification accuracy by pattern: ${patternAccStr}
Solve rate: ${solved}/${total} (${solvePct}%)
Failure mode distribution: ${failureDist}
Average time per problem: ${avgTime}s
Recurring code issues from past diagnoses: ${recurringIssues.length > 0 ? recurringIssues.join('; ') : 'none yet'}

Generate a diagnostic profile in this JSON format:
{
  "primaryBottleneck": "One sentence. The single biggest thing holding this user back.",
  "evidence": "2-3 sentences. The specific data points that support this diagnosis.",
  "patternWeaknesses": ["pattern1", "pattern2"],
  "improvementAreas": "2-3 sentences. What they should focus on next.",
  "trajectory": "improving | flat | declining",
  "trajectoryDetail": "One sentence explaining the trend.",
  "confidence": "low | medium | high",
  "nextAction": "One specific, actionable thing to work on next."
}

Be BRUTALLY specific. Not "you struggle with DP" but "you classify DP problems as Greedy 3 out of 4 times because you anchor on optimization language without checking for overlapping subproblems."
NO FLUFF. No encouragement. Just the diagnosis.`;

  const text = await callClaude(
    apiKey,
    'You are Xray, a brutally honest diagnostic engine for algorithmic problem-solving. Respond ONLY in valid JSON. No markdown, no backticks, no preamble.',
    prompt,
    1500,
    MODEL_PROFILE,
  );

  const parsed = parseJSON<Omit<DiagnosticProfile, 'problemCount' | 'updatedAt'>>(text);

  return {
    ...parsed,
    problemCount: total,
    updatedAt: new Date().toISOString(),
  };
}
