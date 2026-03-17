export type PatternType =
  | "Two Pointers"
  | "Sliding Window"
  | "Binary Search"
  | "BFS"
  | "DFS"
  | "Topological Sort"
  | "Dynamic Programming"
  | "Greedy"
  | "Hashmap"
  | "Heap"
  | "Monotonic Stack"
  | "Trie"
  | "Union Find"
  | "Backtracking"
  | "Interval"
  | "Prefix Sum"
  | "Bit Manipulation";

export type FailureMode = "RECOGNITION" | "APPROACH" | "IMPLEMENTATION" | "DEBUGGING" | "OPTIMIZATION" | "TIME" | "CLEAN";

export type StuckReason = "recognition" | "approach" | "implementation" | "debugging" | "optimization" | "time";

export type LeetCodeResult = "Accepted" | "Wrong Answer" | "TLE" | "Runtime Error" | "Didn't Submit";

export type AppPhase = "DASHBOARD" | "PRACTICE" | "DRILL" | "RANDOM" | "CLASSIFY" | "SOLVE" | "DEBRIEF" | "DIAGNOSIS" | "LIBRARY_SOLVE";

export interface Problem {
  id: string;
  title: string;
  lcNumber: number;
  url: string;
  slug: string;
  description: string;
  constraints: string;
  pattern: PatternType;
  subPattern?: string;
  tier: 1 | 2 | 3;
  difficulty: "Easy" | "Medium" | "Hard";
  optimalComplexity: { time: string; space: string };
  optimalApproach: string;
  starterCode?: string;
  elo: number;
}

export interface ScratchpadMetrics {
  totalCharsTyped: number;
  lineCount: number;
  containsExamples: boolean;
  containsPseudocode: boolean;
  containsComplexity: boolean;
  firstEditTimestamp: number;
  lastEditTimestamp: number;
}

export interface ProblemAttempt {
  problemId: string;
  title: string;
  actualPattern: PatternType;
  userPattern: PatternType;
  userApproach: string;
  expectedTimeComplexity: string;
  expectedSpaceComplexity: string;
  timeSpent: number;
  result: "solved" | "partial" | "stuck" | "timed_out" | "skipped";
  stuckAt: StuckReason[];
  leetcodeResult: LeetCodeResult;
  code: string;
  scratchNotes: string;
  scratchpadMetrics?: ScratchpadMetrics;
  failureMode: FailureMode;
  aiDiagnosis: DiagnosisResult | null;
  tutorMessages: number;
  tutorTranscript: TutorMessage[];
}

export interface DiagnosisResult {
  patternCorrect: boolean;
  correctPattern: string;
  approachAssessment: string;
  codeIssues: string[];
  failureMode: FailureMode;
  lesson: string;
  optimalApproach: string;
  correctedCode?: string;
}

export interface TutorMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface Session {
  sessionId: string;
  date: string;
  problems: ProblemAttempt[];
}

export interface StudyPlanProblem {
  id: number;      // LC number
  title: string;
  completed: boolean;
}

export interface StudyPlan {
  planId: string;
  name: string;
  createdAt: string;
  problems: StudyPlanProblem[];
}
