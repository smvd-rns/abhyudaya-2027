import { query, withTransaction } from '../config/db.js';

export interface GitaProgressDTO {
  completedChapters: number[];
  completedTopics: string[];
  bookmarkedTopics: string[];
  lastChapter: number | null;
  lastTopicId: string | null;
  lastActivityAt: string | null;
}

const TOPIC_COUNTS_BY_CHAPTER: Record<number, number> = {
  1: 10,
  2: 21,
  3: 15,
  4: 16,
  5: 9,
  6: 16,
  7: 14,
  8: 11,
  9: 15,
  10: 11,
  11: 17,
  12: 14,
  13: 13,
  14: 13,
  15: 10,
  16: 4,
  17: 8,
  18: 23,
};

const CHAPTER_TOPICS_MAP: Record<number, string[]> = {};
const TOPIC_TO_CHAPTER_MAP = new Map<string, number>();

for (let ch = 1; ch <= 18; ch += 1) {
  const count = TOPIC_COUNTS_BY_CHAPTER[ch] || 0;
  const prefix = `ch${String(ch).padStart(2, '0')}`;
  const ids: string[] = [];
  for (let i = 1; i <= count; i += 1) {
    const id = `${prefix}-t${String(i).padStart(2, '0')}`;
    ids.push(id);
    TOPIC_TO_CHAPTER_MAP.set(id, ch);
  }
  CHAPTER_TOPICS_MAP[ch] = ids;
}

export function isValidGitaTopicId(topicId: string): boolean {
  return TOPIC_TO_CHAPTER_MAP.has(topicId);
}

function sanitizeTopicList(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const valid: string[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && TOPIC_TO_CHAPTER_MAP.has(item) && !seen.has(item)) {
      seen.add(item);
      valid.push(item);
    }
  }
  return valid;
}

function computeCompletedChapters(completedTopics: string[], extraChapters: unknown = []): number[] {
  const topicSet = new Set(completedTopics);
  const completedSet = new Set<number>();

  if (Array.isArray(extraChapters)) {
    for (const c of extraChapters) {
      if (typeof c === 'number' && Number.isInteger(c) && c >= 1 && c <= 18) {
        completedSet.add(c);
      }
    }
  }

  for (let ch = 1; ch <= 18; ch += 1) {
    const chTopics = CHAPTER_TOPICS_MAP[ch] || [];
    if (chTopics.length > 0 && chTopics.every((tid) => topicSet.has(tid))) {
      completedSet.add(ch);
    } else {
      // Chapter stays completed only when all its topics remain completed
      completedSet.delete(ch);
    }
  }

  return Array.from(completedSet).sort((a, b) => a - b);
}

interface GitaProgressRow {
  completed_chapters: unknown;
  completed_topics: unknown;
  bookmarked_topics: unknown;
  last_chapter: number | null;
  last_topic_id: string | null;
  last_activity_at: Date | string | null;
}

function formatRow(row?: GitaProgressRow): GitaProgressDTO {
  if (!row) {
    return {
      completedChapters: [],
      completedTopics: [],
      bookmarkedTopics: [],
      lastChapter: null,
      lastTopicId: null,
      lastActivityAt: null,
    };
  }
  const completedTopics = sanitizeTopicList(row.completed_topics);
  const completedChapters = computeCompletedChapters(completedTopics, row.completed_chapters);
  const bookmarkedTopics = sanitizeTopicList(row.bookmarked_topics);
  return {
    completedChapters,
    completedTopics,
    bookmarkedTopics,
    lastChapter:
      typeof row.last_chapter === 'number' && row.last_chapter >= 1 && row.last_chapter <= 18
        ? row.last_chapter
        : null,
    lastTopicId:
      typeof row.last_topic_id === 'string' && TOPIC_TO_CHAPTER_MAP.has(row.last_topic_id)
        ? row.last_topic_id
        : null,
    lastActivityAt: row.last_activity_at
      ? new Date(row.last_activity_at).toISOString()
      : null,
  };
}

