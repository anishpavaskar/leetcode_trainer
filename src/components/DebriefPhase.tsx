import { useCallback, useEffect, useRef, useState } from 'react';
import type { StuckReason, LeetCodeResult } from '../types';

interface DebriefPhaseProps {
  result: 'solved' | 'partial' | 'stuck' | 'timed_out' | 'skipped';
  onSubmit: (data: {
    result: 'solved' | 'partial' | 'stuck' | 'timed_out' | 'skipped';
    stuckAt: StuckReason[];
    leetcodeResult: LeetCodeResult;
    notes: string;
  }) => void;
}

const RESULT_OPTIONS = [
  { value: 'solved' as const, label: 'Solved', icon: '\u2713' },
  { value: 'partial' as const, label: 'Partial', icon: '~' },
  { value: 'stuck' as const, label: 'Stuck', icon: '\u2717' },
  { value: 'timed_out' as const, label: 'Timed Out', icon: '\u23f1' },
];

const FAILURE_MODES: { key: StuckReason; label: string; desc: string }[] = [
  { key: 'recognition', label: 'Recognition', desc: "Couldn't identify the pattern" },
  { key: 'approach', label: 'Approach', desc: 'Wrong strategy' },
  { key: 'implementation', label: 'Implementation', desc: "Couldn't code it" },
  { key: 'debugging', label: 'Debugging', desc: "Couldn't fix bugs" },
  { key: 'optimization', label: 'Optimization', desc: 'Too slow' },
];

const LC_RESULTS: LeetCodeResult[] = [
  "Didn't Submit", 'Accepted', 'Wrong Answer', 'TLE', 'Runtime Error',
];

export default function DebriefPhase({ result: initialResult, onSubmit }: DebriefPhaseProps) {
  const [result, setResult] = useState(initialResult);
  const [failureMode, setFailureMode] = useState<StuckReason | null>(null);
  const [leetcodeResult, setLeetcodeResult] = useState<LeetCodeResult>(
    initialResult === 'solved' ? 'Accepted' : "Didn't Submit"
  );

  const needsFailureMode = result === 'stuck' || result === 'partial' || result === 'timed_out';
  const canSubmit = !needsFailureMode || failureMode !== null;

  const handleSubmit = useCallback(() => {
    if (!canSubmit) return;
    onSubmit({
      result,
      stuckAt: failureMode ? [failureMode] : [],
      leetcodeResult,
      notes: '',
    });
  }, [canSubmit, failureMode, leetcodeResult, onSubmit, result]);

  const submitRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    submitRef.current = handleSubmit;
  }, [handleSubmit]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        submitRef.current?.();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <div className="h-full flex items-center justify-center p-8 animate-fade-in">
      <div className="w-full max-w-lg space-y-8">
        <h2 className="text-2xl font-bold tracking-tight text-text-primary" style={{ fontFamily: 'var(--font-display)' }}>Debrief</h2>

        {/* Result buttons */}
        <div className="flex gap-2">
          {RESULT_OPTIONS.map(({ value, label, icon }) => (
            <button
              key={value}
              onClick={() => {
                setResult(value);
                if (value === 'solved') {
                  setFailureMode(null);
                  setLeetcodeResult('Accepted');
                }
              }}
              className={`flex-1 py-3.5 rounded-lg text-sm font-medium cursor-pointer transition-all duration-150 ${
                result === value
                  ? value === 'solved' ? 'bg-success text-white' : 'bg-failure text-white'
                  : 'bg-white/[0.03] border border-white/10 text-text-secondary hover:border-white/20 hover:text-text-primary'
              }`}
            >
              {icon} {label}
            </button>
          ))}
        </div>

        {/* Failure mode */}
        {needsFailureMode && (
          <div>
            <h3 className="text-[12px] font-medium text-text-secondary mb-3 uppercase tracking-wider">
              Where did it break down?
            </h3>
            <div className="flex gap-2">
              {FAILURE_MODES.map(({ key, label, desc }) => (
                <button
                  key={key}
                  onClick={() => setFailureMode(key)}
                  className={`flex-1 py-3.5 px-3 rounded-lg cursor-pointer transition-all duration-150 ${
                    failureMode === key
                      ? 'bg-warning text-white'
                      : 'bg-white/[0.03] border border-white/10 text-text-secondary hover:border-white/20'
                  }`}
                >
                  <div className="text-xs font-medium">{label}</div>
                  <div className="text-[10px] mt-0.5 opacity-70">{desc}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* LeetCode result + submit */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs text-text-muted">LeetCode:</span>
            <select
              value={leetcodeResult}
              onChange={e => setLeetcodeResult(e.target.value as LeetCodeResult)}
              className="px-3 py-1.5 rounded-md bg-white/[0.03] border border-white/10 text-text-primary text-xs font-mono focus:border-accent focus:outline-none cursor-pointer transition-colors duration-150"
            >
              {LC_RESULTS.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <button
            onClick={handleSubmit}
            disabled={!canSubmit}
            className="rounded-md bg-accent text-white font-medium text-sm px-8 py-3 cursor-pointer transition-all duration-150 hover:brightness-110 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            Get Diagnosis
          </button>
        </div>
      </div>
    </div>
  );
}
