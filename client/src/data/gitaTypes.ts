export interface GitaPartMeta {
  id: 'part-1' | 'part-2' | 'part-3';
  number: 1 | 2 | 3;
  label: string;
  title: string;
  chapterRange: string;
  subtitle: string;
  accentGradient: string;
  badgeClass: string;
  borderClass: string;
}

export interface GitaTopic {
  id: string;
  chapterNumber: number;
  sectionIndex: number;
  sectionTitle: string;
  sectionVerseRange: string;
  verseRange: string;
  title: string;
  explanation?: string;
  items?: string[];
}

export interface GitaSection {
  id: string;
  title: string;
  verseRange: string;
  topics: GitaTopic[];
}

export interface GitaChapter {
  chapterNumber: number;
  partNumber: 1 | 2 | 3;
  title: string;
  sanskritSubtitle?: string;
  verseCount: number;
  overview: string;
  sections: GitaSection[];
}

export interface GitaProgressData {
  completedChapters: number[];
  completedTopics: string[];
  bookmarkedTopics: string[];
  lastChapter: number | null;
  lastTopicId: string | null;
  lastActivityAt: string | null;
}

export interface VerifiedLectureResource {
  id: string;
  title: string;
  verseRef: string;
  chapter: number | null;
  verseStart: number | null;
  verseEnd: number | null;
  date: string | null;
  location: string | null;
  language: string | null;
  transcriptUrl: string;
  audioUrl: string | null;
  source: 'Vedabase';
}
