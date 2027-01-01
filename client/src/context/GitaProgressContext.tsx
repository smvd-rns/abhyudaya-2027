import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { getTopicById } from '../data/bhagavadGita';
import type { GitaProgressData } from '../data/gitaTypes';
import { apiFetch } from '../lib/api';
import {
  EMPTY_GITA_PROGRESS,
  clearGuestGitaProgress,
  hasMeaningfulGuestProgress,
  loadGuestGitaProgress,
  recalculateCompletedChapters,
  sanitizeGitaProgress,
  saveGuestGitaProgress,
} from '../lib/gitaProgress';
import { useAuth } from './AuthContext';

interface GitaProgressContextValue {
  progress: GitaProgressData;
  loading: boolean;
  saving: boolean;
  error: string | null;
  isAuthenticated: boolean;
  clearError: () => void;
  toggleTopicCompleted: (topicId: string) => Promise<void>;
  toggleTopicBookmark: (topicId: string) => Promise<void>;
  recordLastVisited: (chapterNumber: number, topicId?: string | null) => Promise<void>;
}

const GitaProgressContext = createContext<GitaProgressContextValue | undefined>(
  undefined
);

export function GitaProgressProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const [progress, setProgress] = useState<GitaProgressData>(() =>
    loadGuestGitaProgress()
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Guard against duplicate GET / POST sync calls for the same user session
  const syncedUserIdRef = useRef<string | null>(null);
  const inflightSyncRef = useRef<Promise<void> | null>(null);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      syncedUserIdRef.current = null;
      inflightSyncRef.current = null;
      setProgress(loadGuestGitaProgress());
      setLoading(false);
      setError(null);
      return;
    }

    if (syncedUserIdRef.current === user.id || inflightSyncRef.current) {
      return;
    }

    let cancelled = false;
    const syncOrLoad = async () => {
      setLoading(true);
      setError(null);
      try {
        const guest = loadGuestGitaProgress();
        if (hasMeaningfulGuestProgress(guest)) {
          const res = await apiFetch<{ progress: GitaProgressData }>(
            '/gita/progress/sync',
            {
              method: 'POST',
              body: JSON.stringify({
                completedTopics: guest.completedTopics,
                bookmarkedTopics: guest.bookmarkedTopics,
                lastChapter: guest.lastChapter,
                lastTopicId: guest.lastTopicId,
              }),
            }
          );
          if (!cancelled) {
            const clean = sanitizeGitaProgress(res.progress);
            setProgress(clean);
            // Clear guest progress only after verified server persistence
            clearGuestGitaProgress();
            syncedUserIdRef.current = user.id;
          }
        } else {
          const res = await apiFetch<{ progress: GitaProgressData }>('/gita/progress');
          if (!cancelled) {
            setProgress(sanitizeGitaProgress(res.progress));
            syncedUserIdRef.current = user.id;
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load your Bhagavad Gita progress.'
          );
        }
      } finally {
        inflightSyncRef.current = null;
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    inflightSyncRef.current = syncOrLoad();

    return () => {
      cancelled = true;
    };
  }, [authLoading, user]);

  const applyLocalFallback = useCallback(
    (updater: (prev: GitaProgressData) => GitaProgressData) => {
      setProgress((prev) => {
        const next = updater(prev);
        if (!user) {
          saveGuestGitaProgress(next);
        }
        return next;
      });
    },
    [user]
  );

  const toggleTopicCompleted = useCallback(
    async (topicId: string) => {
      const topic = getTopicById(topicId);
      if (!topic) return;

      const currentlyDone = progress.completedTopics.includes(topicId);
      const nextDone = !currentlyDone;
      const snapshot = progress;

      setError(null);
      applyLocalFallback((prev) => {
        const set = new Set(prev.completedTopics);
        if (nextDone) set.add(topicId);
        else set.delete(topicId);
        const nextTopics = Array.from(set);
        return {
          ...prev,
          completedTopics: nextTopics,
          completedChapters: recalculateCompletedChapters(nextTopics),
          lastChapter: topic.chapterNumber,
          lastTopicId: topicId,
          lastActivityAt: new Date().toISOString(),
        };
      });

      if (!user) return;

      setSaving(true);
      try {
        const res = await apiFetch<{ progress: GitaProgressData }>('/gita/progress', {
          method: 'PUT',
          body: JSON.stringify({
            topicId,
            completed: nextDone,
            lastChapter: topic.chapterNumber,
            lastTopicId: topicId,
          }),
        });
        setProgress(sanitizeGitaProgress(res.progress));
      } catch (err) {
        setProgress(snapshot);
        setError(
          err instanceof Error ? err.message : 'Unable to save topic progress.'
        );
      } finally {
        setSaving(false);
      }
    },
    [applyLocalFallback, progress, user]
  );

  const toggleTopicBookmark = useCallback(
    async (topicId: string) => {
      const topic = getTopicById(topicId);
      if (!topic) return;

      const isBookmarked = progress.bookmarkedTopics.includes(topicId);
      const nextBookmarked = !isBookmarked;
      const snapshot = progress;

      setError(null);
      applyLocalFallback((prev) => {
        const set = new Set(prev.bookmarkedTopics);
        if (nextBookmarked) set.add(topicId);
        else set.delete(topicId);
        return {
          ...prev,
          bookmarkedTopics: Array.from(set),
          lastActivityAt: new Date().toISOString(),
        };
      });

      if (!user) return;

      setSaving(true);
      try {
        const res = await apiFetch<{ progress: GitaProgressData }>('/gita/progress', {
          method: 'PUT',
          body: JSON.stringify({
            bookmarkTopicId: topicId,
            bookmarked: nextBookmarked,
          }),
        });
        setProgress(sanitizeGitaProgress(res.progress));
      } catch (err) {
        setProgress(snapshot);
        setError(err instanceof Error ? err.message : 'Unable to update bookmark.');
      } finally {
        setSaving(false);
      }
    },
    [applyLocalFallback, progress, user]
  );

  const recordLastVisited = useCallback(
    async (chapterNumber: number, topicId?: string | null) => {
      if (chapterNumber < 1 || chapterNumber > 18) return;
      const targetTopicId =
        topicId && getTopicById(topicId) ? topicId : progress.lastTopicId;
      // Avoid duplicate PUT calls when already recorded at this exact chapter/topic
      if (
        progress.lastChapter === chapterNumber &&
        (!topicId || progress.lastTopicId === topicId)
      ) {
        return;
      }

      applyLocalFallback((prev) => ({
        ...prev,
        lastChapter: chapterNumber,
        lastTopicId: topicId ? targetTopicId : prev.lastTopicId,
        lastActivityAt: new Date().toISOString(),
      }));

      if (!user) return;

      try {
        const res = await apiFetch<{ progress: GitaProgressData }>('/gita/progress', {
          method: 'PUT',
          body: JSON.stringify({
            lastChapter: chapterNumber,
            ...(topicId ? { lastTopicId: topicId } : {}),
          }),
        });
        setProgress(sanitizeGitaProgress(res.progress));
      } catch {
        // Silent fallback on passive navigation tracking
      }
    },
    [applyLocalFallback, progress.lastChapter, progress.lastTopicId, user]
  );

  const clearError = useCallback(() => setError(null), []);

  return (
    <GitaProgressContext.Provider
      value={{
        progress: progress || EMPTY_GITA_PROGRESS,
        loading,
        saving,
        error,
        isAuthenticated: Boolean(user),
        clearError,
        toggleTopicCompleted,
        toggleTopicBookmark,
        recordLastVisited,
      }}
    >
      {children}
    </GitaProgressContext.Provider>
  );
}

export function useGitaProgress() {
  const ctx = useContext(GitaProgressContext);
  if (!ctx) {
    throw new Error('useGitaProgress must be used inside GitaProgressProvider');
  }
  return ctx;
}
