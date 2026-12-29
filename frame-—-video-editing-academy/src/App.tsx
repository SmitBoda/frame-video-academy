import { useCallback, useEffect, useState } from 'react';
import { AnalyticsView } from './components/AnalyticsView';
import { AssignmentsView } from './components/AssignmentsView';
import { CurriculumView } from './components/CurriculumView';
import { Header } from './components/Header';
import { LandingView } from './components/LandingView';
import { LearningPathView } from './components/LearningPathView';
import { NotesView } from './components/NotesView';
import { PracticeTrackerView } from './components/PracticeTrackerView';
import { ProjectsView } from './components/ProjectsView';
import { SettingsView } from './components/SettingsView';
import { VideoLibraryView } from './components/VideoLibraryView';
import { useAcademyStore } from './hooks/useAcademyStore';
import type { SectionId, VideoResource } from './types';

export default function App() {
  const {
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
  } = useAcademyStore();

  const [activeSection, setActiveSection] = useState<SectionId>('home');
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);

  const navigate = useCallback((section: SectionId) => {
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenWeek = useCallback(
    (weekNumber: number) => {
      setCurrentWeek(weekNumber);
      setActiveSection('curriculum');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [setCurrentWeek]
  );

  const handleWatchVideo = useCallback((video: VideoResource) => {
    setActiveVideoId(video.id);
    setActiveSection('videos');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (state.preferences.reducedMotion) {
      root.classList.add('reduced-motion');
    } else {
      root.classList.remove('reduced-motion');
    }
  }, [state.preferences.reducedMotion]);

  const hasProgress =
    analytics.totalDoneUnits > 0 || state.practiceLogs.length > 0;

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      <Header
        activeSection={activeSection}
        onNavigate={navigate}
        hasProgress={hasProgress}
        overallPercent={analytics.overallPercent}
        currentWeek={state.currentWeek}
      />

      <main className="flex-1">
        {activeSection === 'home' && (
          <LandingView
            onNavigate={navigate}
            onOpenWeek={handleOpenWeek}
            overallPercent={analytics.overallPercent}
            currentWeek={state.currentWeek}
            totalPracticeHours={analytics.totalPracticeHours}
            streakDays={analytics.streakDays}
            totalAssignmentsCompleted={analytics.totalAssignmentsCompleted}
            phaseProgress={analytics.phaseProgress}
            hasProgress={hasProgress}
          />
        )}

        {activeSection === 'path' && (
          <LearningPathView
            currentWeek={state.currentWeek}
            learnerName={state.preferences.learnerName}
            dailyGoalHours={state.preferences.dailyGoalHours}
            overallPercent={analytics.overallPercent}
            todayHours={analytics.todayHours}
            totalPracticeHours={analytics.totalPracticeHours}
            totalLessonsWatched={analytics.totalLessonsWatched}
            totalVerifiedLessons={analytics.totalVerifiedLessons}
            totalAssignmentsCompleted={analytics.totalAssignmentsCompleted}
            streakDays={analytics.streakDays}
            currentPhaseObj={analytics.currentPhaseObj}
            currentWeekObj={analytics.currentWeekObj}
            upcomingAssignment={analytics.upcomingAssignment}
            recentActivity={state.activityLog}
            weeklyProgress={analytics.weeklyProgress}
            phaseProgress={analytics.phaseProgress}
            onOpenWeek={handleOpenWeek}
            onNavigate={navigate}
          />
        )}

        {activeSection === 'curriculum' && (
          <CurriculumView
            weekNumber={state.currentWeek}
            onSelectWeek={setCurrentWeek}
            completedChecklistIds={state.completedChecklistIds}
            watchedVideoIds={state.watchedVideoIds}
            weekNote={state.weekNotes[state.currentWeek] ?? ''}
            assignmentProgress={
              state.assignmentProgress[analytics.currentWeekObj.assignment.id]
            }
            onToggleChecklist={toggleChecklistItem}
            onToggleVideoWatched={toggleVideoWatched}
            onSetWeekNote={setWeekNote}
            onUpdateAssignment={updateAssignmentProgress}
            onWatchVideo={handleWatchVideo}
          />
        )}

        {activeSection === 'videos' && (
          <VideoLibraryView
            watchedVideoIds={state.watchedVideoIds}
            videoNotes={state.videoNotes}
            customVideos={state.customVideos}
            initialActiveVideoId={activeVideoId}
            onToggleWatched={toggleVideoWatched}
            onSetVideoNote={setVideoNote}
            onAddCustomVideo={addCustomVideo}
            onDeleteCustomVideo={deleteCustomVideo}
          />
        )}

        {activeSection === 'assignments' && (
          <AssignmentsView
            assignmentProgress={state.assignmentProgress}
            onUpdateAssignment={updateAssignmentProgress}
            onOpenWeek={handleOpenWeek}
          />
        )}

        {activeSection === 'practice' && (
          <PracticeTrackerView
            practiceLogs={state.practiceLogs}
            currentWeek={state.currentWeek}
            dailyGoalHours={state.preferences.dailyGoalHours}
            todayHours={analytics.todayHours}
            totalPracticeHours={analytics.totalPracticeHours}
            onAddLog={addPracticeLog}
            onDeleteLog={deletePracticeLog}
          />
        )}

        {activeSection === 'analytics' && (
          <AnalyticsView
            overallPercent={analytics.overallPercent}
            totalDoneUnits={analytics.totalDoneUnits}
            totalUnits={analytics.totalUnits}
            totalPracticeHours={analytics.totalPracticeHours}
            totalAssignmentsCompleted={analytics.totalAssignmentsCompleted}
            totalLessonsWatched={analytics.totalLessonsWatched}
            streakDays={analytics.streakDays}
            dailyGoalHours={state.preferences.dailyGoalHours}
            weeklyProgress={analytics.weeklyProgress}
            dailyPractice={analytics.dailyPractice}
            weeklyPractice={analytics.weeklyPractice}
            skillScores={analytics.skillScores}
            heatmapDays={analytics.heatmapDays}
            onOpenWeek={handleOpenWeek}
          />
        )}

        {activeSection === 'projects' && (
          <ProjectsView
            projects={state.projects}
            onUpsertProject={upsertProject}
            onDeleteProject={deleteProject}
          />
        )}

        {activeSection === 'notes' && (
          <NotesView
            generalNotes={state.generalNotes}
            weekNotes={state.weekNotes}
            videoNotes={state.videoNotes}
            customVideos={state.customVideos}
            onUpsertGeneralNote={upsertGeneralNote}
            onDeleteGeneralNote={deleteGeneralNote}
            onSetWeekNote={setWeekNote}
            onOpenWeek={handleOpenWeek}
          />
        )}

        {activeSection === 'settings' && (
          <SettingsView
            preferences={state.preferences}
            currentWeek={state.currentWeek}
            lastUpdated={state.lastUpdated}
            onUpdatePreferences={updatePreferences}
            onSetCurrentWeek={setCurrentWeek}
            onExportJSON={exportProgressJSON}
            onImportJSON={importProgressJSON}
            onResetAll={resetAllProgress}
          />
        )}
      </main>

      {/* Editorial Footer */}
      <footer className="border-t border-hairline mt-20">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div>
            <p className="font-display text-lg font-semibold tracking-[-0.04em] text-ink">
              FRAME
            </p>
            <p className="text-xs text-ink-muted mt-1">
              Video Editing Academy · 24-Week Hindi Curriculum
            </p>
          </div>

          <nav className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-ink-secondary" aria-label="Footer navigation">
            {([
              ['home', 'Home'],
              ['path', 'Path'],
              ['videos', 'Videos'],
              ['curriculum', 'Curriculum'],
              ['assignments', 'Assignments'],
              ['practice', 'Practice'],
              ['analytics', 'Analytics'],
              ['projects', 'Projects'],
              ['notes', 'Notes'],
              ['settings', 'Settings'],
            ] as [SectionId, string][]).map(([id, label]) => (
              <button
                key={id}
                onClick={() => navigate(id)}
                className={`cursor-pointer transition-colors ${
                  activeSection === id ? 'text-ink font-medium' : 'hover:text-ink'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          <p className="text-xs text-ink-muted whitespace-nowrap">
            Stored locally in your browser
          </p>
        </div>
      </footer>

      {/* Quiet Save Toast */}
      {saveNotice && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-full bg-ink text-canvas text-xs font-medium shadow-sm animate-frame-in"
        >
          {saveNotice}
        </div>
      )}
    </div>
  );
}
