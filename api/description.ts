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
  `Write the LeetCode problem description for: ${title} (#${id}).
Difficulty: ${difficulty}. Tags: ${tags}.

Include:
- Problem statement (clear, concise)
- 2-3 examples with Input:, Output:, and Explanation: on separate lines
- Constraints: section with bullet points starting with -

Format it EXACTLY like a real LeetCode problem. Use this structure:
<problem statement paragraphs>

Example 1:
Input: <input>
Output: <output>
Explanation: <explanation>

Example 2:
Input: <input>
Output: <output>
Explanation: <explanation>

Constraints:
- <constraint 1>
- <constraint 2>

Do NOT include hints, solutions, or follow-up questions.
Return ONLY the problem description text. No markdown fences.`;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const id = req.body?.id;
  const title = req.body?.title;
  const difficulty = req.body?.difficulty || 'Medium';
  const tags = req.body?.tags || '';

  if (!id || !title) {
    return res.status(400).json({ error: 'Missing id or title' });
  }

  const supabase = getSupabase();

  // 1. Check Supabase cache
  if (supabase) {
    try {
      const { data } = await supabase
        .from('problem_descriptions')
        .select('description')
        .eq('problem_id', id)
        .single();

      if (data?.description) {
        return res.status(200).json({ description: data.description, cached: true });
      }
    } catch {
      // Cache miss — continue to generate
    }
  }

  if (!ANTHROPIC_API_KEY) {
    return res.status(500).json({ error: 'Server API key not configured' });
  }

  // 2. Generate with Claude Haiku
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
        max_tokens: 2000,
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
    let description: string = result.content[0].text;

    // Strip markdown fences if included
    description = description.replace(/^```\w*\n?/m, '').replace(/\n?```\s*$/m, '').trim();

    // 3. Save to Supabase (fire-and-forget)
    if (supabase) {
      Promise.resolve(
        supabase.from('problem_descriptions').upsert(
          { problem_id: id, description },
          { onConflict: 'problem_id' },
        )
      ).catch(() => {});
    }

    return res.status(200).json({ description, cached: false });
  } catch (err) {
    return res.status(500).json({ error: err instanceof Error ? err.message : 'Generation failed' });
  }
}
