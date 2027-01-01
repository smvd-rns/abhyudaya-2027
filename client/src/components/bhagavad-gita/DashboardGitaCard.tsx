import { ArrowRight, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useGitaProgress } from '../../context/GitaProgressContext';
import { getOverallGitaStats } from '../../lib/gitaProgress';

export function DashboardGitaCard({ compact = false }: { compact?: boolean }) {
  const { progress, loading } = useGitaProgress();
  const stats = getOverallGitaStats(progress);

  const resumeUrl = `/bhagavad-gita/chapter/${stats.resumeChapterNumber}${
    progress.lastTopicId ? `?topic=${progress.lastTopicId}` : ''
  }`;

  return (
    <section
      className={`rounded-3xl bg-white border border-slate-200 shadow-sm ${
        compact ? 'p-4 sm:p-5 space-y-3' : 'p-5 sm:p-6 space-y-4'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-amber-100 text-saffron-600 flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-extrabold uppercase tracking-widest text-saffron-600">
              Bhagavad Gita Journey
            </p>
            <h2 className="text-base sm:text-lg font-extrabold text-navy-900">
              {loading
                ? 'Loading study progress...'
                : `${stats.overallPercent}% Completed • ${stats.completedChaptersCount}/${stats.totalChapters} Chapters`}
            </h2>
          </div>
        </div>

        <Link
          to={resumeUrl}
          className="px-4 py-2 rounded-xl bg-abhyudaya-cta text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm hover:brightness-105 transition shrink-0"
        >
          <span>{stats.hasStarted ? 'Continue Learning' : 'Start Learning'}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
        <div
          className="h-full rounded-full bg-abhyudaya-cta transition-all duration-300"
          style={{ width: `${stats.overallPercent}%` }}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
        <div className="rounded-xl bg-cream-50 border border-cream-100 px-3.5 py-2.5">
          <span className="text-slate-500 block text-[11px] font-bold">
            Current Chapter
          </span>
          <span className="font-extrabold text-navy-900 truncate block">
            {stats.lastChapterMeta
              ? `Chapter ${stats.lastChapterMeta.chapterNumber}: ${stats.lastChapterMeta.title}`
              : 'Chapter 1: Observing the Armies on Kurukṣetra'}
          </span>
        </div>

        <div className="rounded-xl bg-cream-50 border border-cream-100 px-3.5 py-2.5">
          <span className="text-slate-500 block text-[11px] font-bold">
            Last Studied Topic
          </span>
          <span className="font-extrabold text-navy-900 truncate block">
            {stats.lastTopicMeta
              ? `${stats.lastTopicMeta.title} (${stats.lastTopicMeta.chapterNumber}.${stats.lastTopicMeta.verseRange})`
              : 'Ready to begin your first topic'}
          </span>
        </div>
      </div>

      {!compact && (
        <div className="pt-1 flex justify-end">
          <Link
            to="/bhagavad-gita"
            className="text-xs font-extrabold text-royal-600 hover:text-saffron-600 inline-flex items-center gap-1"
          >
            <span>Open Full 18-Chapter Journey</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}
    </section>
  );
}
