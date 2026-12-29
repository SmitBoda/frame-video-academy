import { useEffect, useState, type FormEvent } from 'react';
import { Pause, Play, RotateCcw, Trash2 } from 'lucide-react';
import { ALL_SKILLS, CURRICULUM } from '../data/curriculum';
import type { PracticeLog, SkillCategory } from '../types';
import { formatShortDate, getTodayISO } from '../utils/youtube';

interface PracticeTrackerViewProps {
  practiceLogs: PracticeLog[];
  currentWeek: number;
  dailyGoalHours: number;
  todayHours: number;
  totalPracticeHours: number;
  onAddLog: (entry: Omit<PracticeLog, 'id' | 'createdAt'>) => void;
  onDeleteLog: (id: string) => void;
}

export function PracticeTrackerView({
  practiceLogs,
  currentWeek,
  dailyGoalHours,
  todayHours,
  totalPracticeHours,
  onAddLog,
  onDeleteLog,
}: PracticeTrackerViewProps) {
  // Manual log form
  const [date, setDate] = useState(getTodayISO());
  const [hours, setHours] = useState('2');
  const [weekNumber, setWeekNumber] = useState(currentWeek);
  const [skill, setSkill] = useState<SkillCategory>('Motion Graphics');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Live Studio Stopwatch
  const [timerRunning, setTimerRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const formattedClock = (() => {
    const hrs = Math.floor(elapsedSeconds / 3600);
    const mins = Math.floor((elapsedSeconds % 3600) / 60);
    const secs = elapsedSeconds % 60;
    return [hrs, mins, secs].map((v) => String(v).padStart(2, '0')).join(':');
  })();

  const handleSaveTimer = () => {
    if (elapsedSeconds < 60) {
      setError('Practice timer needs at least 1 minute before logging.');
      return;
    }
    const hrs = Number((elapsedSeconds / 3600).toFixed(2));
    onAddLog({
      date: getTodayISO(),
      hours: hrs,
      weekNumber,
      skill,
      note: note.trim() || `Timed studio session (${formattedClock})`,
    });
    setTimerRunning(false);
    setElapsedSeconds(0);
    setError(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(hours);
    if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 16) {
      setError('Please enter valid hours between 0.1 and 16.');
      return;
    }
    setError(null);
    onAddLog({
      date,
      hours: Number(parsed.toFixed(2)),
      weekNumber,
      skill,
      note: note.trim(),
    });
    setNote('');
  };

  const goalPct = Math.min(100, Math.round((todayHours / Math.max(0.5, dailyGoalHours)) * 100));

  return (
    <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-12 sm:py-16 animate-frame-in">
      <div className="pb-10 border-b border-hairline flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <p className="text-xs font-mono text-ink-muted mb-3">Practice Tracker</p>
          <h1 className="font-display text-3xl sm:text-5xl font-medium tracking-[-0.03em] text-ink">
            Two hours of calm focus.
          </h1>
          <p className="text-sm sm:text-base text-ink-secondary mt-3 max-w-2xl leading-relaxed">
            Log every session to power your Practice Hours bar chart, Skill Radar, and 12-week Learning Activity heatmap.
          </p>
        </div>

        <div className="text-left lg:text-right">
          <p className="font-mono text-2xl sm:text-3xl text-ink tabular-nums">
            {todayHours} / {dailyGoalHours} hrs
          </p>
          <p className="text-xs text-ink-muted mt-1">Today’s goal · {goalPct}% reached</p>
          <div className="w-48 h-1.5 bg-surface-subtle mt-2 lg:ml-auto overflow-hidden">
            <div
              className="h-full bg-accent transition-all duration-500"
              style={{ width: `${goalPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Stopwatch + Log Form Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 py-12 border-b border-hairline">
        {/* Built-in Studio Stopwatch */}
        <div className="lg:col-span-5 bg-surface border border-hairline p-8 flex flex-col justify-between">
          <div>
            <p className="text-xs font-mono text-ink-muted mb-2">Live Session Timer</p>
            <p className="font-mono text-5xl sm:text-6xl font-medium tracking-[-0.04em] text-ink tabular-nums my-6">
              {formattedClock}
            </p>
            <p className="text-xs text-ink-secondary mb-6">
              Total logged across all sessions: <span className="font-mono text-ink">{totalPracticeHours} hrs</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setTimerRunning((r) => !r)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-ink text-canvas text-xs font-medium hover:bg-ink/85 transition-colors cursor-pointer"
            >
              {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {timerRunning ? 'Pause' : 'Start Timer'}
            </button>

            <button
              onClick={handleSaveTimer}
              className="px-4 py-2.5 rounded-full bg-accent text-accent-ink border border-ink/15 text-xs font-medium cursor-pointer hover:opacity-90 transition-opacity"
            >
              Log Session
            </button>

            <button
              onClick={() => {
                setTimerRunning(false);
                setElapsedSeconds(0);
              }}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-hairline-strong text-ink hover:bg-surface-subtle cursor-pointer"
              aria-label="Reset timer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Manual Practice Log Entry */}
        <form onSubmit={handleSubmit} className="lg:col-span-7 bg-surface border border-hairline p-8 space-y-5">
          <p className="text-xs font-mono text-ink-muted">Log Completed Practice</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs text-ink-muted block mb-1.5">Date</span>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full bg-canvas border border-hairline px-3.5 py-2.5 text-sm text-ink outline-none focus:border-ink"
              />
            </label>

            <label className="block">
              <span className="text-xs text-ink-muted block mb-1.5">Hours Practiced</span>
              <input
                type="number"
                step="0.25"
                min="0.25"
                max="16"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                required
                className="w-full bg-canvas border border-hairline px-3.5 py-2.5 text-sm text-ink font-mono tabular-nums outline-none focus:border-ink"
              />
            </label>

            <label className="block">
              <span className="text-xs text-ink-muted block mb-1.5">Curriculum Week</span>
              <select
                value={weekNumber}
                onChange={(e) => setWeekNumber(Number(e.target.value))}
                className="w-full bg-canvas border border-hairline px-3 py-2.5 text-sm text-ink outline-none focus:border-ink"
              >
                {CURRICULUM.map((w) => (
                  <option key={w.weekNumber} value={w.weekNumber}>
                    W{String(w.weekNumber).padStart(2, '0')} — {w.title}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-xs text-ink-muted block mb-1.5">Focus Skill</span>
              <select
                value={skill}
                onChange={(e) => setSkill(e.target.value as SkillCategory)}
                className="w-full bg-canvas border border-hairline px-3 py-2.5 text-sm text-ink outline-none focus:border-ink"
              >
                {ALL_SKILLS.map((sk) => (
                  <option key={sk} value={sk}>
                    {sk}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block">
            <span className="text-xs text-ink-muted block mb-1.5">What did you practice?</span>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Practiced Speed Graph easing on 3 lower thirds"
              className="w-full bg-canvas border border-hairline px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted outline-none focus:border-ink"
            />
          </label>

          {error && <p className="text-xs text-[#9B2C2C]">{error}</p>}

          <button
            type="submit"
            className="px-6 py-2.5 rounded-full bg-ink text-canvas text-xs font-medium hover:bg-ink/85 transition-colors cursor-pointer"
          >
            Save Practice Entry
          </button>
        </form>
      </div>

      {/* History Table */}
      <div className="pt-12">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xs font-mono text-ink-muted">Session History ({practiceLogs.length})</h2>
        </div>

        {practiceLogs.length === 0 ? (
          <div className="py-14 border-y border-hairline text-center text-sm text-ink-muted">
            No practice sessions logged yet. Start the timer or enter your first study session above.
          </div>
        ) : (
          <div className="overflow-x-auto border-y border-hairline">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-hairline text-xs font-mono text-ink-muted">
                  <th className="py-3 pr-4 font-normal">Date</th>
                  <th className="py-3 pr-4 font-normal">Week</th>
                  <th className="py-3 pr-4 font-normal">Skill</th>
                  <th className="py-3 pr-4 font-normal">Notes</th>
                  <th className="py-3 pr-4 font-normal text-right">Hours</th>
                  <th className="py-3 font-normal text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline text-sm">
                {practiceLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-surface/60">
                    <td className="py-3.5 pr-4 font-mono text-xs text-ink-secondary tabular-nums whitespace-nowrap">
                      {formatShortDate(log.date)}
                    </td>
                    <td className="py-3.5 pr-4 font-mono text-xs text-ink tabular-nums">
                      W{String(log.weekNumber).padStart(2, '0')}
                    </td>
                    <td className="py-3.5 pr-4 text-ink whitespace-nowrap">{log.skill}</td>
                    <td className="py-3.5 pr-4 text-ink-secondary">{log.note || '—'}</td>
                    <td className="py-3.5 pr-4 font-mono text-ink text-right tabular-nums whitespace-nowrap">
                      {log.hours.toFixed(2)}h
                    </td>
                    <td className="py-3.5 text-right">
                      <button
                        onClick={() => onDeleteLog(log.id)}
                        className="text-ink-muted hover:text-[#9B2C2C] p-1 cursor-pointer"
                        aria-label="Delete practice session"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
