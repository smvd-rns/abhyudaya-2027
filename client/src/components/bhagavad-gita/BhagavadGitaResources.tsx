import { ArrowUpRight, BookOpen, Headphones } from 'lucide-react';
import type { GitaTopic } from '../../data/gitaTypes';
import {
  getChapterVedabaseUrl,
  getLecturesForTopic,
  getTopicVedabaseUrl,
} from '../../data/gitaResources';
import { LectureCard } from './LectureCard';

interface BhagavadGitaResourcesProps {
  topic: GitaTopic;
}

export function BhagavadGitaResources({ topic }: BhagavadGitaResourcesProps) {
  const verseUrl = getTopicVedabaseUrl(topic.chapterNumber, topic.verseRange);
  const chapterUrl = getChapterVedabaseUrl(topic.chapterNumber);
  const lectures = getLecturesForTopic(topic);

  return (
    <div className="space-y-3 pt-1">
      {/* A. Read on Vedabase */}
      <div className="flex flex-wrap items-center gap-2.5">
        <a
          href={verseUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[42px] px-4 py-2 rounded-xl bg-abhyudaya-cta text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 shadow-sm hover:brightness-105 transition"
        >
          <BookOpen className="w-4 h-4 shrink-0" />
          <span>Read on Vedabase (Bg. {topic.chapterNumber}.{topic.verseRange})</span>
          <ArrowUpRight className="w-4 h-4 shrink-0" />
        </a>

        <a
          href={chapterUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[42px] px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:border-navy-900 text-navy-900 text-xs font-bold inline-flex items-center gap-1.5 transition"
        >
          <span>Full Ch. {topic.chapterNumber} on Vedabase</span>
          <ArrowUpRight className="w-3.5 h-3.5 text-slate-500" />
        </a>
      </div>

      {/* B. Hear from Srila Prabhupada (Hidden completely if no overlapping lecture matches) */}
      {lectures.length > 0 && (
        <div className="rounded-2xl bg-cream-50 border border-amber-200/80 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-navy-900">
              <Headphones className="w-4 h-4 text-saffron-600 shrink-0" />
              <span>Hear from Srila Prabhupada</span>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-white border border-amber-200 text-[10px] font-extrabold text-saffron-600">
              {lectures.length} {lectures.length === 1 ? 'Lecture' : 'Lectures'}
            </span>
          </div>

          <div className="space-y-2.5">
            {lectures.map((lecture) => (
              <LectureCard key={lecture.id} lecture={lecture} compact />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
