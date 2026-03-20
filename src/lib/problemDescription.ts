const LOCAL_PREFIX = 'recurse-desc-';

interface DescriptionMeta {
  id: number;
  title: string;
  difficulty: string;
  tags: string;
}

/**
 * Fetch a problem description. Resolution order:
 * 1. localStorage cache
 * 2. API fetch (Supabase cache → Claude generation)
 *
 * Returns null immediately if not cached.
 * Calls onLoaded with the description when the API responds.
 */
export function getProblemDescription(
  problem: DescriptionMeta,
  onLoaded: (description: string) => void,
): string | null {
  const localKey = `${LOCAL_PREFIX}${problem.id}`;
  const cached = localStorage.getItem(localKey);
  if (cached) {
    return cached;
  }

  // Fetch from API in background
  fetchDescription(problem)
    .then(desc => {
      if (desc) {
        localStorage.setItem(localKey, desc);
        onLoaded(desc);
      }
    })
    .catch(() => {
      // Silently fail
    });

  return null;
}

async function fetchDescription(problem: DescriptionMeta): Promise<string | null> {
  try {
    if (import.meta.env.DEV) console.log('[description] Fetching from /api/description for', problem.id, problem.title);
    const res = await fetch('/api/description', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: problem.id,
        title: problem.title,
        difficulty: problem.difficulty,
        tags: problem.tags,
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      if (import.meta.env.DEV) console.warn('[description] API returned', res.status, text);
      return null;
    }

    const data = await res.json();
    if (import.meta.env.DEV) console.log('[description] Got response, cached:', data.cached, 'length:', data.description?.length);
    return data.description || null;
  } catch (err) {
    if (import.meta.env.DEV) console.error('[description] Fetch failed:', err);
    return null;
  }
}
