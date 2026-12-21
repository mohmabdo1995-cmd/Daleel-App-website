import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  INITIAL_MCQ_SUBJECTS,
  McqDifficulty,
  McqDifficultyFilter,
  McqMetaIndex,
  McqQuestion,
  McqSubjectMeta,
} from '../types';
import { db, handleFirestoreError, OperationType } from './firebase';
import { buildMetaIndexFromQuestions, chunkArray } from '../features/mcq/mcqEngine';

const MCQ_QUESTIONS_COLLECTION = 'mcq_questions';
const MCQ_META_COLLECTION = 'mcq_meta';
const MCQ_META_DOC_ID = 'index';
const FIRESTORE_IN_CHUNK_SIZE = 30;
const FIRESTORE_BATCH_LIMIT = 500;

function formatTimestamp(raw: unknown): string | null {
  if (!raw) return null;
  if (typeof raw === 'string') return raw;
  if (raw instanceof Timestamp) return raw.toDate().toISOString();
  if (typeof (raw as { toDate?: () => Date }).toDate === 'function') {
    try {
      return (raw as { toDate: () => Date }).toDate().toISOString();
    } catch {
      return null;
    }
  }
  return null;
}

function normalizeDocToQuestion(id: string, data: Record<string, unknown>): McqQuestion | null {
  const options = Array.isArray(data.options) ? data.options.map((o) => String(o ?? '')) : [];
  const difficulty = String(data.difficulty || '') as McqDifficulty;
  const answer = Number(data.answer);
  if (
    options.length !== 4 ||
    (difficulty !== 'easy' && difficulty !== 'medium' && difficulty !== 'hard') ||
    !Number.isInteger(answer) ||
    answer < 0 ||
    answer > 3
  ) {
    return null;
  }

  const question: McqQuestion = {
    id,
    subject: String(data.subject || ''),
    topic: String(data.topic || ''),
    difficulty,
    question: String(data.question || ''),
    options: options as [string, string, string, string],
    answer,
    explanation: String(data.explanation || ''),
  };

  if (typeof data.evidence === 'string' && data.evidence) {
    question.evidence = data.evidence;
  }
  if (typeof data.slide === 'number' || typeof data.slide === 'string') {
    question.slide = data.slide;
  }
  const updated = formatTimestamp(data.updatedAt);
  if (updated) question.updatedAt = updated;

  return question;
}

function stripUndefined<T extends Record<string, unknown>>(obj: T): T {
  const cleaned: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) cleaned[k] = v;
  }
  return cleaned as T;
}

export class McqService {
  // Strictly in-memory session cache (no localStorage usage, zero repeated reads during session)
  private static metaCache: McqMetaIndex | null = null;
  private static topicQuestionsCache = new Map<string, McqQuestion[]>();

  private static makeCacheKey(
    subject: string,
    topic: string,
    difficulty: McqDifficultyFilter
  ): string {
    return `${subject}::${topic}::${difficulty}`;
  }

  static clearSessionCache(): void {
    this.metaCache = null;
    this.topicQuestionsCache.clear();
  }

  static getCachedMeta(): McqMetaIndex | null {
    return this.metaCache;
  }

