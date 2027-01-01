import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Compass,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { NASHA_MUKTI_DATA } from '../../data/nashaMukti';
import { apiFetch } from '../../lib/api';
import type { EntryPass } from '../../types';
import { GitaWisdomCard } from './GitaWisdomCard';
import { SankalpActionSteps } from './SankalpActionSteps';

interface NashaMuktiDetailViewProps {
  embedded?: boolean;
  onJoinMovement: () => void;
}

export function NashaMuktiDetailView({
  embedded = false,
  onJoinMovement,
}: NashaMuktiDetailViewProps) {
  const { user, pass, setSession } = useAuth();
  const isLoggedInParticipant = Boolean(user && pass);
  const pledgeAccepted = Boolean(pass?.nashaMuktiPledgeAccepted);

  const [savingPledge, setSavingPledge] = useState(false);
  const [pledgeError, setPledgeError] = useState<string | null>(null);
  const [pledgeJustAffirmed, setPledgeJustAffirmed] = useState(false);

  const handleAffirmPledge = async () => {
    if (!user || pledgeAccepted || savingPledge) return;
    setSavingPledge(true);
    setPledgeError(null);
    try {
      const res = await apiFetch<{ pass: EntryPass }>('/pass/nasha-mukti-pledge', {
        method: 'PUT',
      });
      setSession(user, res.pass);
      setPledgeJustAffirmed(true);
    } catch (err) {
      setPledgeError(
        err instanceof Error ? err.message : 'Unable to save pledge right now.'
      );
    } finally {
      setSavingPledge(false);
    }
  };

  return (
    <div className={embedded ? 'space-y-12' : ''}>
      {/* Flagship Nasha Mukti Sankalp Hero */}
      <section
        className={`relative overflow-hidden ${
          embedded
            ? 'rounded-3xl bg-abhyuday-card border border-abhyuday-rule/60 shadow-sm'
            : 'bg-abhyuday-bg border-b border-abhyuday-rule/50'
        }`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 82% 28%, rgba(246, 168, 28, 0.22) 0%, rgba(238, 122, 31, 0.1) 34%, transparent 65%)',
          }}
        />

        <div className="max-w-5xl mx-auto px-5 sm:px-8 py-12 sm:py-16 relative z-10 space-y-6">
          <Link
            to={embedded ? '/dashboard' : '/'}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-abhyuday-soft hover:text-ink transition"
          >
            <ArrowLeft className="w-4 h-4" />
            {embedded ? 'Back to My Dashboard' : 'Back to Home'}
          </Link>

          <div className="space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sun/25 border border-sun/40 text-[11px] font-bold uppercase tracking-[0.14em] text-ink">
              <Sparkles className="w-3.5 h-3.5 text-abhyuday-orange" />
              <span>Central Mission • Nasha Mukti Sankalp</span>
            </div>

            <h1 className="font-head text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-[-0.025em] leading-[1.05] text-ink">
              YOU WERE MADE{' '}
              <span className="font-script font-normal text-[1.12em] text-abhyuday-orange block sm:inline">
                for more.
              </span>
            </h1>

            <p className="font-head text-xl sm:text-2xl font-bold text-rust">
              {NASHA_MUKTI_DATA.supportingHeadline}
            </p>

            <p className="text-sm sm:text-base text-abhyuday-soft leading-relaxed max-w-2xl font-medium">
              {NASHA_MUKTI_DATA.transformationStatement} {NASHA_MUKTI_DATA.supportingStatement}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            {isLoggedInParticipant ? (
              pledgeAccepted ? (
                <div className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-900 font-bold text-sm">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                  <span>Nasha Mukti Movement Member • Personal Pledge Affirmed</span>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={savingPledge}
                  onClick={handleAffirmPledge}
                  className="min-h-[48px] px-7 py-3.5 rounded-full bg-ink text-white font-semibold text-sm shadow-[0_10px_20px_-8px_rgba(21,35,79,0.5)] hover:-translate-y-0.5 hover:bg-[#0d1633] transition inline-flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <HeartHandshake className="w-5 h-5 text-sun" />
                  {savingPledge ? 'Saving Pledge...' : 'Affirm Nasha Mukti Pledge'}
                </button>
              )
            ) : (
              <button
                type="button"
                onClick={onJoinMovement}
                className="min-h-[48px] px-7 py-3.5 rounded-full bg-ink text-white font-semibold text-sm shadow-[0_10px_20px_-8px_rgba(21,35,79,0.5)] hover:-translate-y-0.5 hover:bg-[#0d1633] transition inline-flex items-center justify-center gap-2"
              >
                <span>{NASHA_MUKTI_DATA.joinCta}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            <a
              href="#nasha-mukti-pledge"
              className="min-h-[48px] px-6 py-3.5 rounded-2xl bg-white/10 border border-white/25 hover:bg-white/15 text-white font-bold text-sm transition inline-flex items-center justify-center gap-2"
            >
              <Compass className="w-4 h-4 text-amber-300" />
              Read the Sankalp &amp; Wisdom
            </a>
          </div>
        </div>
      </section>

      <div
        className={
          embedded
            ? 'space-y-12 w-full'
            : 'max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-16 w-full'
        }
      >
        {/* 1. THE REALITY */}
        <section className="space-y-6">
          <div className="space-y-2 max-w-3xl">
            <p className="text-xs font-extrabold uppercase tracking-widest text-saffron-600">
              01 • The Reality
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900">
              {NASHA_MUKTI_DATA.reality.heading}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {NASHA_MUKTI_DATA.reality.intro}
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {NASHA_MUKTI_DATA.reality.impacts.map((impact) => (
              <div
                key={impact.area}
                className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-2"
              >
                <h3 className="font-extrabold text-base text-navy-900">{impact.area}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{impact.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 2. THE REALISATION */}
        <section className="space-y-5">
          <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-9 shadow-sm space-y-4">
            <p className="text-xs font-extrabold uppercase tracking-widest text-royal-600">
              02 • The Realisation
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900">
              {NASHA_MUKTI_DATA.realisation.heading}
            </h2>
            <div className="space-y-3 text-sm sm:text-base text-slate-700 leading-relaxed">
              {NASHA_MUKTI_DATA.realisation.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>

            <div className="rounded-2xl bg-blue-50 border border-blue-200 p-4 sm:p-5 flex items-start gap-3 text-xs sm:text-sm text-navy-900 mt-2">
              <AlertCircle className="w-5 h-5 text-royal-600 shrink-0 mt-0.5" />
              <p className="leading-relaxed font-medium">
                {NASHA_MUKTI_DATA.realisation.compassionNote}
              </p>
            </div>
          </div>
        </section>

        {/* 3. THE WISDOM (Verified Bhagavad-gita Teachings) */}
        <section className="space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-1.5">
            <p className="text-xs font-extrabold uppercase tracking-widest text-royal-600">
              03 • The Wisdom
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900">
              Bhagavad Gita Wisdom on Freedom from Craving
            </h2>
          </div>

          <GitaWisdomCard
            eyebrow="The Higher Taste Principle"
            reference={NASHA_MUKTI_DATA.wisdom.primaryVerse.reference}
            sanskritText={NASHA_MUKTI_DATA.wisdom.primaryVerse.sanskritText}
            transliteration={NASHA_MUKTI_DATA.wisdom.primaryVerse.transliteration}
            translation={NASHA_MUKTI_DATA.wisdom.primaryVerse.translation}
            verseExplanation={NASHA_MUKTI_DATA.wisdom.primaryVerse.verseExplanation}
            connectionLabel="How This Guides Nasha Mukti"
            connectionText={NASHA_MUKTI_DATA.wisdom.primaryVerse.connectionToMission}
          />

          <div className="grid sm:grid-cols-3 gap-4">
            {NASHA_MUKTI_DATA.wisdom.supportingVerses.map((v) => (
              <a
                key={v.reference}
                href={v.vedabaseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm hover:border-saffron-400 hover:shadow-md transition flex flex-col justify-between space-y-3"
              >
                <div className="space-y-1.5">
                  <div className="text-xs font-extrabold text-saffron-600">
                    {v.reference}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {v.summary}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-royal-600">
                  Read on Vedabase
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </a>
            ))}
          </div>
        </section>

        {/* 4. THE SANKALP (Practical Steps + Explicit Pledge) */}
        <section id="nasha-mukti-pledge" className="space-y-8">
          <div className="space-y-1.5">
            <p className="text-xs font-extrabold uppercase tracking-widest text-saffron-600">
              04 • The Sankalp
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900">
              {NASHA_MUKTI_DATA.sankalp.heading}
            </h2>
          </div>

          <SankalpActionSteps
            steps={NASHA_MUKTI_DATA.sankalp.practicalSteps}
            accentFrom="#F7A61C"
            accentTo="#1D6AE5"
          />

          {/* 5. JOIN THE MOVEMENT & EXPLICIT PLEDGE BOX */}
          <div className="rounded-3xl bg-abhyudaya-hero text-white p-6 sm:p-10 shadow-2xl space-y-6 text-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-bold text-amber-300 uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              05 • Join the Movement
            </div>

            <h3 className="text-2xl sm:text-4xl font-extrabold leading-tight">
              {pledgeAccepted || pledgeJustAffirmed
                ? 'You Are Standing for Clarity & Freedom.'
                : 'Choose Freedom Over Addiction.'}
            </h3>

            <div className="rounded-2xl bg-white/10 border border-white/15 p-5 max-w-2xl mx-auto text-sm sm:text-base font-semibold text-amber-100 leading-relaxed">
              &ldquo;{NASHA_MUKTI_DATA.sankalp.pledgeText}&rdquo;
            </div>

            <p className="text-xs text-slate-300 max-w-xl mx-auto">
              {NASHA_MUKTI_DATA.sankalp.supportNote}
            </p>

            {pledgeError && (
              <div className="text-xs text-red-200 bg-red-500/20 border border-red-400/40 rounded-xl p-3 max-w-md mx-auto">
                {pledgeError}
              </div>
            )}

            <div className="flex flex-col sm:flex-row justify-center gap-3 pt-1">
              {isLoggedInParticipant ? (
                pledgeAccepted ? (
                  <Link
                    to="/dashboard"
                    className="min-h-[48px] px-7 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow inline-flex items-center justify-center gap-2 transition"
                  >
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Personal Pledge Affirmed • Go to Dashboard</span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled={savingPledge}
                    onClick={handleAffirmPledge}
                    className="min-h-[48px] px-7 py-3.5 rounded-2xl bg-abhyudaya-cta text-white font-extrabold text-sm shadow-xl hover:opacity-95 transition inline-flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    <HeartHandshake className="w-5 h-5" />
                    <span>
                      {savingPledge ? 'Saving...' : 'Explicitly Affirm Personal Pledge'}
                    </span>
                  </button>
                )
              ) : (
                <button
                  type="button"
                  onClick={onJoinMovement}
                  className="min-h-[48px] px-8 py-3.5 rounded-2xl bg-abhyudaya-cta text-white font-extrabold text-sm sm:text-base shadow-xl shadow-orange-600/30 hover:opacity-95 transition inline-flex items-center justify-center gap-2"
                >
                  <span>{NASHA_MUKTI_DATA.joinCta}</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              )}

              <Link
                to="/#nine-sankalps"
                className="min-h-[48px] px-6 py-3.5 rounded-2xl bg-white/10 border border-white/25 hover:bg-white/15 text-white font-bold text-sm transition inline-flex items-center justify-center gap-2"
              >
                Explore the Nine Sankalps
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
