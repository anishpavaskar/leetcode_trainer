import { useState, useMemo } from 'react';
import type { StudyPlan, StudyPlanDay, StudyPlanSection, StudyPlanProblem, PlanPriority, Problem, PatternType } from '../types';
import type { LibraryProblem } from '../data/libraryProblems';
import { getAllPlanProblems } from '../lib/storage';

interface StudyPlanViewProps {
  plan: StudyPlan;
  solvedIds: Set<number>;
  libraryMap: Map<number, LibraryProblem>;
  curatedMap: Map<number, Problem>;
  onSolveProblem: (lcNumber: number) => void;
  onStartSection: (problems: Problem[]) => void;
  onStartNext: () => void;
  onDeletePlan: () => void;
}

const PRIORITY_STYLE: Record<PlanPriority, string> = {
  'MUST DO': 'text-failure bg-failure/10',
  'HIGH': 'text-warning bg-warning/10',
  'STRETCH': 'text-text-muted bg-white/[0.04]',
  'DRILL': 'text-accent bg-accent/10',
};

const PRIORITY_ORDER: Record<PlanPriority, number> = {
  'MUST DO': 0,
  'HIGH': 1,
  'STRETCH': 2,
  'DRILL': 3,
};

function ProgressBar({ done, total, className = '' }: { done: number; total: number; className?: string }) {
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="flex-1 h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${pct === 100 ? 'bg-success' : 'bg-accent'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-[10px] text-text-muted tabular-nums shrink-0">{done}/{total}</span>
    </div>
  );
}

