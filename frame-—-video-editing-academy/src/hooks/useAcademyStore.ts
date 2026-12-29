import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ALL_SKILLS,
  ALL_VIDEOS,
  CURRICULUM,
  PHASES,
} from '../data/curriculum';
import type {
  AcademyState,
  ActivityEvent,
  AssignmentStatus,
  CustomVideo,
  GeneralNote,
  PracticeLog,
  ProjectItem,
  SkillCategory,
  UserPreferences,
} from '../types';
import { getRelativeDateISO, getTodayISO } from '../utils/youtube';

const STORAGE_KEY = 'frame_academy_state_v1';
const STATE_VERSION = 1;

function createDefaultState(): AcademyState {
  return {
    version: STATE_VERSION,
    currentWeek: 1,
    completedChecklistIds: [],
    watchedVideoIds: [],
    weekNotes: {},
    videoNotes: {},
    assignmentProgress: {},
    practiceLogs: [],
    projects: [],
    customVideos: [],
    generalNotes: [],
    activityLog: [],
    preferences: {
      learnerName: 'Editor',
      dailyGoalHours: 2,
      reducedMotion: false,
      defaultRamMode: true,
    },
    lastUpdated: new Date().toISOString(),
  };
}

function validateAndHydrate(raw: unknown): AcademyState {
  const base = createDefaultState();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Record<string, unknown>;

  return {
    version: STATE_VERSION,
    currentWeek:
      typeof obj.currentWeek === 'number' && obj.currentWeek >= 1 && obj.currentWeek <= 24
        ? Math.round(obj.currentWeek)
        : 1,
    completedChecklistIds: Array.isArray(obj.completedChecklistIds)
      ? obj.completedChecklistIds.filter((x): x is string => typeof x === 'string')
      : [],
    watchedVideoIds: Array.isArray(obj.watchedVideoIds)
      ? obj.watchedVideoIds.filter((x): x is string => typeof x === 'string')
      : [],
    weekNotes:
      obj.weekNotes && typeof obj.weekNotes === 'object' && !Array.isArray(obj.weekNotes)
        ? (obj.weekNotes as Record<number, string>)
        : {},
    videoNotes:
      obj.videoNotes && typeof obj.videoNotes === 'object' && !Array.isArray(obj.videoNotes)
        ? (obj.videoNotes as Record<string, string>)
        : {},
    assignmentProgress:
      obj.assignmentProgress && typeof obj.assignmentProgress === 'object' && !Array.isArray(obj.assignmentProgress)
        ? (obj.assignmentProgress as AcademyState['assignmentProgress'])
        : {},
    practiceLogs: Array.isArray(obj.practiceLogs)
      ? (obj.practiceLogs as PracticeLog[]).filter(
          (l) => l && typeof l.id === 'string' && typeof l.hours === 'number' && typeof l.date === 'string'
        )
      : [],
    projects: Array.isArray(obj.projects)
      ? (obj.projects as ProjectItem[]).filter((p) => p && typeof p.id === 'string' && typeof p.name === 'string')
      : [],
    customVideos: Array.isArray(obj.customVideos)
      ? (obj.customVideos as CustomVideo[]).filter((v) => v && typeof v.id === 'string' && typeof v.url === 'string')
      : [],
    generalNotes: Array.isArray(obj.generalNotes)
      ? (obj.generalNotes as GeneralNote[]).filter((n) => n && typeof n.id === 'string')
      : [],
    activityLog: Array.isArray(obj.activityLog)
      ? (obj.activityLog as ActivityEvent[]).filter((e) => e && typeof e.id === 'string' && typeof e.label === 'string')
      : [],
    preferences: {
      learnerName:
        obj.preferences && typeof (obj.preferences as UserPreferences).learnerName === 'string'
          ? (obj.preferences as UserPreferences).learnerName.slice(0, 60)
          : 'Editor',
      dailyGoalHours:
        obj.preferences &&
        typeof (obj.preferences as UserPreferences).dailyGoalHours === 'number' &&
        (obj.preferences as UserPreferences).dailyGoalHours >= 0.5 &&
        (obj.preferences as UserPreferences).dailyGoalHours <= 12
          ? (obj.preferences as UserPreferences).dailyGoalHours
          : 2,
      reducedMotion:
        obj.preferences && typeof (obj.preferences as UserPreferences).reducedMotion === 'boolean'
          ? (obj.preferences as UserPreferences).reducedMotion
          : false,
      defaultRamMode:
        obj.preferences && typeof (obj.preferences as UserPreferences).defaultRamMode === 'boolean'
          ? (obj.preferences as UserPreferences).defaultRamMode
          : true,
    },
    lastUpdated: typeof obj.lastUpdated === 'string' ? obj.lastUpdated : new Date().toISOString(),
  };
}

