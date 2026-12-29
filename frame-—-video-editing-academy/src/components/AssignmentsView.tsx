import { useMemo, useState } from 'react';
import { Check, ExternalLink, Plus, Trash2 } from 'lucide-react';
import { CURRICULUM } from '../data/curriculum';
import type { AssignmentProgress, AssignmentStatus, DifficultyLevel } from '../types';
import { isSafeHttpUrl } from '../utils/youtube';

interface AssignmentsViewProps {
  assignmentProgress: Record<string, AssignmentProgress>;
  onUpdateAssignment: (
    assignmentId: string,
    weekNumber: number,
    title: string,
    patch: Partial<AssignmentProgress>
  ) => void;
  onOpenWeek: (weekNumber: number) => void;
}

export function AssignmentsView({
  assignmentProgress,
  onUpdateAssignment,
  onOpenWeek,
}: AssignmentsViewProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | AssignmentStatus>('all');
  const [diffFilter, setDiffFilter] = useState<'all' | DifficultyLevel>('all');
  const [linkDrafts, setLinkDrafts] = useState<Record<string, string>>({});

  const items = useMemo(() => {
    return CURRICULUM.map((w) => {
      const progress = assignmentProgress[w.assignment.id] ?? {
        status: 'not_started' as AssignmentStatus,
        submissionNotes: '',
        referenceLinks: [],
        updatedAt: '',
      };
      return { week: w, assignment: w.assignment, progress };
    }).filter((entry) => {
      if (statusFilter !== 'all' && entry.progress.status !== statusFilter) return false;
      if (diffFilter !== 'all' && entry.assignment.difficulty !== diffFilter) return false;
      return true;
    });
  }, [assignmentProgress, statusFilter, diffFilter]);

  const completedCount = CURRICULUM.filter(
    (w) => assignmentProgress[w.assignment.id]?.status === 'completed'
  ).length;
  const inProgressCount = CURRICULUM.filter(
    (w) => assignmentProgress[w.assignment.id]?.status === 'in_progress'
  ).length;

  const handleAddLink = (assignmentId: string, weekNumber: number, title: string, existing: string[]) => {
    const raw = (linkDrafts[assignmentId] ?? '').trim();
    if (!raw) return;
    const normalized = raw.startsWith('http') ? raw : `https://${raw}`;
    if (!isSafeHttpUrl(normalized)) return;
    onUpdateAssignment(assignmentId, weekNumber, title, {
      referenceLinks: [...existing, normalized],
    });
    setLinkDrafts((prev) => ({ ...prev, [assignmentId]: '' }));
  };

  return (
    <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-12 sm:py-16 animate-frame-in">
      <div className="pb-10 border-b border-hairline flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <p className="text-xs font-mono text-ink-muted mb-3">Practice & Briefs</p>
          <h1 className="font-display text-3xl sm:text-5xl font-medium tracking-[-0.03em] text-ink">
            Weekly Assignments
          </h1>
          <p className="text-sm sm:text-base text-ink-secondary mt-3 max-w-2xl leading-relaxed">
            Twenty-four practical editing and motion briefs built to become real portfolio pieces.
          </p>
        </div>

        <div className="flex items-center gap-6 font-mono text-xs tabular-nums text-ink-secondary shrink-0">
          <span>{completedCount} completed</span>
          <span>·</span>
          <span>{inProgressCount} active</span>
          <span>·</span>
          <span>{24 - completedCount} remaining</span>
        </div>
      </div>

      {/* Filters */}
      <div className="py-6 border-b border-hairline flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'not_started', 'in_progress', 'completed'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 rounded-full text-xs cursor-pointer transition-colors whitespace-nowrap ${
                statusFilter === st
                  ? 'bg-ink text-canvas font-medium'
                  : 'border border-hairline text-ink-secondary hover:text-ink'
              }`}
            >
              {st === 'all'
                ? 'All'
                : st === 'not_started'
                ? 'Not Started'
                : st === 'in_progress'
                ? 'In Progress'
                : 'Completed'}
            </button>
          ))}
        </div>

        <select
          value={diffFilter}
          onChange={(e) => setDiffFilter(e.target.value as 'all' | DifficultyLevel)}
          className="bg-surface border border-hairline px-3 py-2 text-xs text-ink outline-none focus:border-ink"
          aria-label="Filter by difficulty"
        >
          <option value="all">All Levels</option>
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>
      </div>

      {/* Assignment List */}
      <div className="divide-y divide-hairline">
        {items.map(({ assignment, progress }) => {
          const isDone = progress.status === 'completed';
          const isActive = progress.status === 'in_progress';
          const draft = linkDrafts[assignment.id] ?? '';

          return (
            <article key={assignment.id} className="py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-6">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-ink-muted mb-2 tabular-nums">
                  <span>Week {String(assignment.weekNumber).padStart(2, '0')}</span>
                  <span aria-hidden="true">·</span>
                  <span>{assignment.difficulty}</span>
                  <span aria-hidden="true">·</span>
                  <span>~{assignment.estimatedHours} hrs</span>
                </div>
                <h2 className="font-display text-2xl font-medium tracking-[-0.02em] text-ink mb-2">
                  {assignment.title}
                </h2>
                <p className="text-sm text-ink-secondary leading-relaxed mb-4">
                  {assignment.description}
                </p>
                <p className="text-xs text-ink-muted mb-5">
                  Skills: {assignment.requiredSkills.join(', ')} · Deliverable: {assignment.deliverable}
                </p>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() =>
                      onUpdateAssignment(assignment.id, assignment.weekNumber, assignment.title, {
                        status: 'in_progress',
                      })
                    }
                    className={`px-4 py-2 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-ink text-canvas'
                        : 'border border-hairline-strong text-ink hover:bg-surface-subtle'
                    }`}
                  >
                    {isActive ? 'In Progress' : 'Start Assignment'}
                  </button>
                  <button
                    onClick={() =>
                      onUpdateAssignment(assignment.id, assignment.weekNumber, assignment.title, {
                        status: isDone ? 'in_progress' : 'completed',
                      })
                    }
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                      isDone
                        ? 'bg-accent text-accent-ink border border-ink/20'
                        : 'border border-hairline-strong text-ink hover:bg-surface-subtle'
                    }`}
                  >
                    {isDone && <Check className="w-3.5 h-3.5" />}
                    {isDone ? 'Completed' : 'Mark Completed'}
                  </button>
                  <button
                    onClick={() => onOpenWeek(assignment.weekNumber)}
                    className="px-3 py-2 text-xs text-ink-secondary underline underline-offset-4 hover:text-ink cursor-pointer"
                  >
                    Open week
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6 space-y-4">
                <div>
                  <label className="text-xs text-ink-muted block mb-1.5">Submission Notes</label>
                  <textarea
                    value={progress.submissionNotes}
                    onChange={(e) =>
                      onUpdateAssignment(assignment.id, assignment.weekNumber, assignment.title, {
                        submissionNotes: e.target.value,
                      })
                    }
                    rows={3}
                    placeholder="Record export details, Drive/YouTube link, or self-critique..."
                    className="w-full bg-surface border border-hairline p-3 text-sm text-ink placeholder:text-ink-muted focus:border-ink outline-none resize-y"
                  />
                </div>

                <div>
                  <span className="text-xs text-ink-muted block mb-1.5">Personal Reference Links</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="url"
                      value={draft}
                      onChange={(e) =>
                        setLinkDrafts((prev) => ({ ...prev, [assignment.id]: e.target.value }))
                      }
                      placeholder="https://..."
                      className="flex-1 bg-surface border border-hairline px-3 py-2 text-xs text-ink placeholder:text-ink-muted focus:border-ink outline-none"
                    />
                    <button
                      onClick={() =>
                        handleAddLink(
                          assignment.id,
                          assignment.weekNumber,
                          assignment.title,
                          progress.referenceLinks
                        )
                      }
                      className="inline-flex items-center gap-1 px-3.5 py-2 border border-hairline-strong text-xs font-medium text-ink hover:bg-surface-subtle cursor-pointer whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add
                    </button>
                  </div>

                  {progress.referenceLinks.length > 0 && (
                    <ul className="mt-2.5 space-y-1.5">
                      {progress.referenceLinks.map((url, idx) => (
                        <li
                          key={`${url}-${idx}`}
                          className="flex items-center justify-between gap-2 text-xs bg-surface px-3 py-1.5 border border-hairline"
                        >
                          <a
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-ink hover:underline truncate"
                          >
                            <ExternalLink className="w-3 h-3 shrink-0" />
                            <span className="truncate">{url}</span>
                          </a>
                          <button
                            onClick={() =>
                              onUpdateAssignment(assignment.id, assignment.weekNumber, assignment.title, {
                                referenceLinks: progress.referenceLinks.filter((_, i) => i !== idx),
                              })
                            }
                            className="text-ink-muted hover:text-[#9B2C2C] cursor-pointer shrink-0"
                            aria-label="Remove reference link"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {items.length === 0 && (
        <div className="py-16 text-center text-sm text-ink-muted">
          No assignments match the selected filters.
        </div>
      )}
    </div>
  );
}
