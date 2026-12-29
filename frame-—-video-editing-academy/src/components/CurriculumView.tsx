import { useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ExternalLink,
  Play,
  Cpu,
} from 'lucide-react';
import { CURRICULUM, PHASES } from '../data/curriculum';
import type { AssignmentProgress, VideoResource } from '../types';

interface CurriculumViewProps {
  weekNumber: number;
  onSelectWeek: (weekNumber: number) => void;
  completedChecklistIds: string[];
  watchedVideoIds: string[];
  weekNote: string;
  assignmentProgress?: AssignmentProgress;
  onToggleChecklist: (itemId: string, label: string, weekNumber: number) => void;
  onToggleVideoWatched: (videoId: string, title: string, weekNumber: number) => void;
  onSetWeekNote: (weekNumber: number, content: string) => void;
  onUpdateAssignment: (
    assignmentId: string,
    weekNumber: number,
    title: string,
    patch: Partial<AssignmentProgress>
  ) => void;
  onWatchVideo: (video: VideoResource) => void;
}

export function CurriculumView({
  weekNumber,
  onSelectWeek,
  completedChecklistIds,
  watchedVideoIds,
  weekNote,
  assignmentProgress,
  onToggleChecklist,
  onToggleVideoWatched,
  onSetWeekNote,
  onUpdateAssignment,
  onWatchVideo,
}: CurriculumViewProps) {
  const week = useMemo(
    () => CURRICULUM.find((w) => w.weekNumber === weekNumber) ?? CURRICULUM[0],
    [weekNumber]
  );
  const phase = useMemo(() => PHASES.find((p) => p.id === week.phaseId) ?? PHASES[0], [week.phaseId]);

  const completedChecklistSet = new Set(completedChecklistIds);
  const watchedSet = new Set(watchedVideoIds);
  const aStatus = assignmentProgress?.status ?? 'not_started';

  const doneCount =
    week.checklist.filter((c) => completedChecklistSet.has(c.id)).length +
    week.videos.filter((v) => !v.isSearchLink && watchedSet.has(v.id)).length +
    (aStatus === 'completed' ? 1 : 0);
  const totalCount =
    week.checklist.length + week.videos.filter((v) => !v.isSearchLink).length + 1;
  const weekPct = totalCount === 0 ? 0 : Math.round((doneCount / totalCount) * 100);

  return (
    <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-10 sm:py-14 animate-frame-in">
      {/* Compact Week Selector Strip (1–24) */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-4 mb-10 border-b border-hairline" aria-label="Select week">
        {CURRICULUM.map((w) => {
          const active = w.weekNumber === week.weekNumber;
          return (
            <button
              key={w.weekNumber}
              onClick={() => onSelectWeek(w.weekNumber)}
              className={`px-3 py-1.5 rounded-full font-mono text-xs tabular-nums transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-ink text-canvas font-medium'
                  : 'text-ink-muted hover:text-ink hover:bg-surface-subtle'
              }`}
            >
              W{String(w.weekNumber).padStart(2, '0')}
            </button>
          );
        })}
      </div>

      {/* Week Hero Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-10 border-b border-hairline items-end">
        <div className="lg:col-span-8">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-ink-muted mb-3">
            <span>Phase {phase.code} · {phase.shortTitle}</span>
            <span aria-hidden="true">/</span>
            <span>Week {String(week.weekNumber).padStart(2, '0')} of 24</span>
            <span aria-hidden="true">/</span>
            <span>{week.level}</span>
            <span aria-hidden="true">/</span>
            <span>{week.software}</span>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-medium tracking-[-0.03em] text-ink mb-3">
            {week.title}
          </h1>
          <p className="text-base text-ink-secondary leading-relaxed max-w-2xl">
            {week.subtitle}
          </p>
        </div>

        <div className="lg:col-span-4 flex flex-col lg:items-end justify-end">
          <div className="flex items-baseline gap-3 mb-2">
            <span className="font-mono text-3xl text-ink tabular-nums">{weekPct}%</span>
            <span className="text-xs text-ink-muted">
              {doneCount} / {totalCount} completed · {week.estimatedHours} hrs est.
            </span>
          </div>
          <div className="w-full max-w-[260px] h-1.5 bg-surface-subtle overflow-hidden">
            <div
              className="h-full bg-ink transition-all duration-500"
              style={{ width: `${weekPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Two-Column Editorial Study Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-12">
        {/* Left Main Content (7 cols) */}
        <div className="lg:col-span-7 space-y-12">
          {/* 1. Topics & 2. Learning Objectives */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-10 pb-10 border-b border-hairline">
            <section>
              <h2 className="text-xs font-mono text-ink-muted mb-4">01 · Topics</h2>
              <ul className="space-y-2.5 text-sm text-ink leading-relaxed">
                {week.topics.map((topic) => (
                  <li key={topic} className="flex items-baseline gap-3">
                    <span className="font-mono text-xs text-ink-muted">—</span>
                    <span>{topic}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h2 className="text-xs font-mono text-ink-muted mb-4">02 · Learning Objectives</h2>
              <ul className="space-y-2.5 text-sm text-ink-secondary leading-relaxed">
                {week.objectives.map((obj) => (
                  <li key={obj} className="flex items-baseline gap-3">
                    <span className="font-mono text-xs text-ink-muted">·</span>
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* 3. Recommended Video Lessons */}
          <section className="pb-10 border-b border-hairline">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xs font-mono text-ink-muted">03 · Recommended Video Lessons (Hindi)</h2>
              <span className="text-xs text-ink-muted">Verified links & curated searches</span>
            </div>

            <div className="divide-y divide-hairline border-y border-hairline">
              {week.videos.map((video) => {
                const isWatched = watchedSet.has(video.id);
                return (
                  <div key={video.id} className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted mb-1">
                        <span>{video.channelName}</span>
                        <span aria-hidden="true">·</span>
                        <span>{video.isSearchLink ? 'YouTube Search Destination' : 'Verified Embed'}</span>
                        <span aria-hidden="true">·</span>
                        <span>{video.language}</span>
                      </div>
                      <h3 className="font-medium text-ink leading-snug">{video.title}</h3>
                      <p className="text-xs text-ink-secondary mt-1">{video.summary}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {!video.isSearchLink ? (
                        <>
                          <button
                            onClick={() => onWatchVideo(video)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-ink text-canvas text-xs font-medium hover:bg-ink/85 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <Play className="w-3 h-3" />
                            Watch
                          </button>
                          <button
                            onClick={() => onToggleVideoWatched(video.id, video.title, week.weekNumber)}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs transition-colors cursor-pointer whitespace-nowrap ${
                              isWatched
                                ? 'bg-accent border-ink/20 text-accent-ink font-medium'
                                : 'border-hairline-strong text-ink-secondary hover:text-ink'
                            }`}
                          >
                            {isWatched && <Check className="w-3 h-3" />}
                            {isWatched ? 'Watched' : 'Mark done'}
                          </button>
                        </>
                      ) : (
                        <a
                          href={video.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-hairline-strong text-xs font-medium text-ink hover:bg-surface-subtle transition-colors whitespace-nowrap"
                        >
                          Search YouTube
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 4. Practical Exercises */}
          <section className="pb-10 border-b border-hairline">
            <h2 className="text-xs font-mono text-ink-muted mb-4">04 · Practical Exercises</h2>
            <ol className="space-y-4">
              {week.exercises.map((ex, i) => (
                <li key={ex} className="flex items-baseline gap-4 text-sm text-ink leading-relaxed">
                  <span className="font-mono text-xs text-ink-muted tabular-nums shrink-0">
                    0{i + 1}
                  </span>
                  <span>{ex}</span>
                </li>
              ))}
            </ol>

            {/* 8 GB RAM optimization note */}
            <div className="mt-7 p-4 bg-surface-subtle flex items-start gap-3">
              <Cpu className="w-4 h-4 text-ink-secondary shrink-0 mt-0.5" strokeWidth={1.5} />
              <p className="text-xs text-ink-secondary leading-relaxed">
                <span className="font-medium text-ink">8 GB RAM Workflow: </span>
                {week.ramTip}
              </p>
            </div>
          </section>

          {/* 5. Weekly Assignment */}
          <section className="bg-surface border border-hairline p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-ink-muted mb-3">
              <span>05 · Weekly Assignment</span>
              <span>
                {week.assignment.difficulty} · Est. {week.assignment.estimatedHours} hrs
              </span>
            </div>
            <h3 className="font-display text-2xl font-medium tracking-[-0.02em] text-ink mb-3">
              {week.assignment.title}
            </h3>
            <p className="text-sm text-ink-secondary leading-relaxed mb-4">
              {week.assignment.description}
            </p>
            <p className="text-xs text-ink-muted mb-6">
              Deliverable: <span className="text-ink">{week.assignment.deliverable}</span> · Skills:{' '}
              {week.assignment.requiredSkills.join(', ')}
            </p>

            <div className="flex flex-wrap items-center gap-2 mb-5">
              <button
                onClick={() =>
                  onUpdateAssignment(week.assignment.id, week.weekNumber, week.assignment.title, {
                    status: 'in_progress',
                  })
                }
                className={`px-4 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  aStatus === 'in_progress'
                    ? 'bg-ink text-canvas'
                    : 'border border-hairline-strong text-ink hover:bg-surface-subtle'
                }`}
              >
                {aStatus === 'in_progress' ? 'In Progress' : 'Start Assignment'}
              </button>
              <button
                onClick={() =>
                  onUpdateAssignment(week.assignment.id, week.weekNumber, week.assignment.title, {
                    status: aStatus === 'completed' ? 'in_progress' : 'completed',
                  })
                }
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  aStatus === 'completed'
                    ? 'bg-accent text-accent-ink border border-ink/20'
                    : 'border border-hairline-strong text-ink hover:bg-surface-subtle'
                }`}
              >
                {aStatus === 'completed' && <Check className="w-3.5 h-3.5" />}
                {aStatus === 'completed' ? 'Completed' : 'Mark as Completed'}
              </button>
            </div>

            <label className="block">
              <span className="text-xs text-ink-muted block mb-1.5">Submission Notes</span>
              <textarea
                value={assignmentProgress?.submissionNotes ?? ''}
                onChange={(e) =>
                  onUpdateAssignment(week.assignment.id, week.weekNumber, week.assignment.title, {
                    submissionNotes: e.target.value,
                  })
                }
                rows={3}
                placeholder="Write notes about your render, export link, or what you want to refine..."
                className="w-full bg-canvas border border-hairline p-3 text-sm text-ink placeholder:text-ink-muted focus:border-ink outline-none resize-y"
              />
            </label>
          </section>
        </div>

        {/* Right Study Sidebar (5 cols) */}
        <div className="lg:col-span-5 space-y-10">
          {/* 6. Completion Checklist */}
          <section className="pb-8 border-b border-hairline">
            <h2 className="text-xs font-mono text-ink-muted mb-4">06 · Completion Checklist</h2>
            <ul className="space-y-3">
              {week.checklist.map((item) => {
                const checked = completedChecklistSet.has(item.id);
                return (
                  <li key={item.id}>
                    <button
                      onClick={() => onToggleChecklist(item.id, item.label, week.weekNumber)}
                      className="w-full flex items-start gap-3.5 text-left py-2 group cursor-pointer"
                    >
                      <span
                        className={`mt-0.5 w-5 h-5 rounded-sm border flex items-center justify-center shrink-0 transition-colors ${
                          checked
                            ? 'bg-accent border-ink/30 text-accent-ink'
                            : 'border-hairline-strong bg-surface group-hover:border-ink'
                        }`}
                      >
                        {checked && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
                      </span>
                      <span
                        className={`text-sm leading-relaxed transition-colors ${
                          checked ? 'line-through text-ink-muted' : 'text-ink'
                        }`}
                      >
                        {item.label}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* 7. Notes Section */}
          <section className="pb-8 border-b border-hairline">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xs font-mono text-ink-muted">07 · Week Notes</h2>
              <span className="text-xs text-ink-muted">Autosaves locally</span>
            </div>
            <p className="text-xs text-ink-secondary mb-3">{week.notesPrompt}</p>
            <textarea
              value={weekNote}
              onChange={(e) => onSetWeekNote(week.weekNumber, e.target.value)}
              rows={7}
              placeholder="Write your reflections, shortcuts, timestamps, and Hindi/English reminders..."
              className="w-full bg-surface border border-hairline p-4 text-sm text-ink placeholder:text-ink-muted focus:border-ink outline-none resize-y leading-relaxed"
            />
          </section>

          {/* 8. Estimated Time & 9. Weekly Milestone */}
          <section className="space-y-6">
            <div>
              <h2 className="text-xs font-mono text-ink-muted mb-2">08 · Estimated Practice Time</h2>
              <p className="font-mono text-2xl text-ink tabular-nums">
                {week.estimatedHours} hours
              </p>
              <p className="text-xs text-ink-muted mt-1">
                2 hours per day across 7 days (flexible pacing)
              </p>
            </div>

            <div className="pt-6 border-t border-hairline">
              <h2 className="text-xs font-mono text-ink-muted mb-2">09 · Weekly Milestone</h2>
              <p className="font-display text-xl font-medium tracking-[-0.02em] text-ink leading-snug">
                {week.milestone}
              </p>
            </div>
          </section>
        </div>
      </div>

      {/* Prev / Next Week Footer Bar */}
      <div className="mt-16 pt-8 border-t border-hairline flex items-center justify-between gap-4">
        <button
          disabled={week.weekNumber <= 1}
          onClick={() => onSelectWeek(week.weekNumber - 1)}
          className="inline-flex items-center gap-2 text-sm text-ink disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer hover:text-accent-muted transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Previous Week
        </button>

        <span className="font-mono text-xs text-ink-muted tabular-nums">
          Week {String(week.weekNumber).padStart(2, '0')} / 24
        </span>

        <button
          disabled={week.weekNumber >= 24}
          onClick={() => onSelectWeek(week.weekNumber + 1)}
          className="inline-flex items-center gap-2 text-sm text-ink disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer hover:text-accent-muted transition-colors"
        >
          Next Week
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
