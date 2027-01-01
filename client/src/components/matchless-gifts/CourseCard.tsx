import { ArrowRight, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { MatchlessCourse } from '../../data/matchlessGifts';
import { CourseIcon } from './CourseIcon';

export function CourseCard({ course }: { course: MatchlessCourse }) {
  const topicCount = course.topics.length;

  return (
    <Link
      to={`/matchless-gifts/${course.slug}`}
      className="group rounded-3xl bg-white border border-slate-200/90 shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col justify-between"
    >
      <div>
        <div className={`h-1.5 w-full bg-gradient-to-r ${course.accentGradient}`} />
        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${course.accentGradient} text-white flex items-center justify-center shadow-sm shrink-0`}
              >
                <CourseIcon icon={course.icon} className="w-5 h-5" />
              </div>
              <span className="text-xs font-extrabold uppercase tracking-widest text-slate-400">
                Course {course.number}
              </span>
            </div>

            {topicCount > 0 && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-cream-50 border border-cream-100 text-[11px] font-bold text-navy-900 shrink-0">
                <BookOpen className="w-3 h-3 text-saffron-500" />
                {topicCount} {topicCount === 1 ? 'Topic' : 'Topics'}
              </span>
            )}
          </div>

          <div className="space-y-2">
            <h3 className="text-lg sm:text-xl font-extrabold text-navy-900 group-hover:text-saffron-600 transition-colors">
              {course.title}
            </h3>
            <div
              className={`inline-block px-2.5 py-1 rounded-lg border text-[11px] font-bold leading-snug ${course.pillClass}`}
            >
              Challenge: {course.challenge}
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pt-1">
              {course.shortDescription}
            </p>
          </div>
        </div>
      </div>

      <div className="px-5 sm:px-6 pb-5 pt-2 flex items-center justify-between text-xs font-extrabold text-royal-600 group-hover:text-saffron-600 transition-colors">
        <span>Explore Course</span>
        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
      </div>
    </Link>
  );
}
