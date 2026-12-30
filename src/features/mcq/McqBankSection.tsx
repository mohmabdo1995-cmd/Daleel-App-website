import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  McqAttemptQuestion,
  McqDifficultyFilter,
  McqMetaIndex,
  McqQuestion,
  McqScoreResult,
} from '../../types';
import { McqService } from '../../services/mcqService';
import {
  getAvailableCountFromMeta,
  prepareQuizAttempt,
  scoreMcqAttempt,
} from './mcqEngine';
import { MCQ_STRINGS } from './mcqStrings';
import { McqSubjectsView } from './components/McqSubjectsView';
import { McqTopicsView } from './components/McqTopicsView';
import { McqCountPreset, McqSetupView } from './components/McqSetupView';
import { McqQuizView } from './components/McqQuizView';
import { McqResultsView } from './components/McqResultsView';

type McqStep = 'subjects' | 'topics' | 'setup' | 'quiz' | 'results';

interface McqBankSectionProps {
  onBack: () => void;
}

/**
 * Interactive Medical MCQ Examination System ("بنك الأسئلة | MCQ Question Bank").
 * Flow: Subject -> Topic/Part -> Quiz Setup -> Interactive Examination -> Results & Review.
 * Keeps quiz state and fetched question cache strictly in memory for the current session.
 */
