import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Maximize2,
  Play,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { ALL_SKILLS, ALL_VIDEOS, PHASES } from '../data/curriculum';
import type { CustomVideo, SkillCategory, SoftwareType, VideoResource } from '../types';
import {
  extractYouTubeId,
  getYouTubeEmbedUrl,
  getYouTubeThumbnailUrl,
} from '../utils/youtube';
import { MediaFrame } from './MediaFrame';

interface VideoLibraryViewProps {
  watchedVideoIds: string[];
  videoNotes: Record<string, string>;
  customVideos: CustomVideo[];
  initialActiveVideoId?: string | null;
  onToggleWatched: (videoId: string, title: string, weekNumber?: number) => void;
  onSetVideoNote: (videoId: string, content: string) => void;
  onAddCustomVideo: (video: Omit<CustomVideo, 'id' | 'addedAt'>) => CustomVideo;
  onDeleteCustomVideo: (id: string) => void;
}

type UnifiedVideo = {
  id: string;
  title: string;
  url: string;
  youtubeId?: string;
  channelName: string;
  software: SoftwareType;
  weekNumber: number;
  phaseId?: number;
  skill: SkillCategory;
  verified: boolean;
  isSearchLink: boolean;
  isCustom: boolean;
  summary: string;
};

export function VideoLibraryView({
  watchedVideoIds,
  videoNotes,
  customVideos,
  initialActiveVideoId,
  onToggleWatched,
  onSetVideoNote,
  onAddCustomVideo,
  onDeleteCustomVideo,
}: VideoLibraryViewProps) {
  const unifiedVideos: UnifiedVideo[] = useMemo(() => {
    const customMapped: UnifiedVideo[] = customVideos.map((cv) => ({
      id: cv.id,
      title: cv.title,
      url: cv.url,
      youtubeId: cv.youtubeId,
      channelName: cv.channelName || 'Saved URL',
      software: cv.software,
      weekNumber: cv.weekNumber,
      skill: cv.skill,
      verified: Boolean(cv.youtubeId),
      isSearchLink: false,
      isCustom: true,
      summary: cv.summary || 'Custom saved tutorial.',
    }));
    const curriculumMapped: UnifiedVideo[] = ALL_VIDEOS.map((v: VideoResource) => ({
      ...v,
      isCustom: false,
    }));
    return [...customMapped, ...curriculumMapped];
  }, [customVideos]);

  const playableVideos = useMemo(
    () => unifiedVideos.filter((v) => !v.isSearchLink && Boolean(v.youtubeId)),
    [unifiedVideos]
  );

  const [selectedVideoId, setSelectedVideoId] = useState<string>(
    initialActiveVideoId ?? playableVideos[0]?.id ?? ''
  );
  const [embedActive, setEmbedActive] = useState(false);

  // Local video playback state
  const [localVideoUrl, setLocalVideoUrl] = useState<string | null>(null);
  const [localVideoName, setLocalVideoName] = useState<string | null>(null);
  const playerContainerRef = useRef<HTMLDivElement | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [phaseFilter, setPhaseFilter] = useState<number | 'all'>('all');
  const [softwareFilter, setSoftwareFilter] = useState<'all' | SoftwareType>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'watched' | 'unwatched' | 'verified' | 'search'>('all');

  // Paste YouTube URL panel
  const [customUrlInput, setCustomUrlInput] = useState('');
  const [customTitleInput, setCustomTitleInput] = useState('');
  const [customSkill, setCustomSkill] = useState<SkillCategory>('Motion Graphics');
  const [customError, setCustomError] = useState<string | null>(null);

  useEffect(() => {
    if (initialActiveVideoId) {
      setSelectedVideoId(initialActiveVideoId);
      setLocalVideoUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
      setLocalVideoName(null);
      setEmbedActive(true);
    }
  }, [initialActiveVideoId]);

  useEffect(() => {
    return () => {
      if (localVideoUrl) {
        URL.revokeObjectURL(localVideoUrl);
      }
    };
  }, [localVideoUrl]);

  const watchedSet = useMemo(() => new Set(watchedVideoIds), [watchedVideoIds]);

  const activeVideo =
    playableVideos.find((v) => v.id === selectedVideoId) ?? playableVideos[0] ?? null;
  const activePlayableIndex = activeVideo
    ? playableVideos.findIndex((v) => v.id === activeVideo.id)
    : -1;

  const relatedVideos = useMemo(() => {
    if (!activeVideo) return [];
    return playableVideos
      .filter((v) => v.id !== activeVideo.id && (v.skill === activeVideo.skill || v.weekNumber === activeVideo.weekNumber))
      .slice(0, 4);
  }, [activeVideo, playableVideos]);

  const filteredVideos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return unifiedVideos.filter((v) => {
      if (phaseFilter !== 'all' && v.phaseId !== phaseFilter) return false;
      if (softwareFilter !== 'all' && v.software !== softwareFilter) return false;
      if (statusFilter === 'watched' && !watchedSet.has(v.id)) return false;
      if (statusFilter === 'unwatched' && watchedSet.has(v.id)) return false;
      if (statusFilter === 'verified' && !v.verified) return false;
      if (statusFilter === 'search' && !v.isSearchLink) return false;
      if (q) {
        return (
          v.title.toLowerCase().includes(q) ||
          v.channelName.toLowerCase().includes(q) ||
          v.skill.toLowerCase().includes(q) ||
          v.summary.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [unifiedVideos, phaseFilter, softwareFilter, statusFilter, searchQuery, watchedSet]);

  const handleSelectPlayable = (vid: UnifiedVideo, autoplay = true) => {
    if (localVideoUrl) {
      URL.revokeObjectURL(localVideoUrl);
      setLocalVideoUrl(null);
      setLocalVideoName(null);
    }
    setSelectedVideoId(vid.id);
    setEmbedActive(autoplay);
    playerContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handlePrevNext = (dir: -1 | 1) => {
    if (playableVideos.length === 0) return;
    const nextIdx =
      (activePlayableIndex + dir + playableVideos.length) % playableVideos.length;
    handleSelectPlayable(playableVideos[nextIdx], true);
  };

  const handleLocalFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (localVideoUrl) URL.revokeObjectURL(localVideoUrl);
    const nextUrl = URL.createObjectURL(file);
    setLocalVideoUrl(nextUrl);
    setLocalVideoName(file.name);
    setEmbedActive(false);
    e.target.value = '';
  };

  const handleFullscreen = () => {
    const el = playerContainerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
  };

  const handleAddYouTubeUrl = (saveToLibrary: boolean) => {
    setCustomError(null);
    const id = extractYouTubeId(customUrlInput);
    if (!id) {
      setCustomError('Please paste a valid YouTube video URL (youtube.com/watch?v=... or youtu.be/...).');
      return;
    }

    if (saveToLibrary) {
      const created = onAddCustomVideo({
        title: customTitleInput.trim() || `Saved Lesson (${id})`,
        url: `https://www.youtube.com/watch?v=${id}`,
        youtubeId: id,
        channelName: 'Saved YouTube Video',
        software: 'Both',
        weekNumber: activeVideo?.weekNumber ?? 1,
        skill: customSkill,
        summary: 'Added directly via the FRAME custom URL player.',
      });
      setSelectedVideoId(created.id);
      setCustomUrlInput('');
      setCustomTitleInput('');
      setEmbedActive(true);
      if (localVideoUrl) {
        URL.revokeObjectURL(localVideoUrl);
        setLocalVideoUrl(null);
        setLocalVideoName(null);
      }
    } else {
      const tempId = onAddCustomVideo({
        title: customTitleInput.trim() || `Quick Play (${id})`,
        url: `https://www.youtube.com/watch?v=${id}`,
        youtubeId: id,
        channelName: 'Custom YouTube Link',
        software: 'Both',
        weekNumber: 1,
        skill: customSkill,
        summary: 'Played directly in the integrated player.',
      });
      setSelectedVideoId(tempId.id);
      setCustomUrlInput('');
      setCustomTitleInput('');
      setEmbedActive(true);
    }
  };

  const isCurrentWatched = activeVideo ? watchedSet.has(activeVideo.id) : false;

  return (
    <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-12 sm:py-16 animate-frame-in">
      {/* Header */}
      <div className="pb-10 border-b border-hairline flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <p className="text-xs font-mono text-ink-muted mb-3">Video Learning System</p>
          <h1 className="font-display text-3xl sm:text-5xl font-medium tracking-[-0.03em] text-ink">
            Hindi Video Library
          </h1>
          <p className="text-sm sm:text-base text-ink-secondary mt-3 max-w-2xl leading-relaxed">
            Embeds are lazy-loaded only when you press play to preserve memory on 8 GB RAM laptops. Paste any YouTube URL or load a local practice video directly inside the player.
          </p>
        </div>

        <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-hairline-strong text-xs font-medium text-ink hover:bg-surface-subtle transition-colors cursor-pointer whitespace-nowrap self-start">
          <Upload className="w-3.5 h-3.5" />
          Play Local Video File
          <input
            type="file"
            accept="video/*"
            onChange={handleLocalFileChange}
            className="sr-only"
          />
        </label>
      </div>

      {/* Integrated Player Stage + Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 py-10 border-b border-hairline">
        <div className="lg:col-span-8">
          <div
            ref={playerContainerRef}
            className="relative aspect-video w-full bg-[#181817] overflow-hidden"
          >
            {localVideoUrl ? (
              <video
                src={localVideoUrl}
                controls
                className="w-full h-full object-contain bg-black"
              />
            ) : embedActive && activeVideo?.youtubeId ? (
              <iframe
                key={activeVideo.youtubeId}
                src={getYouTubeEmbedUrl(activeVideo.youtubeId)}
                title={activeVideo.title}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            ) : activeVideo?.youtubeId ? (
              <button
                onClick={() => setEmbedActive(true)}
                className="group relative w-full h-full block cursor-pointer"
                aria-label={`Play ${activeVideo.title}`}
              >
                <img
                  src={getYouTubeThumbnailUrl(activeVideo.youtubeId)}
                  alt={activeVideo.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover opacity-80 group-hover:opacity-95 transition-opacity"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent flex flex-col items-center justify-center">
                  <span className="w-16 h-16 rounded-full bg-accent text-accent-ink flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Play className="w-6 h-6 ml-0.5" fill="currentColor" />
                  </span>
                  <span className="mt-4 text-xs font-mono text-white/90 tracking-wide">
                    Click to load embedded player (lazy-loaded)
                  </span>
                </div>
              </button>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-white/70 text-sm">
                Select a video below or paste a YouTube URL.
              </div>
            )}
          </div>

          {/* Player Control Bar */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-hairline">
            <div className="min-w-0">
              <div className="text-xs font-mono text-ink-muted mb-1">
                {localVideoName
                  ? 'Local Playback'
                  : activeVideo
                  ? `${activeVideo.channelName} · Week ${String(activeVideo.weekNumber).padStart(2, '0')} · ${activeVideo.skill}`
                  : 'Player'}
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-medium tracking-[-0.02em] text-ink truncate">
                {localVideoName ?? activeVideo?.title ?? 'Ready to play'}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {!localVideoUrl && activeVideo && (
                <>
                  <button
                    onClick={() => handlePrevNext(-1)}
                    className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-hairline-strong text-ink hover:bg-surface-subtle cursor-pointer"
                    aria-label="Previous lesson"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handlePrevNext(1)}
                    className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-hairline-strong text-ink hover:bg-surface-subtle cursor-pointer"
                    aria-label="Next lesson"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onToggleWatched(activeVideo.id, activeVideo.title, activeVideo.weekNumber)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                      isCurrentWatched
                        ? 'bg-accent text-accent-ink border border-ink/20'
                        : 'bg-ink text-canvas hover:bg-ink/85'
                    }`}
                  >
                    {isCurrentWatched && <Check className="w-3.5 h-3.5" />}
                    {isCurrentWatched ? 'Completed' : 'Mark Completed'}
                  </button>
                </>
              )}
              <button
                onClick={handleFullscreen}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-hairline-strong text-ink hover:bg-surface-subtle cursor-pointer"
                aria-label="Toggle fullscreen"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Paste Custom YouTube URL */}
          <div className="mt-6 bg-surface border border-hairline p-5">
            <p className="text-xs font-mono text-ink-muted mb-3">
              Paste any YouTube URL to play & save
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <input
                type="url"
                value={customUrlInput}
                onChange={(e) => setCustomUrlInput(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="sm:col-span-5 bg-canvas border border-hairline px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-ink outline-none"
              />
              <input
                type="text"
                value={customTitleInput}
                onChange={(e) => setCustomTitleInput(e.target.value)}
                placeholder="Lesson title (optional)"
                className="sm:col-span-3 bg-canvas border border-hairline px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-ink outline-none"
              />
              <select
                value={customSkill}
                onChange={(e) => setCustomSkill(e.target.value as SkillCategory)}
                className="sm:col-span-2 bg-canvas border border-hairline px-2.5 py-2.5 text-xs text-ink focus:border-ink outline-none"
                aria-label="Skill category"
              >
                {ALL_SKILLS.map((sk) => (
                  <option key={sk} value={sk}>
                    {sk}
                  </option>
                ))}
              </select>
              <button
                onClick={() => handleAddYouTubeUrl(true)}
                className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-ink text-canvas text-xs font-medium hover:bg-ink/85 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                Play & Save
              </button>
            </div>
            {customError && <p className="text-xs text-[#9B2C2C] mt-2">{customError}</p>}
          </div>
        </div>

        {/* Right Sidebar: Notes + Related Lessons */}
        <div className="lg:col-span-4 flex flex-col gap-8">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-mono text-ink-muted">Lesson Notes</h3>
              <span className="text-xs text-ink-muted">Autosaved</span>
            </div>
            <textarea
              value={activeVideo ? videoNotes[activeVideo.id] ?? '' : ''}
              onChange={(e) => {
                if (activeVideo) onSetVideoNote(activeVideo.id, e.target.value);
              }}
              rows={6}
              disabled={!activeVideo}
              placeholder="Write timestamps (e.g. 04:15 Speed Graph tip) and personal reminders..."
              className="w-full bg-surface border border-hairline p-4 text-sm text-ink placeholder:text-ink-muted focus:border-ink outline-none resize-y leading-relaxed"
            />
          </div>

          <div>
            <h3 className="text-xs font-mono text-ink-muted mb-3">Related Lessons</h3>
            <div className="divide-y divide-hairline border-y border-hairline">
              {relatedVideos.map((rv) => (
                <button
                  key={rv.id}
                  onClick={() => handleSelectPlayable(rv, true)}
                  className="w-full py-3.5 flex items-center gap-3 text-left hover:bg-surface/70 transition-colors cursor-pointer"
                >
                  <MediaFrame
                    src={rv.youtubeId ? getYouTubeThumbnailUrl(rv.youtubeId) : undefined}
                    alt={rv.title}
                    className="w-20 aspect-video shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-ink line-clamp-2 leading-snug">
                      {rv.title}
                    </p>
                    <p className="text-[11px] text-ink-muted mt-0.5 truncate">
                      {rv.channelName} · W{String(rv.weekNumber).padStart(2, '0')}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="py-8 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-hairline">
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tutorials or creators..."
            className="w-full bg-surface border border-hairline pl-9 pr-3.5 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-ink outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={phaseFilter === 'all' ? 'all' : String(phaseFilter)}
            onChange={(e) =>
              setPhaseFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
            }
            className="bg-surface border border-hairline px-3 py-2 text-xs text-ink outline-none focus:border-ink"
            aria-label="Filter by phase"
          >
            <option value="all">All Phases</option>
            {PHASES.map((p) => (
              <option key={p.id} value={p.id}>
                Phase {p.code} — {p.shortTitle}
              </option>
            ))}
          </select>

          <select
            value={softwareFilter}
            onChange={(e) => setSoftwareFilter(e.target.value as 'all' | SoftwareType)}
            className="bg-surface border border-hairline px-3 py-2 text-xs text-ink outline-none focus:border-ink"
            aria-label="Filter by software"
          >
            <option value="all">All Software</option>
            <option value="After Effects">After Effects</option>
            <option value="Premiere Pro">Premiere Pro</option>
            <option value="Both">Both</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            className="bg-surface border border-hairline px-3 py-2 text-xs text-ink outline-none focus:border-ink"
            aria-label="Filter by status"
          >
            <option value="all">All Status ({unifiedVideos.length})</option>
            <option value="verified">Verified Embeds</option>
            <option value="search">Search Links</option>
            <option value="watched">Watched</option>
            <option value="unwatched">Unwatched</option>
          </select>
        </div>
      </div>

      {/* Video Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12 pt-10">
        {filteredVideos.map((vid) => {
          const isWatched = watchedSet.has(vid.id);
          const isPlayingNow = activeVideo?.id === vid.id && !localVideoUrl;

          return (
            <article key={vid.id} className="flex flex-col border-b border-hairline pb-6">
              {vid.youtubeId ? (
                <button
                  onClick={() => handleSelectPlayable(vid, true)}
                  className="group relative aspect-video w-full overflow-hidden mb-4 cursor-pointer text-left"
                >
                  <MediaFrame
                    src={getYouTubeThumbnailUrl(vid.youtubeId)}
                    alt={vid.title}
                    className="w-full h-full"
                    imgClassName="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black/15 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                    <span className="w-11 h-11 rounded-full bg-canvas/95 text-ink flex items-center justify-center opacity-90 group-hover:opacity-100 transition-opacity">
                      <Play className="w-4 h-4 ml-0.5" fill="currentColor" />
                    </span>
                  </div>
                </button>
              ) : (
                <a
                  href={vid.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group aspect-video w-full bg-surface-subtle border border-hairline mb-4 p-6 flex flex-col justify-between hover:border-ink transition-colors"
                >
                  <span className="font-mono text-xs text-ink-muted">YouTube Search Link</span>
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-display text-lg text-ink leading-tight">
                      Browse Hindi tutorials
                    </span>
                    <ExternalLink className="w-4 h-4 text-ink shrink-0" />
                  </div>
                </a>
              )}

              <div className="flex items-center justify-between gap-2 text-xs text-ink-muted mb-1.5">
                <span className="truncate">
                  {vid.channelName} · W{String(vid.weekNumber).padStart(2, '0')} · {vid.software}
                </span>
                {isPlayingNow && <span className="font-mono text-ink shrink-0">Active</span>}
              </div>

              <h3 className="font-medium text-ink leading-snug mb-2">
                {vid.title}
              </h3>

              <p className="text-xs text-ink-secondary leading-relaxed mb-4 flex-1">
                {vid.summary}
              </p>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-hairline">
                {vid.isSearchLink ? (
                  <a
                    href={vid.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-ink hover:text-accent-muted"
                  >
                    Open YouTube Search
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <button
                    onClick={() => onToggleWatched(vid.id, vid.title, vid.weekNumber)}
                    className={`inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer transition-colors ${
                      isWatched ? 'text-accent-muted' : 'text-ink-secondary hover:text-ink'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    {isWatched ? 'Watched' : 'Mark watched'}
                  </button>
                )}

                {vid.isCustom ? (
                  <button
                    onClick={() => onDeleteCustomVideo(vid.id)}
                    className="text-ink-muted hover:text-[#9B2C2C] p-1 cursor-pointer"
                    aria-label={`Remove ${vid.title}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <a
                    href={vid.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-ink-muted hover:text-ink"
                    aria-label={`Open ${vid.title} on YouTube`}
                  >
                    YouTube ↗
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {filteredVideos.length === 0 && (
        <div className="py-16 text-center text-sm text-ink-muted border-t border-hairline">
          No videos match your current filter. Try clearing your search query.
        </div>
      )}
    </div>
  );
}
