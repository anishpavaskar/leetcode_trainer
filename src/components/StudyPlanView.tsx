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
  'MUST DO': 'text-failure bg-failure/10 border-failure/20',
  'HIGH': 'text-warning bg-warning/10 border-warning/20',
  'STRETCH': 'text-text-muted bg-white/[0.04] border-white/10',
  'DRILL': 'text-accent bg-accent/10 border-accent/20',
};

const PRIORITY_SHORT: Record<PlanPriority, string> = {
  'MUST DO': 'M',
  'HIGH': 'H',
  'STRETCH': 'S',
  'DRILL': 'D',
};

const PRIORITY_ORDER: Record<PlanPriority, number> = {
  'MUST DO': 0,
  'HIGH': 1,
  'STRETCH': 2,
  'DRILL': 3,
};

const ELO_COLOR = (elo: number) =>
  elo < 1400 ? 'text-success' : elo < 1700 ? 'text-accent' : elo < 2000 ? 'text-warning' : 'text-failure';

// ═══════════════════════════════════════════════════════════════════
//  PROGRESS BAR
// ═══════════════════════════════════════════════════════════════════

function ProgressBar({ done, total, height = 'h-1', className = '' }: { done: number; total: number; height?: string; className?: string }) {
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  return (
    <div className={`w-full ${height} bg-white/[0.06] rounded-full overflow-hidden ${className}`}>
      <div
        className={`h-full rounded-full transition-all duration-500 ${pct === 100 ? 'bg-success' : 'bg-accent'}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  CHEVRON
// ═══════════════════════════════════════════════════════════════════

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      className={`shrink-0 text-text-muted transition-transform duration-200 ${open ? 'rotate-90' : ''}`}
    >
      <path d="M9 18l6-6-6-6" />
    </svg>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  MAIN VIEW
// ═══════════════════════════════════════════════════════════════════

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
  const pct = totalCount > 0 ? Math.round((totalDone / totalCount) * 100) : 0;

  // Find next unsolved problem by priority
  const nextProblem = useMemo(() => {
    const unsolved = allProblems
      .filter(p => !p.completed && !solvedIds.has(p.id))
      .sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);
    return unsolved[0] ?? null;
  }, [allProblems, solvedIds]);

  // Find current day (first day with incomplete problems)
  const currentDayIndex = useMemo(() => {
    if (!isStructured) return -1;
    for (let i = 0; i < plan.days.length; i++) {
      const probs = plan.days[i].sections.flatMap(s => s.problems);
      if (probs.some(p => !p.completed && !solvedIds.has(p.id))) return i;
    }
    return plan.days.length - 1;
  }, [plan.days, solvedIds, isStructured]);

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
      <div className="max-w-[900px] mx-auto px-4 sm:px-8 md:px-12 py-10">

        {/* ── Plan Header ────────────────────────────────────── */}
        <div className="mb-8">
          <div className="flex items-start justify-between mb-4">
            <div className="min-w-0">
              <h2 className="text-[20px] font-semibold text-text-primary tracking-tight leading-tight truncate">
                {plan.name}
              </h2>
              <p className="text-[13px] text-text-muted mt-1.5 tabular-nums">
                {totalDone}/{totalCount} completed
                {pct > 0 && pct < 100 && <span className="text-text-muted/60 ml-1">({pct}%)</span>}
              </p>
            </div>
            <button
              onClick={onDeletePlan}
              className="text-[10px] text-text-muted hover:text-failure cursor-pointer transition-colors shrink-0 mt-1"
            >
              Delete plan
            </button>
          </div>

          {/* Full-width progress bar */}
          <ProgressBar done={totalDone} total={totalCount} height="h-1.5" className="mb-5" />

          {/* Start Next button */}
          {nextProblem && (
            <button
              onClick={onStartNext}
              className="rounded-full bg-accent text-white font-medium text-[13px] px-5 py-2 cursor-pointer transition-all duration-150 hover:brightness-110 inline-flex items-center gap-2"
            >
              <span>Start Next</span>
              <span className="opacity-70 text-[12px]">#{nextProblem.id} {nextProblem.title}</span>
            </button>
          )}
          {totalDone === totalCount && totalCount > 0 && (
            <span className="text-[13px] text-success font-semibold">Plan complete!</span>
          )}
        </div>

        {/* ── Day Cards / Flat List ──────────────────────────── */}
        <div className="space-y-5">
          {isStructured ? (
            plan.days.map((day, i) => (
              <DayCard
                key={day.day}
                day={day}
                solvedIds={solvedIds}
                libraryMap={libraryMap}
                defaultOpen={i === currentDayIndex}
                onSolveProblem={onSolveProblem}
                onStartSection={(sectionProblems) => {
                  const queue = buildQueue(sectionProblems);
                  if (queue.length > 0) onStartSection(queue);
                }}
                onStartDay={() => {
                  const allDayProbs = day.sections.flatMap(s => s.problems);
                  const queue = buildQueue(allDayProbs);
                  if (queue.length > 0) onStartSection(queue);
                }}
              />
            ))
          ) : (
            <FlatPlanCard
              problems={plan.problems}
              solvedIds={solvedIds}
              libraryMap={libraryMap}
              onSolveProblem={onSolveProblem}
              onStartAll={() => {
                const queue = buildQueue(plan.problems);
                if (queue.length > 0) onStartSection(queue);
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  DAY CARD (Collapsible Accordion)
// ═══════════════════════════════════════════════════════════════════

function DayCard({
  day,
  solvedIds,
  libraryMap,
  defaultOpen,
  onSolveProblem,
  onStartSection,
  onStartDay,
}: {
  day: StudyPlanDay;
  solvedIds: Set<number>;
  libraryMap: Map<number, LibraryProblem>;
  defaultOpen: boolean;
  onSolveProblem: (id: number) => void;
  onStartSection: (problems: StudyPlanProblem[]) => void;
  onStartDay: () => void;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const allProbs = day.sections.flatMap(s => s.problems);
  const done = allProbs.filter(p => p.completed || solvedIds.has(p.id)).length;
  const total = allProbs.length;
  const isComplete = done === total && total > 0;
  const remaining = total - done;

  return (
    <div className={`rounded-lg border overflow-hidden transition-colors duration-200 ${
      isComplete
        ? 'bg-surface/50 border-success/10'
        : open
          ? 'bg-surface border-white/[0.08]'
          : 'bg-surface/80 border-white/[0.05] hover:border-white/[0.08]'
    }`}>
      {/* Day header — always visible, clickable */}
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-3 px-6 py-4 cursor-pointer select-none text-left"
      >
        <Chevron open={open} />
        <span className="text-[11px] font-bold text-accent uppercase tracking-[0.06em] shrink-0">
          Day {day.day}
        </span>
        <span className={`text-[14px] font-semibold truncate min-w-0 ${isComplete ? 'text-text-muted' : 'text-text-primary'}`}>
          {day.title}
        </span>
        <span className="ml-auto flex items-center gap-3 shrink-0">
          <span className="text-[11px] text-text-muted tabular-nums">{done}/{total}</span>
          {/* Mini progress bar in header */}
          <div className="w-16 h-1 bg-white/[0.06] rounded-full overflow-hidden hidden sm:block">
            <div
              className={`h-full rounded-full transition-all duration-300 ${isComplete ? 'bg-success' : 'bg-accent'}`}
              style={{ width: `${total > 0 ? (done / total) * 100 : 0}%` }}
            />
          </div>
        </span>
      </button>

      {/* Expanded content */}
      {open && (
        <div className="px-6 pb-6">
          {/* Sections */}
          <div className="space-y-0">
            {day.sections.map((section, si) => (
              <SectionBlock
                key={si}
                section={section}
                solvedIds={solvedIds}
                libraryMap={libraryMap}
                showSeparator={si > 0}
                onSolveProblem={onSolveProblem}
                onStartSection={() => onStartSection(section.problems)}
              />
            ))}
          </div>

          {/* Start Day Session button */}
          {remaining > 0 && (
            <div className="mt-5 pt-4 border-t border-white/[0.05]">
              <button
                onClick={onStartDay}
                className="rounded-md border border-accent/30 text-accent font-medium text-[12px] px-4 py-2 cursor-pointer transition-all duration-150 hover:bg-accent/5"
              >
                Start Day {day.day} Session ({remaining} problem{remaining !== 1 ? 's' : ''})
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  SECTION BLOCK (inside a day card)
// ═══════════════════════════════════════════════════════════════════

function SectionBlock({
  section,
  solvedIds,
  libraryMap,
  showSeparator,
  onSolveProblem,
  onStartSection,
}: {
  section: StudyPlanSection;
  solvedIds: Set<number>;
  libraryMap: Map<number, LibraryProblem>;
  showSeparator: boolean;
  onSolveProblem: (id: number) => void;
  onStartSection: () => void;
}) {
  const [showTips, setShowTips] = useState(false);
  const done = section.problems.filter(p => p.completed || solvedIds.has(p.id)).length;
  const total = section.problems.length;
  const remaining = total - done;

  return (
    <div className={showSeparator ? 'mt-4 pt-4 border-t border-white/[0.05]' : 'mt-1'}>
      {/* Section header */}
      <div className="flex items-center gap-2 mb-2">
        <span className="text-[12px] font-medium text-text-secondary uppercase tracking-[0.04em]">
          {section.name}
        </span>
        {section.timeEstimate && (
          <span className="text-[10px] text-text-muted">({section.timeEstimate})</span>
        )}
        <span className="ml-auto text-[10px] text-text-muted tabular-nums">{done}/{total}</span>
      </div>

      {/* Problem rows */}
      <div className="space-y-0">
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

      {/* Section actions row */}
      <div className="flex items-center gap-3 mt-2">
        {remaining > 0 && (
          <button
            onClick={onStartSection}
            className="text-[10px] font-medium text-accent border border-accent/20 rounded-md px-3 py-1 cursor-pointer transition-all duration-150 hover:bg-accent/5"
          >
            Start Section ({remaining})
          </button>
        )}
        {section.tips.length > 0 && (
          <button
            onClick={() => setShowTips(!showTips)}
            className="text-[10px] font-medium text-text-muted hover:text-text-secondary cursor-pointer transition-colors flex items-center gap-1"
          >
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`transition-transform duration-150 ${showTips ? 'rotate-90' : ''}`}>
              <path d="M9 18l6-6-6-6" />
            </svg>
            {showTips ? 'Hide tips' : 'Show tips'}
          </button>
        )}
      </div>

      {/* Tips */}
      {showTips && section.tips.length > 0 && (
        <div className="mt-2.5 ml-1 pl-3 border-l-[3px] border-accent/20 space-y-1">
          {section.tips.map((tip, i) => (
            <p key={i} className="text-[13px] text-text-muted leading-[1.6]">{tip}</p>
          ))}
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  FLAT PLAN CARD (no day structure)
// ═══════════════════════════════════════════════════════════════════

function FlatPlanCard({
  problems,
  solvedIds,
  libraryMap,
  onSolveProblem,
  onStartAll,
}: {
  problems: StudyPlanProblem[];
  solvedIds: Set<number>;
  libraryMap: Map<number, LibraryProblem>;
  onSolveProblem: (id: number) => void;
  onStartAll: () => void;
}) {
  const done = problems.filter(p => p.completed || solvedIds.has(p.id)).length;
  const remaining = problems.length - done;

  return (
    <div className="rounded-lg bg-surface border border-white/[0.08] overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 px-6 py-4 border-b border-white/[0.05]">
        <span className="text-[12px] font-medium text-text-secondary uppercase tracking-[0.04em]">All Problems</span>
        <span className="ml-auto text-[11px] text-text-muted tabular-nums">{done}/{problems.length}</span>
      </div>

      {/* Problems */}
      <div className="px-6 py-3">
        {problems.map(p => (
          <ProblemRow
            key={p.id}
            problem={p}
            solved={p.completed || solvedIds.has(p.id)}
            elo={libraryMap.get(p.id)?.elo}
            onSolve={() => onSolveProblem(p.id)}
          />
        ))}
      </div>

      {/* Footer */}
      {remaining > 0 && (
        <div className="px-6 py-4 border-t border-white/[0.05]">
          <button
            onClick={onStartAll}
            className="rounded-md border border-accent/30 text-accent font-medium text-[12px] px-4 py-2 cursor-pointer transition-all duration-150 hover:bg-accent/5"
          >
            Start Session ({remaining} remaining)
          </button>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  PROBLEM ROW
// ═══════════════════════════════════════════════════════════════════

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
    <div
      className={`flex items-center gap-3 px-3 py-2.5 -mx-1 rounded-md transition-colors duration-100 group ${
        solved ? '' : 'hover:bg-white/[0.025] cursor-pointer'
      }`}
      onClick={solved ? undefined : onSolve}
    >
      {/* Checkbox */}
      <span className={`shrink-0 w-4 h-4 rounded-full flex items-center justify-center text-[10px] ${
        solved
          ? 'bg-success/15 text-success'
          : 'border border-white/15 text-transparent group-hover:border-white/25'
      }`}>
        {solved && '\u2713'}
      </span>

      {/* LC number */}
      <span className="text-[11px] text-text-muted tabular-nums font-mono shrink-0 w-10">
        #{problem.id}
      </span>

      {/* Title */}
      <span className={`text-[13px] text-left truncate flex-1 min-w-0 transition-colors ${
        solved ? 'text-text-muted/60 line-through' : 'text-text-primary group-hover:text-accent'
      }`}>
        {problem.title}
      </span>

      {/* Elo badge — hidden on narrow screens */}
      {elo != null && (
        <span className={`text-[10px] tabular-nums font-mono shrink-0 hidden sm:inline ${ELO_COLOR(elo)}`}>
          ~{Math.round(elo)}
        </span>
      )}

      {/* Priority pill — full on desktop, letter on mobile */}
      <span className={`text-[9px] font-semibold rounded-full border shrink-0 uppercase tracking-wider ${PRIORITY_STYLE[problem.priority]}`}>
        {/* Desktop: full text */}
        <span className="hidden sm:inline px-2 py-0.5">{problem.priority}</span>
        {/* Mobile: single letter */}
        <span className="sm:hidden w-5 h-5 flex items-center justify-center">{PRIORITY_SHORT[problem.priority]}</span>
      </span>
    </div>
  );
}
