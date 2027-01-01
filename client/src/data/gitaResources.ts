import type { GitaTopic, VerifiedLectureResource } from './gitaTypes';

const chapterJsonModules = import.meta.glob<VerifiedLectureResource[]>(
  '../../data/vedabase/chapter-*.json',
  { eager: true, import: 'default' }
);

const introJsonModules = import.meta.glob<VerifiedLectureResource[]>(
  '../../data/vedabase/introduction.json',
  { eager: true, import: 'default' }
);

function isSafeVedabaseUrl(url: string | null | undefined): url is string {
  return Boolean(url && url.startsWith('https://vedabase.io/'));
}

function sanitizeLectures(raw: unknown): VerifiedLectureResource[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: VerifiedLectureResource[] = [];

  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const lec = item as VerifiedLectureResource;
    if (!isSafeVedabaseUrl(lec.transcriptUrl) || seen.has(lec.transcriptUrl)) continue;
    seen.add(lec.transcriptUrl);
    out.push({
      id: String(lec.id || lec.transcriptUrl),
      title: String(lec.title || 'Bhagavad-gītā Lecture'),
      verseRef: String(lec.verseRef || ''),
      chapter: typeof lec.chapter === 'number' ? lec.chapter : null,
      verseStart: typeof lec.verseStart === 'number' ? lec.verseStart : null,
      verseEnd: typeof lec.verseEnd === 'number' ? lec.verseEnd : null,
      date: lec.date ? String(lec.date) : null,
      location: lec.location ? String(lec.location) : null,
      language: lec.language ? String(lec.language) : null,
      transcriptUrl: lec.transcriptUrl,
      audioUrl: isSafeVedabaseUrl(lec.audioUrl) ? lec.audioUrl : null,
      source: 'Vedabase',
    });
  }
  return out;
}

const CHAPTER_LECTURES_MAP: Record<number, VerifiedLectureResource[]> = {};

for (const [path, list] of Object.entries(chapterJsonModules)) {
  const m = path.match(/chapter-(\d{2})\.json$/);
  if (m) {
    const ch = Number(m[1]);
    CHAPTER_LECTURES_MAP[ch] = sanitizeLectures(list);
  }
}

const INTRODUCTION_LECTURES: VerifiedLectureResource[] = sanitizeLectures(
  Object.values(introJsonModules)[0] || []
);

// Known contiguous multi-verse translations on Vedabase As It Is
const VERIFIED_VERSE_RANGE_SLUGS: Record<string, string> = {
  '12:13–14': '13-14',
};

export function getChapterVedabaseUrl(chapterNumber: number): string {
  return `https://vedabase.io/en/library/bg/${chapterNumber}/`;
}

export function getTopicVedabaseUrl(chapterNumber: number, verseRange: string): string {
  const exactSlug = VERIFIED_VERSE_RANGE_SLUGS[`${chapterNumber}:${verseRange}`];
  if (exactSlug) {
    return `https://vedabase.io/en/library/bg/${chapterNumber}/${exactSlug}/`;
  }
  const match = verseRange.match(/\d+/);
  if (match) {
    return `https://vedabase.io/en/library/bg/${chapterNumber}/${match[0]}/`;
  }
  return getChapterVedabaseUrl(chapterNumber);
}

export function parseVerseRange(verseRange: string): { start: number; end: number } | null {
  const nums = verseRange.match(/\d+/g);
  if (!nums || nums.length === 0) return null;
  const start = Number(nums[0]);
  const end = nums.length > 1 ? Number(nums[nums.length - 1]) : start;
  if (!Number.isFinite(start) || !Number.isFinite(end)) return null;
  return { start: Math.min(start, end), end: Math.max(start, end) };
}

export function getLecturesForChapter(chapterNumber: number): VerifiedLectureResource[] {
  return CHAPTER_LECTURES_MAP[chapterNumber] ?? [];
}

export function getIntroductionLectures(): VerifiedLectureResource[] {
  return INTRODUCTION_LECTURES;
}

/**
 * Matches verified Srila Prabhupada Vedabase lectures to a topic strictly by
 * overlapping Bhagavad-gita verse ranges [verseStart..verseEnd].
 */
export function getLecturesForTopic(
  topic: Pick<GitaTopic, 'chapterNumber' | 'verseRange'>
): VerifiedLectureResource[] {
  const range = parseVerseRange(topic.verseRange);
  if (!range) return [];

  const chapterLectures = getLecturesForChapter(topic.chapterNumber);
  const seen = new Set<string>();
  const matched: VerifiedLectureResource[] = [];

  for (const lec of chapterLectures) {
    if (lec.verseStart === null || lec.verseEnd === null) continue;
    const overlaps = lec.verseStart <= range.end && lec.verseEnd >= range.start;
    if (overlaps && !seen.has(lec.transcriptUrl)) {
      seen.add(lec.transcriptUrl);
      matched.push(lec);
    }
  }

  return matched;
}

export function formatLectureDate(isoDate: string | null): string | null {
  if (!isoDate) return null;
  if (/^\d{4}$/.test(isoDate)) return isoDate;
  const d = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
