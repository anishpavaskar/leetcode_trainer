import type { LeetCodeDetail } from '../types';

const CACHE_PREFIX = 'lc-problem-';
const GRAPHQL_URL = 'https://leetcode.com/graphql';
const CORS_PROXY = 'https://corsproxy.io/?';

const QUERY = `query getQuestionDetail($titleSlug: String!) {
  question(titleSlug: $titleSlug) {
    questionId
    title
    content
    difficulty
    exampleTestcases
    hints
    topicTags { name }
  }
}`;

interface GraphQLResponse {
  data: {
    question: {
      questionId: string;
      title: string;
      content: string;
      difficulty: string;
      exampleTestcases: string;
      hints: string[];
      topicTags: { name: string }[];
    } | null;
  };
}

function getCached(slug: string): LeetCodeDetail | null {
  const raw = localStorage.getItem(CACHE_PREFIX + slug);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as LeetCodeDetail;
  } catch {
    return null;
  }
}

function setCache(slug: string, detail: LeetCodeDetail): void {
  localStorage.setItem(CACHE_PREFIX + slug, JSON.stringify(detail));
}

async function fetchGraphQL(url: string, slug: string): Promise<GraphQLResponse> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: QUERY,
      variables: { titleSlug: slug },
    }),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  return res.json();
}

export async function fetchProblemDetail(slug: string): Promise<LeetCodeDetail> {
  // Check cache first
  const cached = getCached(slug);
  if (cached) return cached;

  let data: GraphQLResponse;

  try {
    // Try direct request first
    data = await fetchGraphQL(GRAPHQL_URL, slug);
  } catch {
    // Fall back to CORS proxy
    data = await fetchGraphQL(CORS_PROXY + encodeURIComponent(GRAPHQL_URL), slug);
  }

  const question = data.data.question;
  if (!question || !question.content) {
    throw new Error(`Problem "${slug}" not found`);
  }

  const detail: LeetCodeDetail = {
    content: question.content,
    hints: question.hints || [],
    topicTags: question.topicTags.map(t => t.name),
  };

  setCache(slug, detail);
  return detail;
}
