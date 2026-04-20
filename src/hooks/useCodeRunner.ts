import { useCallback, useRef, useState } from 'react';
import type { MouseEvent as ReactMouseEvent } from 'react';
import { executeCode } from '../lib/judge0';
import type { ExecutionResult } from '../lib/judge0';

const OUTPUT_MIN = 100;
const OUTPUT_MAX = 400;
const OUTPUT_DEFAULT = 200;

interface UseCodeRunnerOptions {
  code: string;
  onBeforeRun?: (meta: { nextRunCount: number; hasRun: boolean }) => void;
}

export function useCodeRunner({ code, onBeforeRun }: UseCodeRunnerOptions) {
  const [running, setRunning] = useState(false);
  const [hasRun, setHasRun] = useState(false);
  const [execResult, setExecResult] = useState<ExecutionResult | null>(null);
  const [execError, setExecError] = useState<string | null>(null);
  const [outputExpanded, setOutputExpanded] = useState(false);
  const [outputHeight, setOutputHeight] = useState(OUTPUT_DEFAULT);
  const [runCount, setRunCount] = useState(0);
  const [runTimestamp, setRunTimestamp] = useState<number | null>(null);
  const [codeChangedSinceRun, setCodeChangedSinceRun] = useState(false);

  const runIdRef = useRef(0);
  const codeAtLastRun = useRef<string | null>(null);
  const outputDragging = useRef(false);

  const recordCodeChange = useCallback((newCode: string) => {
    if (codeAtLastRun.current !== null && newCode !== codeAtLastRun.current) {
      setCodeChangedSinceRun(true);
    }
  }, []);

  const handleOutputDragStart = useCallback((e: ReactMouseEvent) => {
    e.preventDefault();
    outputDragging.current = true;
    const startY = e.clientY;
    const startHeight = outputHeight;

    const onMove = (me: MouseEvent) => {
      if (!outputDragging.current) return;
      const delta = startY - me.clientY;
      setOutputHeight(Math.max(OUTPUT_MIN, Math.min(OUTPUT_MAX, startHeight + delta)));
    };

    const onUp = () => {
      outputDragging.current = false;
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  }, [outputHeight]);

  const handleRun = useCallback(async () => {
    const thisRunId = ++runIdRef.current;
    const nextRunCount = runCount + 1;

    onBeforeRun?.({ nextRunCount, hasRun });

    setRunning(true);
    setExecError(null);
    setExecResult(null);
    setOutputExpanded(true);
    setRunCount(current => current + 1);
    setCodeChangedSinceRun(false);
    codeAtLastRun.current = code;

    try {
      const result = await executeCode(code);
      if (runIdRef.current !== thisRunId) return;
      setExecResult(result);
      setHasRun(true);
      setRunTimestamp(Date.now());
    } catch (err) {
      if (runIdRef.current !== thisRunId) return;
      setExecError(err instanceof Error ? err.message : 'Execution failed');
      setHasRun(true);
      setRunTimestamp(Date.now());
    } finally {
      if (runIdRef.current === thisRunId) {
        setRunning(false);
      }
    }
  }, [code, hasRun, onBeforeRun, runCount]);

  const copyErrorText = useCallback(() => {
    const parts: string[] = [];
    if (execResult?.compile_output) parts.push(execResult.compile_output);
    if (execResult?.stderr) parts.push(execResult.stderr);
    if (execError) parts.push(execError);
    if (parts.length > 0) {
      navigator.clipboard.writeText(parts.join('\n'));
    }
  }, [execError, execResult]);

  return {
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
  };
}
