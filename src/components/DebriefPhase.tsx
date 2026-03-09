import { useState, useEffect, useRef } from 'react';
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

  const handleSubmit = () => {
    if (!canSubmit) return;
    onSubmit({
      result,
      stuckAt: failureMode ? [failureMode] : [],
      leetcodeResult,
      notes: '',
    });
  };

  const submitRef = useRef<(() => void) | null>(null);
  submitRef.current = handleSubmit;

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
    <div className="h-full flex items-center justify-center p-6">
      <div className="w-full max-w-lg space-y-6">
        <h2 className="text-lg font-mono font-bold text-text-primary">DEBRIEF</h2>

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
              className={`flex-1 py-3 text-sm font-mono font-bold border cursor-pointer transition-colors ${
                result === value
                  ? value === 'solved' ? 'bg-success text-black border-success' : 'bg-failure text-white border-failure'
                  : 'bg-surface border-border text-text-secondary hover:border-text-secondary'
              }`}
            >
              {icon} {label}
            </button>
          ))}
        </div>

        {/* Failure mode — only if not solved */}
        {needsFailureMode && (
          <div>
            <h3 className="text-xs font-mono text-text-secondary mb-2 uppercase tracking-wider">
              Where did it break down?
            </h3>
            <div className="flex gap-2">
              {FAILURE_MODES.map(({ key, label, desc }) => (
                <button
                  key={key}
                  onClick={() => setFailureMode(key)}
                  className={`flex-1 py-2 px-1 border cursor-pointer transition-colors ${
                    failureMode === key
                      ? 'bg-warning text-black border-warning'
                      : 'bg-surface border-border text-text-secondary hover:border-text-secondary'
                  }`}
                >
                  <div className="text-xs font-mono font-bold">{label}</div>
                  <div className="text-[10px] font-mono mt-0.5 opacity-70">{desc}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* LeetCode result + submit */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-text-secondary">LC:</span>
            <select
              value={leetcodeResult}
              onChange={e => setLeetcodeResult(e.target.value as LeetCodeResult)}
              className="px-2 py-1 bg-bg border border-border text-text-primary text-xs font-mono focus:border-accent focus:outline-none cursor-pointer"
            >
              {LC_RESULTS.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <button
            onClick={handleSubmit}
            disabled={!canSubmit}
            className="px-6 py-2 bg-accent text-black font-mono font-bold text-sm cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed hover:bg-amber-400"
          >
            GET DIAGNOSIS
          </button>
        </div>
      </div>
    </div>
  );
}
