import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Headphones,
  Layers,
} from 'lucide-react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { AuthModal, type AuthModalMode } from '../components/AuthModal';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { BhagavadGitaTopic } from '../components/bhagavad-gita/BhagavadGitaTopic';
import { ChapterLecturesSection } from '../components/bhagavad-gita/ChapterLecturesSection';
import { ParticipantShell } from '../components/participant/ParticipantShell';
import { useAuth } from '../context/AuthContext';
import { useGitaProgress } from '../context/GitaProgressContext';
import {
  GITA_PARTS,
  TOTAL_GITA_CHAPTERS,
  getChapterByNumber,
  getChapterTopics,
} from '../data/bhagavadGita';
import { getChapterVedabaseUrl, getLecturesForChapter } from '../data/gitaResources';
import { getChapterProgressStats } from '../lib/gitaProgress';

export function BhagavadGitaChapterPage() {
  const { chapterNumber: chapterParam } = useParams<{ chapterNumber: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, pass } = useAuth();
  const isParticipantLoggedIn = Boolean(user && user.role === 'DEVOTEE' && pass);
  const {
    progress,
    saving,
    error,
    clearError,
    toggleTopicCompleted,
    toggleTopicBookmark,
    recordLastVisited,
  } = useGitaProgress();

  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthModalMode>('login');

  const parsedChapter = Number(chapterParam);
  const chapter = Number.isInteger(parsedChapter)
    ? getChapterByNumber(parsedChapter)
    : undefined;

  const flatTopics = useMemo(
    () => (chapter ? getChapterTopics(chapter) : []),
    [chapter]
  );

  const requestedTopicId = searchParams.get('topic');
  const [expandedTopicId, setExpandedTopicId] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [parsedChapter]);

  // Pick initial topic when entering a chapter cleanly
  useEffect(() => {
    if (!chapter || flatTopics.length === 0) {
      setExpandedTopicId(null);
      return;
    }

    if (requestedTopicId && flatTopics.some((t) => t.id === requestedTopicId)) {
      setExpandedTopicId(requestedTopicId);
      return;
    }

    if (
      progress.lastTopicId &&
      flatTopics.some((t) => t.id === progress.lastTopicId)
    ) {
      setExpandedTopicId(progress.lastTopicId);
      return;
    }

    const firstIncomplete = flatTopics.find(
      (t) => !progress.completedTopics.includes(t.id)
    );
    setExpandedTopicId(firstIncomplete ? firstIncomplete.id : flatTopics[0].id);
    // Only reset selection when chapter changes or URL topic param changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapter?.chapterNumber, requestedTopicId]);

  // Record last opened chapter/topic passively
  useEffect(() => {
    if (!chapter) return;
    recordLastVisited(chapter.chapterNumber, expandedTopicId);
  }, [chapter, expandedTopicId, recordLastVisited]);

  const openAuth = (mode: AuthModalMode) => {
    setAuthMode(mode);
    setAuthOpen(true);
  };

  if (!chapter) {
    const notFoundView = (
      <main className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-4">
        <h1 className="text-2xl font-extrabold text-navy-900">
          Bhagavad Gita Chapter Not Found
        </h1>
        <p className="text-sm text-slate-600">
          Choose from Chapters 1 to 18 in the Bhagavad Gita Journey.
        </p>
        <Link
          to="/bhagavad-gita"
          className="px-6 py-3 rounded-xl font-bold text-white bg-abhyudaya-cta shadow"
        >
          Back to Bhagavad Gita Journey →
        </Link>
      </main>
    );

    if (isParticipantLoggedIn) {
      return <ParticipantShell>{notFoundView}</ParticipantShell>;
    }
    return (
      <div className="min-h-screen flex flex-col bg-cream-50">
        <Navbar onOpenAuth={openAuth} />
        {notFoundView}
        <Footer onOpenAuth={openAuth} />
      </div>
    );
  }

  const partMeta = GITA_PARTS.find((p) => p.number === chapter.partNumber);
  const chStats = getChapterProgressStats(chapter.chapterNumber, progress);
  const chapterLectures = getLecturesForChapter(chapter.chapterNumber);
  const prevChapter =
    chapter.chapterNumber > 1
      ? getChapterByNumber(chapter.chapterNumber - 1)
      : undefined;
  const nextChapter =
    chapter.chapterNumber < TOTAL_GITA_CHAPTERS
      ? getChapterByNumber(chapter.chapterNumber + 1)
      : undefined;

  const selectTopicByIndex = (idx: number) => {
    const target = flatTopics[idx];
    if (!target) return;
    setExpandedTopicId(target.id);
    setSearchParams({ topic: target.id }, { replace: true });
    window.setTimeout(() => {
      document
        .getElementById(target.id)
        ?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 60);
  };

  let runningTopicIdx = 0;

  const chapterBody = (
    <div className={isParticipantLoggedIn ? 'space-y-8 animate-fade-up' : ''}>
      {/* Chapter Hero */}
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
              ? 'px-5 sm:px-8 py-8 sm:py-11 space-y-5'
              : 'max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-5'
          }
        >
          <Link
            to="/bhagavad-gita"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-abhyuday-soft hover:text-ink transition"
          >
            <ArrowLeft className="w-4 h-4" />
            All 18 Chapters • Bhagavad Gita Journey
          </Link>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              {partMeta && (
                <span className="px-3.5 py-1 rounded-full bg-sun/25 border border-sun/40 text-[11px] font-bold uppercase tracking-wider text-ink">
                  {partMeta.label}
                </span>
              )}
              <span className="px-3.5 py-1 rounded-full bg-white/80 border border-abhyuday-rule text-[11px] font-semibold text-abhyuday-soft">
                Chapter {chapter.chapterNumber} of {TOTAL_GITA_CHAPTERS}
              </span>
              {chStats.status === 'COMPLETED' && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-100 border border-emerald-300 text-[11px] font-bold text-emerald-800">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Completed
                </span>
              )}
            </div>

            <h1 className="font-head text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-[-0.025em] leading-tight text-ink">
              Chapter {chapter.chapterNumber}: {chapter.title}
            </h1>

            <p className="text-sm sm:text-base text-abhyuday-soft max-w-3xl leading-relaxed font-medium">
              {chapter.overview}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-ink">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-abhyuday-card border border-abhyuday-rule">
                <BookOpen className="w-3.5 h-3.5 text-rust" />
                {chapter.verseCount} Verses
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/80 border border-abhyuday-rule">
                <Layers className="w-3.5 h-3.5 text-abhyuday-orange" />
                {chapter.sections.length} Sections • {flatTopics.length} Topics
              </span>
              {chapterLectures.length > 0 && (
                <a
                  href="#chapter-lectures"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-sun/25 border border-sun/45 text-ink hover:bg-sun/40 transition"
                >
                  <Headphones className="w-3.5 h-3.5 text-rust" />
                  {chapterLectures.length}{' '}
                  {chapterLectures.length === 1 ? 'Lecture' : 'Lectures'} ↓
                </a>
              )}
            </div>

            <a
              href={getChapterVedabaseUrl(chapter.chapterNumber)}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 rounded-full bg-ink hover:bg-[#0d1633] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm transition"
            >
              <span>Read Ch. {chapter.chapterNumber} on Vedabase</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-sun" />
            </a>
          </div>
        </div>
      </section>

      <main
        className={
          isParticipantLoggedIn
            ? 'space-y-8 pb-6'
            : 'flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-10 space-y-8'
        }
      >
        {error && (
          <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 flex items-center justify-between gap-3 text-xs sm:text-sm text-red-800">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={clearError}
              className="text-xs font-extrabold underline shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Chapter Progress Strip */}
        <section className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-sm space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
            <span className="text-navy-900">
              Chapter {chapter.chapterNumber} Study Progress
            </span>
            <span className="text-saffron-600">
              {chStats.completedTopics} / {chStats.totalTopics} Topics ({chStats.percent}%)
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-abhyudaya-cta transition-all duration-300"
              style={{ width: `${chStats.percent}%` }}
            />
          </div>
        </section>

        {/* Thematic Sections & Topics */}
        <div className="space-y-7">
          {chapter.sections.map((section, sIdx) => (
            <section key={section.id} className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                <div className="space-y-0.5">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-saffron-600">
                    Section {sIdx + 1} •{' '}
                    {section.verseRange.includes('–') || section.verseRange.includes('-')
                      ? `Verses ${section.verseRange}`
                      : `Verse ${section.verseRange}`}
                  </span>
                  <h2 className="text-lg sm:text-xl font-extrabold text-navy-900">
                    {section.title}
                  </h2>
                </div>
              </div>

              <div className="space-y-3">
                {section.topics.map((topic) => {
                  const globalIdx = runningTopicIdx;
                  runningTopicIdx += 1;
                  const topicNum = globalIdx + 1;
                  const isExpanded = expandedTopicId === topic.id;
                  const isDone = progress.completedTopics.includes(topic.id);
                  const isBookmarked = progress.bookmarkedTopics.includes(topic.id);

                  return (
                    <BhagavadGitaTopic
                      key={topic.id}
                      topic={topic}
                      topicNumber={topicNum}
                      expanded={isExpanded}
                      completed={isDone}
                      bookmarked={isBookmarked}
                      saving={saving}
                      hasPrev={globalIdx > 0}
                      hasNext={globalIdx < flatTopics.length - 1}
                      onToggleExpand={() =>
                        setExpandedTopicId((prev) =>
                          prev === topic.id ? null : topic.id
                        )
                      }
                      onToggleCompleted={() => toggleTopicCompleted(topic.id)}
                      onToggleBookmark={() => toggleTopicBookmark(topic.id)}
                      onPrevTopic={() => selectTopicByIndex(globalIdx - 1)}
                      onNextTopic={() => selectTopicByIndex(globalIdx + 1)}
                    />
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        {/* Chapter-Level Srila Prabhupada Lectures */}
        <ChapterLecturesSection chapterNumber={chapter.chapterNumber} />

        {/* Previous / Next Chapter Navigation */}
        <nav
          aria-label="Chapter navigation"
          className="pt-5 border-t border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3"
        >
          {prevChapter ? (
            <Link
              to={`/bhagavad-gita/chapter/${prevChapter.chapterNumber}`}
              className="rounded-2xl bg-white border border-slate-200 px-4 py-3 text-xs font-bold text-navy-900 hover:border-saffron-400 inline-flex items-center gap-2 transition"
            >
              <ArrowLeft className="w-4 h-4 text-slate-400 shrink-0" />
              <span>
                <span className="text-slate-400 block text-[10px] uppercase">
                  Previous Chapter
                </span>
                Ch. {prevChapter.chapterNumber}: {prevChapter.title}
              </span>
            </Link>
          ) : (
            <Link
              to="/bhagavad-gita"
              className="rounded-2xl bg-white border border-slate-200 px-4 py-3 text-xs font-bold text-navy-900 hover:border-saffron-400 inline-flex items-center gap-2 transition"
            >
              <ArrowLeft className="w-4 h-4 text-slate-400 shrink-0" />
              <span>Back to All 18 Chapters</span>
            </Link>
          )}

          {nextChapter && (
            <Link
              to={`/bhagavad-gita/chapter/${nextChapter.chapterNumber}`}
              className="rounded-2xl bg-white border border-slate-200 px-4 py-3 text-xs font-bold text-navy-900 hover:border-saffron-400 inline-flex items-center justify-between sm:justify-end gap-2 transition text-left sm:text-right"
            >
              <span>
                <span className="text-slate-400 block text-[10px] uppercase">
                  Next Chapter
                </span>
                Ch. {nextChapter.chapterNumber}: {nextChapter.title}
              </span>
              <ArrowRight className="w-4 h-4 text-saffron-500 shrink-0" />
            </Link>
          )}
        </nav>
      </main>
    </div>
  );

  if (isParticipantLoggedIn) {
    return <ParticipantShell>{chapterBody}</ParticipantShell>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-cream-50 text-navy-900 overflow-x-hidden">
      <Navbar onOpenAuth={openAuth} />
      {chapterBody}
      <Footer onOpenAuth={openAuth} />
      <AuthModal
        open={authOpen}
        initialMode={authMode}
        onClose={() => setAuthOpen(false)}
      />
    </div>
  );
}
