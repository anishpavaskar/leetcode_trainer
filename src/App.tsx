import { useState, useCallback, useEffect, useRef } from 'react';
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
import { computeScratchpadMetrics } from './lib/scratchpadMetrics';
import { hasApiKey as checkHasApiKey, saveSession, getRecentSessions, getAllAttempts, saveDiagnosticProfile, getSessions, incrementFreeTrial, isFreeTrialExhausted } from './lib/storage';
import { selectNextProblem, selectWeaknessProblems, getRetryableProblemIds } from './lib/problemSelector';
import { analyzeSolution, generateProfile } from './lib/claude';
import { EloRatingSystem, loadEloSystem, saveEloSystem } from './lib/elo';
import { problems } from './data/problems';
import ApiKeySetup from './components/ApiKeySetup';
import ClassifyPhase from './components/ClassifyPhase';
import SolvePhase from './components/SolvePhase';
import DebriefPhase from './components/DebriefPhase';
import DiagnosisPhase from './components/DiagnosisPhase';
import Dashboard from './components/Dashboard';
import RetryPicker from './components/RetryPicker';
import SessionLog from './components/SessionLog';
import SettingsModal from './components/SettingsModal';
import Library from './components/Library';
import LibrarySolve from './components/LibrarySolve';
import type { LibraryProblem } from './data/libraryProblems';

