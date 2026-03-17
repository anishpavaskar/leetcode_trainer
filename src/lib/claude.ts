import type { DiagnosisResult, ProblemAttempt, Problem, TutorMessage } from '../types';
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
  // apiKey can be null for free trial — callClaude handles routing

  const timeMinutes = Math.round(attempt.timeSpent / 60);
  const historySummary = buildHistorySummary(history);
  const totalCount = history.length + 1;

  // Scratchpad metrics line
  const scratchLine = attempt.scratchpadMetrics
    ? '\n' + formatMetricsForPrompt(attempt.scratchpadMetrics)
    : '';

  let contextNote = '';
  if (totalCount <= 3) {
    contextNote = `\nThis is problem ${totalCount}/3 of the user's first session. After problem 3, you will generate a preliminary diagnostic profile.`;
  }

  // Rule engine pre-detected code issues
  const ruleIssues = rules.diagnosis.codeIssues.length > 0
    ? `\nPRE-DETECTED CODE ISSUES: ${rules.diagnosis.codeIssues.join('; ')}`
    : '';

  let prompt: string;

  const hasCode = attempt.code && attempt.code.trim().length > 0 &&
    attempt.code.split('\n').length > 7;

  if (rules.shortPrompt) {
    // Short prompt for solved+accepted+correct pattern — just look for optimization opportunities
    prompt = `Quick review of a correctly-solved LeetCode problem.

PROBLEM: ${problem.title} (#${problem.lcNumber})
CORRECT PATTERN: ${problem.pattern}
TIME SPENT: ${timeMinutes} minutes
RESULT: Accepted${scratchLine}${ruleIssues}

USER'S CODE (C++):
${attempt.code}

Respond in this exact JSON format:
{
  "patternCorrect": true,
  "correctPattern": "${problem.pattern}",
  "approachAssessment": "1-2 sentences. Talk to them directly — what did you do well, what could be tighter.",
  "codeIssues": ["For each issue: what you wrote, what it should be, and why — one plain sentence."],
  "failureMode": "CLEAN",
  "lesson": "One sentence takeaway.",
  "optimalApproach": "1 sentence. Any improvement over what they wrote, or confirm it's optimal."${hasCode ? `,
  "correctedCode": "Their code with only the broken/suboptimal parts fixed. Add // FIXED: comment on each changed line. If code is fine, omit this field."` : ''}
}
JSON only. No markdown.`;
  } else {
    // Full prompt
    prompt = `Analyze this LeetCode practice attempt. Talk like a smart friend explaining over coffee — use "you" a lot, short sentences, and if they made a dumb mistake say it plainly but explain WHY.

${historySummary ? historySummary + '\n' : ''}PROBLEM: ${problem.title} (#${problem.lcNumber})
CONSTRAINTS: ${problem.constraints}
CORRECT PATTERN: ${problem.pattern}
OPTIMAL APPROACH: ${problem.optimalApproach}

USER'S CLASSIFICATION: ${attempt.userPattern}
USER'S PLANNED APPROACH: ${attempt.userApproach}
USER'S EXPECTED COMPLEXITY: ${attempt.expectedTimeComplexity} time, ${attempt.expectedSpaceComplexity} space
TIME SPENT: ${attempt.timeSpent} seconds (${timeMinutes} minutes)
RESULT: ${attempt.result}
WHERE STUCK: ${attempt.stuckAt.join(', ') || 'N/A'}
LEETCODE RESULT: ${attempt.leetcodeResult}${scratchLine}${ruleIssues}

${attempt.tutorMessages && attempt.tutorMessages > 0 ? `TUTOR USAGE: User sent ${attempt.tutorMessages} messages to the tutor during solving.
TUTOR TRANSCRIPT:
${(attempt.tutorTranscript || []).map(m => `${m.role.toUpperCase()}: ${m.content}`).join('\n')}
` : ''}USER'S SCRATCH NOTES:
${attempt.scratchNotes || '(none)'}

USER'S CODE (C++):
${attempt.code || '(no code submitted)'}

Respond in this exact JSON format:
{
  "patternCorrect": boolean,
  "correctPattern": "string",
  "approachAssessment": "2-3 sentences max. Talk directly to the user. Was your approach right? What was the key insight you got or missed?",
  "codeIssues": ["For each issue: what you wrote, what it should be, and why — one plain sentence each."],
  "failureMode": "RECOGNITION|APPROACH|IMPLEMENTATION|DEBUGGING|OPTIMIZATION|TIME|CLEAN",
  "lesson": "One sentence. The single most important takeaway. Talk to them directly.",
  "optimalApproach": "2-3 sentences. The ideal strategy you should have used."${hasCode ? `,
  "correctedCode": "Minimal corrected version of the user's code. Only change what's broken. Add // FIXED: comment on each changed line. If no code was submitted or code is correct, omit this field entirely."` : ''}
}

WATCH FOR: pointer/index logic errors, variable shadowing, off-by-one errors, edge case misses. Reference patterns from their history if relevant (e.g., "This is the Nth time you've misclassified X as Y").
Be direct and casual but precise. No corporate speak.${contextNote}`;
  }

  const text = await callClaude(
    apiKey,
    'You are a sharp, direct LeetCode coach. Write like a smart friend explaining over coffee — use "you" a lot, short sentences. If they made a dumb mistake, say it plainly but explain WHY. Respond ONLY in valid JSON. No markdown, no backticks, no preamble.',
    prompt,
    rules.maxTokens,
    MODEL_DIAGNOSIS,
  );

  return parseJSON<DiagnosisResult>(text);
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
