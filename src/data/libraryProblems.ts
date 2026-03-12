export interface LibraryProblem {
  id: number;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  acceptanceRate: number;
  elo: number;
  slug: string;
  tags: string[];
  isPaid: boolean;
}

let cached: LibraryProblem[] | null = null;

/** Lazy-load and parse the CSV. Returns cached result on subsequent calls. */
export async function loadLibraryProblems(): Promise<LibraryProblem[]> {
  if (cached) return cached;

  const resp = await fetch('/leetcode_elo_final.csv');
  const text = await resp.text();
  const lines = text.split('\n').filter(l => l.trim());

  // Skip header
  const problems: LibraryProblem[] = [];
  for (let i = 1; i < lines.length; i++) {
    const row = parseCSVLine(lines[i]);
    if (row.length < 14) continue;

    const id = parseInt(row[0], 10);
    if (isNaN(id)) continue;

    const difficulty = row[2] as 'Easy' | 'Medium' | 'Hard';
    if (!['Easy', 'Medium', 'Hard'].includes(difficulty)) continue;

    const acceptanceRate = parseFloat(row[4]) || 0;
    const elo = parseFloat(row[7]) || parseFloat(row[6]) || parseFloat(row[5]) || 0;
    const slug = row[9] || '';
    const tags = row[12] ? row[12].split('|').map(t => t.trim()).filter(Boolean) : [];
    const isPaid = row[13] === '1';

    problems.push({
      id,
      title: row[1],
      difficulty,
      acceptanceRate,
      elo,
      slug,
      tags,
      isPaid,
    });
  }

  cached = problems;
  return problems;
}

/** Simple CSV line parser that handles commas inside quotes */
function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current);
  return result;
}
