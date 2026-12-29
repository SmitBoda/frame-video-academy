import { useState, type ChangeEvent } from 'react';
import { Download, Upload, RotateCcw, Cpu } from 'lucide-react';
import type { UserPreferences } from '../types';

interface SettingsViewProps {
  preferences: UserPreferences;
  currentWeek: number;
  lastUpdated: string;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
  onSetCurrentWeek: (weekNumber: number) => void;
  onExportJSON: () => void;
  onImportJSON: (rawText: string) => { ok: boolean; message: string };
  onResetAll: () => void;
}

export function SettingsView({
  preferences,
  currentWeek,
  lastUpdated,
  onUpdatePreferences,
  onSetCurrentWeek,
  onExportJSON,
  onImportJSON,
  onResetAll,
}: SettingsViewProps) {
  const [importStatus, setImportStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      setImportStatus(onImportJSON(result));
    };
    reader.onerror = () => {
      setImportStatus({ ok: false, message: 'Failed to read the selected file.' });
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="max-w-[1000px] mx-auto px-5 sm:px-8 py-12 sm:py-16 animate-frame-in">
      <div className="pb-10 border-b border-hairline">
        <p className="text-xs font-mono text-ink-muted mb-3">Studio Configuration</p>
        <h1 className="font-display text-3xl sm:text-5xl font-medium tracking-[-0.03em] text-ink">
          Settings & Backup
        </h1>
        <p className="text-sm text-ink-secondary mt-3">
          All progress is stored privately in your browser’s localStorage. Last saved:{' '}
          <span className="font-mono text-ink">
            {new Date(lastUpdated).toLocaleString('en-IN', {
              day: 'numeric',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
        </p>
      </div>

      <div className="divide-y divide-hairline">
        {/* Preferences */}
        <section className="py-10 grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-4">
            <h2 className="font-display text-xl font-medium text-ink">Learning Preferences</h2>
            <p className="text-xs text-ink-muted mt-1 leading-relaxed">
              Personalize your workspace greeting, daily target, and motion sensitivity.
            </p>
          </div>
          <div className="md:col-span-8 space-y-5">
            <label className="block">
              <span className="text-xs text-ink-muted block mb-1.5">Your Name</span>
              <input
                type="text"
                value={preferences.learnerName}
                onChange={(e) => onUpdatePreferences({ learnerName: e.target.value })}
                className="w-full max-w-sm bg-surface border border-hairline px-3.5 py-2.5 text-sm text-ink outline-none focus:border-ink"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-md">
              <label className="block">
                <span className="text-xs text-ink-muted block mb-1.5">Daily Practice Goal (Hours)</span>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  max="10"
                  value={preferences.dailyGoalHours}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    if (Number.isFinite(val) && val >= 0.5 && val <= 10) {
                      onUpdatePreferences({ dailyGoalHours: val });
                    }
                  }}
                  className="w-full bg-surface border border-hairline px-3.5 py-2.5 text-sm font-mono text-ink outline-none focus:border-ink tabular-nums"
                />
              </label>

              <label className="block">
                <span className="text-xs text-ink-muted block mb-1.5">Active Week</span>
                <select
                  value={currentWeek}
                  onChange={(e) => onSetCurrentWeek(Number(e.target.value))}
                  className="w-full bg-surface border border-hairline px-3 py-2.5 text-sm text-ink outline-none focus:border-ink"
                >
                  {Array.from({ length: 24 }, (_, i) => i + 1).map((w) => (
                    <option key={w} value={w}>
                      Week {String(w).padStart(2, '0')}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="flex items-center gap-3 pt-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={preferences.reducedMotion}
                onChange={(e) => onUpdatePreferences({ reducedMotion: e.target.checked })}
                className="w-4 h-4 accent-ink"
              />
              <span className="text-sm text-ink">Reduce interface animations</span>
            </label>
          </div>
        </section>

        {/* 8 GB RAM Performance Checklist */}
        <section className="py-10 grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-4">
            <h2 className="font-display text-xl font-medium text-ink flex items-center gap-2">
              <Cpu className="w-4 h-4" strokeWidth={1.5} />
              8 GB RAM Setup
            </h2>
            <p className="text-xs text-ink-muted mt-1 leading-relaxed">
              Recommended Adobe preferences to edit smoothly on modest hardware.
            </p>
          </div>
          <div className="md:col-span-8">
            <ul className="space-y-3 text-sm text-ink-secondary leading-relaxed">
              <li className="flex gap-3">
                <span className="font-mono text-xs text-ink-muted">01</span>
                <span>Allocate 5.5–6 GB RAM to After Effects / Premiere Pro and reserve 2 GB for the OS.</span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono text-xs text-ink-muted">02</span>
                <span>Preview timelines at Half or Quarter resolution; save Full strictly for color checks.</span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono text-xs text-ink-muted">03</span>
                <span>Generate 720p ProRes Proxy files before cutting heavy 4K camera clips.</span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono text-xs text-ink-muted">04</span>
                <span>Purge Disk Cache weekly and close extra browser tabs while rendering.</span>
              </li>
            </ul>
          </div>
        </section>

        {/* Backup & Restore */}
        <section className="py-10 grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-4">
            <h2 className="font-display text-xl font-medium text-ink">Export & Import Backup</h2>
            <p className="text-xs text-ink-muted mt-1 leading-relaxed">
              Move your entire academy history between browsers or devices as validated JSON.
            </p>
          </div>
          <div className="md:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={onExportJSON}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-ink text-canvas text-xs font-medium cursor-pointer hover:bg-ink/85"
              >
                <Download className="w-3.5 h-3.5" />
                Export Progress (JSON)
              </button>

              <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-hairline-strong text-xs font-medium text-ink cursor-pointer hover:bg-surface-subtle">
                <Upload className="w-3.5 h-3.5" />
                Import JSON Backup
                <input
                  type="file"
                  accept="application/json,.json"
                  onChange={handleFileUpload}
                  className="sr-only"
                />
              </label>
            </div>

            {importStatus && (
              <p
                className={`text-xs ${
                  importStatus.ok ? 'text-accent-muted' : 'text-[#9B2C2C]'
                }`}
              >
                {importStatus.message}
              </p>
            )}
          </div>
        </section>

        {/* Reset Progress */}
        <section className="py-10 grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-4">
            <h2 className="font-display text-xl font-medium text-ink">Reset Progress</h2>
            <p className="text-xs text-ink-muted mt-1 leading-relaxed">
              Clear all saved checklists, watched lessons, practice logs, projects, and notes.
            </p>
          </div>
          <div className="md:col-span-8">
            {!confirmResetOpen ? (
              <button
                onClick={() => setConfirmResetOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#9B2C2C]/40 text-xs font-medium text-[#9B2C2C] hover:bg-[#9B2C2C]/5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset All Data
              </button>
            ) : (
              <div className="p-5 bg-surface border border-[#9B2C2C]/30 space-y-4">
                <p className="text-sm text-ink">
                  Are you sure you want to permanently clear all FRAME academy progress stored in this browser? Consider exporting a JSON backup first.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => {
                      onResetAll();
                      setConfirmResetOpen(false);
                    }}
                    className="px-5 py-2 rounded-full bg-[#9B2C2C] text-white text-xs font-medium cursor-pointer hover:opacity-90"
                  >
                    Yes, Reset Everything
                  </button>
                  <button
                    onClick={() => setConfirmResetOpen(false)}
                    className="px-4 py-2 rounded-full border border-hairline-strong text-xs text-ink cursor-pointer hover:bg-surface-subtle"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
