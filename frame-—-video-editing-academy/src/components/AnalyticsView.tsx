import { useState } from 'react';
import type { SkillCategory } from '../types';
import { formatShortDate } from '../utils/youtube';

interface AnalyticsViewProps {
  overallPercent: number;
  totalDoneUnits: number;
  totalUnits: number;
  totalPracticeHours: number;
  totalAssignmentsCompleted: number;
  totalLessonsWatched: number;
  streakDays: number;
  dailyGoalHours: number;
  weeklyProgress: {
    weekNumber: number;
    title: string;
    percent: number;
    doneItems: number;
    totalItems: number;
  }[];
  dailyPractice: { date: string; hours: number }[];
  weeklyPractice: { label: string; hours: number }[];
  skillScores: { skill: SkillCategory; score: number; completedCount: number; hours: number }[];
  heatmapDays: { date: string; hours: number; level: 0 | 1 | 2 | 3 | 4 }[];
  onOpenWeek: (weekNumber: number) => void;
}

export function AnalyticsView({
  overallPercent,
  totalDoneUnits,
  totalUnits,
  totalPracticeHours,
  totalAssignmentsCompleted,
  totalLessonsWatched,
  streakDays,
  dailyGoalHours,
  weeklyProgress,
  dailyPractice,
  weeklyPractice,
  skillScores,
  heatmapDays,
  onOpenWeek,
}: AnalyticsViewProps) {
  const [practiceMode, setPracticeMode] = useState<'daily' | 'weekly'>('daily');
  const [hoveredWeek, setHoveredWeek] = useState<number | null>(null);
  const [hoveredHeat, setHoveredHeat] = useState<{ date: string; hours: number } | null>(null);

  // Graph 1: Weekly Learning Progress Line Chart coordinates (viewBox 760 x 240)
  const lineW = 760;
  const lineH = 220;
  const padX = 36;
  const padY = 24;
  const chartW = lineW - padX * 2;
  const chartH = lineH - padY * 2;

  const linePoints = weeklyProgress.map((wp, idx) => {
    const x = padX + (idx / Math.max(1, weeklyProgress.length - 1)) * chartW;
    const y = padY + (1 - wp.percent / 100) * chartH;
    return { ...wp, x, y };
  });
  const polylinePath = linePoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const areaPath = `M ${padX},${padY + chartH} L ${polylinePath.replace(/ /g, ' L ')} L ${padX + chartW},${padY + chartH} Z`;

  const activeHoverWeek =
    hoveredWeek !== null ? linePoints.find((p) => p.weekNumber === hoveredWeek) ?? null : null;

  // Graph 2: Practice Hours Bar Chart
  const barData = practiceMode === 'daily' ? dailyPractice : weeklyPractice;
  const maxBar = Math.max(
    practiceMode === 'daily' ? dailyGoalHours * 1.25 : dailyGoalHours * 7,
    ...barData.map((d) => d.hours),
    1
  );

  // Graph 3: Radar Chart (6 axes, viewBox 360 x 320)
  const rCenterX = 180;
  const rCenterY = 160;
  const rRadius = 104;
  const radarAxes = skillScores.map((s, i) => {
    const angle = (Math.PI * 2 * i) / skillScores.length - Math.PI / 2;
    const xOuter = rCenterX + Math.cos(angle) * rRadius;
    const yOuter = rCenterY + Math.sin(angle) * rRadius;
    const xLabel = rCenterX + Math.cos(angle) * (rRadius + 28);
    const yLabel = rCenterY + Math.sin(angle) * (rRadius + 22);
    const valR = (Math.max(4, s.score) / 100) * rRadius;
    const xVal = rCenterX + Math.cos(angle) * valR;
    const yVal = rCenterY + Math.sin(angle) * valR;
    return { ...s, xOuter, yOuter, xLabel, yLabel, xVal, yVal, angle };
  });
  const radarPolygon = radarAxes.map((a) => `${a.xVal.toFixed(1)},${a.yVal.toFixed(1)}`).join(' ');

  // Graph 4: Circular Course Completion Arc
  const circR = 78;
  const circLen = 2 * Math.PI * circR;
  const circOffset = circLen - (overallPercent / 100) * circLen;

  // Graph 5: Heatmap grouped by 12 columns (weeks) x 7 rows (days)
  const heatColumns = Array.from({ length: 12 }, (_, col) =>
    heatmapDays.slice(col * 7, col * 7 + 7)
  );
  const heatColor = (lvl: 0 | 1 | 2 | 3 | 4) => {
    switch (lvl) {
      case 0:
        return '#E8E8E1';
      case 1:
        return '#D9E5A3';
      case 2:
        return '#C7E83A';
      case 3:
        return '#7BA21E';
      case 4:
        return '#242424';
    }
  };

  return (
    <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-12 sm:py-16 animate-frame-in">
      <div className="pb-10 border-b border-hairline flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <p className="text-xs font-mono text-ink-muted mb-3">Progress Analytics</p>
          <h1 className="font-display text-3xl sm:text-5xl font-medium tracking-[-0.03em] text-ink">
            Real data from your practice.
          </h1>
          <p className="text-sm sm:text-base text-ink-secondary mt-3 max-w-2xl leading-relaxed">
            Every line, bar, and cell updates immediately from your completed checklists, watched videos, finished assignments, and logged practice hours—never placeholder data.
          </p>
        </div>

        <div className="flex items-center gap-6 font-mono text-xs tabular-nums text-ink-secondary shrink-0">
          <span>{totalPracticeHours} hrs logged</span>
          <span>·</span>
          <span>{totalLessonsWatched} watched</span>
          <span>·</span>
          <span>{totalAssignmentsCompleted}/24 assignments</span>
        </div>
      </div>

      {/* Top Row: Graph 4 (Completion Ring) + Graph 1 (24-Week Line Chart) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 py-12 border-b border-hairline">
        {/* Graph 4 — Course Completion Circular Arc */}
        <div className="lg:col-span-4 bg-surface border border-hairline p-8 flex flex-col justify-between">
          <div>
            <p className="text-xs font-mono text-ink-muted mb-1">Graph 04</p>
            <h2 className="font-display text-2xl font-medium tracking-[-0.02em] text-ink">
              Course Completion
            </h2>
          </div>

          <div className="relative flex items-center justify-center my-8">
            <svg width="196" height="196" viewBox="0 0 196 196" aria-label={`Overall completion ${overallPercent} percent`}>
              <circle
                cx="98"
                cy="98"
                r={circR}
                fill="none"
                stroke="#EAEAE4"
                strokeWidth="10"
              />
              <circle
                cx="98"
                cy="98"
                r={circR}
                fill="none"
                stroke="#242424"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circLen}
                strokeDashoffset={circOffset}
                transform="rotate(-90 98 98)"
                className="transition-all duration-700"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono text-4xl font-medium text-ink tabular-nums">
                {overallPercent}%
              </span>
              <span className="text-xs text-ink-muted mt-1 tabular-nums">
                {totalDoneUnits} / {totalUnits} units
              </span>
            </div>
          </div>

          <div className="pt-5 border-t border-hairline flex items-center justify-between text-xs text-ink-secondary tabular-nums">
            <span>Active Streak</span>
            <span className="font-mono text-ink">{streakDays} {streakDays === 1 ? 'day' : 'days'}</span>
          </div>
        </div>

        {/* Graph 1 — Weekly Learning Progress Line Graph */}
        <div className="lg:col-span-8 bg-surface border border-hairline p-8 flex flex-col justify-between">
          <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-mono text-ink-muted mb-1">Graph 01</p>
              <h2 className="font-display text-2xl font-medium tracking-[-0.02em] text-ink">
                Weekly Learning Progress
              </h2>
            </div>
            <div className="text-right min-h-[36px]">
              {activeHoverWeek ? (
                <div>
                  <p className="font-mono text-xs text-ink tabular-nums">
                    Week {String(activeHoverWeek.weekNumber).padStart(2, '0')} · {activeHoverWeek.percent}%
                  </p>
                  <p className="text-xs text-ink-muted truncate max-w-[240px]">
                    {activeHoverWeek.title}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-ink-muted">Hover or click any week point</p>
              )}
            </div>
          </div>

          <div className="w-full overflow-x-auto">
            <svg viewBox={`0 0 ${lineW} ${lineH}`} className="w-full min-w-[520px] h-auto" role="img" aria-label="Line graph of completion across 24 weeks">
              {/* Horizontal grid lines */}
              {[0, 25, 50, 75, 100].map((val) => {
                const y = padY + (1 - val / 100) * chartH;
                return (
                  <g key={val}>
                    <line
                      x1={padX}
                      y1={y}
                      x2={lineW - padX}
                      y2={y}
                      stroke="rgba(36,36,36,0.08)"
                      strokeWidth="1"
                    />
                    <text
                      x={padX - 8}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-[#767670] text-[10px] font-mono tabular-nums"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}

              {/* Soft fill */}
              <path d={areaPath} fill="rgba(199,232,58,0.18)" />

              {/* Progress polyline */}
              <polyline
                fill="none"
                stroke="#242424"
                strokeWidth="2"
                strokeLinejoin="round"
                strokeLinecap="round"
                points={polylinePath}
              />

              {/* Interactive nodes */}
              {linePoints.map((pt) => {
                const active = hoveredWeek === pt.weekNumber;
                return (
                  <g key={pt.weekNumber}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={active ? 6 : pt.percent > 0 ? 4 : 3}
                      fill={pt.percent === 100 ? '#C7E83A' : pt.percent > 0 ? '#242424' : '#F4F4F1'}
                      stroke="#242424"
                      strokeWidth="1.5"
                      className="cursor-pointer transition-all"
                      onMouseEnter={() => setHoveredWeek(pt.weekNumber)}
                      onMouseLeave={() => setHoveredWeek(null)}
                      onClick={() => onOpenWeek(pt.weekNumber)}
                    />
                    {(pt.weekNumber === 1 || pt.weekNumber % 4 === 0) && (
                      <text
                        x={pt.x}
                        y={lineH - 4}
                        textAnchor="middle"
                        className="fill-[#767670] text-[10px] font-mono tabular-nums"
                      >
                        W{pt.weekNumber}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </div>

      {/* Middle Row: Graph 2 (Practice Hours Bar Chart) + Graph 3 (Skill Radar Chart) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 py-12 border-b border-hairline">
        {/* Graph 2 — Practice Hours */}
        <div className="lg:col-span-7 bg-surface border border-hairline p-8 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-mono text-ink-muted mb-1">Graph 02</p>
              <h2 className="font-display text-2xl font-medium tracking-[-0.02em] text-ink">
                Practice Hours
              </h2>
            </div>

            <div className="inline-flex items-center p-1 bg-canvas border border-hairline rounded-full">
              <button
                onClick={() => setPracticeMode('daily')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                  practiceMode === 'daily' ? 'bg-ink text-canvas' : 'text-ink-secondary hover:text-ink'
                }`}
              >
                Daily (14d)
              </button>
              <button
                onClick={() => setPracticeMode('weekly')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                  practiceMode === 'weekly' ? 'bg-ink text-canvas' : 'text-ink-secondary hover:text-ink'
                }`}
              >
                Weekly (12w)
              </button>
            </div>
          </div>

          <div className="h-[220px] flex items-end gap-2 sm:gap-3 pt-4 border-b border-hairline relative">
            {/* Goal line indicator */}
            {practiceMode === 'daily' && (
              <div
                className="absolute left-0 right-0 border-t border-dashed border-ink/30 pointer-events-none"
                style={{ bottom: `${Math.min(95, (dailyGoalHours / maxBar) * 100)}%` }}
              >
                <span className="absolute right-0 -top-5 text-[10px] font-mono text-ink-muted tabular-nums">
                  Goal {dailyGoalHours}h
                </span>
              </div>
            )}

            {barData.map((d, i) => {
              const hPct = Math.max(d.hours > 0 ? 4 : 0, (d.hours / maxBar) * 100);
              const label =
                'date' in d ? formatShortDate(d.date).split(' ')[0] : d.label;
              const hitGoal =
                practiceMode === 'daily' ? d.hours >= dailyGoalHours : d.hours >= dailyGoalHours * 5;
              return (
                <div
                  key={i}
                  className="flex-1 h-full flex flex-col justify-end items-center group"
                  title={`${'date' in d ? d.date : d.label}: ${d.hours} hrs`}
                >
                  <span className="text-[10px] font-mono text-ink-muted opacity-0 group-hover:opacity-100 transition-opacity mb-1 tabular-nums">
                    {d.hours}h
                  </span>
                  <div
                    className={`w-full transition-all duration-500 ${
                      hitGoal ? 'bg-accent border border-ink/15' : d.hours > 0 ? 'bg-ink' : 'bg-surface-subtle'
                    }`}
                    style={{ height: d.hours > 0 ? `${hPct}%` : '2px' }}
                  />
                  <span className="text-[10px] font-mono text-ink-muted mt-2 tabular-nums truncate w-full text-center">
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Graph 3 — Skill Development Radar Chart */}
        <div className="lg:col-span-5 bg-surface border border-hairline p-8 flex flex-col justify-between">
          <div>
            <p className="text-xs font-mono text-ink-muted mb-1">Graph 03</p>
            <h2 className="font-display text-2xl font-medium tracking-[-0.02em] text-ink">
              Skill Development
            </h2>
          </div>

          <div className="flex items-center justify-center my-4">
            <svg viewBox="0 0 360 320" className="w-full max-w-[330px] h-auto" role="img" aria-label="Skill development radar chart">
              {/* Concentric rings */}
              {[0.25, 0.5, 0.75, 1].map((scale) => {
                const pts = radarAxes
                  .map((a) => {
                    const x = rCenterX + Math.cos(a.angle) * rRadius * scale;
                    const y = rCenterY + Math.sin(a.angle) * rRadius * scale;
                    return `${x.toFixed(1)},${y.toFixed(1)}`;
                  })
                  .join(' ');
                return (
                  <polygon
                    key={scale}
                    points={pts}
                    fill="none"
                    stroke="rgba(36,36,36,0.1)"
                    strokeWidth="1"
                  />
                );
              })}

              {/* Radial axis lines */}
              {radarAxes.map((a) => (
                <line
                  key={`ax-${a.skill}`}
                  x1={rCenterX}
                  y1={rCenterY}
                  x2={a.xOuter}
                  y2={a.yOuter}
                  stroke="rgba(36,36,36,0.1)"
                  strokeWidth="1"
                />
              ))}

              {/* Real data polygon */}
              <polygon
                points={radarPolygon}
                fill="rgba(199,232,58,0.42)"
                stroke="#242424"
                strokeWidth="1.75"
                className="transition-all duration-500"
              />

              {/* Axis points & labels */}
              {radarAxes.map((a) => (
                <g key={`lbl-${a.skill}`}>
                  <circle cx={a.xVal} cy={a.yVal} r="3.5" fill="#242424" />
                  <text
                    x={a.xLabel}
                    y={a.yLabel}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="fill-[#242424] text-[10px] font-medium"
                  >
                    {a.skill.split(' ')[0]}
                  </text>
                  <text
                    x={a.xLabel}
                    y={a.yLabel + 12}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="fill-[#767670] text-[9px] font-mono tabular-nums"
                  >
                    {a.score}%
                  </text>
                </g>
              ))}
            </svg>
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-2 pt-4 border-t border-hairline text-xs">
            {skillScores.map((s) => (
              <div key={s.skill} className="flex items-center justify-between text-ink-secondary">
                <span className="truncate">{s.skill}</span>
                <span className="font-mono text-ink tabular-nums ml-2">{s.score}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row: Graph 5 (Calendar Activity Heatmap) */}
      <div className="pt-12">
        <div className="bg-surface border border-hairline p-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-mono text-ink-muted mb-1">Graph 05</p>
              <h2 className="font-display text-2xl font-medium tracking-[-0.02em] text-ink">
                Learning Activity (Last 12 Weeks)
              </h2>
            </div>

            <div className="flex items-center gap-4 text-xs text-ink-muted">
              {hoveredHeat ? (
                <span className="font-mono text-ink tabular-nums">
                  {hoveredHeat.date} · {hoveredHeat.hours}h practiced
                </span>
              ) : (
                <span>Less</span>
              )}
              <div className="flex items-center gap-1" aria-hidden="true">
                {([0, 1, 2, 3, 4] as const).map((lvl) => (
                  <span
                    key={lvl}
                    className="w-3 h-3 rounded-[2px] inline-block"
                    style={{ backgroundColor: heatColor(lvl) }}
                  />
                ))}
              </div>
              {!hoveredHeat && <span>More</span>}
            </div>
          </div>

          <div className="overflow-x-auto pb-2">
            <div className="inline-flex gap-2">
              {heatColumns.map((col, colIdx) => (
                <div key={colIdx} className="flex flex-col gap-2">
                  {col.map((cell) => (
                    <button
                      key={cell.date}
                      type="button"
                      aria-label={`${cell.date}: ${cell.hours} hours`}
                      onMouseEnter={() => setHoveredHeat({ date: cell.date, hours: cell.hours })}
                      onMouseLeave={() => setHoveredHeat(null)}
                      className="w-5 h-5 sm:w-6 sm:h-6 rounded-[3px] transition-transform hover:scale-110 cursor-pointer"
                      style={{ backgroundColor: heatColor(cell.level) }}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>

          <p className="text-xs text-ink-muted mt-4">
            Showing actual daily activity from your Practice Tracker logs and curriculum check-ins over the past 84 days.
          </p>
        </div>
      </div>
    </div>
  );
}
