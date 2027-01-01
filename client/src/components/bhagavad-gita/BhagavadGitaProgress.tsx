import { ArrowRight, Bookmark, CheckCircle2, Cloud, Compass, HardDrive } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { GitaProgressData } from '../../data/gitaTypes';
import { getOverallGitaStats } from '../../lib/gitaProgress';

interface BhagavadGitaProgressProps {
  progress: GitaProgressData;
  isAuthenticated: boolean;
  loading?: boolean;
  onOpenAuth?: () => void;
}

export function BhagavadGitaProgress({
  progress,
  isAuthenticated,
  loading = false,
  onOpenAuth,
}: BhagavadGitaProgressProps) {
  const stats = getOverallGitaStats(progress);

  return (
    <section
      aria-label="Bhagavad Gita learning progress"
      className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-7 shadow-sm space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-saffron-600">
              Your Study Progress
            </p>
            {isAuthenticated ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-emerald-700">
                <Cloud className="w-3 h-3" />
                Synced to Account
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-[10px] font-bold text-slate-600">
                <HardDrive className="w-3 h-3" />
                Saved on Device
              </span>
            )}
          </div>
          <h2 className="text-lg sm:text-xl font-extrabold text-navy-900">
            {loading
              ? 'Loading your progress...'
              : `${stats.overallPercent}% Journey Completed`}
          </h2>
        </div>

        <Link
          to={`/bhagavad-gita/chapter/${stats.resumeChapterNumber}${
            progress.lastTopicId ? `?topic=${progress.lastTopicId}` : ''
          }`}
          className="px-4 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 transition shrink-0"
        >
          <span>
            {stats.hasStarted
              ? `Continue • Ch. ${stats.resumeChapterNumber}`
              : 'Continue Learning'}
          </span>
          <ArrowRight className="w-3.5 h-3.5 text-amber-300" />
        </Link>
      </div>

      {/* Overall Progress Bar */}
      <div className="space-y-1.5">
        <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full rounded-full bg-abhyudaya-cta transition-all duration-300"
            style={{ width: `${stats.overallPercent}%` }}
          />
        </div>
      </div>

      {/* Compact Metric Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-cream-50 border border-cream-100 p-3.5 space-y-0.5">
          <div className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Chapters Completed
          </div>
          <div className="text-base sm:text-lg font-extrabold text-navy-900">
            {stats.completedChaptersCount}{' '}
            <span className="text-xs font-semibold text-slate-400">
              / {stats.totalChapters}
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-cream-50 border border-cream-100 p-3.5 space-y-0.5">
          <div className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
            <Compass className="w-3.5 h-3.5 text-saffron-500" />
            Topics Completed
          </div>
          <div className="text-base sm:text-lg font-extrabold text-navy-900">
            {stats.completedTopicsCount}{' '}
            <span className="text-xs font-semibold text-slate-400">
              / {stats.totalTopics}
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-cream-50 border border-cream-100 p-3.5 space-y-0.5">
          <div className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
            <Bookmark className="w-3.5 h-3.5 text-royal-600" />
            Bookmarked Topics
          </div>
          <div className="text-base sm:text-lg font-extrabold text-navy-900">
            {stats.bookmarkedCount}
          </div>
        </div>

        <div className="rounded-2xl bg-cream-50 border border-cream-100 p-3.5 space-y-0.5">
          <div className="text-[11px] font-bold text-slate-500">
            Last Studied Chapter
          </div>
          <div className="text-xs sm:text-sm font-extrabold text-navy-900 truncate">
            {stats.lastChapterMeta
              ? `Ch. ${stats.lastChapterMeta.chapterNumber}: ${stats.lastChapterMeta.title}`
              : 'Not started yet'}
          </div>
        </div>
      </div>

      {!isAuthenticated && onOpenAuth && (
        <div className="pt-1 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 border-t border-slate-100">
          <span>
            Studying as a guest. Progress is stored on this device and syncs automatically when you sign in.
          </span>
          <button
            type="button"
            onClick={onOpenAuth}
            className="font-extrabold text-royal-600 hover:text-saffron-600 hover:underline shrink-0"
          >
            Login / Register to Sync →
          </button>
        </div>
      )}
    </section>
  );
}
