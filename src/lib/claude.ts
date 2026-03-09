import type { DiagnosisResult, ProblemAttempt, Problem } from '../types';
import { getApiKey } from './storage';

export async function analyzeSolution(
  problem: Problem,
  attempt: Omit<ProblemAttempt, 'failureMode' | 'aiDiagnosis'>
): Promise<DiagnosisResult> {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error('No API key configured. Please set your Anthropic API key.');
  }

  const timeMinutes = Math.round(attempt.timeSpent / 60);

  const prompt = `Analyze this LeetCode practice attempt. Be concise, direct, and brutally honest.

PROBLEM: ${problem.title} (#${problem.lcNumber})
DESCRIPTION: ${problem.description}
CONSTRAINTS: ${problem.constraints}
CORRECT PATTERN: ${problem.pattern}
OPTIMAL APPROACH: ${problem.optimalApproach}

USER'S CLASSIFICATION: ${attempt.userPattern}
USER'S PLANNED APPROACH: ${attempt.userApproach}
USER'S EXPECTED COMPLEXITY: ${attempt.expectedTimeComplexity} time, ${attempt.expectedSpaceComplexity} space
TIME SPENT: ${attempt.timeSpent} seconds (${timeMinutes} minutes)
RESULT: ${attempt.result}
WHERE STUCK: ${attempt.stuckAt.join(', ') || 'N/A'}
LEETCODE RESULT: ${attempt.leetcodeResult}

USER'S CODE (C++):
${attempt.code || '(no code submitted)'}

Respond in this exact JSON format:
{
  "patternCorrect": boolean,
  "correctPattern": "string",
  "approachAssessment": "2-3 sentences max. Was their approach right? What was the key insight they got or missed?",
  "codeIssues": ["specific issue 1", "specific issue 2"],
  "failureMode": "RECOGNITION|APPROACH|IMPLEMENTATION|DEBUGGING|OPTIMIZATION|TIME|CLEAN",
  "lesson": "One sentence. The single most important takeaway.",
  "optimalApproach": "2-3 sentences. The ideal strategy they should have used."
}

WATCH FOR: pointer/index logic errors, variable shadowing, off-by-one errors, edge case misses. These are this user's known weaknesses.
NO FLUFF. No encouragement. Just the diagnosis.`;

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      system: 'You are a brutally honest LeetCode diagnostic engine. Respond ONLY in valid JSON. No markdown, no backticks, no preamble.',
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Claude API error (${response.status}): ${error}`);
  }

  const data = await response.json();
  const text = data.content[0].text;

  try {
    return JSON.parse(text) as DiagnosisResult;
  } catch {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]) as DiagnosisResult;
    }
    throw new Error('Failed to parse Claude response as JSON');
  }
}
