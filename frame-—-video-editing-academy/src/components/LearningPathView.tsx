import { ArrowRight, ArrowUpRight, CheckCircle2, Clock } from 'lucide-react';
import { CURRICULUM, PHASES } from '../data/curriculum';
import type { ActivityEvent, AssignmentSpec, SectionId, WeekCurriculum } from '../types';

interface LearningPathViewProps {
  currentWeek: number;
  learnerName: string;
  dailyGoalHours: number;
  overallPercent: number;
  todayHours: number;
  totalPracticeHours: number;
  totalLessonsWatched: number;
  totalVerifiedLessons: number;
  totalAssignmentsCompleted: number;
  streakDays: number;
  currentPhaseObj: { code: string; title: string; weekRange: string };
  currentWeekObj: WeekCurriculum;
  upcomingAssignment: AssignmentSpec;
  recentActivity: ActivityEvent[];
  weeklyProgress: {
    weekNumber: number;
    percent: number;
    doneChecklist: number;
    totalChecklist: number;
    doneAssign: boolean;
  }[];
  phaseProgress: { phaseId: number; percent: number; done: number; total: number }[];
  onOpenWeek: (weekNumber: number) => void;
  onNavigate: (section: SectionId) => void;
}

export function LearningPathView({
  currentWeek,
  learnerName,
  dailyGoalHours,
  overallPercent,
  todayHours,
  totalPracticeHours,
  totalLessonsWatched,
  totalVerifiedLessons,
  totalAssignmentsCompleted,
  streakDays,
  currentPhaseObj,
  currentWeekObj,
  upcomingAssignment,
  recentActivity,
  weeklyProgress,
  phaseProgress,
  onOpenWeek,
  onNavigate,
}: LearningPathViewProps) {
  return (
    <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-12 sm:py-16 animate-frame-in">
      {/* Personal Learning Dashboard Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-12 border-b border-hairline">
        <div>
          <p className="text-xs font-mono text-ink-muted mb-3">
            Learning Dashboard · Phase {currentPhaseObj.code} · Week {String(currentWeek).padStart(2, '0')}
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-medium tracking-[-0.03em] text-ink max-w-2xl">
            Welcome back, {learnerName}.
          </h1>
          <p className="text-sm sm:text-base text-ink-secondary mt-3 max-w-xl leading-relaxed">
            Currently studying <span className="text-ink font-medium">{currentWeekObj.title}</span> inside {currentPhaseObj.title}. Keep your calm two-hour daily cadence.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            onClick={() => onOpenWeek(currentWeek)}
            className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-ink text-canvas text-sm font-medium hover:bg-ink/85 transition-colors cursor-pointer whitespace-nowrap"
          >
            Continue Learning
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => onNavigate('practice')}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-hairline-strong text-sm text-ink hover:bg-surface-subtle transition-colors cursor-pointer whitespace-nowrap"
          >
            <Clock className="w-3.5 h-3.5" />
            Log Practice
          </button>
        </div>
      </div>

      {/* Studio Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-6 py-10 border-b border-hairline">
        <div>
          <p className="text-xs text-ink-muted mb-1">Overall Progress</p>
          <p className="font-mono text-2xl sm:text-3xl text-ink tabular-nums">{overallPercent}%</p>
        </div>
        <div>
          <p className="text-xs text-ink-muted mb-1">Current Week</p>
          <p className="font-mono text-2xl sm:text-3xl text-ink tabular-nums">
            {String(currentWeek).padStart(2, '0')} / 24
          </p>
        </div>
        <div>
          <p className="text-xs text-ink-muted mb-1">Lessons Watched</p>
          <p className="font-mono text-2xl sm:text-3xl text-ink tabular-nums">
            {totalLessonsWatched} / {totalVerifiedLessons}
          </p>
        </div>
        <div>
          <p className="text-xs text-ink-muted mb-1">Practice Hours</p>
          <p className="font-mono text-2xl sm:text-3xl text-ink tabular-nums">{totalPracticeHours}h</p>
        </div>
        <div>
          <p className="text-xs text-ink-muted mb-1">Streak</p>
          <p className="font-mono text-2xl sm:text-3xl text-ink tabular-nums">
            {streakDays}d
          </p>
        </div>
        <div>
          <p className="text-xs text-ink-muted mb-1">Today’s Goal</p>
          <p className="font-mono text-2xl sm:text-3xl text-ink tabular-nums">
            {todayHours} / {dailyGoalHours}h
          </p>
        </div>
      </div>

      {/* Upcoming Assignment + Recent Activity Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 py-12 border-b border-hairline">
        <div className="lg:col-span-7 flex flex-col justify-between bg-surface p-7 sm:p-8 border border-hairline">
          <div>
            <div className="flex items-center justify-between gap-4 text-xs font-mono text-ink-muted mb-4">
              <span>Upcoming Assignment · Week {String(upcomingAssignment.weekNumber).padStart(2, '0')}</span>
              <span>{upcomingAssignment.difficulty} · ~{upcomingAssignment.estimatedHours}h</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-ink mb-3">
              {upcomingAssignment.title}
            </h2>
            <p className="text-sm text-ink-secondary leading-relaxed mb-6 max-w-2xl">
              {upcomingAssignment.description}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-hairline">
            <span className="text-xs text-ink-muted">
              {totalAssignmentsCompleted} of 24 assignments completed
            </span>
            <button
              onClick={() => onOpenWeek(upcomingAssignment.weekNumber)}
              className="inline-flex items-center gap-2 text-sm font-medium text-ink border-b border-ink pb-0.5 cursor-pointer hover:text-accent-muted transition-colors"
            >
              Open Week {String(upcomingAssignment.weekNumber).padStart(2, '0')}
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-mono text-ink-muted">Recent Activity</h2>
            <button
              onClick={() => onNavigate('analytics')}
              className="text-xs text-ink underline underline-offset-4 cursor-pointer hover:text-accent-muted"
            >
              View graphs
            </button>
          </div>

          {recentActivity.length === 0 ? (
            <div className="py-10 border-t border-hairline text-sm text-ink-secondary">
              No study activity recorded yet. Complete a checklist item, watch a lesson, or log a practice session to see real progress appear here.
            </div>
          ) : (
            <ul className="divide-y divide-hairline border-t border-hairline">
              {recentActivity.slice(0, 6).map((item) => (
                <li key={item.id} className="py-3.5 flex items-baseline justify-between gap-4 text-sm">
                  <span className="text-ink truncate">{item.label}</span>
                  <span className="font-mono text-xs text-ink-muted shrink-0 tabular-nums">
                    {new Date(item.timestamp).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                    })}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Complete 6-Phase Roadmap */}
      <div className="pt-14">
        <div className="mb-12">
          <p className="text-xs font-mono text-ink-muted mb-2">Learning Path</p>
          <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-ink">
            All six phases, 24 weeks.
          </h2>
        </div>

        <div className="space-y-16">
          {PHASES.map((phase) => {
            const pStat = phaseProgress.find((p) => p.phaseId === phase.id);
            const weeks = CURRICULUM.filter((w) => w.phaseId === phase.id);

            return (
              <section key={phase.id} className="border-t border-ink pt-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
                  <div className="lg:col-span-5">
                    <div className="flex items-center gap-3 text-xs font-mono text-ink-muted mb-2 tabular-nums">
                      <span>Phase {phase.code}</span>
                      <span aria-hidden="true">·</span>
                      <span>{phase.weekRange}</span>
                      <span aria-hidden="true">·</span>
                      <span>{phase.level}</span>
                    </div>
                    <h3 className="font-display text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-ink">
                      {phase.title}
                    </h3>
                  </div>

                  <div className="lg:col-span-5 text-sm text-ink-secondary leading-relaxed">
                    {phase.description}
                    <p className="text-xs text-ink-muted mt-2">
                      Software: {phase.software} · Skills: {phase.focusSkills.join(', ')}
                    </p>
                  </div>

                  <div className="lg:col-span-2 flex flex-col lg:items-end justify-center">
                    <span className="font-mono text-xl text-ink tabular-nums">
                      {pStat?.percent ?? 0}%
                    </span>
                    <div className="w-full max-w-[140px] h-1 bg-surface-subtle mt-2 overflow-hidden">
                      <div
                        className="h-full bg-ink transition-all duration-500"
                        style={{ width: `${pStat?.percent ?? 0}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Week rows */}
                <div className="divide-y divide-hairline border-y border-hairline">
                  {weeks.map((week) => {
                    const wStat = weeklyProgress.find((w) => w.weekNumber === week.weekNumber);
                    const isCurrent = week.weekNumber === currentWeek;
                    const isComplete = (wStat?.percent ?? 0) === 100;

                    return (
                      <button
                        key={week.weekNumber}
                        onClick={() => onOpenWeek(week.weekNumber)}
                        className={`group w-full py-5 px-3 -mx-3 grid grid-cols-1 md:grid-cols-12 gap-3 items-center text-left transition-colors cursor-pointer ${
                          isCurrent ? 'bg-surface' : 'hover:bg-surface/60'
                        }`}
                      >
                        <div className="md:col-span-2 flex items-center gap-3 font-mono text-xs tabular-nums">
                          <span className={isCurrent ? 'px-2 py-0.5 bg-accent text-accent-ink font-medium rounded-sm' : 'text-ink-muted'}>
                            W{String(week.weekNumber).padStart(2, '0')}
                          </span>
                          {isCurrent && <span className="text-ink font-sans font-medium">Current</span>}
                          {isComplete && !isCurrent && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-accent-muted" />
                          )}
                        </div>

                        <div className="md:col-span-5">
                          <p className="font-medium text-ink group-hover:translate-x-0.5 transition-transform">
                            {week.title}
                          </p>
                          <p className="text-xs text-ink-muted mt-0.5">{week.subtitle}</p>
                        </div>

                        <div className="md:col-span-3 text-xs text-ink-secondary">
                          {week.primarySkill} · {week.estimatedHours}h est.
                        </div>

                        <div className="md:col-span-2 flex items-center justify-between md:justify-end gap-4">
                          <span className="font-mono text-xs text-ink tabular-nums">
                            {wStat?.percent ?? 0}%
                          </span>
                          <ArrowUpRight className="w-4 h-4 text-ink-muted group-hover:text-ink transition-colors" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