function loadInitialState(): AcademyState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    return validateAndHydrate(JSON.parse(raw));
  } catch {
    return createDefaultState();
  }
}

function appendActivity(log: ActivityEvent[], event: Omit<ActivityEvent, 'id' | 'timestamp'>): ActivityEvent[] {
  const next: ActivityEvent = {
    ...event,
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
  };
  return [next, ...log].slice(0, 40);
}

export function useAcademyStore() {
  const [state, setState] = useState<AcademyState>(loadInitialState);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Gracefully ignore storage quota issues
    }
  }, [state]);

  useEffect(() => {
    if (!saveNotice) return;
    const t = window.setTimeout(() => setSaveNotice(null), 2200);
    return () => window.clearTimeout(t);
  }, [saveNotice]);

  const setCurrentWeek = useCallback((weekNumber: number) => {
    const clamped = Math.max(1, Math.min(24, weekNumber));
    setState((prev) => ({
      ...prev,
      currentWeek: clamped,
      lastUpdated: new Date().toISOString(),
    }));
  }, []);

  const toggleChecklistItem = useCallback((itemId: string, label: string, weekNumber: number) => {
    setState((prev) => {
      const exists = prev.completedChecklistIds.includes(itemId);
      const completedChecklistIds = exists
        ? prev.completedChecklistIds.filter((id) => id !== itemId)
        : [...prev.completedChecklistIds, itemId];
      const activityLog = exists
        ? prev.activityLog
        : appendActivity(prev.activityLog, {
            type: 'checklist',
            label: `Completed: ${label}`,
            weekNumber,
          });
      return {
        ...prev,
        completedChecklistIds,
        activityLog,
        lastUpdated: new Date().toISOString(),
      };
    });
    setSaveNotice('Progress saved');
  }, []);

  const toggleVideoWatched = useCallback((videoId: string, title: string, weekNumber?: number) => {
    setState((prev) => {
      const exists = prev.watchedVideoIds.includes(videoId);
      const watchedVideoIds = exists
        ? prev.watchedVideoIds.filter((id) => id !== videoId)
        : [...prev.watchedVideoIds, videoId];
      const activityLog = exists
        ? prev.activityLog
        : appendActivity(prev.activityLog, {
            type: 'video',
            label: `Watched: ${title}`,
            weekNumber,
          });
      return {
        ...prev,
        watchedVideoIds,
        activityLog,
        lastUpdated: new Date().toISOString(),
      };
    });
    setSaveNotice('Lesson status updated');
  }, []);

  const setWeekNote = useCallback((weekNumber: number, content: string) => {
    setState((prev) => ({
      ...prev,
      weekNotes: { ...prev.weekNotes, [weekNumber]: content },
      lastUpdated: new Date().toISOString(),
    }));
  }, []);

  const setVideoNote = useCallback((videoId: string, content: string) => {
    setState((prev) => ({
      ...prev,
      videoNotes: { ...prev.videoNotes, [videoId]: content },
      lastUpdated: new Date().toISOString(),
    }));
  }, []);

  const updateAssignmentProgress = useCallback(
    (
      assignmentId: string,
      weekNumber: number,
      title: string,
      patch: Partial<{ status: AssignmentStatus; submissionNotes: string; referenceLinks: string[] }>
    ) => {
      setState((prev) => {
        const existing = prev.assignmentProgress[assignmentId] ?? {
          status: 'not_started' as AssignmentStatus,
          submissionNotes: '',
          referenceLinks: [],
          updatedAt: new Date().toISOString(),
        };
        const updated = {
          ...existing,
          ...patch,
          updatedAt: new Date().toISOString(),
        };
        const statusChangedToDone = patch.status === 'completed' && existing.status !== 'completed';
        const statusChangedToStart = patch.status === 'in_progress' && existing.status === 'not_started';
        const activityLog = statusChangedToDone
          ? appendActivity(prev.activityLog, {
              type: 'assignment',
              label: `Finished assignment: ${title}`,
              weekNumber,
            })
          : statusChangedToStart
          ? appendActivity(prev.activityLog, {
              type: 'assignment',
              label: `Started assignment: ${title}`,
              weekNumber,
            })
          : prev.activityLog;
        return {
          ...prev,
          assignmentProgress: { ...prev.assignmentProgress, [assignmentId]: updated },
          activityLog,
          lastUpdated: new Date().toISOString(),
        };
      });
      setSaveNotice('Assignment saved');
    },
    []
  );

  const addPracticeLog = useCallback((entry: Omit<PracticeLog, 'id' | 'createdAt'>) => {
    const newEntry: PracticeLog = {
      ...entry,
      id: `prac-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      practiceLogs: [newEntry, ...prev.practiceLogs],
      activityLog: appendActivity(prev.activityLog, {
        type: 'practice',
        label: `Logged ${entry.hours.toFixed(1)} hrs · ${entry.skill}`,
        weekNumber: entry.weekNumber,
      }),
      lastUpdated: new Date().toISOString(),
    }));
    setSaveNotice('Practice session logged');
  }, []);

  const deletePracticeLog = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      practiceLogs: prev.practiceLogs.filter((l) => l.id !== id),
      lastUpdated: new Date().toISOString(),
    }));
    setSaveNotice('Practice log removed');
  }, []);

  const upsertProject = useCallback((project: Omit<ProjectItem, 'id' | 'updatedAt'> & { id?: string }) => {
    setState((prev) => {
      const isNew = !project.id;
      const id = project.id ?? `proj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const item: ProjectItem = { ...project, id, updatedAt: new Date().toISOString() };
      const projects = isNew
        ? [item, ...prev.projects]
        : prev.projects.map((p) => (p.id === id ? item : p));
      return {
        ...prev,
        projects,
        activityLog: isNew
          ? appendActivity(prev.activityLog, {
              type: 'project',
              label: `Added project: ${item.name}`,
            })
          : prev.activityLog,
        lastUpdated: new Date().toISOString(),
      };
    });
    setSaveNotice('Project saved');
  }, []);

  const deleteProject = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== id),
      lastUpdated: new Date().toISOString(),
    }));
    setSaveNotice('Project deleted');
  }, []);

  const addCustomVideo = useCallback((video: Omit<CustomVideo, 'id' | 'addedAt'>) => {
    const newVid: CustomVideo = {
      ...video,
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      addedAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      customVideos: [newVid, ...prev.customVideos],
      activityLog: appendActivity(prev.activityLog, {
        type: 'video',
        label: `Saved video: ${video.title}`,
        weekNumber: video.weekNumber,
      }),
      lastUpdated: new Date().toISOString(),
    }));
    setSaveNotice('Video saved to library');
    return newVid;
  }, []);

  const deleteCustomVideo = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      customVideos: prev.customVideos.filter((v) => v.id !== id),
      lastUpdated: new Date().toISOString(),
    }));
  }, []);

  const upsertGeneralNote = useCallback((note: Omit<GeneralNote, 'id' | 'updatedAt'> & { id?: string }) => {
    setState((prev) => {
      const isNew = !note.id;
      const id = note.id ?? `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const item: GeneralNote = { ...note, id, updatedAt: new Date().toISOString() };
      const generalNotes = isNew
        ? [item, ...prev.generalNotes]
        : prev.generalNotes.map((n) => (n.id === id ? item : n));
      return {
        ...prev,
        generalNotes,
        lastUpdated: new Date().toISOString(),
      };
    });
    setSaveNotice('Note saved');
  }, []);

  const deleteGeneralNote = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      generalNotes: prev.generalNotes.filter((n) => n.id !== id),
      lastUpdated: new Date().toISOString(),
    }));
    setSaveNotice('Note deleted');
  }, []);

  const updatePreferences = useCallback((patch: Partial<UserPreferences>) => {
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, ...patch },
      lastUpdated: new Date().toISOString(),
    }));
    setSaveNotice('Preferences updated');
  }, []);

  const exportProgressJSON = useCallback(() => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `frame-academy-backup-${getTodayISO()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setSaveNotice('Backup exported');
  }, [state]);

  const importProgressJSON = useCallback((rawText: string): { ok: boolean; message: string } => {
    try {
      const parsed = JSON.parse(rawText);
      if (!parsed || typeof parsed !== 'object') {
        return { ok: false, message: 'Invalid JSON file format.' };
      }
      const validated = validateAndHydrate(parsed);
      setState(validated);
      setSaveNotice('Backup imported successfully');
      return { ok: true, message: 'Your progress backup has been restored.' };
    } catch {
      return { ok: false, message: 'Could not read JSON. Please upload a valid FRAME backup file.' };
    }
  }, []);

  const resetAllProgress = useCallback(() => {
    const fresh = createDefaultState();
    setState(fresh);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setSaveNotice('All progress reset');
  }, []);

  // Derived analytics calculated strictly from real user progress
  const analytics = useMemo(() => {
    const completedChecklistSet = new Set(state.completedChecklistIds);
    const watchedVideoSet = new Set(state.watchedVideoIds);

    // Weekly completion % (checklist items + direct videos + assignment completion)
    const weeklyProgress = CURRICULUM.map((week) => {
      const totalItems =
        week.checklist.length +
        week.videos.filter((v) => !v.isSearchLink).length +
        1; // 1 for weekly assignment
      const doneChecklist = week.checklist.filter((c) => completedChecklistSet.has(c.id)).length;
      const doneVideos = week.videos.filter((v) => !v.isSearchLink && watchedVideoSet.has(v.id)).length;
      const doneAssign = state.assignmentProgress[week.assignment.id]?.status === 'completed' ? 1 : 0;
      const doneItems = doneChecklist + doneVideos + doneAssign;
      const percent = totalItems === 0 ? 0 : Math.round((doneItems / totalItems) * 100);
      return {
        weekNumber: week.weekNumber,
        phaseId: week.phaseId,
        title: week.title,
        doneItems,
        totalItems,
        percent,
        doneChecklist,
        totalChecklist: week.checklist.length,
        doneAssign: doneAssign === 1,
      };
    });

    const phaseProgress = PHASES.map((phase) => {
      const weeks = weeklyProgress.filter((w) => w.phaseId === phase.id);
      const done = weeks.reduce((s, w) => s + w.doneItems, 0);
      const total = weeks.reduce((s, w) => s + w.totalItems, 0);
      return {
        phaseId: phase.id,
        code: phase.code,
        title: phase.title,
        done,
        total,
        percent: total === 0 ? 0 : Math.round((done / total) * 100),
      };
    });

    const totalDoneUnits = weeklyProgress.reduce((s, w) => s + w.doneItems, 0);
    const totalUnits = weeklyProgress.reduce((s, w) => s + w.totalItems, 0);
    const overallPercent = totalUnits === 0 ? 0 : Math.round((totalDoneUnits / totalUnits) * 100);

    const totalPracticeHours = state.practiceLogs.reduce((s, l) => s + l.hours, 0);
    const totalAssignmentsCompleted = CURRICULUM.filter(
      (w) => state.assignmentProgress[w.assignment.id]?.status === 'completed'
    ).length;

    const totalLessonsWatched = state.watchedVideoIds.length;
    const totalVerifiedLessons = ALL_VIDEOS.filter((v) => !v.isSearchLink).length + state.customVideos.length;

    // Daily practice hours (last 14 days)
    const dailyMap = new Map<string, number>();
    for (const log of state.practiceLogs) {
      dailyMap.set(log.date, (dailyMap.get(log.date) ?? 0) + log.hours);
    }
    const dailyPractice = Array.from({ length: 14 }, (_, i) => {
      const date = getRelativeDateISO(i - 13);
      return { date, hours: Number((dailyMap.get(date) ?? 0).toFixed(2)) };
    });

    // Weekly practice hours (last 12 rolling 7-day blocks)
    const weeklyPractice = Array.from({ length: 12 }, (_, idx) => {
      const endOffset = (idx - 11) * 7;
      let sum = 0;
      for (let d = 0; d < 7; d++) {
        const iso = getRelativeDateISO(endOffset - d);
        sum += dailyMap.get(iso) ?? 0;
      }
      return {
        label: idx === 11 ? 'This wk' : `-${11 - idx}w`,
        hours: Number(sum.toFixed(2)),
      };
    });

    // Active learning streak (consecutive days with logged practice hours OR activity events)
    const activeDates = new Set<string>();
    for (const log of state.practiceLogs) {
      if (log.hours > 0) activeDates.add(log.date);
    }
    for (const ev of state.activityLog) {
      if (ev.timestamp) {
        activeDates.add(ev.timestamp.slice(0, 10));
      }
    }
    let streakDays = 0;
    const today = getTodayISO();
    const startOffset = activeDates.has(today) ? 0 : -1;
    for (let i = startOffset; i >= -365; i--) {
      if (activeDates.has(getRelativeDateISO(i))) {
        streakDays++;
      } else {
        break;
      }
    }

    // Skill development radar (6 axes calculated strictly from real completed curriculum items & practice hours)
    const skillScores: { skill: SkillCategory; score: number; completedCount: number; hours: number }[] =
      ALL_SKILLS.map((skill) => {
        const matchingWeeks = CURRICULUM.filter(
          (w) => w.primarySkill === skill || w.assignment.requiredSkills.includes(skill)
        );
        let doneUnits = 0;
        let maxUnits = 0;
        for (const w of matchingWeeks) {
          maxUnits += w.checklist.length + 1;
          doneUnits += w.checklist.filter((c) => completedChecklistSet.has(c.id)).length;
          if (state.assignmentProgress[w.assignment.id]?.status === 'completed') doneUnits += 1;
        }
        const hours = state.practiceLogs
          .filter((l) => l.skill === skill)
          .reduce((s, l) => s + l.hours, 0);
        const curriculumRatio = maxUnits === 0 ? 0 : (doneUnits / maxUnits) * 80;
        const practiceBonus = Math.min(20, (hours / 10) * 20);
        return {
          skill,
          score: Math.min(100, Math.round(curriculumRatio + practiceBonus)),
          completedCount: doneUnits,
          hours: Number(hours.toFixed(1)),
        };
      });

    // 12-week (84-day) calendar heatmap strictly from real user practice & activity
    const heatmapDays = Array.from({ length: 84 }, (_, i) => {
      const date = getRelativeDateISO(i - 83);
      const hours = dailyMap.get(date) ?? 0;
      const hasActivity = activeDates.has(date);
      let level: 0 | 1 | 2 | 3 | 4 = 0;
      if (hours >= 2.5) level = 4;
      else if (hours >= 1.5) level = 3;
      else if (hours >= 0.75) level = 2;
      else if (hours > 0 || hasActivity) level = 1;
      return { date, hours: Number(hours.toFixed(2)), level };
    });

    const currentWeekObj = CURRICULUM.find((w) => w.weekNumber === state.currentWeek) ?? CURRICULUM[0];
    const currentPhaseObj = PHASES.find((p) => p.id === currentWeekObj.phaseId) ?? PHASES[0];

    const upcomingAssignment =
      CURRICULUM.find(
        (w) =>
          w.weekNumber >= state.currentWeek &&
          state.assignmentProgress[w.assignment.id]?.status !== 'completed'
      )?.assignment ??
      CURRICULUM.find((w) => state.assignmentProgress[w.assignment.id]?.status !== 'completed')?.assignment ??
      CURRICULUM[CURRICULUM.length - 1].assignment;

    const todayHours = dailyMap.get(today) ?? 0;

    return {
      weeklyProgress,
      phaseProgress,
      overallPercent,
      totalDoneUnits,
      totalUnits,
      totalPracticeHours: Number(totalPracticeHours.toFixed(1)),
      totalAssignmentsCompleted,
      totalLessonsWatched,
      totalVerifiedLessons,
      dailyPractice,
      weeklyPractice,
      streakDays,
      skillScores,
      heatmapDays,
      currentWeekObj,
      currentPhaseObj,
      upcomingAssignment,
      todayHours: Number(todayHours.toFixed(2)),
    };
  }, [state]);

  return {
    state,
    analytics,
    saveNotice,
    setCurrentWeek,
    toggleChecklistItem,
    toggleVideoWatched,
    setWeekNote,
    setVideoNote,
    updateAssignmentProgress,
    addPracticeLog,
    deletePracticeLog,
    upsertProject,
    deleteProject,
    addCustomVideo,
    deleteCustomVideo,
    upsertGeneralNote,
    deleteGeneralNote,
    updatePreferences,
    exportProgressJSON,
    importProgressJSON,
    resetAllProgress,
  };
}
