import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, HelpCircle, Lightbulb, Sparkles, Target } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { getSankalpBySlug } from '../data/sankalps';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { ParticipantShell } from '../components/participant/ParticipantShell';
import { useAuth } from '../context/AuthContext';
import { AuthModal, type AuthModalMode } from '../components/AuthModal';
import { SankalpHero } from '../components/sankalp/SankalpHero';
import { GitaWisdomCard } from '../components/sankalp/GitaWisdomCard';
import { SankalpActionSteps } from '../components/sankalp/SankalpActionSteps';
import { TakeSankalpSection } from '../components/sankalp/TakeSankalpSection';
import { RelatedSankalps } from '../components/sankalp/RelatedSankalps';
import { NashaMuktiDetailView } from '../components/sankalp/NashaMuktiDetailView';

export function SankalpDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { user, pass } = useAuth();
  const isNashaMukti = slug === 'nasha-mukti';
  const sankalp = !isNashaMukti && slug ? getSankalpBySlug(slug) : undefined;
  const isParticipantLoggedIn = Boolean(user && user.role === 'DEVOTEE' && pass);

  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthModalMode>('register');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  const openAuth = (mode: AuthModalMode) => {
    setAuthMode(mode);
    setAuthOpen(true);
  };

  if (isNashaMukti) {
    const view = (
      <NashaMuktiDetailView
        embedded={isParticipantLoggedIn}
        onJoinMovement={() => openAuth('register')}
      />
    );
    if (isParticipantLoggedIn) {
      return <ParticipantShell>{view}</ParticipantShell>;
    }
    return (
      <div className="min-h-screen flex flex-col bg-cream-50 text-navy-900">
        <Navbar onOpenAuth={openAuth} />
        {view}
        <Footer onOpenAuth={openAuth} />
        <AuthModal
          open={authOpen}
          initialMode={authMode}
          onClose={() => setAuthOpen(false)}
        />
      </div>
    );
  }

  if (!sankalp) {
    return (
      <div className="min-h-screen flex flex-col bg-cream-50">
        <Navbar onOpenAuth={openAuth} />
        <main className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-4">
          <h1 className="text-2xl font-extrabold text-navy-900">Sankalp Not Found</h1>
          <p className="text-sm text-slate-600">
            Explore all nine Sankalps of Abhyudaya 2027 on our Home Page.
          </p>
          <Link
            to="/#nine-sankalps"
            className="px-6 py-3 rounded-xl font-bold text-white bg-abhyudaya-cta shadow"
          >
            View All Nine Sankalps →
          </Link>
        </main>
        <Footer onOpenAuth={openAuth} />
      </div>
    );
  }

  const bodyContent = (
    <div className={isParticipantLoggedIn ? 'space-y-10' : ''}>
      {/* A. Sankalp Hero */}
      <SankalpHero
        sankalp={sankalp}
        embedded={isParticipantLoggedIn}
        onTakeSankalpClick={() => {
          document.getElementById('take-sankalp')?.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      <div
        className={
          isParticipantLoggedIn
            ? 'space-y-12 w-full'
            : 'max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-16 w-full'
        }
      >
        {/* B. Understand the Sankalp */}
        <section className="space-y-6">
          <div className="space-y-1.5">
            <p className="text-xs font-extrabold uppercase tracking-widest text-saffron-600">
              Understand the Sankalp
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900">
              What Does &ldquo;{sankalp.englishTitle}&rdquo; Mean for You?
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {[
              {
                icon: Lightbulb,
                label: 'What It Means',
                text: sankalp.understand.meaning,
                tone: 'bg-amber-50 text-amber-700',
              },
              {
                icon: HelpCircle,
                label: 'The Problem We Address',
                text: sankalp.understand.problem,
                tone: 'bg-orange-50 text-saffron-600',
              },
              {
                icon: Target,
                label: 'How Youth Can Contribute',
                text: sankalp.understand.youthRole,
                tone: 'bg-blue-50 text-royal-600',
              },
              {
                icon: Sparkles,
                label: 'The Difference It Makes',
                text: sankalp.understand.impact,
                tone: 'bg-indigo-50 text-indigo-700',
              },
            ].map((block) => (
              <div
                key={block.label}
                className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-2.5"
              >
                <div className="flex items-center gap-2.5">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${block.tone}`}>
                    <block.icon className="w-4 h-4" />
                  </div>
                  <h3 className="font-extrabold text-sm text-navy-900">{block.label}</h3>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">{block.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* C. Bhagavad Gita Connection */}
        <section className="space-y-5">
          <div className="text-center max-w-2xl mx-auto space-y-1.5">
            <p className="text-xs font-extrabold uppercase tracking-widest text-royal-600">
              Spiritual Foundation
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900">
              The Bhagavad Gita Connection
            </h2>
          </div>

          <GitaWisdomCard
            eyebrow="Bhagavad Gita Wisdom"
            reference={sankalp.gitaVerse.reference}
            sanskritText={sankalp.gitaVerse.sanskritText}
            transliteration={sankalp.gitaVerse.transliteration}
            translation={sankalp.gitaVerse.translation}
            verseExplanation={sankalp.gitaVerse.verseExplanation}
            connectionLabel={`How This Connects to ${sankalp.englishTitle}`}
            connectionText={sankalp.gitaVerse.connectionToSankalp}
          />
        </section>

        {/* D. Why Does This Sankalp Matter? */}
        <section className="space-y-6">
          <div className="space-y-1.5">
            <p className="text-xs font-extrabold uppercase tracking-widest text-saffron-600">
              Real Youth Life
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900">
              Why Does This Sankalp Matter?
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-red-50/70 border border-red-200/80 p-6 space-y-2">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-red-100 text-red-800 text-[11px] font-extrabold uppercase">
                Without Mindfulness (Before)
              </span>
              <p className="text-sm text-slate-700 leading-relaxed">
                {sankalp.whyItMatters.beforeScenario}
              </p>
            </div>

            <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200/80 p-6 space-y-2">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-extrabold uppercase">
                With Your Sankalp (After)
              </span>
              <p className="text-sm text-slate-700 leading-relaxed">
                {sankalp.whyItMatters.afterScenario}
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-3">
            <h3 className="text-sm font-extrabold text-navy-900">
              Everyday Moments Where This Comes Alive
            </h3>
            <ul className="space-y-2">
              {sankalp.whyItMatters.everydayExamples.map((ex) => (
                <li key={ex} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-saffron-500 shrink-0 mt-0.5" />
                  <span>{ex}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* E. How Can You Practise This Sankalp? */}
        <SankalpActionSteps
          steps={sankalp.practicalSteps}
          accentFrom={sankalp.accentFrom}
          accentTo={sankalp.accentTo}
        />

        {/* F. Take Your Sankalp */}
        <TakeSankalpSection
          sankalp={sankalp}
          onRegisterClick={() => openAuth('register')}
        />

        {/* G. Related Sankalps & Chapter Nav */}
        <RelatedSankalps current={sankalp} />

        {/* Subtle Home CTA */}
        <div className="text-center pt-2">
          <Link
            to={isParticipantLoggedIn ? '/dashboard' : '/'}
            className="inline-flex items-center gap-1.5 text-xs font-extrabold text-royal-600 hover:underline"
          >
            {isParticipantLoggedIn ? 'Back to My Dashboard' : 'Back to Abhyudaya 2027 Home'}{' '}
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );

  if (isParticipantLoggedIn) {
    return <ParticipantShell>{bodyContent}</ParticipantShell>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-cream-50 text-navy-900">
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
