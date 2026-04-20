import { useCallback, useEffect, useRef, useState } from 'react';
import type { AttemptTelemetryEventType, Problem, TutorMessage } from '../types';
import Timer from './Timer';
import ProblemDescription from './ProblemDescription';
import SolveWorkspace from './SolveWorkspace';
import { useProblemStarterCode } from '../hooks/useProblemStarterCode';
import { useProblemDescription } from '../hooks/useProblemDescription';
import { useEditableCode } from '../hooks/useEditableCode';
import { useCodeRunner } from '../hooks/useCodeRunner';

interface SolvePhaseProps {
  problem: Problem;
  onComplete: (data: {
    code: string;
    timeSpent: number;
    result: 'solved' | 'stuck' | 'timed_out' | 'skipped';
    scratchNotes: string;
    tutorMessages: number;
    tutorTranscript: TutorMessage[];
    runCount: number;
    hadRun: boolean;
  }) => void;
  timerDuration?: number;
  initialNotes?: string;
  onTelemetryEvent?: (
    eventType: AttemptTelemetryEventType,
    payload?: Record<string, unknown>,
  ) => void;
}

export default function SolvePhase({
  problem,
  onComplete,
  timerDuration = 1800,
  initialNotes = '',
  onTelemetryEvent,
}: SolvePhaseProps) {
  const { code: starterCode } = useProblemStarterCode({
    id: problem.lcNumber,
    title: problem.title,
    difficulty: problem.difficulty,
    topicTags: problem.pattern,
    starterCode: problem.starterCode,
  });
  const { description, loading: descLoading } = useProblemDescription({
    id: problem.lcNumber,
    title: problem.title,
    difficulty: problem.difficulty,
    topicTags: problem.pattern,
    description: problem.description,
  });

  const { code, updateCode } = useEditableCode({ starterCode, resetKey: problem.id });
  const [notes, setNotes] = useState(initialNotes);
  const [elapsed, setElapsed] = useState(0);
  const [tutorMessages, setTutorMessages] = useState<TutorMessage[]>([]);
  const [confirming, setConfirming] = useState<'solved' | 'stuck' | 'skipped' | null>(null);
  const [confirmMsg, setConfirmMsg] = useState<string | null>(null);

  const confirmTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const firstEditTracked = useRef(false);
  const submitRef = useRef<(() => void) | null>(null);

  const tutorUserCount = tutorMessages.filter(message => message.role === 'user').length;

  const {
    running,
    hasRun,
    execResult,
    execError,
    outputExpanded,
    setOutputExpanded,
    outputHeight,
    runCount,
    runTimestamp,
    codeChangedSinceRun,
    handleRun,
    handleOutputDragStart,
    copyErrorText,
    recordCodeChange,
  } = useCodeRunner({
    code,
    onBeforeRun: ({ nextRunCount, hasRun: alreadyRan }) => {
      onTelemetryEvent?.('run_clicked', {
        runIndex: nextRunCount,
        codeLength: code.length,
        elapsedSeconds: elapsed,
        hasPreviousRun: alreadyRan,
        tutorMessagesUsed: tutorUserCount,
      });

      if (!alreadyRan) {
        onTelemetryEvent?.('first_run', {
          runIndex: nextRunCount,
          codeLength: code.length,
          elapsedSeconds: elapsed,
          tutorMessagesUsed: tutorUserCount,
        });
      }
    },
  });

  const handleCodeChange = useCallback((newCode: string) => {
    if (!firstEditTracked.current) {
      firstEditTracked.current = true;
      onTelemetryEvent?.('first_edit', {
        codeLength: newCode.length,
        elapsedSeconds: elapsed,
        activeTab: 'code',
      });
    }

    updateCode(newCode);
    recordCodeChange(newCode);
  }, [elapsed, onTelemetryEvent, recordCodeChange, updateCode]);

  const submit = useCallback((result: 'solved' | 'stuck' | 'skipped') => {
    onComplete({
      code,
      timeSpent: elapsed,
      result,
      scratchNotes: notes,
      tutorMessages: tutorUserCount,
      tutorTranscript: tutorMessages,
      runCount,
      hadRun: hasRun,
    });
  }, [code, elapsed, hasRun, notes, onComplete, runCount, tutorMessages, tutorUserCount]);

  const handleTimeUp = useCallback(() => {
    onComplete({
      code,
      timeSpent: timerDuration,
      result: 'timed_out',
      scratchNotes: notes,
      tutorMessages: tutorUserCount,
      tutorTranscript: tutorMessages,
      runCount,
      hadRun: hasRun,
    });
  }, [code, hasRun, notes, onComplete, runCount, timerDuration, tutorMessages, tutorUserCount]);

  const hasExecError = execResult
    ? (execResult.status.id !== 3 || !!execResult.compile_output)
    : !!execError;

  const requestConfirm = useCallback((result: 'solved' | 'stuck' | 'skipped') => {
    if (confirmTimer.current) clearTimeout(confirmTimer.current);

    if (result === 'solved') {
      if (!hasRun) {
        setConfirmMsg('Run your code first to verify it works');
        confirmTimer.current = setTimeout(() => setConfirmMsg(null), 3000);
        return;
      }

      if (hasExecError) {
        setConfirmMsg('Your code has errors - submit anyway?');
        setConfirming(result);
        confirmTimer.current = setTimeout(() => {
          setConfirming(null);
          setConfirmMsg(null);
        }, 5000);
        return;
      }
    }

    setConfirmMsg(null);
    setConfirming(result);
    confirmTimer.current = setTimeout(() => setConfirming(null), 3000);
  }, [hasExecError, hasRun]);

  const cancelConfirm = useCallback(() => {
    if (confirmTimer.current) clearTimeout(confirmTimer.current);
    setConfirming(null);
    setConfirmMsg(null);
  }, []);

  const confirmSubmit = useCallback(() => {
    if (confirmTimer.current) clearTimeout(confirmTimer.current);
    if (confirming) submit(confirming);
    setConfirming(null);
    setConfirmMsg(null);
  }, [confirming, submit]);

  useEffect(() => () => {
    if (confirmTimer.current) clearTimeout(confirmTimer.current);
  }, []);

  useEffect(() => {
    submitRef.current = () => requestConfirm('solved');
  }, [requestConfirm]);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
        event.preventDefault();
        submitRef.current?.();
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const headerLeft = (
    <>
      <span className="text-[10px] font-semibold text-accent tracking-[3px] uppercase shrink-0">RECURSE</span>
      <span className="text-sm text-text-primary truncate">{problem.title}</span>
      <span className="text-sm text-text-muted shrink-0">#{problem.lcNumber}</span>
      {problem.elo && (
        <span className={`text-[10px] font-medium rounded-full px-2 py-0.5 shrink-0 ${
          problem.elo < 1400 ? 'text-success bg-success/10'
          : problem.elo < 1700 ? 'text-accent bg-accent/10'
          : problem.elo < 2000 ? 'text-warning bg-warning/10'
          : 'text-failure bg-failure/10'
        }`}>
          ~{problem.elo} Elo
        </span>
      )}
    </>
  );

  const headerRight = (
    <Timer
      key={`${problem.id}-${timerDuration}`}
      durationSeconds={timerDuration}
      onTimeUp={handleTimeUp}
      isRunning={true}
      onTick={remaining => setElapsed(timerDuration - remaining)}
    />
  );

  const toolbarContent = confirmMsg && !confirming ? (
    <>
      <div className="h-5 w-px bg-border" />
      <span className="text-sm text-warning">{confirmMsg}</span>
    </>
  ) : confirming ? (
    <>
      <div className="h-5 w-px bg-border" />
      <span className="text-sm text-text-secondary">
        {confirmMsg || `${confirming === 'solved' ? 'Solved' : confirming === 'stuck' ? 'Stuck' : 'Skip'} - sure?`}
      </span>
      <button
        onClick={confirmSubmit}
        className="rounded-md bg-accent text-white font-medium text-xs px-3 py-1.5 cursor-pointer transition-all duration-150 hover:brightness-110"
      >
        Yes
      </button>
      <button
        onClick={cancelConfirm}
        className="rounded-md border border-white/10 text-text-secondary font-medium text-xs px-3 py-1.5 cursor-pointer transition-all duration-150 hover:bg-white/5"
      >
        Cancel
      </button>
    </>
  ) : (
    <>
      <div className="h-5 w-px bg-border" />
      <button
        onClick={() => requestConfirm('solved')}
        className="rounded-md bg-success text-white font-medium text-xs px-4 py-1.5 cursor-pointer transition-all duration-150 hover:brightness-110"
      >
        Solved
      </button>
      <button
        onClick={() => requestConfirm('stuck')}
        className="rounded-md bg-failure text-white font-medium text-xs px-4 py-1.5 cursor-pointer transition-all duration-150 hover:brightness-110"
      >
        Stuck
      </button>
      <button
        onClick={() => requestConfirm('skipped')}
        className="rounded-md border border-white/10 text-text-secondary font-medium text-xs px-4 py-1.5 cursor-pointer transition-all duration-150 hover:bg-white/5 hover:text-text-primary"
      >
        Skip
      </button>
    </>
  );

  const leftPane = (
    <ProblemDescription
      problem={problem}
      maxHeight=""
      description={description}
      loading={descLoading}
    />
  );

  return (
    <SolveWorkspace
      headerLeft={headerLeft}
      headerRight={headerRight}
      toolbarContent={toolbarContent}
      tutorToggleBadge={`${tutorUserCount}/5`}
      leftPane={leftPane}
      tutorProblem={problem}
      code={code}
      onCodeChange={handleCodeChange}
      notes={notes}
      onNotesChange={setNotes}
      tutorMessages={tutorMessages}
      onTutorMessagesChange={setTutorMessages}
      onTutorUserMessage={(text) => {
        onTelemetryEvent?.('hint_requested', {
          messageLength: text.trim().length,
          userMessageCount: tutorUserCount + 1,
          elapsedSeconds: elapsed,
          codeLength: code.length,
        });
      }}
      running={running}
      onRun={handleRun}
      hasRun={hasRun}
      execResult={execResult}
      execError={execError}
      outputExpanded={outputExpanded}
      onOutputExpandedChange={setOutputExpanded}
      outputHeight={outputHeight}
      onOutputResizeStart={handleOutputDragStart}
      runCount={runCount}
      runTimestamp={runTimestamp}
      codeChangedSinceRun={codeChangedSinceRun}
      onCopyError={copyErrorText}
    />
  );
}
