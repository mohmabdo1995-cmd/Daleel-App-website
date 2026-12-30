import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import {
  JourneyAcademicYear,
  JourneyLesson,
  JourneyPart,
  JourneySubject,
  StudentJourneyLessonProgress,
  StudentJourneyStats,
} from '../../types/journey';
import {
  buildSubjectPathView,
  canStudentOpenLesson,
  createEmptyStudentJourneyStats,
} from './journeyEngine';
import { JOURNEY_STRINGS } from './journeyStrings';
import { JourneyService, mapJourneyErrorAr } from '../../services/journeyService';
import { JourneyDashboardView } from './components/JourneyDashboardView';
import { JourneySubjectPathView } from './components/JourneySubjectPathView';
import { JourneyLessonPlayer } from './components/JourneyLessonPlayer';

interface DaleelakJourneySectionProps {
  onBackToPlatform: () => void;
  onRequestSignIn?: () => void;
}

type JourneyViewMode = 'dashboard' | 'subject' | 'lesson';

export const DaleelakJourneySection: React.FC<DaleelakJourneySectionProps> = ({
  onBackToPlatform,
  onRequestSignIn,
}) => {
  const { user, userProfile } = useAuth();
  const userId = user?.uid || null;

  const [viewMode, setViewMode] = useState<JourneyViewMode>('dashboard');
  const [years, setYears] = useState<JourneyAcademicYear[]>([]);
  const [selectedYearId, setSelectedYearId] = useState<string>('');
  const [subjects, setSubjects] = useState<JourneySubject[]>([]);

  const [activeSubject, setActiveSubject] = useState<JourneySubject | null>(null);
  const [subjectParts, setSubjectParts] = useState<JourneyPart[]>([]);
  const [subjectLessons, setSubjectLessons] = useState<JourneyLesson[]>([]);
  const [activeLesson, setActiveLesson] = useState<JourneyLesson | null>(null);

  const [stats, setStats] = useState<StudentJourneyStats>(() =>
    createEmptyStudentJourneyStats(userId || 'guest')
  );
  const [progressByLessonId, setProgressByLessonId] = useState<
    Record<string, StudentJourneyLessonProgress>
  >({});
  const [isGuest, setIsGuest] = useState(!userId);

  const [loadingYears, setLoadingYears] = useState(true);
  const [loadingSubjects, setLoadingSubjects] = useState(false);
  const [loadingPath, setLoadingPath] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lockedToast, setLockedToast] = useState<string | null>(null);

  // Load academic years + student state
  const loadInitialData = useCallback(async () => {
    setLoadingYears(true);
    setErrorMessage(null);
    try {
      const [fetchedYears, studentState] = await Promise.all([
        JourneyService.fetchAcademicYears({ includeDrafts: false }),
        JourneyService.loadStudentState(userId),
      ]);
      setYears(fetchedYears);
      setStats(studentState.stats);
      setProgressByLessonId(studentState.progressByLessonId);
      setIsGuest(studentState.isGuest);

      if (fetchedYears.length > 0) {
        const preferredYear =
          studentState.stats.lastYearId &&
          fetchedYears.some((y) => y.id === studentState.stats.lastYearId)
            ? studentState.stats.lastYearId
            : fetchedYears[0].id;
        setSelectedYearId((prev) =>
          prev && fetchedYears.some((y) => y.id === prev) ? prev : preferredYear
        );
      }
    } catch (err) {
      setErrorMessage(mapJourneyErrorAr(err, 'تعذر تحميل بيانات رحلتك في الطب حالياً.'));
    } finally {
      setLoadingYears(false);
    }
  }, [userId]);

  useEffect(() => {
    void loadInitialData();
  }, [loadInitialData]);

  // Load published subjects whenever selectedYearId changes
  useEffect(() => {
    if (!selectedYearId) {
      setSubjects([]);
      return;
    }
    let cancelled = false;
    setLoadingSubjects(true);
    JourneyService.fetchSubjectsByYear(selectedYearId, { includeDrafts: false })
      .then((list) => {
        if (!cancelled) setSubjects(list);
      })
      .catch((err) => {
        if (!cancelled) setErrorMessage(mapJourneyErrorAr(err, 'تعذر تحميل مواد هذه السنة.'));
      })
      .finally(() => {
        if (!cancelled) setLoadingSubjects(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedYearId]);

  // Build sequential path view for active subject
  const subjectPathView = useMemo(() => {
    if (!activeSubject) return null;
    return buildSubjectPathView(activeSubject, subjectParts, subjectLessons, progressByLessonId);
  }, [activeSubject, subjectParts, subjectLessons, progressByLessonId]);

  // Flat ordered lesson list inside the subject path for "Next Lesson"
  const orderedPublishedLessons = useMemo(() => {
    if (!subjectPathView) return [];
    return subjectPathView.parts.flatMap((pv) => pv.nodes.map((n) => n.lesson));
  }, [subjectPathView]);

  const handleOpenSubject = useCallback(async (subject: JourneySubject) => {
    setActiveSubject(subject);
    setViewMode('subject');
    setLoadingPath(true);
    setLockedToast(null);
    setErrorMessage(null);
    try {
      const bundle = await JourneyService.fetchSubjectBundle(subject.id, { includeDrafts: false });
      setSubjectParts(bundle.parts);
      setSubjectLessons(bundle.lessons);
    } catch (err) {
      setErrorMessage(mapJourneyErrorAr(err, 'تعذر تحميل مسار المادة.'));
    } finally {
      setLoadingPath(false);
    }
  }, []);

  const handleContinueLearning = useCallback(async () => {
    const targetSubject =
      (stats.lastSubjectId && subjects.find((s) => s.id === stats.lastSubjectId)) || subjects[0];
    if (!targetSubject) return;
    await handleOpenSubject(targetSubject);
  }, [stats.lastSubjectId, subjects, handleOpenSubject]);

  const handleOpenLesson = useCallback(
    (lesson: JourneyLesson) => {
      if (!canStudentOpenLesson(subjectPathView, lesson.id)) {
        setLockedToast(`${JOURNEY_STRINGS.lockedLessonTitle}: ${JOURNEY_STRINGS.lockedLessonDesc}`);
        return;
      }
      setLockedToast(null);
      setActiveLesson(lesson);
      setViewMode('lesson');
      if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [subjectPathView]
  );

  const handleSaveDraftProgress = useCallback(
    (currentActivityIndex: number, completedActivityIds: string[]) => {
      if (!activeLesson) return;
      const existing = progressByLessonId[activeLesson.id];
      if (existing?.status === 'completed') return;
      void JourneyService.saveLessonDraftProgress({
        userId,
        lesson: activeLesson,
        currentActivityIndex,
        completedActivityIds,
        existingProgress: existing,
      })
        .then((saved) => {
          setProgressByLessonId((prev) => ({ ...prev, [activeLesson.id]: saved }));
        })
        .catch(() => {
          // Silent background draft-save failure; completion save surfaces explicit errors
        });
    },
    [activeLesson, progressByLessonId, userId]
  );

  const handleCompleteLesson = useCallback(
    async (scorePercent?: number) => {
      if (!activeLesson || !activeSubject) return null;
      const part = subjectParts.find((p) => p.id === activeLesson.partId);
      if (!part) return null;

      const partLessons = subjectLessons.filter(
        (l) => l.partId === part.id && l.status === 'published'
      );
      const publishedSubjectLessons = subjectLessons.filter((l) => l.status === 'published');

      const result = await JourneyService.completeLessonAtomically({
        userId,
        lesson: activeLesson,
        part,
        allPublishedLessonsInPart: partLessons,
        allPublishedLessonsInSubject: publishedSubjectLessons,
        existingStats: stats,
        existingProgressByLessonId: progressByLessonId,
        scorePercent,
      });

      setStats(result.stats);
      setProgressByLessonId((prev) => ({ ...prev, [activeLesson.id]: result.progress }));

      return {
        xpAwardedNow: result.xpAwardedNow,
        partBonusAwardedNow: result.partBonusAwardedNow,
        currentStreak: result.stats.currentStreak,
        newlyUnlockedAchievementIds: result.newlyUnlockedAchievementIds,
        alreadyCompleted: result.alreadyCompleted,
        isGuest,
        scorePercent,
      };
    },
    [activeLesson, activeSubject, subjectParts, subjectLessons, userId, stats, progressByLessonId, isGuest]
  );

  const nextLessonAfterActive = useMemo(() => {
    if (!activeLesson) return null;
    const idx = orderedPublishedLessons.findIndex((l) => l.id === activeLesson.id);
    if (idx < 0 || idx >= orderedPublishedLessons.length - 1) return null;
    return orderedPublishedLessons[idx + 1];
  }, [activeLesson, orderedPublishedLessons]);

  const handleContinueToNextLesson = useCallback(() => {
    if (!nextLessonAfterActive) {
      setViewMode('subject');
      return;
    }
    setActiveLesson(nextLessonAfterActive);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [nextLessonAfterActive]);

  if (viewMode === 'lesson' && activeLesson) {
    const unitLessons = subjectLessons.filter(
      (l) => l.partId === activeLesson.partId && l.status === 'published'
    );
    return (
      <JourneyLessonPlayer
        key={activeLesson.id}
        lesson={activeLesson}
        initialProgress={progressByLessonId[activeLesson.id]}
        isGuest={isGuest}
        userId={userId}
        unitLessons={unitLessons}
        onExit={() => {
          setActiveLesson(null);
          setViewMode('subject');
        }}
        onSaveDraftProgress={handleSaveDraftProgress}
        onCompleteLesson={handleCompleteLesson}
        hasNextLesson={Boolean(nextLessonAfterActive)}
        onContinueToNext={handleContinueToNextLesson}
      />
    );
  }

  if (viewMode === 'subject' && subjectPathView) {
    return (
      <JourneySubjectPathView
        pathView={subjectPathView}
        currentStreak={stats.currentStreak}
        loading={loadingPath}
        lockedToast={lockedToast}
        onBack={() => {
          setActiveSubject(null);
          setActiveLesson(null);
          setLockedToast(null);
          setViewMode('dashboard');
        }}
        onOpenLesson={handleOpenLesson}
      />
    );
  }

  return (
    <JourneyDashboardView
      years={years}
      selectedYearId={selectedYearId}
      onSelectYear={(id) => {
        setSelectedYearId(id);
        setLockedToast(null);
      }}
      subjects={subjects}
      loadingYears={loadingYears}
      loadingSubjects={loadingSubjects}
      stats={stats}
      progressByLessonId={progressByLessonId}
      isGuest={isGuest}
      studentName={userProfile?.displayName || user?.displayName || undefined}
      onBackToPlatform={onBackToPlatform}
      onOpenSubject={handleOpenSubject}
      onContinueLearning={handleContinueLearning}
      onRequestSignIn={onRequestSignIn}
      errorMessage={errorMessage}
    />
  );
};
