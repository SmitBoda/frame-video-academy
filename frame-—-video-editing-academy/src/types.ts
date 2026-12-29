export type SectionId =
  | 'home'
  | 'path'
  | 'videos'
  | 'curriculum'
  | 'assignments'
  | 'practice'
  | 'analytics'
  | 'projects'
  | 'notes'
  | 'settings';

export type SoftwareType = 'After Effects' | 'Premiere Pro' | 'Both';
export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export type SkillCategory =
  | 'Motion Graphics'
  | 'Video Editing'
  | 'Typography'
  | 'Colour Grading'
  | 'Sound Design'
  | 'Visual Effects';

export type AssignmentStatus = 'not_started' | 'in_progress' | 'completed';
export type ProjectStatus = 'planned' | 'in_progress' | 'completed';

export interface VideoResource {
  id: string;
  weekNumber: number;
  phaseId: number;
  title: string;
  url: string;
  youtubeId?: string;
  channelName: string;
  duration?: string;
  software: SoftwareType;
  language: string;
  skill: SkillCategory;
  verified: boolean;
  isSearchLink: boolean;
  summary: string;
}

export interface CustomVideo {
  id: string;
  title: string;
  url: string;
  youtubeId?: string;
  channelName: string;
  software: SoftwareType;
  weekNumber: number;
  skill: SkillCategory;
  addedAt: string;
  summary: string;
}

export interface AssignmentSpec {
  id: string;
  weekNumber: number;
  title: string;
  description: string;
  requiredSkills: SkillCategory[];
  difficulty: DifficultyLevel;
  estimatedHours: number;
  deliverable: string;
}

export interface ChecklistItem {
  id: string;
  label: string;
}

export interface WeekCurriculum {
  weekNumber: number;
  phaseId: number;
  title: string;
  subtitle: string;
  level: DifficultyLevel;
  software: SoftwareType;
  estimatedHours: number;
  primarySkill: SkillCategory;
  topics: string[];
  objectives: string[];
  exercises: string[];
  ramTip: string;
  milestone: string;
  assignment: AssignmentSpec;
  checklist: ChecklistItem[];
  videos: VideoResource[];
  notesPrompt: string;
}

export interface PhaseInfo {
  id: number;
  code: string;
  title: string;
  shortTitle: string;
  weekRange: string;
  weeks: number[];
  level: DifficultyLevel;
  software: SoftwareType;
  description: string;
  focusSkills: SkillCategory[];
  imageUrl: string;
}

export interface OrbitalSection {
  id: string;
  number: string;
  title: string;
  shortLabel: string;
  description: string;
  detailText: string;
  phaseIds: number[];
  weekRange: string;
  primaryWeek: number;
  software: string;
  imageUrl: string;
  highlights: string[];
}

export interface AssignmentProgress {
  status: AssignmentStatus;
  submissionNotes: string;
  referenceLinks: string[];
  updatedAt: string;
}

export interface PracticeLog {
  id: string;
  date: string; // YYYY-MM-DD
  hours: number;
  weekNumber: number;
  skill: SkillCategory;
  note: string;
  createdAt: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  software: SoftwareType;
  category: string;
  status: ProjectStatus;
  description: string;
  referenceUrl: string;
  notes: string;
  updatedAt: string;
}

export interface GeneralNote {
  id: string;
  title: string;
  content: string;
  category: 'General' | 'Technique' | 'Shortcut' | 'Inspiration';
  updatedAt: string;
}

export interface ActivityEvent {
  id: string;
  type: 'lesson' | 'checklist' | 'assignment' | 'practice' | 'project' | 'video';
  label: string;
  timestamp: string;
  weekNumber?: number;
}

export interface UserPreferences {
  learnerName: string;
  dailyGoalHours: number;
  reducedMotion: boolean;
  defaultRamMode: boolean;
}

export interface AcademyState {
  version: number;
  currentWeek: number;
  completedChecklistIds: string[];
  watchedVideoIds: string[];
  weekNotes: Record<number, string>;
  videoNotes: Record<string, string>;
  assignmentProgress: Record<string, AssignmentProgress>;
  practiceLogs: PracticeLog[];
  projects: ProjectItem[];
  customVideos: CustomVideo[];
  generalNotes: GeneralNote[];
  activityLog: ActivityEvent[];
  preferences: UserPreferences;
  lastUpdated: string;
}
