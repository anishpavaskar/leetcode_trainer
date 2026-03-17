import type { VercelRequest, VercelResponse } from '@vercel/node';

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

const PROMPT = (text: string) =>
  `Parse the following text into a list of LeetCode problem numbers and titles. The input could be in ANY format — a numbered list, bullet points, a table, comma-separated, pasted from a spreadsheet, a study plan from a blog, etc.

Extract ONLY LeetCode problems. For each problem, return the LeetCode number (integer) and the title.

Return ONLY a JSON array, no explanation, no markdown fences:
[{"id": 1, "title": "Two Sum"}, {"id": 121, "title": "Best Time to Buy and Sell Stock"}]

If you cannot find any LeetCode problems, return an empty array: []

Input text:
${text}`;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { text } = req.body || {};
  if (!text || typeof text !== 'string' || text.trim().length < 3) {
    return res.status(400).json({ error: 'Missing or empty text to parse' });
  }

  if (text.length > 10000) {
    return res.status(400).json({ error: 'Input too long (max 10,000 characters)' });
  }

  if (!ANTHROPIC_API_KEY) {
    return res.status(500).json({ error: 'Server API key not configured' });
  }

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
        messages: [{ role: 'user', content: PROMPT(text) }],
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      return res.status(502).json({ error: `Claude API error: ${errText}` });
    }

    const result = await response.json();
    let raw: string = result.content[0].text;

    // Strip markdown fences if present
    raw = raw.replace(/^```(?:json)?\n?/m, '').replace(/\n?```\s*$/m, '').trim();

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return res.status(502).json({ error: 'AI returned non-array response' });
    }

    // Validate and clean
    const problems = parsed
      .filter((p: { id?: number; title?: string }) => typeof p.id === 'number' && typeof p.title === 'string')
      .map((p: { id: number; title: string }) => ({ id: p.id, title: p.title.trim() }));

    return res.status(200).json({ problems });
  } catch (err) {
    return res.status(500).json({ error: err instanceof Error ? err.message : 'Parse failed' });
  }
}
