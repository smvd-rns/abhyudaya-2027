import { ArrowRight, BookOpen, CheckCircle2, Headphones, Layers } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { GitaChapter, GitaProgressData } from '../../data/gitaTypes';
import { getLecturesForChapter } from '../../data/gitaResources';
import { getChapterProgressStats } from '../../lib/gitaProgress';

interface BhagavadGitaChapterCardProps {
  chapter: GitaChapter;
  progress: GitaProgressData;
  accentGradient: string;
}

export function BhagavadGitaChapterCard({
  chapter,
  progress,
  accentGradient,
}: BhagavadGitaChapterCardProps) {
  const stats = getChapterProgressStats(chapter.chapterNumber, progress);
  const lectureCount = getLecturesForChapter(chapter.chapterNumber).length;

  const statusConfig =
    stats.status === 'COMPLETED'
      ? {
          label: 'Completed',
          pillClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        }
      : stats.status === 'IN_PROGRESS'
      ? {
          label: 'In Progress',
          pillClass: 'bg-amber-50 text-amber-800 border-amber-200',
        }
      : {
          label: 'Not Started',
          pillClass: 'bg-slate-100 text-slate-600 border-slate-200',
        };

  return (
    <Link
      to={`/bhagavad-gita/chapter/${chapter.chapterNumber}`}
      className="group rounded-3xl bg-white border border-slate-200/90 shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col justify-between"
    >
      <div>
        <div className={`h-1.5 w-full bg-gradient-to-r ${accentGradient}`} />
        <div className="p-5 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-navy-900 text-white text-[11px] font-extrabold tracking-wide">
              Chapter {chapter.chapterNumber}
            </span>

            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[10px] font-extrabold ${statusConfig.pillClass}`}
            >
              {stats.status === 'COMPLETED' && <CheckCircle2 className="w-3 h-3" />}
              {statusConfig.label}
            </span>
          </div>

          <div className="space-y-1.5">
            <h3 className="text-base sm:text-lg font-extrabold text-navy-900 group-hover:text-saffron-600 transition-colors leading-snug">
              {chapter.title}
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
              {chapter.overview}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px] font-bold text-slate-500 pt-0.5">
            <span className="inline-flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5 text-saffron-500" />
              {chapter.verseCount} Verses
            </span>
            <span className="inline-flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-royal-600" />
              {stats.totalTopics} Topics
            </span>
            {lectureCount > 0 && (
              <span className="inline-flex items-center gap-1 text-navy-900">
                <Headphones className="w-3.5 h-3.5 text-saffron-600" />
                {lectureCount} {lectureCount === 1 ? 'Lecture' : 'Lectures'}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="px-5 pb-5 pt-1 space-y-3">
        {/* Topic completion mini bar */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
            <span>Progress</span>
            <span className="text-navy-900">
              {stats.completedTopics}/{stats.totalTopics} ({stats.percent}%)
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className={`h-full rounded-full bg-gradient-to-r ${accentGradient} transition-all duration-300`}
              style={{ width: `${stats.percent}%` }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between text-xs font-extrabold text-royal-600 group-hover:text-saffron-600 transition-colors pt-1 border-t border-slate-100">
          <span>
            {stats.status === 'COMPLETED'
              ? 'Review Chapter'
              : stats.status === 'IN_PROGRESS'
              ? 'Continue Chapter'
              : 'Explore Chapter'}
          </span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </div>
      </div>
    </Link>
  );
}
