import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Headphones,
  MapPin,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { AuthModal, type AuthModalMode } from '../components/AuthModal';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { CourseIcon } from '../components/matchless-gifts/CourseIcon';
import { ParticipantShell } from '../components/participant/ParticipantShell';
import { useAuth } from '../context/AuthContext';
import { getCourseBySlug, getPublishedCourses } from '../data/matchlessGifts';

export function MatchlessGiftsCoursePage() {
  const { courseSlug } = useParams<{ courseSlug: string }>();
  const { user, pass } = useAuth();
  const isParticipantLoggedIn = Boolean(user && user.role === 'DEVOTEE' && pass);
  const course = courseSlug ? getCourseBySlug(courseSlug) : undefined;
  const allCourses = getPublishedCourses();

  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthModalMode>('register');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [courseSlug]);

  const openAuth = (mode: AuthModalMode) => {
    setAuthMode(mode);
    setAuthOpen(true);
  };

  if (!course) {
    const notFoundContent = (
      <main className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-4">
        <h1 className="text-2xl font-extrabold text-navy-900">Course Not Found</h1>
        <p className="text-sm text-slate-600">
          Browse all curated Matchless Gifts courses to find what you are looking for.
        </p>
        <Link
          to="/matchless-gifts"
          className="px-6 py-3 rounded-xl font-bold text-white bg-abhyudaya-cta shadow"
        >
          Back to Matchless Gifts →
        </Link>
      </main>
    );
    if (isParticipantLoggedIn) {
      return <ParticipantShell>{notFoundContent}</ParticipantShell>;
    }
    return (
      <div className="min-h-screen flex flex-col bg-cream-50">
        <Navbar onOpenAuth={openAuth} />
        {notFoundContent}
        <Footer onOpenAuth={openAuth} />
      </div>
    );
  }

  const currentIdx = allCourses.findIndex((c) => c.slug === course.slug);
  const prevCourse = currentIdx > 0 ? allCourses[currentIdx - 1] : null;
  const nextCourse =
    currentIdx >= 0 && currentIdx < allCourses.length - 1
      ? allCourses[currentIdx + 1]
      : null;

  const courseBody = (
    <div className={isParticipantLoggedIn ? 'space-y-8 animate-fade-up' : ''}>
      {/* A. COURSE INTRODUCTION HERO */}
      <section
        className={`relative overflow-hidden ${
          isParticipantLoggedIn
            ? 'rounded-3xl bg-abhyuday-card border border-abhyuday-rule/60 shadow-sm'
            : 'bg-abhyuday-bg border-b border-abhyuday-rule/50'
        }`}
      >
        <div
          className={
            isParticipantLoggedIn
              ? 'px-5 sm:px-8 py-8 sm:py-12 space-y-5'
              : 'max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-5'
          }
        >
          <Link
            to="/matchless-gifts"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-abhyuday-soft hover:text-ink transition"
          >
            <ArrowLeft className="w-4 h-4" />
            All Matchless Gifts Courses
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-5">
            <div
              className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${course.accentGradient} text-white flex items-center justify-center shadow-lg shrink-0`}
            >
              <CourseIcon icon={course.icon} className="w-7 h-7" />
            </div>

            <div className="space-y-3 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3.5 py-1 rounded-full bg-sun/25 border border-sun/40 text-[11px] font-bold uppercase tracking-wider text-ink">
                  Course {course.number}
                </span>
                <span className="px-3.5 py-1 rounded-full bg-white/80 border border-abhyuday-rule text-[11px] font-semibold text-abhyuday-soft">
                  Challenge: {course.challenge}
                </span>
              </div>

              <h1 className="font-head text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-[-0.025em] leading-tight text-ink">
                {course.title}
              </h1>

              <p className="text-sm sm:text-base text-abhyuday-soft max-w-2xl leading-relaxed font-medium">
                {course.overviewParagraph}
              </p>
            </div>
          </div>
        </div>
      </section>

      <main
        className={
          isParticipantLoggedIn
            ? 'flex-1 w-full space-y-8'
            : 'flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-12 space-y-10'
        }
      >
        {course.disclaimer && (
          <div className="rounded-2xl bg-blue-50 border border-blue-200 p-4 flex items-start gap-3 text-xs sm:text-sm text-navy-900">
            <AlertCircle className="w-5 h-5 text-royal-600 shrink-0 mt-0.5" />
            <p className="leading-relaxed">{course.disclaimer}</p>
          </div>
        )}

        {/* Course Takeaways */}
        <section className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-7 shadow-sm space-y-3.5">
          <div className="text-xs font-extrabold uppercase tracking-widest text-saffron-600">
            What You Will Understand
          </div>
          <ul className="space-y-2">
            {course.keyTakeaways.map((point) => (
              <li
                key={point}
                className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Simple Topics List — Direct Read Teaching & Hear Teaching on Vedabase */}
        <section className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-extrabold text-navy-900">
              Topics &amp; Teachings
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Open the original Bhagavad-gita verse &amp; purport or listen to Srila Prabhupada&apos;s lecture directly on Vedabase.
            </p>
          </div>

          <div className="space-y-4">
            {course.topics.map((topic) => (
              <article
                key={topic.id}
                className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-navy-900 text-white text-[11px] font-extrabold">
                      Topic {String(topic.order).padStart(2, '0')}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-[11px] font-bold text-amber-900">
                      {topic.gitaReference.reference}
                    </span>
                  </div>

                  <h3 className="text-lg sm:text-xl font-extrabold text-navy-900">
                    {topic.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {topic.summary}
                  </p>
                </div>

                {/* Verified Lecture Reference */}
                <div className="rounded-2xl bg-cream-50 border border-cream-100 px-4 py-3 text-xs space-y-1">
                  <div className="font-extrabold text-navy-900">
                    Lecture: {topic.lecture.title}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-500 font-medium">
                    {topic.lecture.date && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {topic.lecture.date}
                      </span>
                    )}
                    {topic.lecture.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {topic.lecture.location}
                      </span>
                    )}
                    <span className="text-royal-600 font-semibold">
                      {topic.lecture.subject}
                    </span>
                  </div>
                </div>

                {/* Simple 2-Button Action Row: Read Teaching & Hear Teaching -> Vedabase */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <a
                    href={topic.gitaReference.vedabaseVerseUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[46px] px-4 py-2.5 rounded-xl bg-abhyudaya-cta text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-sm hover:opacity-95 transition"
                  >
                    <BookOpen className="w-4 h-4 shrink-0" />
                    <span>Read Teaching</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" />
                  </a>

                  <a
                    href={topic.lecture.vedabaseUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[46px] px-4 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-sm transition"
                  >
                    <Headphones className="w-4 h-4 text-amber-300 shrink-0" />
                    <span>Hear Teaching</span>
                    <ArrowUpRight className="w-4 h-4 text-amber-300 shrink-0" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Course Navigation */}
        <nav className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {prevCourse ? (
            <Link
              to={`/matchless-gifts/${prevCourse.slug}`}
              className="rounded-2xl bg-white border border-slate-200 px-4 py-3 text-xs font-bold text-navy-900 hover:border-saffron-400 inline-flex items-center gap-2 transition"
            >
              <ArrowLeft className="w-4 h-4 text-slate-400 shrink-0" />
              <span>
                <span className="text-slate-400 block text-[10px] uppercase">Previous Course</span>
                {prevCourse.number}. {prevCourse.title}
              </span>
            </Link>
          ) : (
            <div />
          )}

          {nextCourse && (
            <Link
              to={`/matchless-gifts/${nextCourse.slug}`}
              className="rounded-2xl bg-white border border-slate-200 px-4 py-3 text-xs font-bold text-navy-900 hover:border-saffron-400 inline-flex items-center justify-between sm:justify-end gap-2 transition text-left sm:text-right"
            >
              <span>
                <span className="text-slate-400 block text-[10px] uppercase">Next Course</span>
                {nextCourse.number}. {nextCourse.title}
              </span>
              <ArrowRight className="w-4 h-4 text-saffron-500 shrink-0" />
            </Link>
          )}
        </nav>
      </main>
    </div>
  );

  if (isParticipantLoggedIn) {
    return <ParticipantShell>{courseBody}</ParticipantShell>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-cream-50 text-navy-900 overflow-x-hidden">
      <Navbar onOpenAuth={openAuth} />
      {courseBody}
      <Footer onOpenAuth={openAuth} />
      <AuthModal open={authOpen} initialMode={authMode} onClose={() => setAuthOpen(false)} />
    </div>
  );
}