  /**
   * Reads ONLY the single `mcq_meta/index` summary document (1 Firestore read per session).
   */
  static async fetchMetaIndex(options?: { forceRefresh?: boolean }): Promise<McqMetaIndex> {
    if (!options?.forceRefresh && this.metaCache) {
      return this.metaCache;
    }
    try {
      const ref = doc(db, MCQ_META_COLLECTION, MCQ_META_DOC_ID);
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        const empty: McqMetaIndex = { subjects: {}, updatedAt: null };
        this.metaCache = empty;
        return empty;
      }
      const raw = snap.data() as Record<string, unknown>;
      const subjects =
        raw.subjects && typeof raw.subjects === 'object' && !Array.isArray(raw.subjects)
          ? (raw.subjects as Record<string, McqSubjectMeta>)
          : {};
      const parsed: McqMetaIndex = {
        subjects,
        updatedAt: formatTimestamp(raw.updatedAt),
      };
      this.metaCache = parsed;
      return parsed;
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, `${MCQ_META_COLLECTION}/${MCQ_META_DOC_ID}`);
      throw err;
    }
  }

  /**
   * Fetches matching questions ONLY when the student starts a quiz.
   * Uses `where('subject', '==', subject)` + `where('topic', 'in', chunk)` (chunks of 30)
   * and optional `where('difficulty', '==', difficulty)`.
   * Reuses session memory cache to prevent repeated Firestore reads.
   */
  static async fetchQuestionsForQuiz(
    subject: string,
    topics: string[],
    difficulty: McqDifficultyFilter,
    options?: { forceRefresh?: boolean }
  ): Promise<McqQuestion[]> {
    const cleanSubject = subject.trim();
    const uniqueTopics = Array.from(new Set(topics.map((t) => t.trim()).filter(Boolean)));
    if (!cleanSubject || uniqueTopics.length === 0) return [];

    const resultsById = new Map<string, McqQuestion>();
    const topicsToFetch: string[] = [];

    for (const topic of uniqueTopics) {
      if (!options?.forceRefresh) {
        const allKey = this.makeCacheKey(cleanSubject, topic, 'all');
        const exactKey = this.makeCacheKey(cleanSubject, topic, difficulty);

        if (this.topicQuestionsCache.has(allKey)) {
          const cachedAll = this.topicQuestionsCache.get(allKey)!;
          const filtered =
            difficulty === 'all'
              ? cachedAll
              : cachedAll.filter((q) => q.difficulty === difficulty);
          for (const q of filtered) resultsById.set(q.id, q);
          continue;
        }
        if (difficulty !== 'all' && this.topicQuestionsCache.has(exactKey)) {
          for (const q of this.topicQuestionsCache.get(exactKey)!) {
            resultsById.set(q.id, q);
          }
          continue;
        }
      }
      topicsToFetch.push(topic);
    }

    if (topicsToFetch.length > 0) {
      const topicChunks = chunkArray(topicsToFetch, FIRESTORE_IN_CHUNK_SIZE);
      const colRef = collection(db, MCQ_QUESTIONS_COLLECTION);

      try {
        for (const chunk of topicChunks) {
          let snap;
          try {
            const q =
              difficulty === 'all'
                ? query(colRef, where('subject', '==', cleanSubject), where('topic', 'in', chunk))
                : query(
                    colRef,
                    where('subject', '==', cleanSubject),
                    where('topic', 'in', chunk),
                    where('difficulty', '==', difficulty)
                  );
            snap = await getDocs(q);
          } catch (innerErr) {
            // Graceful fallback if the optional composite index for `difficulty` has not been created yet
            const code = String((innerErr as { code?: unknown })?.code || '').toLowerCase();
            if (difficulty !== 'all' && code === 'failed-precondition') {
              const fallbackQuery = query(
                colRef,
                where('subject', '==', cleanSubject),
                where('topic', 'in', chunk)
              );
              snap = await getDocs(fallbackQuery);
            } else {
              throw innerErr;
            }
          }

          const perTopic = new Map<string, McqQuestion[]>();
          for (const topic of chunk) perTopic.set(topic, []);

          snap.forEach((docSnap) => {
            const normalized = normalizeDocToQuestion(
              docSnap.id,
              docSnap.data() as Record<string, unknown>
            );
            if (!normalized) return;
            if (!perTopic.has(normalized.topic)) {
              perTopic.set(normalized.topic, []);
            }
            perTopic.get(normalized.topic)!.push(normalized);
            if (difficulty === 'all' || normalized.difficulty === difficulty) {
              resultsById.set(normalized.id, normalized);
            }
          });

          // Cache each fetched topic bucket for the current session
          for (const [topic, list] of perTopic.entries()) {
            if (difficulty === 'all') {
              this.topicQuestionsCache.set(this.makeCacheKey(cleanSubject, topic, 'all'), list);
            } else {
              const onlyMatching = list.filter((q) => q.difficulty === difficulty);
              this.topicQuestionsCache.set(
                this.makeCacheKey(cleanSubject, topic, difficulty),
                onlyMatching
              );
            }
          }
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, MCQ_QUESTIONS_COLLECTION);
        throw err;
      }
    }

    return Array.from(resultsById.values());
  }

  // =====================================================================
  // Admin-Only Write Operations (enforced by `isAdmin()` in firestore.rules)
  // =====================================================================

  private static async saveMetaSubjects(
    subjects: Record<string, McqSubjectMeta>
  ): Promise<McqMetaIndex> {
    const ref = doc(db, MCQ_META_COLLECTION, MCQ_META_DOC_ID);
    try {
      await setDoc(ref, {
        subjects,
        updatedAt: serverTimestamp(),
      });
      const updated: McqMetaIndex = {
        subjects,
        updatedAt: new Date().toISOString(),
      };
      this.metaCache = updated;
      return updated;
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `${MCQ_META_COLLECTION}/${MCQ_META_DOC_ID}`);
      throw err;
    }
  }

  /**
   * Reads the actual `mcq_questions` collection in Firestore and rebuilds `mcq_meta/index`
   * accurately so previously existing questions are always included.
   */
  static async rebuildAndSaveMetaIndex(
    preserveSubjects?: Record<string, McqSubjectMeta> | null
  ): Promise<McqMetaIndex> {
    try {
      const baseMeta =
        preserveSubjects !== undefined
          ? preserveSubjects
          : (await this.fetchMetaIndex({ forceRefresh: true })).subjects;

      const snap = await getDocs(collection(db, MCQ_QUESTIONS_COLLECTION));
      const allQuestions: Array<Pick<McqQuestion, 'subject' | 'topic' | 'difficulty'>> = [];
      snap.forEach((docSnap) => {
        const d = docSnap.data() as Record<string, unknown>;
        const difficulty = String(d.difficulty || '') as McqDifficulty;
        if (difficulty === 'easy' || difficulty === 'medium' || difficulty === 'hard') {
          allQuestions.push({
            subject: String(d.subject || ''),
            topic: String(d.topic || ''),
            difficulty,
          });
        }
      });

      const rebuiltSubjects = buildMetaIndexFromQuestions(allQuestions, baseMeta);
      const saved = await this.saveMetaSubjects(rebuiltSubjects);
      this.topicQuestionsCache.clear();
      return saved;
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, MCQ_QUESTIONS_COLLECTION);
      throw err;
    }
  }

  /**
   * Imports validated MCQ questions using batched writes (max 500 ops per batch),
   * using each question's `id` as the document ID so re-importing updates instead of duplicating.
   * Rebuilds `mcq_meta/index` from the real database contents after writing.
   */
  static async importQuestionsBatch(
    questions: readonly McqQuestion[],
    onProgress?: (written: number, total: number) => void
  ): Promise<McqMetaIndex> {
    if (questions.length === 0) {
      return this.fetchMetaIndex({ forceRefresh: true });
    }

    const batches = chunkArray(questions, FIRESTORE_BATCH_LIMIT);
    let written = 0;

    try {
      for (const batchItems of batches) {
        const batch = writeBatch(db);
        for (const q of batchItems) {
          const ref = doc(db, MCQ_QUESTIONS_COLLECTION, q.id);
          batch.set(
            ref,
            stripUndefined({
              id: q.id,
              subject: q.subject,
              topic: q.topic,
              difficulty: q.difficulty,
              question: q.question,
              options: q.options,
              answer: q.answer,
              explanation: q.explanation,
              evidence: q.evidence,
              slide: q.slide,
              updatedAt: serverTimestamp(),
            })
          );
        }
        await batch.commit();
        written += batchItems.length;
        onProgress?.(written, questions.length);
      }

      this.topicQuestionsCache.clear();
      return await this.rebuildAndSaveMetaIndex();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, MCQ_QUESTIONS_COLLECTION);
      throw err;
    }
  }

  static async seedInitialSubjects(): Promise<McqMetaIndex> {
    const current = await this.fetchMetaIndex({ forceRefresh: true });
    const nextSubjects: Record<string, McqSubjectMeta> = { ...current.subjects };

    INITIAL_MCQ_SUBJECTS.forEach((subjectName, idx) => {
      if (!nextSubjects[subjectName]) {
        nextSubjects[subjectName] = {
          total: 0,
          topics: {},
          active: true,
          order: idx,
        };
      } else if (typeof nextSubjects[subjectName].order !== 'number') {
        nextSubjects[subjectName] = {
          ...nextSubjects[subjectName],
          order: idx,
        };
      }
    });

    return this.saveMetaSubjects(nextSubjects);
  }

  static async addSubject(name: string): Promise<McqMetaIndex> {
    const clean = name.trim();
    if (!clean) throw new Error('اسم المادة مطلوب.');
    const current = await this.fetchMetaIndex({ forceRefresh: true });
    const nextSubjects: Record<string, McqSubjectMeta> = { ...current.subjects };
    if (nextSubjects[clean]) return current;
    nextSubjects[clean] = {
      total: 0,
      topics: {},
      active: true,
      order: Object.keys(nextSubjects).length,
    };
    return this.saveMetaSubjects(nextSubjects);
  }

  static async setSubjectActive(name: string, active: boolean): Promise<McqMetaIndex> {
    const current = await this.fetchMetaIndex({ forceRefresh: true });
    if (!current.subjects[name]) return current;
    const nextSubjects: Record<string, McqSubjectMeta> = {
      ...current.subjects,
      [name]: {
        ...current.subjects[name],
        active,
      },
    };
    return this.saveMetaSubjects(nextSubjects);
  }

  static async renameSubject(oldName: string, newName: string): Promise<McqMetaIndex> {
    const cleanOld = oldName.trim();
    const cleanNew = newName.trim();
    if (!cleanOld || !cleanNew || cleanOld === cleanNew) {
      return this.fetchMetaIndex({ forceRefresh: true });
    }

    try {
      const current = await this.fetchMetaIndex({ forceRefresh: true });
      const snap = await getDocs(
        query(collection(db, MCQ_QUESTIONS_COLLECTION), where('subject', '==', cleanOld))
      );

      const docs = snap.docs;
      for (const batchDocs of chunkArray(docs, FIRESTORE_BATCH_LIMIT)) {
        const batch = writeBatch(db);
        batchDocs.forEach((docSnap) => {
          batch.update(docSnap.ref, { subject: cleanNew, updatedAt: serverTimestamp() });
        });
        await batch.commit();
      }

      const nextPreserve: Record<string, McqSubjectMeta> = { ...current.subjects };
      const oldMeta = nextPreserve[cleanOld];
      if (oldMeta) {
        delete nextPreserve[cleanOld];
        nextPreserve[cleanNew] = {
          ...(nextPreserve[cleanNew] || { total: 0, topics: {} }),
          ...oldMeta,
          topics: {
            ...(nextPreserve[cleanNew]?.topics || {}),
            ...(oldMeta.topics || {}),
          },
        };
      }

      this.topicQuestionsCache.clear();
      return await this.rebuildAndSaveMetaIndex(nextPreserve);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, MCQ_QUESTIONS_COLLECTION);
      throw err;
    }
  }

  static async deleteSubject(name: string): Promise<{ deletedQuestions: number; meta: McqMetaIndex }> {
    const clean = name.trim();
    try {
      const current = await this.fetchMetaIndex({ forceRefresh: true });
      const snap = await getDocs(
        query(collection(db, MCQ_QUESTIONS_COLLECTION), where('subject', '==', clean))
      );

      const docs = snap.docs;
      for (const batchDocs of chunkArray(docs, FIRESTORE_BATCH_LIMIT)) {
        const batch = writeBatch(db);
        batchDocs.forEach((docSnap) => batch.delete(docSnap.ref));
        await batch.commit();
      }

      const nextPreserve: Record<string, McqSubjectMeta> = { ...current.subjects };
      delete nextPreserve[clean];
      this.topicQuestionsCache.clear();
      const meta = await this.rebuildAndSaveMetaIndex(nextPreserve);
      return { deletedQuestions: docs.length, meta };
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, MCQ_QUESTIONS_COLLECTION);
      throw err;
    }
  }

  static async addTopic(subject: string, topic: string): Promise<McqMetaIndex> {
    const cleanSubject = subject.trim();
    const cleanTopic = topic.trim();
    if (!cleanSubject || !cleanTopic) throw new Error('اسم المادة والجزء مطلوبان.');

    const current = await this.fetchMetaIndex({ forceRefresh: true });
    const subjMeta: McqSubjectMeta = current.subjects[cleanSubject] || {
      total: 0,
      topics: {},
      active: true,
    };

    if (subjMeta.topics[cleanTopic]) return current;

    const nextSubjects: Record<string, McqSubjectMeta> = {
      ...current.subjects,
      [cleanSubject]: {
        ...subjMeta,
        topics: {
          ...subjMeta.topics,
          [cleanTopic]: { total: 0, easy: 0, medium: 0, hard: 0 },
        },
      },
    };
    return this.saveMetaSubjects(nextSubjects);
  }

  static async renameTopic(
    subject: string,
    oldTopic: string,
    newTopic: string
  ): Promise<McqMetaIndex> {
    const cleanSubject = subject.trim();
    const cleanOld = oldTopic.trim();
    const cleanNew = newTopic.trim();
    if (!cleanSubject || !cleanOld || !cleanNew || cleanOld === cleanNew) {
      return this.fetchMetaIndex({ forceRefresh: true });
    }

    try {
      const current = await this.fetchMetaIndex({ forceRefresh: true });
      const snap = await getDocs(
        query(
          collection(db, MCQ_QUESTIONS_COLLECTION),
          where('subject', '==', cleanSubject),
          where('topic', '==', cleanOld)
        )
      );

      for (const batchDocs of chunkArray(snap.docs, FIRESTORE_BATCH_LIMIT)) {
        const batch = writeBatch(db);
        batchDocs.forEach((docSnap) => {
          batch.update(docSnap.ref, { topic: cleanNew, updatedAt: serverTimestamp() });
        });
        await batch.commit();
      }

      const nextPreserve: Record<string, McqSubjectMeta> = { ...current.subjects };
      if (nextPreserve[cleanSubject]?.topics?.[cleanOld]) {
        const nextTopics = { ...nextPreserve[cleanSubject].topics };
        const oldTopicMeta = nextTopics[cleanOld];
        delete nextTopics[cleanOld];
        nextTopics[cleanNew] = nextTopics[cleanNew] || oldTopicMeta;
        nextPreserve[cleanSubject] = {
          ...nextPreserve[cleanSubject],
          topics: nextTopics,
        };
      }

      this.topicQuestionsCache.clear();
      return await this.rebuildAndSaveMetaIndex(nextPreserve);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, MCQ_QUESTIONS_COLLECTION);
      throw err;
    }
  }

  static async deleteTopic(
    subject: string,
    topic: string
  ): Promise<{ deletedQuestions: number; meta: McqMetaIndex }> {
    const cleanSubject = subject.trim();
    const cleanTopic = topic.trim();

    try {
      const current = await this.fetchMetaIndex({ forceRefresh: true });
      const snap = await getDocs(
        query(
          collection(db, MCQ_QUESTIONS_COLLECTION),
          where('subject', '==', cleanSubject),
          where('topic', '==', cleanTopic)
        )
      );

      const docs = snap.docs;
      for (const batchDocs of chunkArray(docs, FIRESTORE_BATCH_LIMIT)) {
        const batch = writeBatch(db);
        batchDocs.forEach((docSnap) => batch.delete(docSnap.ref));
        await batch.commit();
      }

      const nextPreserve: Record<string, McqSubjectMeta> = { ...current.subjects };
      if (nextPreserve[cleanSubject]?.topics) {
        const nextTopics = { ...nextPreserve[cleanSubject].topics };
        delete nextTopics[cleanTopic];
        nextPreserve[cleanSubject] = {
          ...nextPreserve[cleanSubject],
          topics: nextTopics,
        };
      }

      this.topicQuestionsCache.clear();
      const meta = await this.rebuildAndSaveMetaIndex(nextPreserve);
      return { deletedQuestions: docs.length, meta };
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, MCQ_QUESTIONS_COLLECTION);
      throw err;
    }
  }
}
