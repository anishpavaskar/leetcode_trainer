import { useCallback, useMemo, useState } from 'react';
import type { Problem, TutorMessage } from '../types';
import type { LibraryProblem } from '../data/libraryProblems';
import ProblemDescription from './ProblemDescription';
import SolveWorkspace from './SolveWorkspace';
import { useProblemStarterCode } from '../hooks/useProblemStarterCode';
import { useProblemDescription } from '../hooks/useProblemDescription';
import { useEditableCode } from '../hooks/useEditableCode';
import { useCodeRunner } from '../hooks/useCodeRunner';

interface LibrarySolveProps {
  problem: LibraryProblem;
  onBack: () => void;
}

function buildLibraryTutorProblem(problem: LibraryProblem, description: string): Problem {
  return {
    id: `lc-${problem.id}`,
    title: problem.title,
    lcNumber: problem.id,
    url: `https://leetcode.com/problems/${problem.slug}/`,
    slug: problem.slug,
    description,
    constraints: '',
    pattern: 'Hashmap',
    tier: 1,
    difficulty: problem.difficulty,
    optimalComplexity: { time: '', space: '' },
    optimalApproach: '',
    elo: problem.elo,
  };
}

export default function LibrarySolve({ problem, onBack }: LibrarySolveProps) {
  const problemInput = {
    id: problem.id,
    title: problem.title,
    difficulty: problem.difficulty,
    topicTags: problem.tags.join(', '),
  };
  const { code: starterCode, loading: starterLoading } = useProblemStarterCode(problemInput);
  const { description, loading: descLoading } = useProblemDescription(problemInput);

  const { code, updateCode } = useEditableCode({ starterCode, resetKey: problem.id });
  const [notes, setNotes] = useState('');
  const [tutorMessages, setTutorMessages] = useState<TutorMessage[]>([]);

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
  } = useCodeRunner({ code });

  const handleCodeChange = useCallback((newCode: string) => {
    updateCode(newCode);
    recordCodeChange(newCode);
  }, [recordCodeChange, updateCode]);

  const tutorUserCount = tutorMessages.filter(message => message.role === 'user').length;
  const problemRecord = useMemo(
    () => buildLibraryTutorProblem(problem, description || `LeetCode #${problem.id}: ${problem.title}`),
    [description, problem],
  );

  const eloBadge = problem.elo > 0
    ? problem.elo < 1400 ? 'text-success bg-success/10'
    : problem.elo < 1700 ? 'text-accent bg-accent/10'
    : problem.elo < 2000 ? 'text-warning bg-warning/10'
    : 'text-failure bg-failure/10'
    : '';

  const headerLeft = (
    <>
      <button
        onClick={onBack}
        className="text-sm text-text-secondary hover:text-text-primary cursor-pointer transition-colors duration-150 shrink-0"
      >
        &larr; Library
      </button>
      <span className="w-px h-4 bg-white/10 shrink-0" />
      <a
        href={problemRecord.url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-sm text-text-primary hover:text-accent transition-colors duration-150 truncate"
      >
        {problem.title}
      </a>
      <span className="text-sm text-text-muted shrink-0">#{problem.id}</span>
      {problem.elo > 0 && (
        <span className={`text-[10px] font-medium rounded-full px-2 py-0.5 shrink-0 ${eloBadge}`}>
          ~{Math.round(problem.elo)} Elo
        </span>
      )}
    </>
  );

  const leftPane = (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <span className={`text-[10px] font-medium rounded-full px-2 py-0.5 ${
          problem.difficulty === 'Easy' ? 'text-success bg-success/10'
          : problem.difficulty === 'Medium' ? 'text-warning bg-warning/10'
          : 'text-failure bg-failure/10'
        }`}>
          {problem.difficulty}
        </span>
        <span className="text-[11px] text-text-muted tabular-nums">
          Acceptance: {problem.acceptanceRate.toFixed(1)}%
        </span>
        {problem.elo > 0 && (
          <span className="text-[11px] text-text-muted tabular-nums">
            ~{Math.round(problem.elo)} Elo
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {problem.tags.map(tag => (
          <span key={tag} className="text-[10px] text-text-muted bg-white/[0.04] rounded px-1.5 py-0.5">
            {tag}
          </span>
        ))}
      </div>

      <ProblemDescription
        problem={problemRecord}
        maxHeight=""
        description={description}
        loading={descLoading}
      />

      <p className="text-xs text-text-muted">
        <a
          href={problemRecord.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent hover:underline"
        >
          View on LeetCode &#8599;
        </a>
      </p>
    </div>
  );

  const starterLoadingToast = starterLoading ? (
    <div className="fixed top-14 left-1/2 -translate-x-1/2 bg-accent/10 border border-accent/30 text-accent text-xs px-4 py-1.5 rounded-md z-50 animate-fade-in">
      Loading starter code...
    </div>
  ) : null;

  return (
    <SolveWorkspace
      headerLeft={headerLeft}
      starterLoadingToast={starterLoadingToast}
      runButtonClassName="bg-[#34d399] text-white hover:brightness-110"
      tutorToggleBadge={tutorUserCount}
      leftPane={leftPane}
      tutorProblem={problemRecord}
      code={code}
      onCodeChange={handleCodeChange}
      notes={notes}
      onNotesChange={setNotes}
      tutorMessages={tutorMessages}
      onTutorMessagesChange={setTutorMessages}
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