export default function StudyPlanView({
  plan,
  solvedIds,
  libraryMap,
  curatedMap,
  onSolveProblem,
  onStartSection,
  onStartNext,
  onDeletePlan,
}: StudyPlanViewProps) {
  const isStructured = plan.days.length > 0;
  const allProblems = getAllPlanProblems(plan);
  const totalDone = allProblems.filter(p => p.completed || solvedIds.has(p.id)).length;
  const totalCount = allProblems.length;

  // Find next unsolved problem by priority
  const nextProblem = useMemo(() => {
    const unsolved = allProblems
      .filter(p => !p.completed && !solvedIds.has(p.id))
      .sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);
    return unsolved[0] ?? null;
  }, [allProblems, solvedIds]);

  const buildQueue = (problems: StudyPlanProblem[]): Problem[] => {
    const queue: Problem[] = [];
    for (const bp of problems) {
      if (bp.completed || solvedIds.has(bp.id)) continue;
      const curated = curatedMap.get(bp.id);
      const lib = libraryMap.get(bp.id);
      if (curated) {
        queue.push(curated);
      } else if (lib) {
        queue.push({
          id: `lc-${bp.id}`,
          title: bp.title,
          lcNumber: bp.id,
          url: `https://leetcode.com/problems/${lib.slug}/`,
          slug: lib.slug,
          description: '',
          constraints: '',
          pattern: 'Hashmap' as PatternType,
          tier: 1,
          difficulty: lib.difficulty,
          optimalComplexity: { time: '', space: '' },
          optimalApproach: '',
          elo: lib.elo,
        });
      }
    }
    return queue;
  };

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-[900px] mx-auto px-6 py-6 space-y-6">
        {/* Header */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-text-primary tracking-tight">{plan.name}</h2>
            <button
              onClick={onDeletePlan}
              className="text-[10px] text-text-muted hover:text-failure cursor-pointer transition-colors"
            >
              Delete plan
            </button>
          </div>

          {/* Overall progress */}
          <ProgressBar done={totalDone} total={totalCount} />

          <div className="flex items-center gap-3 mt-3">
            <span className="text-[13px] text-text-muted tabular-nums">
              {totalDone}/{totalCount} completed
            </span>
            {nextProblem && (
              <button
                onClick={onStartNext}
                className="rounded-md bg-accent text-white font-medium text-xs px-4 py-1.5 cursor-pointer transition-all duration-150 hover:brightness-110"
              >
                Start Next: #{nextProblem.id} {nextProblem.title}
              </button>
            )}
            {totalDone === totalCount && totalCount > 0 && (
              <span className="text-[11px] text-success font-medium">Plan complete!</span>
            )}
          </div>
        </div>

        {/* Structured view */}
        {isStructured ? (
          plan.days.map(day => (
            <DayView
              key={day.day}
              day={day}
              solvedIds={solvedIds}
              libraryMap={libraryMap}
              onSolveProblem={onSolveProblem}
              onStartSection={(sectionProblems) => {
                const queue = buildQueue(sectionProblems);
                if (queue.length > 0) onStartSection(queue);
              }}
            />
          ))
        ) : (
          /* Flat fallback */
          <div className="bg-surface rounded-lg border border-[rgba(240,246,252,0.06)] p-5">
            <div className="text-[11px] font-medium text-text-muted uppercase tracking-[0.05em] mb-3">All Problems</div>
            <div className="space-y-1">
              {plan.problems.map(p => (
                <ProblemRow
                  key={p.id}
                  problem={p}
                  solved={p.completed || solvedIds.has(p.id)}
                  elo={libraryMap.get(p.id)?.elo}
                  onSolve={() => onSolveProblem(p.id)}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Day ─────────────────────────────────────────────────────────

function DayView({
  day,
  solvedIds,
  libraryMap,
  onSolveProblem,
  onStartSection,
}: {
  day: StudyPlanDay;
  solvedIds: Set<number>;
  libraryMap: Map<number, LibraryProblem>;
  onSolveProblem: (id: number) => void;
  onStartSection: (problems: StudyPlanProblem[]) => void;
}) {
  const allProbs = day.sections.flatMap(s => s.problems);
  const done = allProbs.filter(p => p.completed || solvedIds.has(p.id)).length;

  return (
    <div>
      <div className="flex items-center gap-3 mb-2">
        <span className="text-[11px] font-bold text-accent uppercase tracking-[0.05em]">Day {day.day}</span>
        <span className="text-[13px] font-semibold text-text-primary">{day.title}</span>
        <span className="ml-auto text-[10px] text-text-muted tabular-nums">{done}/{allProbs.length}</span>
      </div>
      <ProgressBar done={done} total={allProbs.length} className="mb-4" />

      <div className="space-y-4">
        {day.sections.map((section, si) => (
          <SectionView
            key={si}
            section={section}
            solvedIds={solvedIds}
            libraryMap={libraryMap}
            onSolveProblem={onSolveProblem}
            onStartSection={() => onStartSection(section.problems)}
          />
        ))}
      </div>
    </div>
  );
}

// ─── Section ─────────────────────────────────────────────────────

function SectionView({
  section,
  solvedIds,
  libraryMap,
  onSolveProblem,
  onStartSection,
}: {
  section: StudyPlanSection;
  solvedIds: Set<number>;
  libraryMap: Map<number, LibraryProblem>;
  onSolveProblem: (id: number) => void;
  onStartSection: () => void;
}) {
  const [showTips, setShowTips] = useState(false);
  const done = section.problems.filter(p => p.completed || solvedIds.has(p.id)).length;
  const remaining = section.problems.length - done;

  return (
    <div className="bg-surface rounded-lg border border-[rgba(240,246,252,0.06)] p-5">
      {/* Section header */}
      <div className="flex items-center gap-3 mb-3">
        <span className="text-[12px] font-semibold text-text-primary uppercase tracking-wider">{section.name}</span>
        {section.timeEstimate && (
          <span className="text-[10px] text-text-muted">({section.timeEstimate})</span>
        )}
        <span className="ml-auto text-[10px] text-text-muted tabular-nums">{done}/{section.problems.length}</span>
        {remaining > 0 && (
          <button
            onClick={onStartSection}
            className="text-[10px] font-medium text-accent hover:underline cursor-pointer"
          >
            Start Section
          </button>
        )}
      </div>

      <ProgressBar done={done} total={section.problems.length} className="mb-3" />

      {/* Problems */}
      <div className="space-y-1">
        {section.problems.map(p => (
          <ProblemRow
            key={p.id}
            problem={p}
            solved={p.completed || solvedIds.has(p.id)}
            elo={libraryMap.get(p.id)?.elo}
            onSolve={() => onSolveProblem(p.id)}
          />
        ))}
      </div>

      {/* Tips */}
      {section.tips.length > 0 && (
        <div className="mt-3 pt-3 border-t border-[rgba(240,246,252,0.06)]">
          <button
            onClick={() => setShowTips(!showTips)}
            className="text-[10px] font-medium text-text-muted hover:text-text-secondary cursor-pointer transition-colors"
          >
            {showTips ? '\u25BC' : '\u25B6'} {showTips ? 'Hide tips' : 'Show tips'}
          </button>
          {showTips && (
            <div className="mt-2 pl-3 border-l-2 border-accent/30 space-y-1.5">
              {section.tips.map((tip, i) => (
                <p key={i} className="text-[13px] text-text-muted leading-[1.6]">{tip}</p>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Problem Row ─────────────────────────────────────────────────

function ProblemRow({
  problem,
  solved,
  elo,
  onSolve,
}: {
  problem: StudyPlanProblem;
  solved: boolean;
  elo?: number;
  onSolve: () => void;
}) {
  return (
    <div className={`flex items-center gap-2.5 px-2 py-1.5 rounded transition-colors ${solved ? 'opacity-60' : 'hover:bg-white/[0.02]'}`}>
      {/* Checkbox */}
      <span className={`shrink-0 text-[13px] ${solved ? 'text-success' : 'text-text-muted/40'}`}>
        {solved ? '\u2713' : '\u25CB'}
      </span>

      {/* LC number */}
      <span className="text-[11px] text-text-muted tabular-nums shrink-0 w-10">#{problem.id}</span>

      {/* Title */}
      <button
        onClick={onSolve}
        className={`text-[13px] text-left truncate flex-1 min-w-0 cursor-pointer transition-colors ${
          solved ? 'text-text-muted line-through' : 'text-text-primary hover:text-accent'
        }`}
      >
        {problem.title}
      </button>

      {/* Priority pill */}
      <span className={`text-[9px] font-medium rounded-full px-2 py-0.5 shrink-0 uppercase tracking-wider ${PRIORITY_STYLE[problem.priority]}`}>
        {problem.priority}
      </span>

      {/* Elo */}
      {elo && (
        <span className="text-[10px] text-text-muted tabular-nums shrink-0 w-12 text-right">
          ~{Math.round(elo)}
        </span>
      )}
    </div>
  );
}
