import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, HeartHandshake, Sparkles, Ticket, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getSankalpBySlug, type SankalpData } from '../../data/sankalps';
import { useAuth } from '../../context/AuthContext';
import { apiFetch } from '../../lib/api';
import type { EntryPass } from '../../types';

const PLEDGE_STORAGE_KEY = 'abhyudaya_pledged_sankalps_v1';

function getStoredPledges(): string[] {
  try {
    const raw = localStorage.getItem(PLEDGE_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

interface TakeSankalpSectionProps {
  sankalp: SankalpData;
  onRegisterClick: () => void;
}

export function TakeSankalpSection({
  sankalp,
  onRegisterClick,
}: TakeSankalpSectionProps) {
  const { user, pass, setSession } = useAuth();
  const isAuthenticatedParticipant = Boolean(user && pass);

  const [publicPledged, setPublicPledged] = useState(false);
  const [totalPublicCount, setTotalPublicCount] = useState(0);

  const [saving, setSaving] = useState(false);
  const [justConfirmed, setJustConfirmed] = useState(false);
  const [confirmSwitchOpen, setConfirmSwitchOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const list = getStoredPledges();
    setPublicPledged(list.includes(sankalp.id));
    setTotalPublicCount(list.length);
    setJustConfirmed(false);
    setError(null);
  }, [sankalp.id]);

  const currentActiveSankalp = pass?.selectedSankalpId
    ? getSankalpBySlug(pass.selectedSankalpId)
    : undefined;
  const isCurrentActive = pass?.selectedSankalpId === sankalp.id;

  const commitSankalpToBackend = async () => {
    if (!user) return;
    setSaving(true);
    setError(null);
    try {
      const res = await apiFetch<{ pass: EntryPass }>('/pass/sankalp', {
        method: 'PUT',
        body: JSON.stringify({ sankalpId: sankalp.id }),
      });
      setSession(user, res.pass);
      setJustConfirmed(true);
      setConfirmSwitchOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save your Sankalp.');
    } finally {
      setSaving(false);
    }
  };

  const handleAuthenticatedClick = () => {
    if (isCurrentActive) return;
    if (currentActiveSankalp) {
      setConfirmSwitchOpen(true);
      return;
    }
    commitSankalpToBackend();
  };

  const handlePublicPrototypePledge = () => {
    const list = getStoredPledges();
    const next = list.includes(sankalp.id) ? list : [...list, sankalp.id];
    try {
      localStorage.setItem(PLEDGE_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    setPublicPledged(true);
    setTotalPublicCount(next.length);
  };

  return (
    <>
      <section
        id="take-sankalp"
        className="rounded-3xl bg-abhyudaya-hero text-white p-7 sm:p-10 shadow-2xl relative overflow-hidden"
      >
        <div className="max-w-2xl mx-auto text-center space-y-5 relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-bold text-amber-300 uppercase tracking-wider">
            <HeartHandshake className="w-3.5 h-3.5" />
            Personal Sankalp Commitment
          </div>

          <h2 className="text-2xl sm:text-4xl font-extrabold leading-tight">
            {justConfirmed
              ? 'Your Sankalp Begins Today!'
              : 'Your Transformation Begins With One Decision.'}
          </h2>
          <p className="text-sm sm:text-base text-slate-200">
            {justConfirmed
              ? 'One meaningful commitment can create a lasting impact.'
              : "Don't just read about change. Become the change."}
          </p>

          <div className="rounded-2xl bg-white/10 border border-white/15 p-5 text-sm sm:text-base font-semibold text-amber-100">
            &ldquo;I pledge to practise <strong>{sankalp.englishTitle}</strong>:{' '}
            {sankalp.commitment}&rdquo;
          </div>

          {error && (
            <div className="rounded-xl bg-red-500/20 border border-red-300/40 px-4 py-2.5 text-xs font-bold text-red-100">
              {error}
            </div>
          )}

          {/* AUTHENTICATED PARTICIPANT FLOW */}
          {isAuthenticatedParticipant ? (
            justConfirmed || isCurrentActive ? (
              <div className="space-y-4 pt-2 animate-fade-up">
                <div className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 font-extrabold text-sm">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  {justConfirmed
                    ? 'Your Sankalp Begins Today!'
                    : 'Currently Your Active Sankalp'}
                </div>
                <div>
                  <Link
                    to="/dashboard"
                    className="px-7 py-3.5 rounded-2xl bg-white text-navy-900 font-extrabold text-sm shadow-lg hover:bg-amber-50 transition inline-flex items-center gap-2"
                  >
                    Go to My Dashboard
                    <ArrowRight className="w-4 h-4 text-saffron-500" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="pt-2 space-y-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleAuthenticatedClick}
                  className="px-8 py-4 rounded-2xl font-extrabold text-base text-white bg-abhyudaya-cta shadow-xl shadow-orange-600/30 hover:scale-[1.02] disabled:opacity-50 transition inline-flex items-center gap-2"
                >
                  <Sparkles className="w-5 h-5" />
                  {saving
                    ? 'Saving Your Sankalp...'
                    : currentActiveSankalp
                    ? 'Switch to This Sankalp'
                    : 'Choose This Sankalp'}
                </button>
                {currentActiveSankalp && (
                  <p className="text-xs text-slate-300">
                    Currently active: <strong>{currentActiveSankalp.englishTitle}</strong>
                  </p>
                )}
              </div>
            )
          ) : (
            /* PUBLIC / GUEST VISITOR PROTOTYPE FLOW */
            !publicPledged ? (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handlePublicPrototypePledge}
                  className="px-8 py-4 rounded-2xl font-extrabold text-base text-white bg-abhyudaya-cta shadow-xl shadow-orange-600/30 hover:scale-[1.02] transition inline-flex items-center gap-2"
                >
                  <Sparkles className="w-5 h-5" />
                  Take This Sankalp
                </button>
              </div>
            ) : (
              <div className="space-y-4 pt-2 animate-fade-up">
                <div className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 font-extrabold text-sm">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  Sankalp Taken! ({totalPublicCount} of 9 Sankalps pledged)
                </div>
                <div>
                  <button
                    type="button"
                    onClick={onRegisterClick}
                    className="px-6 py-3 rounded-xl bg-white text-navy-900 font-extrabold text-xs sm:text-sm shadow hover:bg-amber-50 transition inline-flex items-center gap-2"
                  >
                    <Ticket className="w-4 h-4 text-saffron-500" />
                    Register &amp; Save This Sankalp to Your Profile
                  </button>
                </div>
              </div>
            )
          )}
        </div>
      </section>

      {/* Confirmation Dialog before replacing existing active Sankalp */}
      {confirmSwitchOpen && currentActiveSankalp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/70 backdrop-blur-sm p-4">
          <div className="max-w-md w-full rounded-2xl bg-white shadow-2xl overflow-hidden text-navy-900">
            <div className="bg-navy-900 text-white px-5 py-4 flex items-center justify-between">
              <h3 className="font-extrabold text-sm">Replace Active Sankalp?</h3>
              <button type="button" onClick={() => setConfirmSwitchOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-sm text-slate-600 leading-relaxed">
                You are currently committed to{' '}
                <strong className="text-navy-900">
                  {currentActiveSankalp.number}. {currentActiveSankalp.englishTitle}
                </strong>
                . Switching to{' '}
                <strong className="text-saffron-600">
                  {sankalp.number}. {sankalp.englishTitle}
                </strong>{' '}
                will replace your currently active Sankalp.
              </p>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setConfirmSwitchOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={commitSankalpToBackend}
                  className="flex-1 py-2.5 rounded-xl bg-abhyudaya-cta text-white text-xs font-extrabold shadow"
                >
                  {saving ? 'Updating...' : 'Confirm & Switch'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
