import { useEffect, useState } from 'react';
import { AlertCircle, ArrowRight, Bookmark, Headphones } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AuthModal, type AuthModalMode } from '../components/AuthModal';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { BhagavadGitaHero } from '../components/bhagavad-gita/BhagavadGitaHero';
import { BhagavadGitaPart } from '../components/bhagavad-gita/BhagavadGitaPart';
import { BhagavadGitaProgress } from '../components/bhagavad-gita/BhagavadGitaProgress';
import { LectureCard } from '../components/bhagavad-gita/LectureCard';
import { ParticipantShell } from '../components/participant/ParticipantShell';
import { useAuth } from '../context/AuthContext';
import { useGitaProgress } from '../context/GitaProgressContext';
import {
  GITA_PARTS,
  getChaptersByPart,
  getTopicById,
} from '../data/bhagavadGita';
import { getIntroductionLectures } from '../data/gitaResources';
import { getOverallGitaStats } from '../lib/gitaProgress';

export function BhagavadGitaLandingPage() {
  const { user, pass } = useAuth();
  const isParticipantLoggedIn = Boolean(user && user.role === 'DEVOTEE' && pass);
  const { progress, loading, error, clearError, isAuthenticated } =
    useGitaProgress();

  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthModalMode>('login');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openAuth = (mode: AuthModalMode) => {
    setAuthMode(mode);
    setAuthOpen(true);
  };

  const overallStats = getOverallGitaStats(progress);
  const introLectures = getIntroductionLectures();
  const bookmarkedTopicItems = progress.bookmarkedTopics
    .map((id) => getTopicById(id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  const bodyContent = (
    <div className={isParticipantLoggedIn ? 'space-y-8 animate-fade-up' : ''}>
      <BhagavadGitaHero
        embedded={isParticipantLoggedIn}
        resumeChapterNumber={overallStats.resumeChapterNumber}
        hasStarted={overallStats.hasStarted}
      />

      <main
        className={
          isParticipantLoggedIn
            ? 'space-y-8 pb-6'
            : 'flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-12 space-y-10'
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

        <BhagavadGitaProgress
          progress={progress}
          isAuthenticated={isAuthenticated}
          loading={loading}
          onOpenAuth={isAuthenticated ? undefined : () => openAuth('login')}
        />

        {bookmarkedTopicItems.length > 0 && (
          <section className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-royal-600">
              <Bookmark className="w-4 h-4 fill-current" />
              <span>Bookmarked Topics ({bookmarkedTopicItems.length})</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {bookmarkedTopicItems.map((topic) => (
                <Link
                  key={topic.id}
                  to={`/bhagavad-gita/chapter/${topic.chapterNumber}?topic=${topic.id}`}
                  className="rounded-xl bg-cream-50 hover:bg-amber-50/70 border border-cream-100 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs transition"
                >
                  <span className="font-bold text-navy-900 truncate">
                    Ch. {topic.chapterNumber}.{topic.verseRange} — {topic.title}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-saffron-600 shrink-0" />
                </Link>
              ))}
            </div>
          </section>
        )}

        <div className="space-y-10">
          {GITA_PARTS.map((part) => (
            <BhagavadGitaPart
              key={part.id}
              part={part}
              chapters={getChaptersByPart(part.number)}
              progress={progress}
            />
          ))}
        </div>

        {introLectures.length > 0 && (
          <section className="rounded-3xl bg-parchment border border-amber-200/80 p-5 sm:p-7 shadow-sm space-y-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-widest text-saffron-600">
                <Headphones className="w-3.5 h-3.5" />
                <span>Foundational Classes</span>
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-navy-900">
                Introductory Lectures by Srila Prabhupada
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                General and introductory Bhagavad-gītā lectures from the verified Vedabase archive.
              </p>
            </div>
            <div className="space-y-2.5">
              {introLectures.map((lecture) => (
                <LectureCard key={lecture.id} lecture={lecture} compact />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );

  if (isParticipantLoggedIn) {
    return <ParticipantShell>{bodyContent}</ParticipantShell>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-cream-50 text-navy-900 overflow-x-hidden">
      <Navbar onOpenAuth={openAuth} />
      {bodyContent}
      <Footer onOpenAuth={openAuth} />
      <AuthModal
        open={authOpen}
        initialMode={authMode}
        onClose={() => setAuthOpen(false)}
      />
    </div>
  );
}
