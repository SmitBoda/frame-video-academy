import { useMemo, useState, type FormEvent } from 'react';
import { Plus, Search, Trash2 } from 'lucide-react';
import { ALL_VIDEOS, CURRICULUM } from '../data/curriculum';
import type { CustomVideo, GeneralNote } from '../types';

interface NotesViewProps {
  generalNotes: GeneralNote[];
  weekNotes: Record<number, string>;
  videoNotes: Record<string, string>;
  customVideos: CustomVideo[];
  onUpsertGeneralNote: (note: Omit<GeneralNote, 'id' | 'updatedAt'> & { id?: string }) => void;
  onDeleteGeneralNote: (id: string) => void;
  onSetWeekNote: (weekNumber: number, content: string) => void;
  onOpenWeek: (weekNumber: number) => void;
}

export function NotesView({
  generalNotes,
  weekNotes,
  videoNotes,
  customVideos,
  onUpsertGeneralNote,
  onDeleteGeneralNote,
  onSetWeekNote,
  onOpenWeek,
}: NotesViewProps) {
  const [query, setQuery] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<GeneralNote['category']>('General');
  const [content, setContent] = useState('');
  const [tab, setTab] = useState<'all' | 'general' | 'weeks' | 'videos'>('all');

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() && !content.trim()) return;
    onUpsertGeneralNote({
      title: title.trim() || 'Untitled Note',
      category,
      content: content.trim(),
    });
    setTitle('');
    setContent('');
  };

  const filledWeekNotes = useMemo(() => {
    return CURRICULUM.filter((w) => (weekNotes[w.weekNumber] ?? '').trim().length > 0).map((w) => ({
      weekNumber: w.weekNumber,
      title: `Week ${String(w.weekNumber).padStart(2, '0')} · ${w.title}`,
      content: weekNotes[w.weekNumber],
    }));
  }, [weekNotes]);

  const filledVideoNotes = useMemo(() => {
    const allMeta = new Map<string, string>();
    ALL_VIDEOS.forEach((v) => allMeta.set(v.id, v.title));
    customVideos.forEach((v) => allMeta.set(v.id, v.title));
    return Object.entries(videoNotes)
      .filter(([, text]) => text.trim().length > 0)
      .map(([id, text]) => ({
        id,
        title: allMeta.get(id) ?? 'Saved Lesson Note',
        content: text,
      }));
  }, [videoNotes, customVideos]);

  const q = query.trim().toLowerCase();
  const match = (t: string, c: string) =>
    !q || t.toLowerCase().includes(q) || c.toLowerCase().includes(q);

  const visibleGeneral =
    tab === 'all' || tab === 'general'
      ? generalNotes.filter((n) => match(n.title, n.content))
      : [];
  const visibleWeeks =
    tab === 'all' || tab === 'weeks'
      ? filledWeekNotes.filter((n) => match(n.title, n.content))
      : [];
  const visibleVideos =
    tab === 'all' || tab === 'videos'
      ? filledVideoNotes.filter((n) => match(n.title, n.content))
      : [];

  return (
    <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-12 sm:py-16 animate-frame-in">
      <div className="pb-10 border-b border-hairline flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <p className="text-xs font-mono text-ink-muted mb-3">Notebook</p>
          <h1 className="font-display text-3xl sm:text-5xl font-medium tracking-[-0.03em] text-ink">
            Studio Notes
          </h1>
          <p className="text-sm sm:text-base text-ink-secondary mt-3 max-w-2xl leading-relaxed">
            Every shortcut, easing curve, timestamp, and creative insight gathered across your weeks and videos in one searchable place.
          </p>
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes..."
            className="w-full bg-surface border border-hairline pl-9 pr-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted outline-none focus:border-ink"
          />
        </div>
      </div>

      {/* Quick Create Note */}
      <form onSubmit={handleAdd} className="my-10 bg-surface border border-hairline p-6 sm:p-8 space-y-4">
        <p className="text-xs font-mono text-ink-muted">Quick Note</p>
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Note title (e.g. Favorite Speed Graph handles)"
            className="sm:col-span-9 bg-canvas border border-hairline px-3.5 py-2.5 text-sm text-ink outline-none focus:border-ink"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as GeneralNote['category'])}
            className="sm:col-span-3 bg-canvas border border-hairline px-3 py-2.5 text-sm text-ink outline-none focus:border-ink"
          >
            <option value="General">General</option>
            <option value="Technique">Technique</option>
            <option value="Shortcut">Shortcut</option>
            <option value="Inspiration">Inspiration</option>
          </select>
        </div>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={3}
          placeholder="Write your note here..."
          className="w-full bg-canvas border border-hairline p-3.5 text-sm text-ink outline-none focus:border-ink resize-y"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-ink text-canvas text-xs font-medium cursor-pointer hover:bg-ink/85"
        >
          <Plus className="w-3.5 h-3.5" />
          Save Note
        </button>
      </form>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 pb-6 border-b border-hairline">
        {([
          { id: 'all', label: 'All Notes' },
          { id: 'general', label: `General (${generalNotes.length})` },
          { id: 'weeks', label: `Week Notes (${filledWeekNotes.length})` },
          { id: 'videos', label: `Video Notes (${filledVideoNotes.length})` },
        ] as const).map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs cursor-pointer transition-colors ${
              tab === t.id ? 'bg-ink text-canvas font-medium' : 'border border-hairline text-ink-secondary hover:text-ink'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Unified Notes Grid */}
      <div className="pt-8 space-y-10">
        {visibleGeneral.length > 0 && (
          <section>
            <h2 className="text-xs font-mono text-ink-muted mb-4">General Notes</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {visibleGeneral.map((n) => (
                <article key={n.id} className="bg-surface border border-hairline p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between text-xs text-ink-muted mb-2">
                      <span>{n.category}</span>
                      <button
                        onClick={() => onDeleteGeneralNote(n.id)}
                        className="hover:text-[#9B2C2C] cursor-pointer"
                        aria-label={`Delete ${n.title}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <h3 className="font-display text-xl font-medium text-ink mb-2">{n.title}</h3>
                    <p className="text-sm text-ink-secondary whitespace-pre-wrap leading-relaxed">
                      {n.content}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {visibleWeeks.length > 0 && (
          <section>
            <h2 className="text-xs font-mono text-ink-muted mb-4">Weekly Curriculum Notes</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {visibleWeeks.map((wn) => (
                <article key={wn.weekNumber} className="bg-surface border border-hairline p-6">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-medium text-ink text-sm">{wn.title}</h3>
                    <button
                      onClick={() => onOpenWeek(wn.weekNumber)}
                      className="text-xs text-ink-muted underline underline-offset-4 hover:text-ink cursor-pointer"
                    >
                      Open week
                    </button>
                  </div>
                  <textarea
                    value={wn.content}
                    onChange={(e) => onSetWeekNote(wn.weekNumber, e.target.value)}
                    rows={4}
                    className="w-full bg-canvas border border-hairline p-3 text-sm text-ink outline-none focus:border-ink resize-y"
                  />
                </article>
              ))}
            </div>
          </section>
        )}

        {visibleVideos.length > 0 && (
          <section>
            <h2 className="text-xs font-mono text-ink-muted mb-4">Video Lesson Notes</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {visibleVideos.map((vn) => (
                <article key={vn.id} className="bg-surface border border-hairline p-6">
                  <h3 className="font-medium text-ink text-sm mb-2">{vn.title}</h3>
                  <p className="text-sm text-ink-secondary whitespace-pre-wrap leading-relaxed">
                    {vn.content}
                  </p>
                </article>
              ))}
            </div>
          </section>
        )}

        {visibleGeneral.length === 0 && visibleWeeks.length === 0 && visibleVideos.length === 0 && (
          <div className="py-16 text-center text-sm text-ink-muted border-b border-hairline">
            No notes found yet. Write a quick note above or capture reflections inside any week or video.
          </div>
        )}
      </div>
    </div>
  );
}
