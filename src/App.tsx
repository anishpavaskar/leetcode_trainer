import { useState, useCallback, useEffect } from 'react';
import type {
  AppPhase,
  Problem,
  ProblemAttempt,
  Session,
  PatternType,
  StuckReason,
  LeetCodeResult,
  DiagnosisResult,
  FailureMode,
} from './types';
import { getApiKey, saveSession, getRecentSessions, getAllAttempts } from './lib/storage';
import { selectNextProblem } from './lib/problemSelector';
import { analyzeSolution } from './lib/claude';
import { problems } from './data/problems';
import ApiKeySetup from './components/ApiKeySetup';
import ClassifyPhase from './components/ClassifyPhase';
import SolvePhase from './components/SolvePhase';
import DebriefPhase from './components/DebriefPhase';
import DiagnosisPhase from './components/DiagnosisPhase';
import Dashboard from './components/Dashboard';
import SessionLog from './components/SessionLog';

function generateId(): string {
  return `session-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function App() {
  const [hasApiKey, setHasApiKey] = useState(() => !!getApiKey());
  const [phase, setPhase] = useState<AppPhase>('SESSION_START');
  const [session, setSession] = useState<Session>(() => ({
    sessionId: generateId(),
    date: new Date().toISOString().split('T')[0],
    problems: [],
  }));
  const [currentProblem, setCurrentProblem] = useState<Problem | null>(null);
  const [problemIndex, setProblemIndex] = useState(0);

  // Current attempt state accumulated across phases
  const [classifyData, setClassifyData] = useState<{
    userPattern: PatternType;
    userApproach: string;
    expectedTimeComplexity: string;
    expectedSpaceComplexity: string;
  } | null>(null);
  const [solveData, setSolveData] = useState<{
    code: string;
    timeSpent: number;
    result: 'solved' | 'stuck' | 'timed_out' | 'skipped';
  } | null>(null);

  // Diagnosis state
  const [diagnosis, setDiagnosis] = useState<DiagnosisResult | null>(null);
  const [diagnosisLoading, setDiagnosisLoading] = useState(false);
  const [diagnosisError, setDiagnosisError] = useState<string | null>(null);

  // Pick a problem and go to classify
  const startNextProblem = useCallback(() => {
    const recentSessions = getRecentSessions(2);
    const historical = getAllAttempts();
    const problem = selectNextProblem(problems, session.problems, recentSessions, historical);
    setCurrentProblem(problem);
    setProblemIndex(prev => prev + 1);
    setClassifyData(null);
    setSolveData(null);
    setDiagnosis(null);
    setDiagnosisError(null);
    setPhase('CLASSIFY');
  }, [session.problems]);

  // Auto-start first problem
  useEffect(() => {
    if (phase === 'SESSION_START' && hasApiKey) {
      startNextProblem();
    }
  }, [phase, hasApiKey, startNextProblem]);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        // Could collapse things, but keep simple for now
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const handleClassifySubmit = (data: typeof classifyData) => {
    setClassifyData(data);
    setPhase('SOLVE');
  };

  const handleSolveComplete = (data: NonNullable<typeof solveData>) => {
    setSolveData(data);
    if (data.result === 'skipped') {
      // Skip debrief/diagnosis for skipped problems
      const attempt: ProblemAttempt = {
        problemId: currentProblem!.id,
        title: currentProblem!.title,
        actualPattern: currentProblem!.pattern,
        userPattern: classifyData!.userPattern,
        userApproach: classifyData!.userApproach,
        expectedTimeComplexity: classifyData!.expectedTimeComplexity,
        expectedSpaceComplexity: classifyData!.expectedSpaceComplexity,
        timeSpent: data.timeSpent,
        result: 'skipped',
        stuckAt: [],
        leetcodeResult: "Didn't Submit",
        code: data.code,
        failureMode: 'RECOGNITION',
        aiDiagnosis: null,
      };
      const updated = { ...session, problems: [...session.problems, attempt] };
      setSession(updated);
      saveSession(updated);
      startNextProblem();
    } else {
      setPhase('DEBRIEF');
    }
  };

  const handleDebriefSubmit = async (data: {
    result: 'solved' | 'partial' | 'stuck' | 'timed_out' | 'skipped';
    stuckAt: StuckReason[];
    leetcodeResult: LeetCodeResult;
    notes: string;
  }) => {
    setPhase('DIAGNOSIS');
    setDiagnosisLoading(true);
    setDiagnosisError(null);

    const attemptData = {
      problemId: currentProblem!.id,
      title: currentProblem!.title,
      actualPattern: currentProblem!.pattern,
      userPattern: classifyData!.userPattern,
      userApproach: classifyData!.userApproach,
      expectedTimeComplexity: classifyData!.expectedTimeComplexity,
      expectedSpaceComplexity: classifyData!.expectedSpaceComplexity,
      timeSpent: solveData!.timeSpent,
      result: data.result,
      stuckAt: data.stuckAt,
      leetcodeResult: data.leetcodeResult,
      code: solveData!.code,
    };

    try {
      const result = await analyzeSolution(currentProblem!, attemptData);
      setDiagnosis(result);

      const attempt: ProblemAttempt = {
        ...attemptData,
        failureMode: result.failureMode,
        aiDiagnosis: result,
      };
      const updated = { ...session, problems: [...session.problems, attempt] };
      setSession(updated);
      saveSession(updated);
    } catch (err) {
      setDiagnosisError(err instanceof Error ? err.message : 'Unknown error');

      // Still save the attempt without diagnosis
      const attempt: ProblemAttempt = {
        ...attemptData,
        failureMode: inferFailureMode(data.result, data.stuckAt),
        aiDiagnosis: null,
      };
      const updated = { ...session, problems: [...session.problems, attempt] };
      setSession(updated);
      saveSession(updated);
    } finally {
      setDiagnosisLoading(false);
    }
  };

  const handleEndSession = () => {
    saveSession(session);
    setPhase('DASHBOARD');
  };

  const handleNewSession = () => {
    setSession({
      sessionId: generateId(),
      date: new Date().toISOString().split('T')[0],
      problems: [],
    });
    setProblemIndex(0);
    setPhase('SESSION_START');
  };

  // API key setup
  if (!hasApiKey) {
    return <ApiKeySetup onComplete={() => setHasApiKey(true)} />;
  }

  return (
    <div className="h-screen flex flex-col bg-bg">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-2 border-b border-border bg-surface shrink-0">
        <div className="flex items-center gap-4">
          <span className="text-sm font-mono font-bold text-text-primary">LC TRAINER</span>
          <span className="text-xs font-mono text-text-secondary">
            {session.date}
          </span>
        </div>
        <div className="flex items-center gap-4">
          {currentProblem && phase !== 'DASHBOARD' && (
            <span className="text-xs font-mono text-text-secondary">
              Problem {problemIndex}/{session.problems.length + 1}
            </span>
          )}
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 min-h-0">
        {phase === 'CLASSIFY' && currentProblem && (
          <ClassifyPhase problem={currentProblem} onSubmit={handleClassifySubmit} />
        )}
        {phase === 'SOLVE' && currentProblem && (
          <SolvePhase problem={currentProblem} onComplete={handleSolveComplete} />
        )}
        {phase === 'DEBRIEF' && solveData && (
          <DebriefPhase result={solveData.result} onSubmit={handleDebriefSubmit} />
        )}
        {phase === 'DIAGNOSIS' && (
          <DiagnosisPhase
            diagnosis={diagnosis || {
              patternCorrect: false,
              correctPattern: '',
              approachAssessment: '',
              codeIssues: [],
              failureMode: 'RECOGNITION',
              lesson: '',
              optimalApproach: '',
            }}
            userPattern={classifyData?.userPattern || 'Hashmap'}
            loading={diagnosisLoading}
            error={diagnosisError}
            onNext={startNextProblem}
            onEndSession={handleEndSession}
          />
        )}
        {phase === 'DASHBOARD' && (
          <Dashboard currentSession={session} onNewSession={handleNewSession} />
        )}
      </main>

      {/* Footer */}
      <div className="shrink-0">
        <SessionLog attempts={session.problems} />
      </div>
    </div>
  );
}

function inferFailureMode(
  result: string,
  stuckAt: StuckReason[]
): FailureMode {
  if (result === 'solved') return 'CLEAN';
  if (stuckAt.includes('recognition')) return 'RECOGNITION';
  if (stuckAt.includes('approach')) return 'APPROACH';
  if (stuckAt.includes('implementation')) return 'IMPLEMENTATION';
  if (stuckAt.includes('debugging')) return 'DEBUGGING';
  if (stuckAt.includes('optimization')) return 'OPTIMIZATION';
  if (stuckAt.includes('time') || result === 'timed_out') return 'TIME';
  return 'APPROACH';
}
