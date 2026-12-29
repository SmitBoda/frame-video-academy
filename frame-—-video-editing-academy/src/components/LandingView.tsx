import { useState, type KeyboardEvent } from 'react';
import { ArrowRight, ArrowUpRight, Play } from 'lucide-react';
import { ORBITAL_SECTIONS, PHASES } from '../data/curriculum';
import type { SectionId } from '../types';
import { MediaFrame } from './MediaFrame';

interface LandingViewProps {
  onNavigate: (section: SectionId) => void;
  onOpenWeek: (weekNumber: number) => void;
  overallPercent: number;
  currentWeek: number;
  totalPracticeHours: number;
  streakDays: number;
  totalAssignmentsCompleted: number;
  phaseProgress: { phaseId: number; percent: number }[];
  hasProgress: boolean;
}

// Node coordinates carefully positioned along a sweeping architectural arc (viewBox 520 x 560)
const ORBIT_NODES = [
  { x: 185, y: 78, angle: -42 },
  { x: 312, y: 158, angle: -18 },
  { x: 368, y: 278, angle: 0 },
  { x: 312, y: 398, angle: 18 },
  { x: 185, y: 478, angle: 42 },
];

export function LandingView({
  onNavigate,
  onOpenWeek,
  overallPercent,
  currentWeek,
  totalPracticeHours,
  streakDays,
  totalAssignmentsCompleted,
  phaseProgress,
  hasProgress,
}: LandingViewProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeSection = ORBITAL_SECTIONS[activeIndex];

  const handleOrbitKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % ORBITAL_SECTIONS.length);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + ORBITAL_SECTIONS.length) % ORBITAL_SECTIONS.length);
    }
  };

  // Highlight progress along the arc based on selected node (0..4)
  const arcTotalLength = 540;
  const activeStrokeOffset = arcTotalLength - ((activeIndex + 1) / ORBITAL_SECTIONS.length) * arcTotalLength;

  return (
    <div className="w-full">
      {/* SECTION 1: SIGNATURE WOVE-INSPIRED ORBITAL HERO */}
      <section className="relative max-w-[1360px] mx-auto px-5 sm:px-8 pt-10 pb-16 lg:pt-14 lg:pb-24 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center min-h-[600px]">
          {/* Left column: Hero Headline + Start Learning */}
          <div className="lg:col-span-5 flex flex-col justify-between z-10 order-1">
            <div>
              <p className="text-xs font-mono text-ink-muted tracking-wide mb-6">
                Video Editing Academy · Hindi · 24 Weeks
              </p>

              <h1 className="font-display text-[clamp(2.5rem,5vw,4.35rem)] font-medium leading-[1.03] tracking-[-0.04em] text-ink mb-6 max-w-[12ch]">
                Learn the art of moving images.
              </h1>

              <p className="text-[15px] sm:text-base text-ink-secondary leading-[1.65] max-w-[42ch] mb-10">
                A calm, structured curriculum guiding beginners from their first keyframe in After Effects and Premiere Pro to a finished professional showreel—paced at two hours a day for an 8 GB RAM studio.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  onClick={() => onOpenWeek(currentWeek)}
                  className="inline-flex items-center gap-3 px-6 py-3.5 rounded-full bg-ink text-canvas text-sm font-medium hover:bg-ink/85 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {hasProgress ? `Continue Week ${String(currentWeek).padStart(2, '0')}` : 'Start Learning'}
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={() => onNavigate('videos')}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full border border-hairline-strong text-sm text-ink hover:bg-surface-subtle transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Play className="w-3.5 h-3.5" />
                  Video Library
                </button>
              </div>
            </div>

            {/* Quiet orbital switcher mobile bar */}
            <div className="mt-10 lg:hidden flex items-center gap-2 overflow-x-auto pb-2" role="tablist" aria-label="Curriculum chapters">
              {ORBITAL_SECTIONS.map((sec, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={sec.id}
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveIndex(idx)}
                    className={`px-3.5 py-2 rounded-full text-xs font-mono transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-accent text-accent-ink font-medium'
                        : 'border border-hairline text-ink-secondary hover:text-ink'
                    }`}
                  >
                    {sec.number} · {sec.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Center column: Curved Orbital Numbered Navigation (Desktop) */}
          <div
            className="hidden lg:flex lg:col-span-3 relative items-center justify-center h-[540px] select-none"
            onKeyDown={handleOrbitKey}
            role="tablist"
            aria-label="Orbital curriculum sections"
          >
            <svg
              viewBox="0 0 430 560"
              className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
              aria-hidden="true"
            >
              {/* Faint inner orbit geometry */}
              <circle
                cx="45"
                cy="278"
                r="268"
                fill="none"
                stroke="rgba(36,36,36,0.06)"
                strokeWidth="1"
              />
              {/* Main sweeping curved orbital line */}
              <path
                d="M 185 78 A 240 240 0 0 1 185 478"
                fill="none"
                stroke="rgba(36,36,36,0.18)"
                strokeWidth="1.2"
              />
              {/* Animated electric lime progress arc along the orbit */}
              <path
                d="M 185 78 A 240 240 0 0 1 185 478"
                fill="none"
                stroke="#C7E83A"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray={arcTotalLength}
                strokeDashoffset={activeStrokeOffset}
                className="orbital-arc-transition"
              />
              {/* Small orbital radial tick marks */}
              {ORBIT_NODES.map((node, i) => (
                <line
                  key={`tick-${i}`}
                  x1={node.x - 16}
                  y1={node.y}
                  x2={node.x - 6}
                  y2={node.y}
                  stroke={i === activeIndex ? '#242424' : 'rgba(36,36,36,0.16)'}
                  strokeWidth="1"
                />
              ))}
            </svg>

            {/* Interactive numbered buttons positioned smoothly on the arc */}
            <div className="relative w-full h-full">
              {ORBITAL_SECTIONS.map((sec, idx) => {
                const isActive = idx === activeIndex;
                const node = ORBIT_NODES[idx];
                const leftPct = (node.x / 430) * 100;
                const topPct = (node.y / 560) * 100;
                return (
                  <button
                    key={sec.id}
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveIndex(idx)}
                    style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 group flex items-center gap-3 cursor-pointer focus-visible:outline-offset-4 transition-transform duration-300 ${
                      isActive ? 'scale-105 z-20' : 'opacity-65 hover:opacity-100 z-10'
                    }`}
                  >
                    <span
                      className={`w-12 h-12 rounded-full flex items-center justify-center font-mono text-sm tabular-nums transition-all duration-300 ${
                        isActive
                          ? 'bg-accent text-accent-ink border border-ink/20 font-medium'
                          : 'bg-canvas text-ink border border-hairline-strong group-hover:bg-surface'
                      }`}
                    >
                      {sec.number}
                    </span>
                    <span
                      className={`text-xs tracking-wide whitespace-nowrap transition-all duration-300 ${
                        isActive
                          ? 'text-ink font-medium opacity-100 translate-x-0'
                          : 'text-ink-muted opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0'
                      }`}
                    >
                      {sec.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right column: Active orbital detail panel + editorial studio image */}
          <div className="lg:col-span-4 z-10 order-2">
            <div
              key={activeSection.id}
              className="animate-frame-soft flex flex-col border-t lg:border-t-0 lg:border-l border-hairline pt-8 lg:pt-0 lg:pl-8"
            >
              <MediaFrame
                src={activeSection.imageUrl}
                alt={`${activeSection.title} studio visual`}
                className="aspect-[4/3] w-full mb-6"
                fallbackLabel={activeSection.title}
              />

              <div className="flex items-center gap-2 text-xs font-mono text-ink-muted mb-2 tabular-nums">
                <span>{activeSection.number}</span>
                <span aria-hidden="true">·</span>
                <span>{activeSection.weekRange}</span>
                <span aria-hidden="true">·</span>
                <span>{activeSection.software}</span>
              </div>

              <h2 className="font-display text-2xl sm:text-3xl font-medium tracking-[-0.03em] text-ink mb-3">
                {activeSection.title}
              </h2>

              <p className="text-sm text-ink-secondary leading-relaxed mb-5">
                {activeSection.description}
              </p>

              <ul className="space-y-2 border-t border-hairline pt-4 mb-6">
                {activeSection.highlights.map((item) => (
                  <li key={item} className="text-xs text-ink-secondary flex items-baseline gap-3">
                    <span className="font-mono text-ink-muted">—</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <button
                onClick={() => onOpenWeek(activeSection.primaryWeek)}
                className="inline-flex items-center gap-2 text-sm font-medium text-ink hover:text-accent-muted transition-colors cursor-pointer self-start border-b border-ink pb-0.5"
              >
                Explore {activeSection.weekRange}
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Full-width 4-column studio stats row below split hero */}
        <div className="mt-14 pt-8 border-t border-hairline grid grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <p className="font-mono text-2xl sm:text-3xl text-ink tabular-nums">24 Weeks</p>
            <p className="text-xs text-ink-muted mt-1">Structured beginner-to-pro track</p>
          </div>
          <div>
            <p className="font-mono text-2xl sm:text-3xl text-ink tabular-nums">
              {overallPercent}%
            </p>
            <p className="text-xs text-ink-muted mt-1">Your current course completion</p>
          </div>
          <div>
            <p className="font-mono text-2xl sm:text-3xl text-ink tabular-nums">
              {totalPracticeHours} hrs
            </p>
            <p className="text-xs text-ink-muted mt-1">Total logged practice time</p>
          </div>
          <div>
            <p className="font-mono text-2xl sm:text-3xl text-ink tabular-nums">
              {streakDays} {streakDays === 1 ? 'day' : 'days'}
            </p>
            <p className="text-xs text-ink-muted mt-1">
              {totalAssignmentsCompleted} of 24 assignments completed
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 2: EDITORIAL PHASE OVERVIEW */}
      <section className="max-w-[1360px] mx-auto px-5 sm:px-8 py-20 border-t border-hairline">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div>
            <p className="text-xs font-mono text-ink-muted mb-3">Curriculum Architecture</p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-ink max-w-xl">
              Six measured phases from blank timeline to showreel.
            </h2>
          </div>
          <button
            onClick={() => onNavigate('path')}
            className="inline-flex items-center gap-2 text-sm font-medium text-ink border-b border-ink pb-0.5 self-start cursor-pointer hover:text-accent-muted transition-colors"
          >
            View full learning path
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="divide-y divide-hairline border-y border-hairline">
          {PHASES.map((phase) => {
            const pProg = phaseProgress.find((p) => p.phaseId === phase.id)?.percent ?? 0;
            return (
              <button
                key={phase.id}
                onClick={() => onOpenWeek(phase.weeks[0])}
                className="group w-full py-7 grid grid-cols-1 md:grid-cols-12 gap-4 items-center text-left hover:bg-surface/60 transition-colors px-2 -mx-2 cursor-pointer"
              >
                <div className="md:col-span-1 font-mono text-sm text-ink-muted tabular-nums">
                  {phase.code}
                </div>
                <div className="md:col-span-4">
                  <h3 className="font-display text-xl sm:text-2xl font-medium tracking-[-0.02em] text-ink group-hover:translate-x-1 transition-transform">
                    {phase.title}
                  </h3>
                </div>
                <div className="md:col-span-4 text-sm text-ink-secondary leading-relaxed">
                  {phase.description}
                </div>
                <div className="md:col-span-3 flex items-center justify-between md:justify-end gap-6">
                  <div className="text-xs text-ink-muted whitespace-nowrap">
                    {phase.weekRange} · {phase.software}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-ink tabular-nums w-9 text-right">
                      {pProg}%
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-ink-muted group-hover:text-ink transition-colors shrink-0" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* SECTION 3: CREATIVE WORKSPACE JUMP POINTS */}
      <section className="max-w-[1360px] mx-auto px-5 sm:px-8 py-20 border-t border-hairline">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          <div className="flex flex-col justify-between pt-4 border-t border-ink">
            <div>
              <p className="font-mono text-xs text-ink-muted mb-3">01 · Practice</p>
              <h3 className="font-display text-2xl font-medium tracking-[-0.02em] text-ink mb-3">
                Daily two-hour studio rhythm
              </h3>
              <p className="text-sm text-ink-secondary leading-relaxed mb-8">
                Log sessions with a calm built-in stopwatch, watch consistency build on your calendar heatmap, and keep every tip tailored for an 8 GB RAM machine.
              </p>
            </div>
            <button
              onClick={() => onNavigate('practice')}
              className="inline-flex items-center gap-2 text-sm font-medium text-ink self-start cursor-pointer hover:text-accent-muted transition-colors"
            >
              Open Practice Tracker <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-col justify-between pt-4 border-t border-hairline">
            <div>
              <p className="font-mono text-xs text-ink-muted mb-3">02 · Video Learning</p>
              <h3 className="font-display text-2xl font-medium tracking-[-0.02em] text-ink mb-3">
                Verified Hindi video lessons
              </h3>
              <p className="text-sm text-ink-secondary leading-relaxed mb-8">
                Watch embedded Hindi/Urdu tutorials from reputable creators, paste any custom YouTube URL, or load local footage right inside the player with notes.
              </p>
            </div>
            <button
              onClick={() => onNavigate('videos')}
              className="inline-flex items-center gap-2 text-sm font-medium text-ink self-start cursor-pointer hover:text-accent-muted transition-colors"
            >
              Open Video Library <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-col justify-between pt-4 border-t border-hairline">
            <div>
              <p className="font-mono text-xs text-ink-muted mb-3">03 · Analytics</p>
              <h3 className="font-display text-2xl font-medium tracking-[-0.02em] text-ink mb-3">
                Real progress across five graphs
              </h3>
              <p className="text-sm text-ink-secondary leading-relaxed mb-8">
                Track weekly completion lines, daily practice bars, a six-axis skill radar, overall completion arc, and a 12-week heatmap driven purely by your actual work.
              </p>
            </div>
            <button
              onClick={() => onNavigate('analytics')}
              className="inline-flex items-center gap-2 text-sm font-medium text-ink self-start cursor-pointer hover:text-accent-muted transition-colors"
            >
              View Analytics <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
