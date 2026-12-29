import { useEffect, useState } from 'react';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import type { SectionId } from '../types';

interface HeaderProps {
  activeSection: SectionId;
  onNavigate: (section: SectionId) => void;
  hasProgress: boolean;
  overallPercent: number;
  currentWeek: number;
}

const ALL_PAGES: { id: SectionId; number: string; label: string; group: 'Study' | 'Studio' }[] = [
  { id: 'home', number: '01', label: 'Home', group: 'Study' },
  { id: 'path', number: '02', label: 'Learning Path', group: 'Study' },
  { id: 'videos', number: '03', label: 'Video Library', group: 'Study' },
  { id: 'curriculum', number: '04', label: 'Weekly Curriculum', group: 'Study' },
  { id: 'assignments', number: '05', label: 'Assignments', group: 'Study' },
  { id: 'practice', number: '06', label: 'Practice Tracker', group: 'Studio' },
  { id: 'analytics', number: '07', label: 'Progress Analytics', group: 'Studio' },
  { id: 'projects', number: '08', label: 'My Projects', group: 'Studio' },
  { id: 'notes', number: '09', label: 'Notes', group: 'Studio' },
  { id: 'settings', number: '10', label: 'Settings', group: 'Studio' },
];

export function Header({
  activeSection,
  onNavigate,
  hasProgress,
  overallPercent,
  currentWeek,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    if (menuOpen) {
      document.addEventListener('keydown', onKey);
    }
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const handleSelect = (id: SectionId) => {
    onNavigate(id);
    setMenuOpen(false);
  };

  const primaryLinks: { id: SectionId; label: string }[] = [
    { id: 'path', label: 'Path' },
    { id: 'curriculum', label: 'Curriculum' },
    { id: 'videos', label: 'Videos' },
    { id: 'analytics', label: 'Analytics' },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-canvas/95 backdrop-blur-sm border-b border-hairline">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line wordmark */}
          <button
            onClick={() => handleSelect('home')}
            className="font-display text-xl font-semibold tracking-[-0.04em] text-ink whitespace-nowrap shrink-0 cursor-pointer hover:opacity-75 transition-opacity"
            aria-label="FRAME Home"
          >
            FRAME
          </button>

          {/* Zone 2: Clean typographic links */}
          <nav
            className="hidden md:flex items-center gap-7 text-sm text-ink-secondary"
            aria-label="Primary navigation"
          >
            {primaryLinks.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => handleSelect(link.id)}
                  className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    isActive ? 'text-ink font-medium' : 'hover:text-ink'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <span className="absolute left-0 right-0 -bottom-[21px] h-[1.5px] bg-ink" />
                  )}
                </button>
              );
            })}
            <button
              onClick={() => setMenuOpen((o) => !o)}
              className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                menuOpen ? 'text-ink font-medium' : 'hover:text-ink'
              }`}
              aria-expanded={menuOpen}
              aria-controls="academy-index-menu"
            >
              Index
            </button>
          </nav>

          {/* Zone 3: Single primary action (+ compact mobile menu button) */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => handleSelect('curriculum')}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-ink text-canvas rounded-full hover:bg-ink/85 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {hasProgress ? `Week ${String(currentWeek).padStart(2, '0')}` : 'Start Learning'}
            </button>

            <button
              onClick={() => setMenuOpen((o) => !o)}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-hairline text-ink hover:bg-surface-subtle transition-colors cursor-pointer"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              aria-controls="academy-index-menu"
            >
              {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Editorial 10-Section Index Drawer */}
      {menuOpen && (
        <div
          id="academy-index-menu"
          className="fixed inset-0 z-50 bg-canvas flex flex-col animate-frame-in"
          role="dialog"
          aria-modal="true"
          aria-label="Academy index navigation"
        >
          <div className="max-w-[1360px] w-full mx-auto px-5 sm:px-8 h-16 flex items-center justify-between border-b border-hairline">
            <span className="font-display text-xl font-semibold tracking-[-0.04em] text-ink">
              FRAME
            </span>
            <button
              onClick={() => setMenuOpen(false)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border border-hairline-strong rounded-full text-ink hover:bg-surface-subtle transition-colors cursor-pointer"
            >
              Close
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto">
            <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-12 grid grid-cols-1 md:grid-cols-12 gap-12">
              <div className="md:col-span-4 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-mono text-ink-muted mb-4">Directory</p>
                  <h2 className="text-3xl sm:text-4xl font-display font-medium tracking-[-0.03em] text-ink mb-4">
                    Ten workspaces, one calm rhythm.
                  </h2>
                  <p className="text-sm text-ink-secondary leading-relaxed max-w-xs">
                    Move freely between the 24-week curriculum, video library, live practice tracker, and progress analytics.
                  </p>
                </div>

                <div className="pt-8 mt-8 border-t border-hairline">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-2xl text-ink tabular-nums">{overallPercent}%</span>
                    <span className="text-xs text-ink-muted">Overall curriculum progress</span>
                  </div>
                </div>
              </div>

              <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-x-10">
                {(['Study', 'Studio'] as const).map((group) => (
                  <div key={group}>
                    <p className="text-xs font-mono text-ink-muted pb-3 border-b border-hairline mb-2">
                      {group}
                    </p>
                    <ul className="divide-y divide-hairline">
                      {ALL_PAGES.filter((p) => p.group === group).map((page) => {
                        const isActive = activeSection === page.id;
                        return (
                          <li key={page.id}>
                            <button
                              onClick={() => handleSelect(page.id)}
                              className={`group w-full flex items-center justify-between py-4 text-left transition-colors cursor-pointer ${
                                isActive ? 'text-ink font-medium' : 'text-ink-secondary hover:text-ink'
                              }`}
                            >
                              <div className="flex items-baseline gap-4">
                                <span className="font-mono text-xs text-ink-muted tabular-nums">
                                  {page.number}
                                </span>
                                <span className="font-display text-xl sm:text-2xl tracking-[-0.02em]">
                                  {page.label}
                                </span>
                              </div>
                              <ArrowUpRight className="w-4 h-4 opacity-40 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
