import type { DiagnosisResult, PatternType } from '../types';

interface DiagnosisPhaseProps {
  diagnosis: DiagnosisResult;
  userPattern: PatternType;
  loading: boolean;
  error: string | null;
  onNext: () => void;
  onEndSession: () => void;
}

export default function DiagnosisPhase({
  diagnosis,
  userPattern,
  loading,
  error,
  onNext,
  onEndSession,
}: DiagnosisPhaseProps) {
  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <div className="text-2xl font-mono text-accent animate-pulse mb-2">ANALYZING...</div>
          <p className="text-sm text-text-secondary font-mono">Diagnosing your solution</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="max-w-md text-center">
          <div className="text-lg font-mono text-failure mb-2">DIAGNOSIS FAILED</div>
          <p className="text-sm text-text-secondary font-mono mb-4">{error}</p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={onNext}
              className="px-4 py-2 bg-accent text-black font-mono font-bold text-sm cursor-pointer hover:bg-amber-400"
            >
              NEXT PROBLEM →
            </button>
            <button
              onClick={onEndSession}
              className="px-4 py-2 border border-border text-text-secondary font-mono text-sm cursor-pointer hover:text-text-primary"
            >
              END SESSION
            </button>
          </div>
        </div>
      </div>
    );
  }

  const failureModeColor = diagnosis.failureMode === 'CLEAN' ? 'text-success border-success' : 'text-failure border-failure';

  return (
    <div className="h-full overflow-y-auto p-6">
      <div className="max-w-2xl mx-auto space-y-6">
        <h2 className="text-lg font-mono font-bold text-text-primary">DIAGNOSIS</h2>

        {/* Pattern check */}
        <div className="flex items-center gap-4">
          <span className="text-xs font-mono text-text-secondary uppercase">Pattern:</span>
          <span className="font-mono text-sm">
            {diagnosis.correctPattern}
          </span>
          <span className={`text-lg ${diagnosis.patternCorrect ? 'text-success' : 'text-failure'}`}>
            {diagnosis.patternCorrect ? '✓' : '✗'}
          </span>
          {!diagnosis.patternCorrect && (
            <span className="text-xs font-mono text-text-secondary">
              (you said: {userPattern})
            </span>
          )}
        </div>

        {/* Failure mode badge */}
        <div>
          <span className={`inline-block px-3 py-1 text-sm font-mono font-bold border ${failureModeColor}`}>
            {diagnosis.failureMode}
          </span>
        </div>

        {/* Approach assessment */}
        <div>
          <h3 className="text-xs font-mono text-text-secondary mb-2 uppercase tracking-wider">
            Approach Assessment
          </h3>
          <p className="text-sm text-text-primary leading-relaxed">
            {diagnosis.approachAssessment}
          </p>
        </div>

        {/* Code issues */}
        {diagnosis.codeIssues.length > 0 && (
          <div>
            <h3 className="text-xs font-mono text-text-secondary mb-2 uppercase tracking-wider">
              Code Issues
            </h3>
            <ul className="space-y-1">
              {diagnosis.codeIssues.map((issue, i) => (
                <li key={i} className="text-sm text-failure font-mono flex items-start gap-2">
                  <span className="text-text-secondary">•</span>
                  {issue}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Key lesson */}
        <div className="border-l-2 border-accent pl-4">
          <h3 className="text-xs font-mono text-text-secondary mb-1 uppercase tracking-wider">
            Key Lesson
          </h3>
          <p className="text-sm text-accent font-mono font-bold">
            {diagnosis.lesson}
          </p>
        </div>

        {/* Optimal approach */}
        <div>
          <h3 className="text-xs font-mono text-text-secondary mb-2 uppercase tracking-wider">
            Optimal Approach
          </h3>
          <p className="text-sm text-text-primary leading-relaxed">
            {diagnosis.optimalApproach}
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-4">
          <button
            onClick={onNext}
            className="px-6 py-2 bg-accent text-black font-mono font-bold text-sm cursor-pointer hover:bg-amber-400"
          >
            NEXT PROBLEM →
          </button>
          <button
            onClick={onEndSession}
            className="px-4 py-2 border border-border text-text-secondary font-mono text-sm cursor-pointer hover:text-text-primary hover:border-text-secondary"
          >
            END SESSION
          </button>
        </div>
      </div>
    </div>
  );
}
