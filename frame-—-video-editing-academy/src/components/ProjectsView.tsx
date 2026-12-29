import { useState, type FormEvent } from 'react';
import { ExternalLink, Pencil, Plus, Trash2, X } from 'lucide-react';
import type { ProjectItem, ProjectStatus, SoftwareType } from '../types';
import { isSafeHttpUrl } from '../utils/youtube';

interface ProjectsViewProps {
  projects: ProjectItem[];
  onUpsertProject: (project: Omit<ProjectItem, 'id' | 'updatedAt'> & { id?: string }) => void;
  onDeleteProject: (id: string) => void;
}

const CATEGORIES = [
  'Motion Graphics',
  'Commercial Ad',
  'Music Video',
  'Product Video',
  'Short-Form Reel',
  'Documentary Cut',
  'Showreel',
  'VFX Study',
];

export function ProjectsView({
  projects,
  onUpsertProject,
  onDeleteProject,
}: ProjectsViewProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [software, setSoftware] = useState<SoftwareType>('After Effects');
  const [category, setCategory] = useState('Motion Graphics');
  const [status, setStatus] = useState<ProjectStatus>('planned');
  const [description, setDescription] = useState('');
  const [referenceUrl, setReferenceUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ProjectStatus>('all');
  const [formError, setFormError] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setSoftware('After Effects');
    setCategory('Motion Graphics');
    setStatus('planned');
    setDescription('');
    setReferenceUrl('');
    setNotes('');
    setFormError(null);
    setFormOpen(false);
  };

  const openEdit = (p: ProjectItem) => {
    setEditingId(p.id);
    setName(p.name);
    setSoftware(p.software);
    setCategory(p.category);
    setStatus(p.status);
    setDescription(p.description);
    setReferenceUrl(p.referenceUrl);
    setNotes(p.notes);
    setFormError(null);
    setFormOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError('Please enter a project name.');
      return;
    }
    const cleanUrl = referenceUrl.trim();
    if (cleanUrl && !isSafeHttpUrl(cleanUrl.startsWith('http') ? cleanUrl : `https://${cleanUrl}`)) {
      setFormError('Please enter a valid http/https reference URL.');
      return;
    }
    onUpsertProject({
      id: editingId ?? undefined,
      name: name.trim(),
      software,
      category,
      status,
      description: description.trim(),
      referenceUrl: cleanUrl ? (cleanUrl.startsWith('http') ? cleanUrl : `https://${cleanUrl}`) : '',
      notes: notes.trim(),
    });
    resetForm();
  };

  const filtered = projects.filter((p) => (statusFilter === 'all' ? true : p.status === statusFilter));

  return (
    <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-12 sm:py-16 animate-frame-in">
      <div className="pb-10 border-b border-hairline flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div>
          <p className="text-xs font-mono text-ink-muted mb-3">Portfolio Workspace</p>
          <h1 className="font-display text-3xl sm:text-5xl font-medium tracking-[-0.03em] text-ink">
            My Projects
          </h1>
          <p className="text-sm sm:text-base text-ink-secondary mt-3 max-w-xl leading-relaxed">
            Curate personal studies, client simulations, and finished edits building toward your 24-week showreel.
          </p>
        </div>

        <button
          onClick={() => {
            if (formOpen) resetForm();
            else setFormOpen(true);
          }}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-ink text-canvas text-xs font-medium hover:bg-ink/85 transition-colors cursor-pointer self-start whitespace-nowrap"
        >
          {formOpen ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
          {formOpen ? 'Close Form' : 'New Project'}
        </button>
      </div>

      {/* Add / Edit Project Form */}
      {formOpen && (
        <form onSubmit={handleSubmit} className="my-10 bg-surface border border-hairline p-7 sm:p-8 space-y-5 animate-frame-soft">
          <h2 className="font-display text-2xl font-medium tracking-[-0.02em] text-ink">
            {editingId ? 'Edit Project' : 'Add New Project'}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <label className="block sm:col-span-2">
              <span className="text-xs text-ink-muted block mb-1.5">Project Name</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="e.g. Minimal Espresso Brand Ad (30s)"
                className="w-full bg-canvas border border-hairline px-3.5 py-2.5 text-sm text-ink outline-none focus:border-ink"
              />
            </label>

            <label className="block">
              <span className="text-xs text-ink-muted block mb-1.5">Software Used</span>
              <select
                value={software}
                onChange={(e) => setSoftware(e.target.value as SoftwareType)}
                className="w-full bg-canvas border border-hairline px-3 py-2.5 text-sm text-ink outline-none focus:border-ink"
              >
                <option value="After Effects">After Effects</option>
                <option value="Premiere Pro">Premiere Pro</option>
                <option value="Both">Both</option>
              </select>
            </label>

            <label className="block">
              <span className="text-xs text-ink-muted block mb-1.5">Status</span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                className="w-full bg-canvas border border-hairline px-3 py-2.5 text-sm text-ink outline-none focus:border-ink"
              >
                <option value="planned">Planned</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </label>

            <label className="block sm:col-span-2">
              <span className="text-xs text-ink-muted block mb-1.5">Category</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-canvas border border-hairline px-3 py-2.5 text-sm text-ink outline-none focus:border-ink"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <label className="block sm:col-span-2">
              <span className="text-xs text-ink-muted block mb-1.5">Reference URL (optional)</span>
              <input
                type="url"
                value={referenceUrl}
                onChange={(e) => setReferenceUrl(e.target.value)}
                placeholder="https://..."
                className="w-full bg-canvas border border-hairline px-3.5 py-2.5 text-sm text-ink outline-none focus:border-ink"
              />
            </label>
          </div>

          <label className="block">
            <span className="text-xs text-ink-muted block mb-1.5">Project Description</span>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              placeholder="Summarize the creative brief, tone, and deliverable..."
              className="w-full bg-canvas border border-hairline p-3 text-sm text-ink outline-none focus:border-ink resize-y"
            />
          </label>

          <label className="block">
            <span className="text-xs text-ink-muted block mb-1.5">Personal Notes / Render Settings</span>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              placeholder="Fonts, LUT used, music track, client revision lessons..."
              className="w-full bg-canvas border border-hairline p-3 text-sm text-ink outline-none focus:border-ink resize-y"
            />
          </label>

          {formError && <p className="text-xs text-[#9B2C2C]">{formError}</p>}

          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-full bg-ink text-canvas text-xs font-medium cursor-pointer hover:bg-ink/85"
            >
              {editingId ? 'Save Changes' : 'Create Project'}
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2.5 rounded-full border border-hairline-strong text-xs text-ink cursor-pointer hover:bg-surface-subtle"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Filter Bar */}
      <div className="py-6 border-b border-hairline flex flex-wrap items-center gap-2">
        {(['all', 'planned', 'in_progress', 'completed'] as const).map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-3.5 py-1.5 rounded-full text-xs cursor-pointer transition-colors ${
              statusFilter === st
                ? 'bg-ink text-canvas font-medium'
                : 'border border-hairline text-ink-secondary hover:text-ink'
            }`}
          >
            {st === 'all' ? 'All Projects' : st === 'planned' ? 'Planned' : st === 'in_progress' ? 'In Progress' : 'Completed'}
          </button>
        ))}
      </div>

      {/* Project List */}
      {filtered.length === 0 ? (
        <div className="py-20 text-center text-sm text-ink-muted border-b border-hairline">
          {projects.length === 0
            ? 'No projects added yet. Click “New Project” to start tracking your portfolio pieces.'
            : 'No projects match this status filter.'}
        </div>
      ) : (
        <div className="divide-y divide-hairline border-b border-hairline">
          {filtered.map((proj) => (
            <article key={proj.id} className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-4">
                <p className="text-xs font-mono text-ink-muted mb-1">
                  {proj.category} · {proj.software}
                </p>
                <h3 className="font-display text-2xl font-medium tracking-[-0.02em] text-ink">
                  {proj.name}
                </h3>
                <p className="text-xs text-ink-secondary mt-2 capitalize">
                  Status: <span className="text-ink font-medium">{proj.status.replace('_', ' ')}</span>
                </p>
              </div>

              <div className="lg:col-span-6 space-y-2 text-sm text-ink-secondary">
                {proj.description && <p className="leading-relaxed">{proj.description}</p>}
                {proj.notes && (
                  <p className="text-xs text-ink-muted bg-surface-subtle p-3">
                    {proj.notes}
                  </p>
                )}
                {proj.referenceUrl && (
                  <a
                    href={proj.referenceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-ink underline underline-offset-4 pt-1"
                  >
                    <ExternalLink className="w-3 h-3" />
                    Open Reference
                  </a>
                )}
              </div>

              <div className="lg:col-span-2 flex items-center lg:justify-end gap-2">
                <button
                  onClick={() => openEdit(proj)}
                  className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-hairline-strong text-ink hover:bg-surface-subtle cursor-pointer"
                  aria-label={`Edit ${proj.name}`}
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onDeleteProject(proj.id)}
                  className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-hairline-strong text-ink-muted hover:text-[#9B2C2C] hover:border-[#9B2C2C]/40 cursor-pointer"
                  aria-label={`Delete ${proj.name}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
