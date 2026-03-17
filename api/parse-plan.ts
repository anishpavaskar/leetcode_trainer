import type { VercelRequest, VercelResponse } from '@vercel/node';

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

const PROMPT = (text: string) =>
  `Extract a structured study plan from the following text. Return ONLY valid JSON, no markdown fences, no explanation.

The JSON must match this exact schema:
{
  "name": "string - plan name inferred from context",
  "days": [
    {
      "day": 1,
      "title": "string - day title/theme",
      "sections": [
        {
          "name": "string - section name (e.g. Morning Session, Sliding Window, etc.)",
          "timeEstimate": "string - e.g. '2.5 hrs' or '' if not specified",
          "problems": [
            {
              "id": 123,
              "title": "Problem Title",
              "priority": "MUST DO" | "HIGH" | "STRETCH" | "DRILL"
            }
          ],
          "tips": ["string - any tips, notes, or strategies mentioned for this section"]
        }
      ]
    }
  ]
}

Rules:
- Extract LeetCode problem numbers (integers) and titles accurately
- If the text has day/session structure, preserve it
- If it has sections (morning/afternoon, by topic, etc.), preserve those
- If priorities are mentioned (must do, important, optional, stretch, drill, etc.), map them to: MUST DO, HIGH, STRETCH, or DRILL
- If no priorities specified, default to HIGH
- If it's just a flat list with no structure, put everything in day 1, section 1 with name "All Problems"
- If there are tips, strategies, or notes for a section, include them in the tips array
- Infer a plan name from context (e.g. "Google Interview Prep", "Sliding Window Problems")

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

  if (text.length > 20000) {
    return res.status(400).json({ error: 'Input too long (max 20,000 characters)' });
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
        max_tokens: 4000,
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
    if (!parsed || !Array.isArray(parsed.days)) {
      return res.status(502).json({ error: 'AI returned invalid plan structure' });
    }

    // Validate structure
    const plan = {
      name: typeof parsed.name === 'string' ? parsed.name : 'Study Plan',
      days: (parsed.days as Array<{
        day?: number;
        title?: string;
        sections?: Array<{
          name?: string;
          timeEstimate?: string;
          problems?: Array<{ id?: number; title?: string; priority?: string }>;
          tips?: string[];
        }>;
      }>).map((d, di) => ({
        day: typeof d.day === 'number' ? d.day : di + 1,
        title: typeof d.title === 'string' ? d.title : `Day ${di + 1}`,
        sections: (d.sections || []).map(s => ({
          name: typeof s.name === 'string' ? s.name : 'Problems',
          timeEstimate: typeof s.timeEstimate === 'string' ? s.timeEstimate : '',
          problems: (s.problems || [])
            .filter(p => typeof p.id === 'number' && typeof p.title === 'string')
            .map(p => ({
              id: p.id!,
              title: p.title!.trim(),
              priority: ['MUST DO', 'HIGH', 'STRETCH', 'DRILL'].includes(p.priority || '') ? p.priority! : 'HIGH',
            })),
          tips: Array.isArray(s.tips) ? s.tips.filter(t => typeof t === 'string') : [],
        })),
      })),
    };

    return res.status(200).json({ plan });
  } catch (err) {
    return res.status(500).json({ error: err instanceof Error ? err.message : 'Parse failed' });
  }
}
