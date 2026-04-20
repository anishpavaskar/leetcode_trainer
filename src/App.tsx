import { useState, useCallback, useEffect, useRef } from 'react';
import type {
  AppPhase,
  AttemptTelemetryEventType,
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
import { hasApiKey as checkHasApiKey, saveSession, getRecentSessions, getAllAttempts, saveDiagnosticProfile, getSessions, incrementFreeTrial, isFreeTrialExhausted, markPlanProblemCompleted } from './lib/storage';
import { selectNextProblem } from './lib/problemSelector';
import { analyzeSolution, generateProfile } from './lib/claude';
import { EloRatingSystem, loadEloSystem, saveEloSystem } from './lib/elo';
import { inferPatternFromTags } from './lib/patternInference';
import { recordTelemetryEvent } from './lib/telemetry';
import { getTutorDependency } from './lib/tutorDependency';
import { problems } from './data/problems';
import { supabase, isSupabaseConfigured } from './lib/supabaseClient';
import { syncToCloud, syncFromCloud, type SyncStatus } from './lib/cloudSync';
import ApiKeySetup from './components/ApiKeySetup';
import AuthModal from './components/AuthModal';
import ClassifyPhase from './components/ClassifyPhase';
import SolvePhase from './components/SolvePhase';
import DebriefPhase from './components/DebriefPhase';
import DiagnosisPhase from './components/DiagnosisPhase';
import Dashboard from './components/Dashboard';
import SessionLog from './components/SessionLog';
import SettingsModal from './components/SettingsModal';
import LibrarySolve from './components/LibrarySolve';
import PracticeTab from './components/PracticeTab';
import DrillTab from './components/DrillTab';
import RandomTab from './components/RandomTab';
import type { LibraryProblem } from './data/libraryProblems';
import type { User } from '@supabase/supabase-js';

function generateId(prefix = 'session'): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function inSessionCheck(phase: AppPhase): boolean {
  return phase !== 'DASHBOARD' && phase !== 'PRACTICE' && phase !== 'DRILL' && phase !== 'RANDOM' && phase !== 'LIBRARY_SOLVE';
}

export default function App() {
  const [hasApiKey, setHasApiKey] = useState(() => checkHasApiKey());
  const [showLanding, setShowLanding] = useState(() => !checkHasApiKey() && getSessions().length === 0);
  const [phase, setPhase] = useState<AppPhase>('DASHBOARD');
  const [session, setSession] = useState<Session | null>(null);
  const [currentProblem, setCurrentProblem] = useState<Problem | null>(null);
  const [currentAttemptId, setCurrentAttemptId] = useState<string | null>(null);
  const [problemIndex, setProblemIndex] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  const [sessionTarget, setSessionTarget] = useState<number | null>(null);
  const [sessionMode, setSessionMode] = useState<'normal' | 'drill' | 'retry'>('normal');
  const [problemQueue, setProblemQueue] = useState<Problem[]>([]);
  const [retryInfo, setRetryInfo] = useState<{ date: string; failureMode: string } | null>(null);

  // Plan session context — set when session is started from a study plan
  const [planContext, setPlanContext] = useState<{ planId: string; planName: string } | null>(null);

  // Auth state
  const [user, setUser] = useState<User | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [showMigrationPrompt, setShowMigrationPrompt] = useState(false);

  // Listen for auth state changes
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data: { session: authSession } }) => {
      const authUser = authSession?.user ?? null;
      setUser(authUser);
      if (authUser) handleAuthComplete(authUser);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, authSession) => {
      const authUser = authSession?.user ?? null;
      setUser(authUser);
      if (authUser) handleAuthComplete(authUser);
    });
    return () => subscription.unsubscribe();
  }, []);

  const handleAuthComplete = async (authUser: User) => {
    // Check if local data exists that should be migrated
    const localSessions = getSessions();
    if (localSessions.length > 0) {
      // Check if user already has cloud data
      try {
        setSyncStatus('syncing');
        const result = await syncFromCloud(authUser.id);
        if (result.sessions === 0 && localSessions.length > 0) {
          // User has no cloud data but has local data — offer migration
          setShowMigrationPrompt(true);
        }
        setSyncStatus('synced');
      } catch {
        setSyncStatus('error');
      }
    } else {
      // No local data, pull from cloud
      try {
        setSyncStatus('syncing');
        await syncFromCloud(authUser.id);
        setSyncStatus('synced');
      } catch {
        setSyncStatus('error');
      }
    }
  };

  const handleMigrateToCloud = async () => {
    if (!user) return;
    try {
      setSyncStatus('syncing');
      await syncToCloud(user.id);
      setSyncStatus('synced');
    } catch {
      setSyncStatus('error');
    }
    setShowMigrationPrompt(false);
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setUser(null);
    setSyncStatus('idle');
  };

  /** Fire-and-forget cloud push after data changes */
  const pushToCloudIfLoggedIn = useCallback(() => {
    if (!user) return;
    setSyncStatus('syncing');
    syncToCloud(user.id)
      .then(() => setSyncStatus('synced'))
      .catch(() => setSyncStatus('error'));
  }, [user]);

  // Library state
  const [libraryProblem, setLibraryProblem] = useState<LibraryProblem | null>(null);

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
    runCount: number;
    hadRun: boolean;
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

  const beginAttempt = useCallback((
    problem: Problem,
    targetSession: Session,
    mode: 'normal' | 'drill' | 'retry',
    context?: Record<string, unknown>,
  ) => {
    const attemptId = generateId('attempt');
    setCurrentAttemptId(attemptId);
    recordTelemetryEvent({
      eventType: 'attempt_started',
      attemptId,
      sessionId: targetSession.sessionId,
      problemId: problem.id,
      problemLcNumber: problem.lcNumber,
      sessionMode: mode,
      phase: 'CLASSIFY',
      payload: {
        problemTitle: problem.title,
        difficulty: problem.difficulty,
        pattern: problem.pattern,
        elo: problem.elo ?? null,
        ...context,
      },
    });
  }, []);

  const emitTelemetry = useCallback((
    eventType: AttemptTelemetryEventType,
    payload: Record<string, unknown> = {},
  ) => {
    if (!currentAttemptId || !session || !currentProblem) return;
    recordTelemetryEvent({
      eventType,
      attemptId: currentAttemptId,
      sessionId: session.sessionId,
      problemId: currentProblem.id,
      problemLcNumber: currentProblem.lcNumber,
      sessionMode,
      phase,
      payload,
    });
  }, [currentAttemptId, currentProblem, phase, session, sessionMode]);

  const startSessionWith = (queue: Problem[], mode: 'normal' | 'drill' | 'retry', plan?: { planId: string; planName: string }) => {
    const newSession: Session = {
      sessionId: generateId('session'),
      date: new Date().toISOString().split('T')[0],
      problems: [],
    };
    setSession(newSession);
    setSessionMode(mode);
    setSessionTarget(queue.length);
    setProblemQueue(queue.slice(1));
    setCurrentProblem(queue[0]);
    setProblemIndex(1);
    setPlanContext(plan ?? null);
    resetProblemState();
    beginAttempt(queue[0], newSession, mode, {
      planId: plan?.planId ?? null,
      planName: plan?.planName ?? null,
    });
    setPhase('CLASSIFY');
  };


  // Pick next problem within current session
  const startNextProblem = useCallback(() => {
    if (!session) return;
    // If we've hit the target, end the session
    if (sessionTarget && session.problems.length >= sessionTarget) {
      saveSession(session);
      saveEloSystem(eloSystem);
      setSession(null);
      setCurrentAttemptId(null);
      setSessionTarget(null);
      setSessionMode('normal');
      setProblemQueue([]);
      setRetryInfo(null);
      setLastDelta(null);
      setPlanContext(null);
      setPhase('DASHBOARD');
      return;
    }

    let problem: Problem;
    let nextRetryInfo: { date: string; failureMode: string } | null = null;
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
        nextRetryInfo = prevAttempt ? {
          date: prevSession?.date || 'unknown',
          failureMode: prevAttempt.failureMode,
        } : null;
      } else {
        nextRetryInfo = null;
      }
    } else {
      // Normal mode: select via algorithm
      const recentSessions = getRecentSessions(2);
      const historical = getAllAttempts();
      const comfortRange = eloSystem.getRecommendedRange().comfortable;
      problem = selectNextProblem(problems, session.problems, recentSessions, historical, { min: comfortRange.min, max: comfortRange.max });
      nextRetryInfo = null;
    }

    setRetryInfo(nextRetryInfo);
    setCurrentProblem(problem);
    beginAttempt(problem, session, sessionMode, {
      retryDate: nextRetryInfo?.date ?? null,
      retryFailureMode: nextRetryInfo?.failureMode ?? null,
    });
    setProblemIndex(prev => prev + 1);
    resetProblemState();
    setPhase('CLASSIFY');
  }, [beginAttempt, eloSystem, problemQueue, session, sessionMode, sessionTarget]);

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
    emitTelemetry('classify_submitted', {
      selectedPattern: data?.userPattern ?? null,
      expectedTimeComplexity: data?.expectedTimeComplexity ?? null,
      expectedSpaceComplexity: data?.expectedSpaceComplexity ?? null,
      approachLength: data?.userApproach?.trim().length ?? 0,
      scratchNotesLength: data?.scratchNotes?.length ?? scratchNotes.length,
    });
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
      emitTelemetry('attempt_completed', {
        result: 'skipped',
        timeSpent: data.timeSpent,
        runCount: data.runCount,
        hadRun: data.hadRun,
        tutorMessages: data.tutorMessages ?? 0,
        leetcodeResult: "Didn't Submit",
        stuckAt: [],
      });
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
        tutorDependency: getTutorDependency(data.tutorMessages ?? 0, 'skipped'),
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

      const sd = result.structuredDiagnosis;
      const attempt: ProblemAttempt = {
        ...attemptData,
        failureMode: result.failureMode,
        aiDiagnosis: result,
        tutorDependency: getTutorDependency(attemptData.tutorMessages, attemptData.result),
        // Structured diagnosis fields (v2)
        ...(sd && {
          patternOutcome: sd.pattern_outcome,
          implementationCategory: sd.implementation_category,
          implementationSpecificError: sd.implementation_specific_error,
          diagnosisEvidence: sd.evidence,
          diagnosisConfidence: sd.confidence,
          patternChangedDuringAttempt: sd.pattern_changed_during_attempt,
          recoverySource: sd.recovery_source,
        }),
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

      // Mark plan problem completed if this is a study plan session
      if (planContext && currentProblem) {
        const lcNum = currentProblem.lcNumber;
        if (lcNum) markPlanProblemCompleted(planContext.planId, lcNum);
      }

      // Sync to cloud after diagnosis
      pushToCloudIfLoggedIn();
    } catch (err) {
      setDiagnosisError(err instanceof Error ? err.message : 'Unknown error');

      // Save the attempt without diagnosis (only on first try, not retry)
      if (!isRetry) {
        const attempt: ProblemAttempt = {
          ...attemptData,
          failureMode: inferFailureMode(data.result, data.stuckAt),
          aiDiagnosis: null,
          tutorDependency: getTutorDependency(attemptData.tutorMessages, data.result),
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
    emitTelemetry('attempt_completed', {
      result: data.result,
      stuckAt: data.stuckAt,
      leetcodeResult: data.leetcodeResult,
      timeSpent: solveData?.timeSpent ?? 0,
      runCount: solveData?.runCount ?? 0,
      hadRun: solveData?.hadRun ?? false,
      tutorMessages: tutorData.tutorMessages,
    });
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
    setCurrentAttemptId(null);
    setSessionTarget(null);
    setSessionMode('normal');
    setProblemQueue([]);
    setRetryInfo(null);
    setLastDelta(null);
    setPlanContext(null);
    setPhase('DASHBOARD');
    pushToCloudIfLoggedIn();
  };

  // Landing page — show when no API key AND no prior sessions
  if (showLanding) {
    return (
      <ApiKeySetup
        onComplete={() => { setHasApiKey(true); setShowLanding(false); }}
        onFreeTrial={() => { setShowLanding(false); setPhase('PRACTICE'); }}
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

  const inSession = inSessionCheck(phase);
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform);

  return (
    <div className="h-screen flex flex-col bg-bg">
      {/* Header */}
      <header className="flex items-center justify-between px-6 h-14 border-b border-border shrink-0 bg-bg/80 backdrop-blur-sm" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }}>
        {/* Left: Logo */}
        <button onClick={() => { if (!inSession) setPhase('DASHBOARD'); }} className="text-[16px] font-bold tracking-[0.08em] text-accent cursor-pointer hover:text-accent-hover transition-all duration-150" style={{ fontFamily: 'var(--font-display)' }}>RECURSE</button>

        {/* Center: Navigation tabs (only when not in session) */}
        {!inSession ? (
          <nav className="flex items-center gap-8">
            {([
              ['DASHBOARD', 'Profile'],
              ['PRACTICE', 'Practice'],
              ['DRILL', 'Drill'],
              ['RANDOM', 'Random'],
            ] as const).map(([target, label]) => {
              const isActive =
                target === 'DASHBOARD' ? phase === 'DASHBOARD' :
                target === 'PRACTICE' ? phase === 'PRACTICE' || phase === 'LIBRARY_SOLVE' :
                phase === target;
              return (
                <button
                  key={target}
                  onClick={() => setPhase(target as AppPhase)}
                  className={`relative text-[14px] font-medium cursor-pointer transition-all duration-150 rounded-md px-3 py-1 ${
                    isActive ? 'text-accent bg-accent/[0.08]' : 'text-text-secondary hover:text-text-primary hover:bg-white/[0.03]'
                  }`}
                >
                  {label}
                  {isActive && <span className="absolute bottom-[-12px] left-2 right-2 h-[2.5px] bg-accent rounded-full" />}
                </button>
              );
            })}
          </nav>
        ) : (
          <div className="flex items-center gap-3 text-xs text-text-secondary">
            {session && <span className="text-text-muted">{session.date}</span>}
            {sessionMode === 'drill' && <span className="text-[11px] font-medium bg-warning/10 text-warning rounded-full px-2.5 py-0.5">DRILL</span>}
            {planContext && <span className="text-[11px] font-medium bg-accent/10 text-accent rounded-full px-2.5 py-0.5">{planContext.planName}</span>}
            {session && <span>Problem {problemIndex}{sessionTarget ? ` / ${sessionTarget}` : ''}</span>}
          </div>
        )}

        {/* Right: Auth + Session controls + Settings */}
        <div className="flex items-center gap-2">
          {/* Sync indicator */}
          {user && syncStatus !== 'idle' && (
            <span className={`text-[10px] tabular-nums ${
              syncStatus === 'syncing' ? 'text-text-muted animate-pulse' :
              syncStatus === 'synced' ? 'text-success' : 'text-failure'
            }`}>
              {syncStatus === 'syncing' ? 'Syncing...' : syncStatus === 'synced' ? 'Synced' : 'Sync error'}
            </span>
          )}
          {/* Auth button */}
          {isSupabaseConfigured() && (
            user ? (
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-text-muted truncate max-w-[120px]">{user.email}</span>
                <button
                  onClick={handleSignOut}
                  className="text-[10px] text-text-muted hover:text-text-secondary cursor-pointer transition-colors"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowAuthModal(true)}
                className="text-[11px] font-medium text-accent hover:underline cursor-pointer transition-colors"
              >
                Sign in
              </button>
            )
          )}
          <span className="w-px h-4 bg-white/10" />
          {inSession && (
            <button
              onClick={handleEndSession}
              className="rounded-md border border-white/10 text-text-secondary text-xs font-medium px-4 py-2 transition-all duration-150 hover:bg-white/5 hover:text-text-primary cursor-pointer"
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

      {/* Auth modal */}
      {showAuthModal && (
        <AuthModal
          onClose={() => setShowAuthModal(false)}
          onAuth={() => { setShowAuthModal(false); }}
        />
      )}

      {/* Migration prompt */}
      {showMigrationPrompt && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-surface border border-accent/30 rounded-lg shadow-xl px-5 py-3 z-50 flex items-center gap-4 animate-fade-in">
          <p className="text-sm text-text-primary">We found existing data on this device. Upload to your account?</p>
          <button
            onClick={handleMigrateToCloud}
            className="rounded-md bg-accent text-white font-medium text-xs px-4 py-1.5 cursor-pointer hover:brightness-110 transition-all shrink-0"
          >
            Upload
          </button>
          <button
            onClick={() => setShowMigrationPrompt(false)}
            className="text-xs text-text-muted hover:text-text-secondary cursor-pointer transition-colors shrink-0"
          >
            Skip
          </button>
        </div>
      )}

      {/* Settings modal */}
      {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}

      {/* Main content */}
      <main className="flex-1 min-h-0">
        {phase === 'DASHBOARD' && (
          <Dashboard eloSystem={eloSystem} />
        )}
        {phase === 'PRACTICE' && (
          <PracticeTab
            curatedProblems={problems}
            onStartSession={(queue, mode, plan) => startSessionWith(queue, mode, plan)}
            onSolveStandalone={(problem: LibraryProblem) => {
              setLibraryProblem(problem);
              setPhase('LIBRARY_SOLVE');
            }}
            onStudySingle={(lib: LibraryProblem, plan?) => {
              const curated = problems.find(p => p.lcNumber === lib.id);
              const problem: Problem = curated ?? {
                id: `lc-${lib.id}`,
                title: lib.title,
                lcNumber: lib.id,
                url: `https://leetcode.com/problems/${lib.slug}/`,
                slug: lib.slug,
                description: '',
                constraints: '',
                pattern: inferPatternFromTags(lib.tags),
                tier: 1,
                difficulty: lib.difficulty,
                optimalComplexity: { time: '', space: '' },
                optimalApproach: '',
                elo: lib.elo,
              };
              startSessionWith([problem], 'normal', plan);
            }}
          />
        )}
        {phase === 'DRILL' && (
          <DrillTab
            problems={problems}
            onStart={(queue, mode) => startSessionWith(queue, mode)}
          />
        )}
        {phase === 'RANDOM' && (
          <RandomTab
            problems={problems}
            eloSystem={eloSystem}
            onStart={(queue, mode) => startSessionWith(queue, mode)}
          />
        )}
        {phase === 'LIBRARY_SOLVE' && libraryProblem && (
          <LibrarySolve
            problem={libraryProblem}
            onBack={() => setPhase('PRACTICE')}
          />
        )}
        {phase === 'CLASSIFY' && currentProblem && (
          <ClassifyPhase problem={currentProblem} onSubmit={handleClassifySubmit} scratchNotes={scratchNotes} onNotesChange={handleScratchNotesChange} retryInfo={retryInfo} />
        )}
        {phase === 'SOLVE' && currentProblem && (
          <SolvePhase
            problem={currentProblem}
            onComplete={handleSolveComplete}
            initialNotes={scratchNotes}
            onTelemetryEvent={emitTelemetry}
          />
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
  const seen = new Set(stored.map(a => `${a.problemId}-${a.timeSpent}-${a.result}`));
  const merged = [...stored];
  for (const a of sessionAttempts) {
    const key = `${a.problemId}-${a.timeSpent}-${a.result}`;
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