function generateId(): string {
  return `session-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function inSessionCheck(phase: AppPhase): boolean {
  return phase !== 'DASHBOARD' && phase !== 'SESSION_START' && phase !== 'RETRY_PICKER' && phase !== 'LIBRARY' && phase !== 'LIBRARY_SOLVE';
}

export default function App() {
  const [hasApiKey, setHasApiKey] = useState(() => checkHasApiKey());
  const [showLanding, setShowLanding] = useState(() => !checkHasApiKey() && getSessions().length === 0);
  const [phase, setPhase] = useState<AppPhase>('DASHBOARD');
  const [session, setSession] = useState<Session | null>(null);
  const [currentProblem, setCurrentProblem] = useState<Problem | null>(null);
  const [problemIndex, setProblemIndex] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  const [sessionTarget, setSessionTarget] = useState<number | null>(null);
  const [sessionMode, setSessionMode] = useState<'normal' | 'drill' | 'retry'>('normal');
  const [problemQueue, setProblemQueue] = useState<Problem[]>([]);
  const [retryInfo, setRetryInfo] = useState<{ date: string; failureMode: string } | null>(null);

  // Library state
  const [libraryProblem, setLibraryProblem] = useState<{ problem: LibraryProblem; isCurated: boolean } | null>(null);

  // Advanced Elo system — persisted to localStorage
  const [eloSystem] = useState<EloRatingSystem>(() => loadEloSystem(problems));
  const [lastDelta, setLastDelta] = useState<number | null>(null);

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

  // Scratch notes carried across phases
  const [scratchNotes, setScratchNotes] = useState('');
  const scratchFirstEdit = useRef<number>(0);
  const scratchLastEdit = useRef<number>(0);

  const handleScratchNotesChange = useCallback((text: string) => {
    const now = Date.now();
    if (!scratchFirstEdit.current) scratchFirstEdit.current = now;
    scratchLastEdit.current = now;
    setScratchNotes(text);
  }, []);

  // Diagnosis state
  const [diagnosis, setDiagnosis] = useState<DiagnosisResult | null>(null);
  const [diagnosisLoading, setDiagnosisLoading] = useState(false);
  const [diagnosisError, setDiagnosisError] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [lastDebriefData, setLastDebriefData] = useState<{
    result: 'solved' | 'partial' | 'stuck' | 'timed_out' | 'skipped';
    stuckAt: StuckReason[];
    leetcodeResult: LeetCodeResult;
    notes: string;
  } | null>(null);

  // Start a new session — show the "how many problems?" prompt first
  const handleStartSession = useCallback(() => {
    setSessionMode('normal');
    setPhase('SESSION_START');
  }, []);

  const resetProblemState = () => {
    setClassifyData(null);
    setSolveData(null);
    setScratchNotes('');
    scratchFirstEdit.current = 0;
    scratchLastEdit.current = 0;
    setDiagnosis(null);
    setDiagnosisError(null);
    setProfileError(null);
    setTutorData({ tutorMessages: 0, tutorTranscript: [] });
    setRetryInfo(null);
  };

  const startSessionWith = (queue: Problem[], mode: 'normal' | 'drill' | 'retry') => {
    const newSession: Session = {
      sessionId: generateId(),
      date: new Date().toISOString().split('T')[0],
      problems: [],
    };
    setSession(newSession);
    setSessionMode(mode);
    setSessionTarget(queue.length);
    setProblemQueue(queue.slice(1));
    setCurrentProblem(queue[0]);
    setProblemIndex(1);
    resetProblemState();
    setPhase('CLASSIFY');
  };

  // Actually begin solving after user picks a target
  const handleBeginSession = useCallback((target: number) => {
    setSessionTarget(target);
    setSessionMode('normal');
    const newSession: Session = {
      sessionId: generateId(),
      date: new Date().toISOString().split('T')[0],
      problems: [],
    };
    setSession(newSession);
    setProblemIndex(0);

    const recentSessions = getRecentSessions(2);
    const historical = getAllAttempts();
    const comfortRange = eloSystem.getRecommendedRange().comfortable;
    const problem = selectNextProblem(problems, [], recentSessions, historical, { min: comfortRange.min, max: comfortRange.max });
    setCurrentProblem(problem);
    setProblemIndex(1);
    resetProblemState();
    setProblemQueue([]);
    setPhase('CLASSIFY');
  }, []);

  // Drill weaknesses — auto-select weak-pattern problems
  const handleDrillWeaknesses = useCallback(() => {
    const historical = getAllAttempts();
    const queue = selectWeaknessProblems(problems, historical, 5);
    startSessionWith(queue, 'drill');
  }, []);

  // Retry failures — show the picker
  const handleRetryFailures = useCallback(() => {
    setPhase('RETRY_PICKER');
  }, []);

  // After user picks problems in RetryPicker
  const handleRetrySelect = useCallback((problemIds: string[]) => {
    const historical = getAllAttempts();
    const allSessions = getSessions();
    const queue = problemIds
      .map(id => problems.find(p => p.id === id))
      .filter((p): p is Problem => p !== undefined);

    if (queue.length === 0) {
      setPhase('DASHBOARD');
      return;
    }

    // Find previous attempt info for the first problem
    const firstId = queue[0].id;
    const prevAttempt = historical.filter(a => a.problemId === firstId).pop();
    const prevSession = allSessions.find(s => s.problems.some(p => p.problemId === firstId));

    setRetryInfo(prevAttempt ? {
      date: prevSession?.date || 'unknown',
      failureMode: prevAttempt.failureMode,
    } : null);

    startSessionWith(queue, 'retry');
  }, []);

  // Pick next problem within current session
  const startNextProblem = useCallback(() => {
    if (!session) return;
    // If we've hit the target, end the session
    if (sessionTarget && session.problems.length >= sessionTarget) {
      saveSession(session);
      saveEloSystem(eloSystem);
      setSession(null);
      setSessionTarget(null);
      setSessionMode('normal');
      setProblemQueue([]);
      setRetryInfo(null);
      setLastDelta(null);
      setPhase('DASHBOARD');
      return;
    }

    let problem: Problem;
    if (problemQueue.length > 0) {
      // Use queued problems (drill/retry mode)
      problem = problemQueue[0];
      setProblemQueue(prev => prev.slice(1));

      // For retry mode, look up previous attempt info
      if (sessionMode === 'retry') {
        const historical = getAllAttempts();
        const allSessions = getSessions();
        const prevAttempt = historical.filter(a => a.problemId === problem.id).pop();
        const prevSession = allSessions.find(s => s.problems.some(p => p.problemId === problem.id));
        setRetryInfo(prevAttempt ? {
          date: prevSession?.date || 'unknown',
          failureMode: prevAttempt.failureMode,
        } : null);
      } else {
        setRetryInfo(null);
      }
    } else {
      // Normal mode: select via algorithm
      const recentSessions = getRecentSessions(2);
      const historical = getAllAttempts();
      const comfortRange = eloSystem.getRecommendedRange().comfortable;
      problem = selectNextProblem(problems, session.problems, recentSessions, historical, { min: comfortRange.min, max: comfortRange.max });
      setRetryInfo(null);
    }

    setCurrentProblem(problem);
    setProblemIndex(prev => prev + 1);
    resetProblemState();
    setPhase('CLASSIFY');
  }, [session, sessionTarget, problemQueue, sessionMode]);

  // Global Esc handler — close settings if open
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && showSettings) {
        setShowSettings(false);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [showSettings]);

  const buildScratchMetrics = () => {
    if (!scratchNotes) return undefined;
    return computeScratchpadMetrics(scratchNotes, scratchFirstEdit.current, scratchLastEdit.current);
  };

  const handleClassifySubmit = (data: typeof classifyData & { scratchNotes?: string }) => {
    setClassifyData(data);
    if (data?.scratchNotes !== undefined) handleScratchNotesChange(data.scratchNotes);
    setPhase('SOLVE');
  };

  // Tutor data from SolvePhase
  const [tutorData, setTutorData] = useState<{ tutorMessages: number; tutorTranscript: import('./types').TutorMessage[] }>({ tutorMessages: 0, tutorTranscript: [] });

  const handleSolveComplete = (data: NonNullable<typeof solveData> & { scratchNotes?: string; tutorMessages?: number; tutorTranscript?: import('./types').TutorMessage[] }) => {
    setSolveData(data);
    setTutorData({ tutorMessages: data.tutorMessages ?? 0, tutorTranscript: data.tutorTranscript ?? [] });
    if (data.scratchNotes !== undefined) handleScratchNotesChange(data.scratchNotes);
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
        scratchNotes,
        scratchpadMetrics: buildScratchMetrics(),
        failureMode: 'RECOGNITION',
        aiDiagnosis: null,
        tutorMessages: data.tutorMessages ?? 0,
        tutorTranscript: data.tutorTranscript ?? [],
      };
      const updated = { ...session!, problems: [...session!.problems, attempt] };
      setSession(updated);
      saveSession(updated);
      startNextProblem();
    } else {
      setPhase('DEBRIEF');
    }
  };

  const runDiagnosis = async (data: {
    result: 'solved' | 'partial' | 'stuck' | 'timed_out' | 'skipped';
    stuckAt: StuckReason[];
    leetcodeResult: LeetCodeResult;
    notes: string;
  }, isRetry = false) => {
    setPhase('DIAGNOSIS');
    setDiagnosisLoading(true);
    setDiagnosisError(null);

    const metrics = buildScratchMetrics();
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
      scratchNotes,
      scratchpadMetrics: metrics,
      tutorMessages: tutorData.tutorMessages,
      tutorTranscript: tutorData.tutorTranscript,
    };

    // Gather full history: all past attempts + current session's completed attempts
    const pastAttempts = getAllAttempts();
    const sessionAttempts = session?.problems || [];
    const fullHistory = deduplicateAttempts(pastAttempts, sessionAttempts);

    try {
      const result = await analyzeSolution(currentProblem!, attemptData, fullHistory);
      setDiagnosis(result);

      const attempt: ProblemAttempt = {
        ...attemptData,
        failureMode: result.failureMode,
        aiDiagnosis: result,
      };
      // On retry, replace the last attempt (saved without diagnosis); on first try, append
      const existingProblems = isRetry
        ? session!.problems.slice(0, -1)
        : session!.problems;
      const updated = { ...session!, problems: [...existingProblems, attempt] };
      setSession(updated);
      saveSession(updated);

      // Track free trial usage
      if (!hasApiKey) {
        incrementFreeTrial();
      }

      // Process elo rating
      const eloEntry = eloSystem.processAttempt(attempt, currentProblem?.elo ?? null);
      if (!('error' in eloEntry)) {
        setLastDelta(eloEntry.delta);
        saveEloSystem(eloSystem);
      }

      // Generate profile every 3rd problem — pass latest diagnosis to avoid redundant analysis
      const allNow = deduplicateAttempts(getAllAttempts(), []);
      if (allNow.length >= 3 && allNow.length % 3 === 0) {
        triggerProfileGeneration(allNow, result, setProfileError);
      }
    } catch (err) {
      setDiagnosisError(err instanceof Error ? err.message : 'Unknown error');

      // Save the attempt without diagnosis (only on first try, not retry)
      if (!isRetry) {
        const attempt: ProblemAttempt = {
          ...attemptData,
          failureMode: inferFailureMode(data.result, data.stuckAt),
          aiDiagnosis: null,
        };
        const updated = { ...session!, problems: [...session!.problems, attempt] };
        setSession(updated);
        saveSession(updated);
      }
    } finally {
      setDiagnosisLoading(false);
    }
  };

  const handleDebriefSubmit = (data: {
    result: 'solved' | 'partial' | 'stuck' | 'timed_out' | 'skipped';
    stuckAt: StuckReason[];
    leetcodeResult: LeetCodeResult;
    notes: string;
  }) => {
    setLastDebriefData(data);
    runDiagnosis(data);
  };

  const handleRetryDiagnosis = () => {
    if (lastDebriefData) {
      runDiagnosis(lastDebriefData, true);
    }
  };

  const handleEndSession = () => {
    if (session) {
      saveSession(session);
      saveEloSystem(eloSystem);
    }
    setSession(null);
    setSessionTarget(null);
    setSessionMode('normal');
    setProblemQueue([]);
    setRetryInfo(null);
    setLastDelta(null);
    setPhase('DASHBOARD');
  };

  // Landing page — show when no API key AND no prior sessions
  if (showLanding) {
    return (
      <ApiKeySetup
        onComplete={() => { setHasApiKey(true); setShowLanding(false); }}
        onFreeTrial={() => { setShowLanding(false); handleStartSession(); }}
      />
    );
  }

  // After free trial exhausted with no API key, prompt for key
  if (!hasApiKey && isFreeTrialExhausted() && !inSessionCheck(phase)) {
    return (
      <ApiKeySetup
        onComplete={() => { setHasApiKey(true); }}
        onFreeTrial={() => {}} // disabled — exhausted
      />
    );
  }

  // Compute whether drill/retry buttons should show
  const allHistorical = getAllAttempts();
  const hasWeaknesses = allHistorical.length >= 4; // Need some history for meaningful weakness detection
  const hasFailures = getRetryableProblemIds(allHistorical).length > 0;

  const inSession = inSessionCheck(phase);
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform);

  return (
    <div className="h-screen flex flex-col bg-bg">
      {/* Header */}
      <header className="flex items-center justify-between px-5 h-12 border-b border-border bg-surface shrink-0">
        <div className="flex items-center gap-4">
          <button onClick={() => { if (!inSession) setPhase('DASHBOARD'); }} className="text-[16px] font-semibold tracking-[0.05em] text-accent cursor-pointer hover:brightness-110 transition-all duration-150">RECURSE</button>
          {!inSession && (
            <div className="flex items-center gap-1 bg-white/[0.03] rounded-md p-0.5">
              <button
                onClick={() => setPhase('DASHBOARD')}
                className={`text-[11px] font-medium px-3 py-1 rounded cursor-pointer transition-all duration-150 ${
                  phase !== 'LIBRARY' && phase !== 'LIBRARY_SOLVE' ? 'bg-white/[0.06] text-text-primary' : 'text-text-muted hover:text-text-secondary'
                }`}
              >
                Train
              </button>
              <button
                onClick={() => setPhase('LIBRARY')}
                className={`text-[11px] font-medium px-3 py-1 rounded cursor-pointer transition-all duration-150 ${
                  phase === 'LIBRARY' || phase === 'LIBRARY_SOLVE' ? 'bg-white/[0.06] text-text-primary' : 'text-text-muted hover:text-text-secondary'
                }`}
              >
                Library
              </button>
            </div>
          )}
          {inSession && session && (
            <span className="text-xs text-text-muted">
              {session.date}
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          {inSession && session && (
            <div className="flex items-center gap-2 text-xs text-text-secondary">
              {sessionMode === 'drill' && <span className="text-[11px] font-medium bg-warning/10 text-warning rounded-full px-2.5 py-0.5">DRILL</span>}
              {sessionMode === 'retry' && <span className="text-[11px] font-medium bg-failure/10 text-failure rounded-full px-2.5 py-0.5">RETRY</span>}
              <span>Problem {problemIndex}{sessionTarget ? ` / ${sessionTarget}` : ''}</span>
            </div>
          )}
          {inSession && (
            <button
              onClick={handleEndSession}
              className="rounded-md border border-white/10 text-text-secondary text-xs font-medium px-3 py-1.5 transition-all duration-150 hover:bg-white/5 hover:text-text-primary cursor-pointer"
            >
              End Session
            </button>
          )}
          <button
            onClick={() => setShowSettings(true)}
            className="text-text-muted hover:text-text-secondary transition-colors duration-150 cursor-pointer p-1.5 rounded-md hover:bg-white/5"
            title="Settings"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
          </button>
        </div>
      </header>

      {/* Settings modal */}
      {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}

      {/* Main content */}
      <main className="flex-1 min-h-0">
        {phase === 'DASHBOARD' && (
          <Dashboard
            onStartSession={handleStartSession}
            onDrillWeaknesses={handleDrillWeaknesses}
            onRetryFailures={handleRetryFailures}
            hasWeaknesses={hasWeaknesses}
            hasFailures={hasFailures}
            eloSystem={eloSystem}
          />
        )}
        {phase === 'LIBRARY' && (
          <Library
            onSolve={(problem, isCurated) => {
              setLibraryProblem({ problem, isCurated });
              setPhase('LIBRARY_SOLVE');
            }}
            onBack={() => setPhase('DASHBOARD')}
            onStartSession={handleStartSession}
          />
        )}
        {phase === 'LIBRARY_SOLVE' && libraryProblem && (
          <LibrarySolve
            problem={libraryProblem.problem}
            isCurated={libraryProblem.isCurated}
            onBack={() => setPhase('LIBRARY')}
            onStartSession={handleStartSession}
          />
        )}
        {phase === 'SESSION_START' && (
          <SessionStartPrompt onSelect={handleBeginSession} onCancel={() => setPhase('DASHBOARD')} />
        )}
        {phase === 'RETRY_PICKER' && (
          <RetryPicker
            failures={getRetryableProblemIds(allHistorical)}
            onSelect={handleRetrySelect}
            onCancel={() => setPhase('DASHBOARD')}
          />
        )}
        {phase === 'CLASSIFY' && currentProblem && (
          <ClassifyPhase problem={currentProblem} onSubmit={handleClassifySubmit} scratchNotes={scratchNotes} onNotesChange={handleScratchNotesChange} retryInfo={retryInfo} />
        )}
        {phase === 'SOLVE' && currentProblem && (
          <SolvePhase problem={currentProblem} onComplete={handleSolveComplete} initialNotes={scratchNotes} />
        )}
        {phase === 'DEBRIEF' && solveData && (
          <DebriefPhase result={solveData.result} onSubmit={handleDebriefSubmit} />
        )}
        {phase === 'DIAGNOSIS' && (
          <>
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
              userCode={solveData?.code}
              loading={diagnosisLoading}
              error={diagnosisError}
              onNext={startNextProblem}
              onEndSession={handleEndSession}
              onRetry={handleRetryDiagnosis}
              problemElo={currentProblem?.elo}
              ratingDelta={lastDelta}
              currentAttempt={session?.problems.at(-1) ?? null}
            />
            {profileError && (
              <div className="fixed bottom-16 left-1/2 -translate-x-1/2 bg-warning/10 border border-warning/30 text-warning text-xs px-4 py-2 rounded-md z-50">
                Profile update failed: {profileError}
                <button onClick={() => setProfileError(null)} className="ml-3 underline cursor-pointer">dismiss</button>
              </div>
            )}
          </>
        )}
      </main>

      {/* Keyboard hint */}
      {inSession && (
        <div className="fixed bottom-3 right-4 text-[11px] text-text-muted pointer-events-none select-none z-40">
          <span className="inline-flex items-center gap-1.5">
            <kbd className="px-1.5 py-0.5 rounded border border-white/10 bg-white/[0.03] text-[10px] font-mono">{isMac ? '\u2318' : 'Ctrl'}{'\u23ce'}</kbd>
            <span>Submit</span>
            {phase === 'SOLVE' && (
              <>
                <span className="text-white/10 mx-1">|</span>
                <kbd className="px-1.5 py-0.5 rounded border border-white/10 bg-white/[0.03] text-[10px] font-mono">Esc</kbd>
                <span>Toggle Problem</span>
              </>
            )}
          </span>
        </div>
      )}

      {/* Footer — only show session log during active session */}
      {inSession && session && (
        <div className="shrink-0">
          <SessionLog attempts={session.problems} />
        </div>
      )}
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

/** Merge stored attempts with current session, avoiding duplicates */
function deduplicateAttempts(stored: ProblemAttempt[], sessionAttempts: ProblemAttempt[]): ProblemAttempt[] {
  const seen = new Set(stored.map(a => `${a.problemId}-${a.timeSpent}`));
  const merged = [...stored];
  for (const a of sessionAttempts) {
    const key = `${a.problemId}-${a.timeSpent}`;
    if (!seen.has(key)) {
      merged.push(a);
      seen.add(key);
    }
  }
  return merged;
}

/** Profile generation — don't block the UI, but report errors via callback */
function triggerProfileGeneration(
  allAttempts: ProblemAttempt[],
  latestDiagnosis?: DiagnosisResult,
  onError?: (msg: string) => void,
): void {
  generateProfile(allAttempts, latestDiagnosis)
    .then(profile => {
      saveDiagnosticProfile(profile);
    })
    .catch(err => {
      console.error('Profile generation failed:', err);
      onError?.(err instanceof Error ? err.message : 'Profile generation failed');
    });
}

function SessionStartPrompt({ onSelect, onCancel }: { onSelect: (n: number) => void; onCancel: () => void }) {
  const [custom, setCustom] = useState('');
  const [showCustom, setShowCustom] = useState(false);

  return (
    <div className="h-full flex items-center justify-center animate-fade-in">
      <div className="text-center max-w-sm">
        <h2 className="text-2xl font-semibold tracking-tight text-text-primary mb-2">How many problems?</h2>
        <p className="text-sm text-text-secondary mb-8">Choose your session length</p>
        <div className="flex gap-3 justify-center mb-6">
          {[3, 5, 10].map(n => (
            <button
              key={n}
              onClick={() => onSelect(n)}
              className="w-16 h-16 rounded-lg border border-white/10 text-text-primary font-semibold text-xl cursor-pointer transition-all duration-150 hover:border-accent hover:text-accent hover:bg-accent/5"
            >
              {n}
            </button>
          ))}
          <button
            onClick={() => setShowCustom(true)}
            className="w-16 h-16 rounded-lg border border-white/10 text-text-muted text-sm cursor-pointer transition-all duration-150 hover:border-accent hover:text-accent hover:bg-accent/5"
          >
            Custom
          </button>
        </div>
        {showCustom && (
          <div className="flex gap-2 justify-center mb-6">
            <input
              type="number"
              min={1}
              max={50}
              value={custom}
              onChange={e => setCustom(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && Number(custom) > 0) onSelect(Number(custom));
              }}
              placeholder="e.g. 7"
              className="w-20 px-3 py-2.5 rounded-md bg-white/[0.03] border border-white/10 text-text-primary font-mono text-sm text-center focus:border-accent focus:outline-none transition-colors duration-150"
              autoFocus
            />
            <button
              onClick={() => { if (Number(custom) > 0) onSelect(Number(custom)); }}
              disabled={!custom || Number(custom) <= 0}
              className="rounded-md bg-accent text-white font-medium text-sm px-5 py-2.5 cursor-pointer transition-all duration-150 hover:brightness-110 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              Go
            </button>
          </div>
        )}
        <button
          onClick={onCancel}
          className="text-sm text-text-muted hover:text-text-secondary cursor-pointer transition-colors duration-150"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
