import { useEffect } from 'react';
import { ArrowRight, CheckCircle2, Gift, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getPublishedCourses } from '../data/matchlessGifts';
import { NASHA_MUKTI_DATA } from '../data/nashaMukti';
import { SANKALPS, getSankalpBySlug } from '../data/sankalps';
import { CourseCard } from '../components/matchless-gifts/CourseCard';
import { DashboardGitaCard } from '../components/bhagavad-gita/DashboardGitaCard';
import { ParticipantShell } from '../components/participant/ParticipantShell';
import { DailyWisdomCard } from '../components/participant/DailyWisdomCard';
import { SankalpIcon } from '../components/sankalp/SankalpIcon';

export function DashboardPage() {
  const navigate = useNavigate();
  const { user, pass, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      navigate('/');
    } else if (!loading && user && user.role === 'ADMIN') {
      navigate('/admin');
    } else if (!loading && user && user.role === 'SEVA_VOLUNTEER') {
      navigate('/seva');
    }
  }, [loading, user, navigate]);

  if (loading || !user || !pass) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream-50 font-bold text-navy-900">
        Loading your Abhyudaya space...
      </div>
    );
  }

  const activeSankalp = pass.selectedSankalpId
    ? getSankalpBySlug(pass.selectedSankalpId)
    : undefined;
  const matchlessCourses = getPublishedCourses();

  const commitmentTimestamp = pass.nashaMuktiPledgeAcceptedAt || pass.createdAt;
  const formattedCommitDate = commitmentTimestamp
    ? new Date(commitmentTimestamp).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : null;

  return (
    <ParticipantShell>
      <div className="space-y-6 animate-fade-up">
        {/* Welcome Header */}
        <section className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900">
            Welcome back, {user.fullName.split(' ')[0]}!
          </h1>
          <p className="text-sm text-slate-600 font-medium">
            Your journey towards a better tomorrow continues.
          </p>
        </section>

        {/* SECTION 1 — NASHA MUKTI SANKALPA (Primary Featured Sankalpa + Active Commitment) */}
        <div className="space-y-6">
          <section
            className="rounded-3xl text-white p-6 sm:p-8 shadow-xl relative overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, #0B193D 0%, #1B3678 52%, #E0531A 100%)',
            }}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <span className="inline-block px-3 py-1 rounded-full bg-white/20 text-[11px] font-extrabold uppercase tracking-widest text-amber-200">
                  Primary Sankalpa • Central Movement
                </span>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight pt-1 uppercase">
                  Nasha Mukti Sankalpa
                </h2>
                <p className="font-devanagari text-sm sm:text-base font-semibold text-amber-100">
                  नशा मुक्ति संकल्प — स्वच्छ मन, सशक्त जीवन
                </p>
              </div>
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shrink-0">
                <ShieldCheck className="w-7 h-7 sm:w-8 sm:h-8 text-amber-300" />
              </div>
            </div>

            <p className="text-sm sm:text-base text-white/95 mt-4 leading-relaxed max-w-2xl">
              &ldquo;{NASHA_MUKTI_DATA.transformationStatement}&rdquo;{' '}
              {NASHA_MUKTI_DATA.supportingStatement}
            </p>

            <div className="mt-4 rounded-2xl bg-navy-950/35 border border-white/20 p-4 text-xs sm:text-sm space-y-1">
              <div className="font-extrabold uppercase tracking-wider text-amber-200 text-[11px]">
                Core Pledge
              </div>
              <div className="font-semibold text-white">
                {NASHA_MUKTI_DATA.sankalp.pledgeText}
              </div>
              {formattedCommitDate && (
                <div className="text-[11px] text-white/80 pt-1">
                  {pass.nashaMuktiPledgeAccepted
                    ? `Pledge affirmed on ${formattedCommitDate}`
                    : `Movement member since ${formattedCommitDate}`}
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 mt-5">
              <Link
                to="/sankalps/nasha-mukti"
                className="px-6 py-3.5 rounded-xl bg-white text-navy-900 font-extrabold text-xs sm:text-sm shadow hover:bg-amber-50 transition inline-flex items-center justify-center gap-2"
              >
                Explore Sankalpa
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </section>

          {/* Active Commitment — Nasha Mukti Journey */}
          <section className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-7 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-widest text-saffron-600">
                  Active Commitment
                </p>
                <h2 className="text-xl font-extrabold text-navy-900">
                  My Journey of Transformation
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {pass.nashaMuktiPledgeAccepted ? 'Status: Active • Affirmed' : 'Status: Active'}
              </span>
            </div>

            <div className="text-xs text-slate-500 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
              <div className="flex flex-wrap gap-x-4 gap-y-1">
                <span>
                  <strong>Sankalp:</strong> Nasha Mukti Sankalpa
                </span>
                {formattedCommitDate && (
                  <span>
                    <strong>Started:</strong> {formattedCommitDate}
                  </span>
                )}
              </div>
              {!pass.nashaMuktiPledgeAccepted && (
                <Link
                  to="/sankalps/nasha-mukti#nasha-mukti-pledge"
                  className="font-bold text-saffron-600 hover:underline inline-flex items-center gap-1"
                >
                  Affirm Personal Pledge <ArrowRight className="w-3 h-3" />
                </Link>
              )}
            </div>

            <div className="grid sm:grid-cols-2 gap-2.5 pt-1">
              {NASHA_MUKTI_DATA.sankalp.practicalSteps.map((step, idx) => (
                <div
                  key={step}
                  className="rounded-2xl bg-cream-50 border border-cream-100 p-3.5 flex items-start gap-3"
                >
                  <span className="w-6 h-6 rounded-lg bg-navy-900 text-white text-[11px] font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="text-xs sm:text-sm font-semibold text-navy-900 leading-snug">
                    {step}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* SECTION 2 — EXPLORE OTHER SANKALPA */}
        <section className="space-y-4 pt-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-navy-900">
              Explore Other Sankalpa
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Explore other ways to create a positive impact.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {SANKALPS.map((item) => {
              const isMine = item.id === activeSankalp?.id;
              return (
                <Link
                  key={item.id}
                  to={`/sankalps/${item.slug}`}
                  className={`rounded-2xl p-4 border transition flex items-start gap-3.5 ${
                    isMine
                      ? 'bg-orange-50/80 border-saffron-500 ring-2 ring-saffron-500/20'
                      : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-md'
                  }`}
                >
                  <div
                    className="w-10 h-10 rounded-xl text-white flex items-center justify-center shrink-0"
                    style={{
                      background: `linear-gradient(135deg, ${item.accentFrom}, ${item.accentTo})`,
                    }}
                  >
                    <SankalpIcon iconKey={item.icon} className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-extrabold text-slate-400">
                        {item.number}
                      </span>
                      {isMine && (
                        <span className="px-2 py-0.5 rounded-full bg-saffron-500 text-white text-[10px] font-extrabold">
                          My Sankalp
                        </span>
                      )}
                    </div>
                    <h3 className="font-extrabold text-sm text-navy-900 truncate">
                      {item.englishTitle}
                    </h3>
                    <p className="font-devanagari text-[11px] text-slate-500">
                      {item.hindiTitle}
                    </p>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                      {item.shortDescription}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* SECTION 3 — MATCHLESS GIFTS */}
        <section className="space-y-4 pt-2">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-widest text-saffron-600 mb-0.5">
                <Gift className="w-3.5 h-3.5" />
                Curated Spiritual Wisdom
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-navy-900">
                Matchless Gifts
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Explore curated teachings from Srila Prabhupada for modern youth challenges.
              </p>
            </div>
            <Link
              to="/matchless-gifts"
              className="text-xs font-extrabold text-royal-600 hover:text-saffron-600 inline-flex items-center gap-1 transition"
            >
              <span>View All Offerings</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {matchlessCourses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        </section>

        {/* SECTION 4 — TODAY'S WISDOM */}
        <DailyWisdomCard />

        {/* SECTION 5 — BHAGAVAD GITA JOURNEY */}
        <DashboardGitaCard />
      </div>
    </ParticipantShell>
  );
}
