import { GITA_PART_1_CHAPTERS } from './gitaPart1';
import { GITA_PART_2_CHAPTERS } from './gitaPart2';
import { GITA_PART_3_CHAPTERS } from './gitaPart3';
import type { GitaChapter, GitaPartMeta, GitaTopic } from './gitaTypes';

export type {
  GitaChapter,
  GitaPartMeta,
  GitaProgressData,
  GitaSection,
  GitaTopic,
  VerifiedLectureResource,
} from './gitaTypes';

export const GITA_PARTS: GitaPartMeta[] = [
  {
    id: 'part-1',
    number: 1,
    label: 'PART 1 — CHAPTERS 1–6',
    title: 'Karma-Yoga & Inner Steadiness',
    chapterRange: 'Chapters 1–6',
    subtitle:
      'From Arjuna’s dilemma at Kurukṣetra to knowledge of the eternal soul, Niṣkāma-karma-yoga, transcendental knowledge, and Dhyāna-yoga.',
    accentGradient: 'from-amber-500 to-orange-600',
    badgeClass: 'bg-orange-50 text-saffron-600 border-orange-200',
    borderClass: 'border-amber-200/90',
  },
  {
    id: 'part-2',
    number: 2,
    label: 'PART 2 — CHAPTERS 7–12',
    title: 'Bhakti-Yoga — Heart of the Gītā',
    chapterRange: 'Chapters 7–12',
    subtitle:
      'Understanding Kṛṣṇa’s energies, remembering Him throughout life and at death, confidential devotion, divine opulences, the Universal Form, and pure bhakti.',
    accentGradient: 'from-royal-600 to-navy-900',
    badgeClass: 'bg-blue-50 text-royal-600 border-blue-200',
    borderClass: 'border-blue-200/80',
  },
  {
    id: 'part-3',
    number: 3,
    label: 'PART 3 — CHAPTERS 13–18',
    title: 'Jñāna, the Three Modes & Ultimate Surrender',
    chapterRange: 'Chapters 13–18',
    subtitle:
      'Distinguishing the field, soul, and Supersoul; transcending the three modes; divine vs. demoniac qualities; divisions of faith; and concluding surrender unto Kṛṣṇa.',
    accentGradient: 'from-navy-900 to-saffron-600',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    borderClass: 'border-slate-200',
  },
];

export const GITA_CHAPTERS: GitaChapter[] = [
  ...GITA_PART_1_CHAPTERS,
  ...GITA_PART_2_CHAPTERS,
  ...GITA_PART_3_CHAPTERS,
];

export const TOTAL_GITA_CHAPTERS = GITA_CHAPTERS.length; // 18
export const TOTAL_GITA_VERSES = GITA_CHAPTERS.reduce(
  (sum, ch) => sum + ch.verseCount,
  0
); // 700

export function getChapterTopics(chapter: GitaChapter): GitaTopic[] {
  return chapter.sections.flatMap((section) => section.topics);
}

export const ALL_GITA_TOPICS: GitaTopic[] = GITA_CHAPTERS.flatMap(getChapterTopics);
export const TOTAL_GITA_TOPICS = ALL_GITA_TOPICS.length;

export function getChapterByNumber(chapterNumber: number): GitaChapter | undefined {
  return GITA_CHAPTERS.find((c) => c.chapterNumber === chapterNumber);
}

export function getChaptersByPart(partNumber: 1 | 2 | 3): GitaChapter[] {
  return GITA_CHAPTERS.filter((c) => c.partNumber === partNumber);
}

export function getTopicById(topicId: string): GitaTopic | undefined {
  return ALL_GITA_TOPICS.find((t) => t.id === topicId);
}
