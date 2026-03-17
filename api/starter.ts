import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createClient } from '@supabase/supabase-js';

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_KEY;

function getSupabase() {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) return null;
  return createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);
}

const PROMPT_TEMPLATE = (title: string, id: number, difficulty: string, tags: string) =>
  `Generate C++ starter code for LeetCode problem: ${title} (#${id}).
Difficulty: ${difficulty}. Tags: ${tags}.

IMPORTANT: Do NOT solve the problem. Only provide:
1. #include <bits/stdc++.h> and #include <cassert>, using namespace std;
2. For tree problems: define struct TreeNode with val, left, right. For linked list: define struct ListNode with val, next.
3. class Solution with the EXACT function signature matching LeetCode, but the body must contain ONLY a comment "// Your code here" and a default return statement if needed. Do NOT write any solution logic.
4. A main() function with 2-3 test cases using assert-style checks that print PASS/FAIL for each test.

In main(), write test cases in this exact format:
  Solution sol;
  // Test 1
  auto result1 = sol.methodName(args);
  assert(result1 == expected1);
  cout << "Test 1 PASSED" << endl;
  // Test 2
  auto result2 = sol.methodName(args);
  assert(result2 == expected2);
  cout << "Test 2 PASSED" << endl;

For void return types or complex outputs, use if/else:
  if (result == expected) cout << "Test 1 PASSED" << endl;
  else cout << "Test 1 FAILED: got " << result << endl;

The function body must be EMPTY — no solution logic whatsoever.
Return ONLY the code. No explanation, no markdown fences.`;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Accept GET ?id=123 or POST { id, title, difficulty, tags }
  const id = req.method === 'GET'
    ? parseInt(req.query.id as string, 10)
    : req.body?.id;

  if (!id || isNaN(id)) {
    return res.status(400).json({ error: 'Missing or invalid problem id' });
  }

  const supabase = getSupabase();

  // 1. Check Supabase cache
  if (supabase) {
    try {
      const { data } = await supabase
        .from('starter_codes')
        .select('code')
        .eq('problem_id', id)
        .single();

      if (data?.code) {
        return res.status(200).json({ code: data.code, cached: true });
      }
    } catch {
      // Cache miss or Supabase error — continue to generate
    }
  }

  // 2. Need problem metadata to generate — require POST with metadata
  const title = req.body?.title;
  const difficulty = req.body?.difficulty || 'Medium';
  const tags = req.body?.tags || '';

  if (!title) {
    return res.status(400).json({ error: 'Cache miss — POST with { id, title, difficulty, tags } to generate' });
  }

  if (!ANTHROPIC_API_KEY) {
    return res.status(500).json({ error: 'Server API key not configured' });
  }

  // 3. Generate with Claude Haiku
  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 1500,
        messages: [{
          role: 'user',
          content: PROMPT_TEMPLATE(title, id, difficulty, tags),
        }],
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      return res.status(502).json({ error: `Claude API error: ${text}` });
    }

    const result = await response.json();
    let code: string = result.content[0].text;

    // Strip markdown fences if Claude includes them despite instructions
    code = code.replace(/^```(?:cpp|c\+\+)?\n?/m, '').replace(/\n?```\s*$/m, '').trim();

    // 4. Save to Supabase (fire-and-forget)
    if (supabase) {
      Promise.resolve(
        supabase.from('starter_codes').upsert({ problem_id: id, code }, { onConflict: 'problem_id' })
      ).catch(() => {});
    }

    return res.status(200).json({ code, cached: false });
  } catch (err) {
    return res.status(500).json({ error: err instanceof Error ? err.message : 'Generation failed' });
  }
}
