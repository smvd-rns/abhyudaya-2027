import {
  ALL_GITA_TOPICS,
  GITA_CHAPTERS,
  TOTAL_GITA_CHAPTERS,
  TOTAL_GITA_TOPICS,
  TOTAL_GITA_VERSES,
  getChapterByNumber,
  getChapterTopics,
  getTopicById,
} from '../data/bhagavadGita';
import type { GitaProgressData } from '../data/gitaTypes';

const GUEST_STORAGE_KEY = 'abhyudaya_gita_guest_progress_v1';

const VALID_TOPIC_SET = new Set(ALL_GITA_TOPICS.map((t) => t.id));

export const EMPTY_GITA_PROGRESS: GitaProgressData = {
  completedChapters: [],
  completedTopics: [],
  bookmarkedTopics: [],
  lastChapter: null,
  lastTopicId: null,
  lastActivityAt: null,
};

export function recalculateCompletedChapters(completedTopics: string[]): number[] {
  const topicSet = new Set(completedTopics);
  const doneChapters: number[] = [];
  for (const chapter of GITA_CHAPTERS) {
    const chTopics = getChapterTopics(chapter);
    if (chTopics.length > 0 && chTopics.every((t) => topicSet.has(t.id))) {
      doneChapters.push(chapter.chapterNumber);
    }
  }
  return doneChapters;
}

export function sanitizeGitaProgress(raw: unknown): GitaProgressData {
  if (!raw || typeof raw !== 'object') {
    return { ...EMPTY_GITA_PROGRESS };
  }
  const obj = raw as Record<string, unknown>;

  const completedTopics = Array.isArray(obj.completedTopics)
    ? Array.from(
        new Set(
          obj.completedTopics.filter(
            (id): id is string => typeof id === 'string' && VALID_TOPIC_SET.has(id)
          )
        )
      )
    : [];

  const bookmarkedTopics = Array.isArray(obj.bookmarkedTopics)
    ? Array.from(
        new Set(
          obj.bookmarkedTopics.filter(
            (id): id is string => typeof id === 'string' && VALID_TOPIC_SET.has(id)
          )
        )
      )
    : [];

  const lastTopicId =
    typeof obj.lastTopicId === 'string' && VALID_TOPIC_SET.has(obj.lastTopicId)
      ? obj.lastTopicId
      : null;

  const rawLastCh = obj.lastChapter;
  const lastChapter =
    typeof rawLastCh === 'number' &&
    Number.isInteger(rawLastCh) &&
    rawLastCh >= 1 &&
    rawLastCh <= 18
      ? rawLastCh
      : lastTopicId
      ? getTopicById(lastTopicId)?.chapterNumber ?? null
      : null;

  return {
    completedTopics,
    completedChapters: recalculateCompletedChapters(completedTopics),
    bookmarkedTopics,
    lastChapter,
    lastTopicId,
    lastActivityAt: typeof obj.lastActivityAt === 'string' ? obj.lastActivityAt : null,
  };
}

export function loadGuestGitaProgress(): GitaProgressData {
  try {
    const raw = localStorage.getItem(GUEST_STORAGE_KEY);
    if (!raw) return { ...EMPTY_GITA_PROGRESS };
    return sanitizeGitaProgress(JSON.parse(raw));
  } catch {
    return { ...EMPTY_GITA_PROGRESS };
  }
}

export function saveGuestGitaProgress(progress: GitaProgressData): void {
  try {
    localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage quota errors
  }
}

export function clearGuestGitaProgress(): void {
  try {
    localStorage.removeItem(GUEST_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

export function hasMeaningfulGuestProgress(progress: GitaProgressData): boolean {
  return (
    progress.completedTopics.length > 0 ||
    progress.bookmarkedTopics.length > 0 ||
    progress.lastChapter !== null ||
    progress.lastTopicId !== null
  );
}

export function getChapterProgressStats(
  chapterNumber: number,
  progress: GitaProgressData
) {
  const chapter = getChapterByNumber(chapterNumber);
  if (!chapter) {
    return {
      totalTopics: 0,
      completedTopics: 0,
      percent: 0,
      status: 'NOT_STARTED' as const,
    };
  }
  const topics = getChapterTopics(chapter);
  const completedSet = new Set(progress.completedTopics);
  const completedCount = topics.filter((t) => completedSet.has(t.id)).length;
  const percent =
    topics.length > 0 ? Math.round((completedCount / topics.length) * 100) : 0;

  let status: 'COMPLETED' | 'IN_PROGRESS' | 'NOT_STARTED' = 'NOT_STARTED';
  if (topics.length > 0 && completedCount === topics.length) {
    status = 'COMPLETED';
  } else if (completedCount > 0 || progress.lastChapter === chapterNumber) {
    status = 'IN_PROGRESS';
  }

  return {
    totalTopics: topics.length,
    completedTopics: completedCount,
    percent,
    status,
  };
}

export function getOverallGitaStats(progress: GitaProgressData) {
  const completedTopicsCount = progress.completedTopics.length;
  const completedChaptersCount = progress.completedChapters.length;
  const overallPercent =
    TOTAL_GITA_TOPICS > 0
      ? Math.round((completedTopicsCount / TOTAL_GITA_TOPICS) * 100)
      : 0;

  const lastChapterMeta = progress.lastChapter
    ? getChapterByNumber(progress.lastChapter) ?? null
    : null;
  const lastTopicMeta = progress.lastTopicId
    ? getTopicById(progress.lastTopicId) ?? null
    : null;

  // Determine sensible resume chapter
  let resumeChapterNumber = progress.lastChapter ?? 1;
  if (!progress.lastChapter) {
    const firstIncomplete = GITA_CHAPTERS.find(
      (ch) => !progress.completedChapters.includes(ch.chapterNumber)
    );
    resumeChapterNumber = firstIncomplete ? firstIncomplete.chapterNumber : 1;
  }

  return {
    overallPercent,
    completedChaptersCount,
    totalChapters: TOTAL_GITA_CHAPTERS,
    completedTopicsCount,
    totalTopics: TOTAL_GITA_TOPICS,
    totalVerses: TOTAL_GITA_VERSES,
    bookmarkedCount: progress.bookmarkedTopics.length,
    lastChapterMeta,
    lastTopicMeta,
    resumeChapterNumber,
    hasStarted:
      completedTopicsCount > 0 ||
      progress.lastChapter !== null ||
      progress.bookmarkedTopics.length > 0,
  };
}