/**
 * Idempotently creates the gita_progress table on startup if migrate hasn't run yet.
 */
export async function ensureGitaSchema(): Promise<void> {
  await query(`
    CREATE TABLE IF NOT EXISTS gita_progress (
      user_id             UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      completed_chapters  JSONB NOT NULL DEFAULT '[]'::jsonb,
      completed_topics    JSONB NOT NULL DEFAULT '[]'::jsonb,
      bookmarked_topics   JSONB NOT NULL DEFAULT '[]'::jsonb,
      last_chapter        INTEGER CHECK (last_chapter IS NULL OR (last_chapter >= 1 AND last_chapter <= 18)),
      last_topic_id       VARCHAR(64),
      last_activity_at    TIMESTAMPTZ,
      created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
}

export async function getGitaProgress(userId: string): Promise<GitaProgressDTO> {
  const res = await query<GitaProgressRow>(
    `SELECT completed_chapters, completed_topics, bookmarked_topics,
            last_chapter, last_topic_id, last_activity_at
     FROM gita_progress
     WHERE user_id = $1`,
    [userId]
  );
  return formatRow(res.rows[0]);
}

export interface GitaProgressUpdateInput {
  topicId?: string;
  completed?: boolean;
  bookmarkTopicId?: string;
  bookmarked?: boolean;
  lastChapter?: number | null;
  lastTopicId?: string | null;
}

export async function updateGitaProgress(
  userId: string,
  input: GitaProgressUpdateInput
): Promise<GitaProgressDTO> {
  return withTransaction(async (client) => {
    await client.query(
      `INSERT INTO gita_progress (user_id) VALUES ($1) ON CONFLICT (user_id) DO NOTHING`,
      [userId]
    );

    const existingRes = await client.query<GitaProgressRow>(
      `SELECT completed_chapters, completed_topics, bookmarked_topics,
              last_chapter, last_topic_id, last_activity_at
       FROM gita_progress
       WHERE user_id = $1
       FOR UPDATE`,
      [userId]
    );
    const current = formatRow(existingRes.rows[0]);

    const topicSet = new Set(current.completedTopics);
    const bookmarkSet = new Set(current.bookmarkedTopics);
    let nextLastChapter = current.lastChapter;
    let nextLastTopicId = current.lastTopicId;

    if (input.topicId && TOPIC_TO_CHAPTER_MAP.has(input.topicId)) {
      if (input.completed) {
        topicSet.add(input.topicId);
      } else if (input.completed === false) {
        topicSet.delete(input.topicId);
      }
      nextLastChapter = TOPIC_TO_CHAPTER_MAP.get(input.topicId) ?? nextLastChapter;
      nextLastTopicId = input.topicId;
    }

    if (input.bookmarkTopicId && TOPIC_TO_CHAPTER_MAP.has(input.bookmarkTopicId)) {
      if (input.bookmarked) {
        bookmarkSet.add(input.bookmarkTopicId);
      } else if (input.bookmarked === false) {
        bookmarkSet.delete(input.bookmarkTopicId);
      }
    }

    if (
      typeof input.lastChapter === 'number' &&
      Number.isInteger(input.lastChapter) &&
      input.lastChapter >= 1 &&
      input.lastChapter <= 18
    ) {
      nextLastChapter = input.lastChapter;
    }

    if (input.lastTopicId && TOPIC_TO_CHAPTER_MAP.has(input.lastTopicId)) {
      nextLastTopicId = input.lastTopicId;
      nextLastChapter = TOPIC_TO_CHAPTER_MAP.get(input.lastTopicId) ?? nextLastChapter;
    } else if (input.lastTopicId === null) {
      nextLastTopicId = null;
    }

    const nextTopics = Array.from(topicSet);
    const nextChapters = computeCompletedChapters(nextTopics);
    const nextBookmarks = Array.from(bookmarkSet);

    const updRes = await client.query<GitaProgressRow>(
      `UPDATE gita_progress
       SET completed_chapters = $2::jsonb,
           completed_topics = $3::jsonb,
           bookmarked_topics = $4::jsonb,
           last_chapter = $5,
           last_topic_id = $6,
           last_activity_at = NOW(),
           updated_at = NOW()
       WHERE user_id = $1
       RETURNING completed_chapters, completed_topics, bookmarked_topics,
                 last_chapter, last_topic_id, last_activity_at`,
      [
        userId,
        JSON.stringify(nextChapters),
        JSON.stringify(nextTopics),
        JSON.stringify(nextBookmarks),
        nextLastChapter,
        nextLastTopicId,
      ]
    );

    return formatRow(updRes.rows[0]);
  });
}

export interface GuestSyncInput {
  completedTopics?: string[];
  bookmarkedTopics?: string[];
  lastChapter?: number | null;
  lastTopicId?: string | null;
}

/**
 * Merges guest LocalStorage progress into authenticated user's database record.
 * Never removes existing completed topics/bookmarks on the server.
 */
export async function mergeGuestGitaProgress(
  userId: string,
  guest: GuestSyncInput
): Promise<GitaProgressDTO> {
  return withTransaction(async (client) => {
    await client.query(
      `INSERT INTO gita_progress (user_id) VALUES ($1) ON CONFLICT (user_id) DO NOTHING`,
      [userId]
    );

    const existingRes = await client.query<GitaProgressRow>(
      `SELECT completed_chapters, completed_topics, bookmarked_topics,
              last_chapter, last_topic_id, last_activity_at
       FROM gita_progress
       WHERE user_id = $1
       FOR UPDATE`,
      [userId]
    );
    const serverProgress = formatRow(existingRes.rows[0]);

    const guestTopics = sanitizeTopicList(guest.completedTopics);
    const guestBookmarks = sanitizeTopicList(guest.bookmarkedTopics);

    const mergedTopics = Array.from(
      new Set([...serverProgress.completedTopics, ...guestTopics])
    );
    const mergedBookmarks = Array.from(
      new Set([...serverProgress.bookmarkedTopics, ...guestBookmarks])
    );
    const mergedChapters = computeCompletedChapters(mergedTopics);

    // Keep authenticated user's existing position unless none exists yet
    const guestValidTopic =
      guest.lastTopicId && TOPIC_TO_CHAPTER_MAP.has(guest.lastTopicId)
        ? guest.lastTopicId
        : null;
    const guestValidChapter =
      typeof guest.lastChapter === 'number' &&
      Number.isInteger(guest.lastChapter) &&
      guest.lastChapter >= 1 &&
      guest.lastChapter <= 18
        ? guest.lastChapter
        : guestValidTopic
        ? TOPIC_TO_CHAPTER_MAP.get(guestValidTopic) ?? null
        : null;

    const mergedLastChapter = serverProgress.lastChapter ?? guestValidChapter;
    const mergedLastTopicId = serverProgress.lastTopicId ?? guestValidTopic;
    const hadAnyActivity =
      mergedTopics.length > 0 ||
      mergedBookmarks.length > 0 ||
      mergedLastChapter !== null ||
      serverProgress.lastActivityAt !== null;

    const updRes = await client.query<GitaProgressRow>(
      `UPDATE gita_progress
       SET completed_chapters = $2::jsonb,
           completed_topics = $3::jsonb,
           bookmarked_topics = $4::jsonb,
           last_chapter = $5,
           last_topic_id = $6,
           last_activity_at = CASE WHEN $7 THEN NOW() ELSE last_activity_at END,
           updated_at = NOW()
       WHERE user_id = $1
       RETURNING completed_chapters, completed_topics, bookmarked_topics,
                 last_chapter, last_topic_id, last_activity_at`,
      [
        userId,
        JSON.stringify(mergedChapters),
        JSON.stringify(mergedTopics),
        JSON.stringify(mergedBookmarks),
        mergedLastChapter,
        mergedLastTopicId,
        hadAnyActivity,
      ]
    );

    return formatRow(updRes.rows[0]);
  });
}
