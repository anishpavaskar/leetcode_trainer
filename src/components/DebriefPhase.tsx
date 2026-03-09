import { useState } from 'react';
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

const STUCK_REASONS: { key: StuckReason; label: string }[] = [
  { key: 'recognition', label: 'Pattern Recognition' },
  { key: 'approach', label: 'Choosing Approach' },
  { key: 'implementation', label: 'Implementation' },
  { key: 'debugging', label: 'Debugging' },
  { key: 'optimization', label: 'Optimization' },
  { key: 'time', label: 'Ran Out of Time' },
];

const LC_RESULTS: LeetCodeResult[] = [
  'Accepted', 'Wrong Answer', 'TLE', 'Runtime Error', "Didn't Submit"
];

export default function DebriefPhase({ result: initialResult, onSubmit }: DebriefPhaseProps) {
  const [result, setResult] = useState(initialResult);
  const [stuckAt, setStuckAt] = useState<StuckReason[]>([]);
  const [leetcodeResult, setLeetcodeResult] = useState<LeetCodeResult>(
    initialResult === 'solved' ? 'Accepted' : "Didn't Submit"
  );
  const [notes, setNotes] = useState('');

  const toggleStuck = (reason: StuckReason) => {
    setStuckAt(prev =>
      prev.includes(reason) ? prev.filter(r => r !== reason) : [...prev, reason]
    );
  };

  return (
    <div className="h-full flex items-center justify-center p-6">
      <div className="w-full max-w-lg space-y-6">
        <h2 className="text-lg font-mono font-bold text-text-primary">DEBRIEF</h2>

        {/* Result */}
        <div>
          <h3 className="text-xs font-mono text-text-secondary mb-2 uppercase tracking-wider">
            Result
          </h3>
          <div className="flex gap-2">
            {(['solved', 'partial', 'stuck', 'timed_out'] as const).map(r => (
              <button
                key={r}
                onClick={() => setResult(r)}
                className={`px-3 py-1.5 text-xs font-mono border cursor-pointer ${
                  result === r
                    ? r === 'solved' ? 'bg-success text-black border-success' : 'bg-failure text-white border-failure'
                    : 'bg-surface border-border text-text-secondary hover:border-text-secondary'
                }`}
              >
                {r.replace('_', ' ').toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Where stuck */}
        <div>
          <h3 className="text-xs font-mono text-text-secondary mb-2 uppercase tracking-wider">
            Where Did You Struggle?
          </h3>
          <div className="flex flex-wrap gap-2">
            {STUCK_REASONS.map(({ key, label }) => (
              <button
                key={key}
                onClick={() => toggleStuck(key)}
                className={`px-3 py-1.5 text-xs font-mono border cursor-pointer ${
                  stuckAt.includes(key)
                    ? 'bg-warning text-black border-warning'
                    : 'bg-surface border-border text-text-secondary hover:border-text-secondary'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* LeetCode result */}
        <div>
          <h3 className="text-xs font-mono text-text-secondary mb-2 uppercase tracking-wider">
            LeetCode Result
          </h3>
          <select
            value={leetcodeResult}
            onChange={e => setLeetcodeResult(e.target.value as LeetCodeResult)}
            className="px-3 py-2 bg-bg border border-border text-text-primary text-sm font-mono focus:border-accent focus:outline-none cursor-pointer"
          >
            {LC_RESULTS.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>

        {/* Notes */}
        <div>
          <h3 className="text-xs font-mono text-text-secondary mb-2 uppercase tracking-wider">
            Notes (optional)
          </h3>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Anything worth noting..."
            className="w-full h-20 px-3 py-2 bg-bg border border-border text-text-primary text-sm font-mono resize-none focus:border-accent focus:outline-none"
          />
        </div>

        <button
          onClick={() => onSubmit({ result, stuckAt, leetcodeResult, notes })}
          className="px-6 py-2 bg-accent text-black font-mono font-bold text-sm cursor-pointer hover:bg-amber-400"
        >
          GET DIAGNOSIS →
        </button>
      </div>
    </div>
  );
}
