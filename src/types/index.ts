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

export type FailureMode = "RECOGNITION" | "APPROACH" | "IMPLEMENTATION" | "DEBUGGING" | "OPTIMIZATION" | "TIME" | "CLEAN" | "UNKNOWN";

export type StuckReason = "recognition" | "approach" | "implementation" | "debugging" | "optimization" | "time";

export type LeetCodeResult = "Accepted" | "Wrong Answer" | "TLE" | "Runtime Error" | "Didn't Submit";

export type TutorDependency = "INDEPENDENT" | "NUDGE" | "GUIDED" | "DEPENDENT" | "ABANDONED";

// ─── Structured Diagnosis Enums ─────────────────────────────────

export type DiagnosisPattern =
  | "two_pointers" | "sliding_window" | "hash_map" | "hash_set" | "stack"
  | "monotonic_stack" | "queue" | "heap" | "binary_search" | "linked_list"
  | "tree_dfs" | "tree_bfs" | "graph_dfs" | "graph_bfs" | "backtracking"
  | "recursion" | "dynamic_programming" | "greedy" | "interval" | "prefix_sum"
  | "union_find" | "trie" | "bit_manipulation" | "math" | "matrix"
  | "simulation" | "other" | "unknown";

export type PatternOutcome =
  | "correct_immediately" | "corrected_during_attempt" | "corrected_after_hint"
  | "never_corrected" | "hybrid_pattern" | "unknown";

export type DiagnosisFailureStage =
  | "problem_understanding" | "pattern_recognition" | "approach_design"
  | "implementation" | "debugging" | "optimization" | "no_failure" | "unknown";

export type ImplementationCategory =
  | "syntax" | "indexing_bounds" | "pointer_movement" | "loop_control"
  | "condition_logic" | "edge_case_handling" | "data_structure_misuse"
  | "dp_state_definition" | "dp_transition" | "dp_base_case"
  | "recursion_termination" | "memoization_key" | "traversal_logic"
  | "invariant_violation" | "unknown" | "not_applicable";

export type ImplementationSpecificError =
  | "off_by_one" | "wrong_loop_bounds" | "wrong_pointer_increment"
  | "wrong_pointer_decrement" | "missing_shrink_step" | "wrong_condition_branch"
  | "missing_edge_case" | "incorrect_empty_input_handling"
  | "incorrect_single_element_handling" | "incorrect_duplicate_handling"
  | "wrong_heap_direction" | "broken_stack_invariant" | "wrong_hash_update_timing"
  | "wrong_state_definition" | "incorrect_transition" | "missing_transition_branch"
  | "incorrect_base_case" | "incorrect_termination_condition" | "wrong_memo_key"
  | "missing_visited_check" | "incorrect_backtracking_cleanup"
  | "overwrite_before_use" | "stale_state" | "syntax_error" | "api_misuse"
  | "null_handling_bug" | "unknown" | "not_applicable";

export type RecoverySource = "self" | "hint" | "solution" | "ai" | "none" | "unknown";

export interface SecondaryFailure {
  stage: DiagnosisFailureStage;
  category: ImplementationCategory;
  specific_error: ImplementationSpecificError;
}

/** Raw structured response from Claude diagnosis */
export interface StructuredDiagnosisResponse {
  initial_pattern_guess: DiagnosisPattern;
  final_pattern_used: DiagnosisPattern;
  canonical_pattern: DiagnosisPattern;
  pattern_outcome: PatternOutcome;
  pattern_changed_during_attempt: boolean;
  recovery_source: RecoverySource;
  core_idea_correct: boolean;
  code_compiles: boolean;
  passes_obvious_cases: boolean;
  passes_edge_cases: boolean;
  failure_stage: DiagnosisFailureStage;
  implementation_category: ImplementationCategory;
  implementation_specific_error: ImplementationSpecificError;
  secondary_failures: SecondaryFailure[];
  confidence: number;
  evidence: string[];
  summary: string;
}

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
  tutorDependency?: TutorDependency;
  // ─── Structured diagnosis fields (v2, optional for backward compat) ───
  patternOutcome?: PatternOutcome;
  implementationCategory?: ImplementationCategory;
  implementationSpecificError?: ImplementationSpecificError;
  diagnosisEvidence?: string[];
  diagnosisConfidence?: number;
  patternChangedDuringAttempt?: boolean;
  recoverySource?: RecoverySource;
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
  // ─── Structured diagnosis fields (v2, optional for backward compat) ───
  structuredDiagnosis?: StructuredDiagnosisResponse;
}

export interface TutorMessage {
  role: 'user' | 'assistant';
  content: string;
}

export type AttemptTelemetryEventType =
  | 'attempt_started'
  | 'classify_submitted'
  | 'first_edit'
  | 'run_clicked'
  | 'first_run'
  | 'hint_requested'
  | 'attempt_completed';

export interface AttemptTelemetryEvent {
  eventId: string;
  eventType: AttemptTelemetryEventType;
  attemptId: string;
  sessionId: string;
  problemId: string;
  problemLcNumber: number;
  sessionMode: 'normal' | 'drill' | 'retry';
  phase: AppPhase;
  timestamp: string;
  payload: Record<string, unknown>;
}

export interface Session {
  sessionId: string;
  date: string;
  problems: ProblemAttempt[];
}

export type PlanPriority = 'MUST DO' | 'HIGH' | 'STRETCH' | 'DRILL';

export interface StudyPlanProblem {
  id: number;      // LC number
  title: string;
  completed: boolean;
  priority: PlanPriority;
}

export interface StudyPlanSection {
  name: string;
  timeEstimate: string;
  problems: StudyPlanProblem[];
  tips: string[];
}

export interface StudyPlanDay {
  day: number;
  title: string;
  sections: StudyPlanSection[];
}

export interface StudyPlan {
  planId: string;
  name: string;
  createdAt: string;
  /** Structured days/sections. If empty, fall back to flat `problems`. */
  days: StudyPlanDay[];
  /** Flat list for backward compat with old plans that lack days. */
  problems: StudyPlanProblem[];
}
