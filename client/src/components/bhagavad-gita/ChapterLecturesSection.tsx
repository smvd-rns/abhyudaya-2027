import { useMemo, useState } from 'react';
import { ArrowUpRight, Headphones, Search } from 'lucide-react';
import {
  formatLectureDate,
  getChapterVedabaseUrl,
  getLecturesForChapter,
} from '../../data/gitaResources';
import { LectureCard } from './LectureCard';

interface ChapterLecturesSectionProps {
  chapterNumber: number;
}

const INITIAL_VISIBLE_COUNT = 6;

export function ChapterLecturesSection({
  chapterNumber,
}: ChapterLecturesSectionProps) {
  const lectures = getLecturesForChapter(chapterNumber);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAll, setShowAll] = useState(false);

  const filteredLectures = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return lectures;
    return lectures.filter((lec) => {
      const dateStr = formatLectureDate(lec.date)?.toLowerCase() || '';
      return (
        lec.title.toLowerCase().includes(q) ||
        lec.verseRef.toLowerCase().includes(q) ||
        (lec.location || '').toLowerCase().includes(q) ||
        dateStr.includes(q) ||
        (lec.date || '').includes(q)
      );
    });
  }, [lectures, searchQuery]);

  const visibleLectures = showAll
    ? filteredLectures
    : filteredLectures.slice(0, INITIAL_VISIBLE_COUNT);
  const hasMore = filteredLectures.length > INITIAL_VISIBLE_COUNT;

  return (
    <section
      id="chapter-lectures"
      className="rounded-3xl bg-parchment border border-amber-200/80 p-5 sm:p-7 shadow-sm space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-widest text-saffron-600">
            <Headphones className="w-3.5 h-3.5" />
            <span>Vedabase Audio &amp; Transcripts</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-navy-900">
            Srila Prabhupada&apos;s Lectures
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
            Explore the original lectures and teachings of His Divine Grace A.C. Bhaktivedanta Swami Prabhupada.
          </p>
        </div>

        <span className="inline-flex items-center px-3 py-1 rounded-full bg-white border border-amber-200 text-xs font-extrabold text-navy-900 shrink-0 self-start sm:self-auto">
          {lectures.length} {lectures.length === 1 ? 'Lecture' : 'Lectures'} Available
        </span>
      </div>

      {lectures.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3 text-xs sm:text-sm text-slate-600">
          <p>
            No recorded Bhagavad-gītā lecture transcripts for Chapter {chapterNumber} are currently indexed in the Vedabase archive.
          </p>
          <a
            href={getChapterVedabaseUrl(chapterNumber)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-extrabold text-royal-600 hover:text-saffron-600 hover:underline"
          >
            <span>Read Chapter {chapterNumber} Translations &amp; Purports on Vedabase</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>
      ) : (
        <>
          {lectures.length > 6 && (
            <div className="relative max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowAll(true);
                }}
                placeholder="Filter by verse, city (e.g. Bombay), or year..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 focus:border-saffron-500 focus:outline-none text-xs sm:text-sm"
              />
            </div>
          )}

          {filteredLectures.length === 0 ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-5 text-xs sm:text-sm text-slate-500 text-center">
              No lectures in Chapter {chapterNumber} match &ldquo;{searchQuery}&rdquo;.
            </div>
          ) : (
            <div className="space-y-3">
              {visibleLectures.map((lecture) => (
                <LectureCard key={lecture.id} lecture={lecture} />
              ))}
            </div>
          )}

          {hasMore && (
            <div className="pt-1 text-center">
              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                className="px-5 py-2.5 rounded-xl bg-white border border-slate-300 hover:border-saffron-400 text-xs font-extrabold text-navy-900 shadow-sm transition"
              >
                {showAll
                  ? 'Show Fewer Lectures'
                  : `Show All ${filteredLectures.length} Chapter ${chapterNumber} Lectures`}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
