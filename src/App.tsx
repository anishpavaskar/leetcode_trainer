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
import { getApiKey, saveSession, getRecentSessions, getAllAttempts, saveDiagnosticProfile } from './lib/storage';
import { selectNextProblem } from './lib/problemSelector';
import { analyzeSolution, generateProfile } from './lib/claude';
import { problems } from './data/problems';
import ApiKeySetup from './components/ApiKeySetup';
import ClassifyPhase from './components/ClassifyPhase';
import SolvePhase from './components/SolvePhase';
import DebriefPhase from './components/DebriefPhase';
import DiagnosisPhase from './components/DiagnosisPhase';
import Dashboard from './components/Dashboard';
import SessionLog from './components/SessionLog';
import SettingsModal from './components/SettingsModal';

function generateId(): string {
  return `session-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function App() {
  const [hasApiKey, setHasApiKey] = useState(() => !!getApiKey());
  const [phase, setPhase] = useState<AppPhase>('DASHBOARD');
  const [session, setSession] = useState<Session | null>(null);
  const [currentProblem, setCurrentProblem] = useState<Problem | null>(null);
  const [problemIndex, setProblemIndex] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  const [sessionTarget, setSessionTarget] = useState<number | null>(null);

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
  const [lastDebriefData, setLastDebriefData] = useState<{
    result: 'solved' | 'partial' | 'stuck' | 'timed_out' | 'skipped';
    stuckAt: StuckReason[];
    leetcodeResult: LeetCodeResult;
    notes: string;
  } | null>(null);

  // Start a new session — show the "how many problems?" prompt first
  const handleStartSession = useCallback(() => {
    setPhase('SESSION_START');
  }, []);

  // Actually begin solving after user picks a target
  const handleBeginSession = useCallback((target: number) => {
    setSessionTarget(target);
    const newSession: Session = {
      sessionId: generateId(),
      date: new Date().toISOString().split('T')[0],
      problems: [],
    };
    setSession(newSession);
    setProblemIndex(0);

    const recentSessions = getRecentSessions(2);
    const historical = getAllAttempts();
    const problem = selectNextProblem(problems, [], recentSessions, historical);
    setCurrentProblem(problem);
    setProblemIndex(1);
    setClassifyData(null);
    setSolveData(null);
    setScratchNotes('');
    scratchFirstEdit.current = 0;
    scratchLastEdit.current = 0;
    setDiagnosis(null);
    setDiagnosisError(null);
    setPhase('CLASSIFY');
  }, []);

  // Pick next problem within current session
  const startNextProblem = useCallback(() => {
    if (!session) return;
    // If we've hit the target, end the session
    if (sessionTarget && session.problems.length >= sessionTarget) {
      saveSession(session);
      setSession(null);
      setSessionTarget(null);
      setPhase('DASHBOARD');
      return;
    }
    const recentSessions = getRecentSessions(2);
    const historical = getAllAttempts();
    const problem = selectNextProblem(problems, session.problems, recentSessions, historical);
    setCurrentProblem(problem);
    setProblemIndex(prev => prev + 1);
    setClassifyData(null);
    setSolveData(null);
    setScratchNotes('');
    scratchFirstEdit.current = 0;
    scratchLastEdit.current = 0;
    setDiagnosis(null);
    setDiagnosisError(null);
    setPhase('CLASSIFY');
  }, [session, sessionTarget]);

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

  const handleSolveComplete = (data: NonNullable<typeof solveData> & { scratchNotes?: string }) => {
    setSolveData(data);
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

      // Generate profile every 3rd problem — pass latest diagnosis to avoid redundant analysis
      const allNow = deduplicateAttempts(getAllAttempts(), []);
      if (allNow.length >= 3 && allNow.length % 3 === 0) {
        triggerProfileGeneration(allNow, result);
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
    if (session) saveSession(session);
    setSession(null);
    setSessionTarget(null);
    setPhase('DASHBOARD');
  };

  // API key setup
  if (!hasApiKey) {
    return <ApiKeySetup onComplete={() => setHasApiKey(true)} />;
  }

  const inSession = phase !== 'DASHBOARD' && phase !== 'SESSION_START';
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform);

  return (
    <div className="h-screen flex flex-col bg-bg">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-2 border-b border-border bg-surface shrink-0">
        <div className="flex items-center gap-4">
          <div className="flex items-baseline gap-3">
            <span className="text-sm font-mono font-bold text-accent">RECURSE</span>
            <span className="text-[10px] font-sans italic text-text-secondary">you keep making the same mistakes until you see them</span>
          </div>
          {inSession && session && (
            <span className="text-xs font-mono text-text-secondary">
              {session.date}
            </span>
          )}
        </div>
        <div className="flex items-center gap-4">
          {inSession && session && (
            <span className="text-xs font-mono text-text-secondary">
              Problem {problemIndex}{sessionTarget ? ` of ${sessionTarget}` : ''}
            </span>
          )}
          {inSession && (
            <button
              onClick={handleEndSession}
              className="px-3 py-1 text-xs font-mono text-text-secondary border border-border cursor-pointer hover:text-text-primary hover:border-text-secondary"
            >
              END SESSION
            </button>
          )}
          <button
            onClick={() => setShowSettings(true)}
            className="text-text-secondary hover:text-text-primary cursor-pointer"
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
          <Dashboard onStartSession={handleStartSession} />
        )}
        {phase === 'SESSION_START' && (
          <SessionStartPrompt onSelect={handleBeginSession} onCancel={() => setPhase('DASHBOARD')} />
        )}
        {phase === 'CLASSIFY' && currentProblem && (
          <ClassifyPhase problem={currentProblem} onSubmit={handleClassifySubmit} scratchNotes={scratchNotes} onNotesChange={handleScratchNotesChange} />
        )}
        {phase === 'SOLVE' && currentProblem && (
          <SolvePhase problem={currentProblem} onComplete={handleSolveComplete} initialNotes={scratchNotes} />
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
            userCode={solveData?.code}
            loading={diagnosisLoading}
            error={diagnosisError}
            onNext={startNextProblem}
            onEndSession={handleEndSession}
            onRetry={handleRetryDiagnosis}
          />
        )}
      </main>

      {/* Keyboard hint */}
      {inSession && (
        <div className="fixed bottom-2 right-3 text-[11px] font-mono text-[#525252] pointer-events-none select-none z-40">
          {isMac ? '\u2318' : 'Ctrl'}{'\u23ce'} Submit{phase === 'SOLVE' ? '  |  Esc Toggle Problem' : ''}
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

/** Fire-and-forget profile generation — don't block the UI */
function triggerProfileGeneration(allAttempts: ProblemAttempt[], latestDiagnosis?: DiagnosisResult): void {
  generateProfile(allAttempts, latestDiagnosis)
    .then(profile => {
      saveDiagnosticProfile(profile);
    })
    .catch(err => {
      console.error('Profile generation failed:', err);
    });
}

function SessionStartPrompt({ onSelect, onCancel }: { onSelect: (n: number) => void; onCancel: () => void }) {
  const [custom, setCustom] = useState('');
  const [showCustom, setShowCustom] = useState(false);

  return (
    <div className="h-full flex items-center justify-center">
      <div className="text-center max-w-sm">
        <h2 className="text-lg font-mono font-bold text-text-primary mb-6">How many problems?</h2>
        <div className="flex gap-3 justify-center mb-4">
          {[3, 5, 10].map(n => (
            <button
              key={n}
              onClick={() => onSelect(n)}
              className="px-6 py-3 border border-border text-text-primary font-mono font-bold text-lg cursor-pointer hover:border-accent hover:text-accent"
            >
              {n}
            </button>
          ))}
          <button
            onClick={() => setShowCustom(true)}
            className="px-6 py-3 border border-border text-text-secondary font-mono text-sm cursor-pointer hover:border-accent hover:text-accent"
          >
            Custom
          </button>
        </div>
        {showCustom && (
          <div className="flex gap-2 justify-center mb-4">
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
              className="w-20 px-3 py-2 bg-bg border border-border text-text-primary font-mono text-sm text-center focus:border-accent focus:outline-none"
              autoFocus
            />
            <button
              onClick={() => { if (Number(custom) > 0) onSelect(Number(custom)); }}
              disabled={!custom || Number(custom) <= 0}
              className="px-4 py-2 bg-accent text-black font-mono font-bold text-sm cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed hover:bg-amber-400"
            >
              GO
            </button>
          </div>
        )}
        <button
          onClick={onCancel}
          className="text-xs font-mono text-text-secondary hover:text-text-primary cursor-pointer"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