export const McqBankSection: React.FC<McqBankSectionProps> = ({ onBack }) => {
  const [step, setStep] = useState<McqStep>('subjects');

  // Metadata state (single Firestore read for Subjects & Topics)
  const [meta, setMeta] = useState<McqMetaIndex | null>(() => McqService.getCachedMeta());
  const [metaLoading, setMetaLoading] = useState<boolean>(!McqService.getCachedMeta());
  const [metaError, setMetaError] = useState<string | null>(null);

  // Student selections preserved across back navigation
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [questionCountPreset, setQuestionCountPreset] = useState<McqCountPreset>(10);
  const [difficulty, setDifficulty] = useState<McqDifficultyFilter>('all');

  // Quiz attempt state (strictly in memory)
  const [isStarting, setIsStarting] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);
  const [lastFetchedPool, setLastFetchedPool] = useState<McqQuestion[]>([]);
  const [attempt, setAttempt] = useState<McqAttemptQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number | undefined>>({});
  const [scoreResult, setScoreResult] = useState<McqScoreResult | null>(null);

  const loadMeta = useCallback(async (forceRefresh = false) => {
    setMetaLoading(true);
    setMetaError(null);
    try {
      const data = await McqService.fetchMetaIndex({ forceRefresh });
      setMeta(data);
    } catch {
      setMetaError(MCQ_STRINGS.networkErrorSubtitle);
    } finally {
      setMetaLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!meta) {
      void loadMeta(false);
    }
  }, [loadMeta, meta]);

  const activeSubjectMeta = useMemo(
    () => (selectedSubject && meta?.subjects ? meta.subjects[selectedSubject] || null : null),
    [meta, selectedSubject]
  );

  const availableCount = useMemo(
    () => getAvailableCountFromMeta(meta, selectedSubject, selectedTopics, difficulty),
    [difficulty, meta, selectedSubject, selectedTopics]
  );

  const scrollToTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSelectSubject = (subjectName: string) => {
    if (subjectName !== selectedSubject) {
      setSelectedSubject(subjectName);
      setSelectedTopics([]);
      setDifficulty('all');
      setQuestionCountPreset(10);
      setStartError(null);
    }
    setStep('topics');
    scrollToTop();
  };

  const handleToggleTopic = (topicName: string) => {
    setSelectedTopics((prev) =>
      prev.includes(topicName) ? prev.filter((t) => t !== topicName) : [...prev, topicName]
    );
    setStartError(null);
  };

  const handleStartQuiz = async () => {
    if (!selectedSubject || selectedTopics.length === 0 || availableCount === 0) return;

    setIsStarting(true);
    setStartError(null);
    try {
      const pool = await McqService.fetchQuestionsForQuiz(
        selectedSubject,
        selectedTopics,
        difficulty
      );

      if (pool.length === 0) {
        setStartError(MCQ_STRINGS.noQuestionsFetchedSubtitle);
        return;
      }

      const desiredCount =
        questionCountPreset === 'all' ? pool.length : Math.min(questionCountPreset, pool.length);

      const prepared = prepareQuizAttempt(pool, desiredCount);
      setLastFetchedPool(pool);
      setAttempt(prepared);
      setSelectedAnswers({});
      setCurrentIndex(0);
      setScoreResult(null);
      setStep('quiz');
      scrollToTop();
    } catch {
      setStartError(MCQ_STRINGS.networkErrorSubtitle);
    } finally {
      setIsStarting(false);
    }
  };

  const handleSelectAnswer = (questionId: string, optionIndex: number) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionIndex,
    }));
  };

  const handleSubmitQuiz = () => {
    const result = scoreMcqAttempt(attempt, selectedAnswers);
    setScoreResult(result);
    setStep('results');
    scrollToTop();
  };

  const handleRetryWrongOnly = () => {
    if (!scoreResult) return;
    const wrongIds = new Set(
      scoreResult.items.filter((item) => item.status === 'wrong').map((item) => item.questionId)
    );
    const wrongPool = lastFetchedPool.filter((q) => wrongIds.has(q.id));
    if (wrongPool.length === 0) return;

    const prepared = prepareQuizAttempt(wrongPool, wrongPool.length);
    setAttempt(prepared);
    setSelectedAnswers({});
    setCurrentIndex(0);
    setScoreResult(null);
    setStep('quiz');
    scrollToTop();
  };

  const handleRestartSameQuiz = () => {
    if (lastFetchedPool.length === 0) {
      void handleStartQuiz();
      return;
    }
    const desiredCount =
      questionCountPreset === 'all'
        ? lastFetchedPool.length
        : Math.min(questionCountPreset, lastFetchedPool.length);

    const prepared = prepareQuizAttempt(lastFetchedPool, desiredCount);
    setAttempt(prepared);
    setSelectedAnswers({});
    setCurrentIndex(0);
    setScoreResult(null);
    setStep('quiz');
    scrollToTop();
  };

  return (
    <section
      className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10"
      aria-label={MCQ_STRINGS.sectionTitle}
    >
      {step === 'subjects' && (
        <McqSubjectsView
          meta={meta}
          loading={metaLoading}
          error={metaError}
          onRetry={() => void loadMeta(true)}
          onSelectSubject={handleSelectSubject}
          onBack={onBack}
        />
      )}

      {step === 'topics' && (
        <McqTopicsView
          subjectName={selectedSubject}
          subjectMeta={activeSubjectMeta}
          selectedTopics={selectedTopics}
          onToggleTopic={handleToggleTopic}
          onSelectAll={(names) => setSelectedTopics(names)}
          onClearAll={() => setSelectedTopics([])}
          onContinue={() => {
            setStartError(null);
            setStep('setup');
            scrollToTop();
          }}
          onBack={() => {
            setStep('subjects');
            scrollToTop();
          }}
        />
      )}

      {step === 'setup' && (
        <McqSetupView
          subjectName={selectedSubject}
          selectedTopics={selectedTopics}
          questionCountPreset={questionCountPreset}
          difficulty={difficulty}
          availableCount={availableCount}
          isStarting={isStarting}
          startError={startError}
          onSelectCountPreset={setQuestionCountPreset}
          onSelectDifficulty={(nextDiff) => {
            setDifficulty(nextDiff);
            setStartError(null);
          }}
          onStartQuiz={() => void handleStartQuiz()}
          onBack={() => {
            setStep('topics');
            scrollToTop();
          }}
        />
      )}

      {step === 'quiz' && (
        <McqQuizView
          subjectName={selectedSubject}
          attempt={attempt}
          currentIndex={currentIndex}
          selectedAnswers={selectedAnswers}
          onSelectAnswer={handleSelectAnswer}
          onChangeIndex={setCurrentIndex}
          onSubmit={handleSubmitQuiz}
          onBackToSetup={() => {
            setStep('setup');
            scrollToTop();
          }}
        />
      )}

      {step === 'results' && scoreResult && (
        <McqResultsView
          subjectName={selectedSubject}
          result={scoreResult}
          onRetryWrongOnly={handleRetryWrongOnly}
          onRestartSameQuiz={handleRestartSameQuiz}
          onBackToSubjects={() => {
            setStep('subjects');
            scrollToTop();
          }}
        />
      )}
    </section>
  );
};
