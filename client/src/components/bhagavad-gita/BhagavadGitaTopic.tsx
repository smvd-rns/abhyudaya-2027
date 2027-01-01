import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  Circle,
} from 'lucide-react';
import type { GitaTopic } from '../../data/gitaTypes';
import { BhagavadGitaResources } from './BhagavadGitaResources';

interface BhagavadGitaTopicProps {
  topic: GitaTopic;
  topicNumber: number;
  expanded: boolean;
  completed: boolean;
  bookmarked: boolean;
  saving?: boolean;
  hasPrev: boolean;
  hasNext: boolean;
  onToggleExpand: () => void;
  onToggleCompleted: () => void;
  onToggleBookmark: () => void;
  onPrevTopic: () => void;
  onNextTopic: () => void;
}

export function BhagavadGitaTopic({
  topic,
  topicNumber,
  expanded,
  completed,
  bookmarked,
  saving = false,
  hasPrev,
  hasNext,
  onToggleExpand,
  onToggleCompleted,
  onToggleBookmark,
  onPrevTopic,
  onNextTopic,
}: BhagavadGitaTopicProps) {
  return (
    <article
      id={topic.id}
      className={`rounded-2xl border transition-all ${
        expanded
          ? 'bg-white border-saffron-400 shadow-md ring-1 ring-saffron-400/20'
          : completed
          ? 'bg-emerald-50/40 border-emerald-200 hover:border-emerald-300'
          : 'bg-white border-slate-200 hover:border-slate-300'
      }`}
    >
      {/* Clickable Header */}
      <div className="flex items-start gap-3 p-4 sm:p-5">
        <button
          type="button"
          onClick={onToggleCompleted}
          disabled={saving}
          title={completed ? 'Mark as incomplete' : 'Mark topic as completed'}
          aria-label={
            completed
              ? `Mark ${topic.title} as incomplete`
              : `Mark ${topic.title} as completed`
          }
          className="mt-0.5 shrink-0 text-slate-400 hover:text-emerald-600 transition disabled:opacity-50"
        >
          {completed ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          ) : (
            <Circle className="w-5 h-5" />
          )}
        </button>

        <button
          type="button"
          onClick={onToggleExpand}
          aria-expanded={expanded}
          className="flex-1 min-w-0 text-left flex items-start justify-between gap-3"
        >
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 rounded-md bg-navy-900 text-white text-[10px] font-extrabold">
                Topic {String(topicNumber).padStart(2, '0')}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-[11px] font-bold text-amber-900">
                {topic.verseRange.includes('–') || topic.verseRange.includes('-')
                  ? `Verses ${topic.verseRange}`
                  : `Verse ${topic.verseRange}`}
              </span>
              {completed && (
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold">
                  Completed
                </span>
              )}
              {bookmarked && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 text-royal-600 text-[10px] font-extrabold">
                  <Bookmark className="w-2.5 h-2.5 fill-current" />
                  Saved
                </span>
              )}
            </div>

            <h3 className="text-sm sm:text-base font-extrabold text-navy-900 leading-snug">
              {topic.title}
            </h3>
          </div>

          <ChevronDown
            className={`w-5 h-5 text-slate-400 shrink-0 mt-1 transition-transform ${
              expanded ? 'rotate-180 text-saffron-600' : ''
            }`}
          />
        </button>
      </div>

      {/* Expanded Learning View */}
      {expanded && (
        <div className="px-4 sm:px-5 pb-5 pt-1 border-t border-slate-100 space-y-4 sm:pl-12">
          <div className="space-y-2.5 pt-2">
            {topic.explanation && (
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                {topic.explanation}
              </p>
            )}

            {topic.items && topic.items.length > 0 && (
              <ul className="space-y-1.5 pl-1">
                {topic.items.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 leading-relaxed"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-saffron-500 mt-2 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Vedabase Read + Srila Prabhupada Lectures */}
          <BhagavadGitaResources topic={topic} />

          {/* Topic Completion + Bookmark + Prev/Next Controls */}
          <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={onToggleCompleted}
                className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 transition disabled:opacity-60 ${
                  completed
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                    : 'bg-navy-900 hover:bg-navy-800 text-white shadow-sm'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{completed ? 'Completed ✓' : 'Mark as Completed'}</span>
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={onToggleBookmark}
                className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 transition disabled:opacity-60 ${
                  bookmarked
                    ? 'bg-blue-50 border-royal-500 text-royal-600'
                    : 'bg-white border-slate-300 text-slate-700 hover:border-slate-400'
                }`}
              >
                <Bookmark
                  className={`w-3.5 h-3.5 ${bookmarked ? 'fill-current' : ''}`}
                />
                <span>{bookmarked ? 'Bookmarked' : 'Bookmark'}</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!hasPrev}
                onClick={onPrevTopic}
                className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-navy-900 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none inline-flex items-center gap-1 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Previous Topic</span>
              </button>

              <button
                type="button"
                disabled={!hasNext}
                onClick={onNextTopic}
                className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-navy-900 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none inline-flex items-center gap-1 transition"
              >
                <span>Next Topic</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}
