import { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, Gift } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthModal, type AuthModalMode } from '../components/AuthModal';
import { NashaMuktiSection } from '../components/NashaMuktiSection';
import { Reveal as OldReveal } from '../components/Reveal';
import { GitaWisdomCard } from '../components/sankalp/GitaWisdomCard';
import { SankalpCard } from '../components/sankalp/SankalpCard';
import About from '../components/landing/About';
import Events from '../components/landing/Events';
import LandingFooter from '../components/landing/Footer';
import Guests from '../components/landing/Guests';
import Hero from '../components/landing/Hero';
import LandingNavbar from '../components/landing/Navbar';
import Partners from '../components/landing/Partners';
import Prabhupada from '../components/landing/Prabhupada';
import Sankalps from '../components/landing/Sankalps';
// Sponsors section temporarily hidden until confirmed
// import Sponsors from '../components/landing/Sponsors';
import { useAuth } from '../context/AuthContext';
import { HOME_GITA_WISDOM, SANKALPS } from '../data/sankalps';
import { captureInviteFromUrl } from '../lib/invite';

export function HomePage({ defaultOpenRegister = false }: { defaultOpenRegister?: boolean } = {}) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [authOpen, setAuthOpen] = useState(defaultOpenRegister);
  const [authMode, setAuthMode] = useState<AuthModalMode>('register');

  useEffect(() => {
    captureInviteFromUrl();
  }, [location.search]);

  useEffect(() => {
    if (defaultOpenRegister && !user) {
      setAuthMode('register');
      setAuthOpen(true);
    }
  }, [defaultOpenRegister, user]);

  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.replace('#', '');
    const timer = setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
    return () => clearTimeout(timer);
  }, [location.hash]);

  const openModal = (mode: AuthModalMode) => {
    setAuthMode(mode);
    setAuthOpen(true);
  };

  const goToWorkspace = () => {
    if (!user) return openModal('login');
    if (user.role === 'ADMIN') navigate('/admin');
    else if (user.role === 'SEVA_VOLUNTEER') navigate('/seva');
    else navigate('/dashboard');
  };

  const userLabel =
    user?.role === 'ADMIN'
      ? 'Admin Console'
      : user?.role === 'SEVA_VOLUNTEER'
      ? 'Seva Workspace'
      : 'My Dashboard';

  return (
    <div className="min-h-screen overflow-x-clip bg-abhyuday-bg font-body text-base leading-[1.6] text-ink">
      <LandingNavbar
        onRegisterClick={() => openModal('register')}
        onLoginClick={() => openModal('login')}
        isLoggedIn={Boolean(user)}
        userLabel={userLabel}
        onDashboardClick={goToWorkspace}
      />

      <main id="top">
        <Hero
          onRegisterClick={() => openModal('register')}
          isLoggedIn={Boolean(user)}
          onDashboardClick={goToWorkspace}
        />
        <Partners />
        <About />

        {/* Restored Nasha Mukti Movement section */}
        <NashaMuktiSection
          isLoggedIn={Boolean(user)}
          onJoinMovement={() => (user ? goToWorkspace() : openModal('register'))}
        />

        <Prabhupada />

        {/* Restored Bhagavad Gita Wisdom & Matchless Gifts section */}
        <section id="bhagavad-gita-section" className="w-full py-12 sm:py-16">
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            <OldReveal>
              <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10 space-y-2.5">
                <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-saffron-600">
                  Bhagavad-gita 6.5 • Self-Mastery
                </p>
                <h2 className="text-2xl sm:text-4xl font-extrabold text-navy-900 tracking-tight">
                  Timeless Wisdom for Modern Youth
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  Transformation begins with the relationship you build with your own mind—accessible, practical wisdom for every young person seeking clarity.
                </p>
              </div>
            </OldReveal>

            <OldReveal delayMs={100}>
              <GitaWisdomCard
                eyebrow="Bhagavad Gita Wisdom"
                reference={HOME_GITA_WISDOM.reference}
                sanskritText={HOME_GITA_WISDOM.sanskritText}
                transliteration={HOME_GITA_WISDOM.transliteration}
                translation={HOME_GITA_WISDOM.translation}
                verseExplanation={HOME_GITA_WISDOM.verseExplanation}
                connectionLabel="Self-Mastery & Nasha Mukti"
                connectionText={HOME_GITA_WISDOM.connectionToSankalp}
              />
            </OldReveal>

            <OldReveal delayMs={140}>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
                <Link
                  to="/bhagavad-gita"
                  className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#0d1633]"
                >
                  <BookOpen className="w-4 h-4 text-sun" />
                  Explore Bhagavad Gita
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/matchless-gifts"
                  className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-white/80 px-6 py-3 text-sm font-bold text-ink shadow-sm transition hover:-translate-y-0.5 hover:bg-ink hover:text-white"
                >
                  <Gift className="w-4 h-4 text-abhyuday-orange" />
                  Explore Matchless Gifts
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </OldReveal>
          </div>
        </section>

        <Events />

        {/* New interactive 3D Sankalps carousel */}
        <Sankalps onTakeSankalp={() => (user ? navigate('/sankalps') : openModal('register'))} />

        {/* Restored Nine Sankalps clickable chapter grid */}
        <section id="nine-sankalps" className="w-full scroll-mt-[84px] pt-4 pb-16 sm:pb-24">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <OldReveal>
              <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12 space-y-2.5">
                <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-royal-600">
                  Everyday Action • Nine Sankalps
                </p>
                <h2 className="text-2xl sm:text-4xl font-extrabold text-navy-900 tracking-tight">
                  Explore Every Sankalp Chapter
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  Click any sankalp below to read its Sanskrit verse, reflection, and practical 30-day action steps.
                </p>
              </div>
            </OldReveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {SANKALPS.map((sankalp, idx) => (
                <OldReveal key={sankalp.id} delayMs={Math.min(idx * 40, 200)}>
                  <SankalpCard sankalp={sankalp} />
                </OldReveal>
              ))}
            </div>
          </div>
        </section>

        <Guests />
        {/* Sponsors section temporarily hidden until confirmed */}
        {/* <Sponsors /> */}
      </main>

      <LandingFooter />

      <AuthModal
        open={authOpen}
        initialMode={authMode}
        onClose={() => setAuthOpen(false)}
      />
    </div>
  );
}
