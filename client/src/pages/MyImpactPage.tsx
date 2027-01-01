import { useCallback, useEffect, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  RefreshCw,
  Search,
  Share2,
  Users,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import QRCode from 'qrcode';
import { apiFetch } from '../lib/api';
import { downloadInviteQrPng, shareInviteQrOrLink } from '../lib/passExport';
import { useAuth } from '../context/AuthContext';
import { ParticipantShell } from '../components/participant/ParticipantShell';
import type { MyReferralsResponse } from '../types';

export function MyImpactPage() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();

  const [data, setData] = useState<MyReferralsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'REGISTERED' | 'CHECKED_IN'>('ALL');
  const [page, setPage] = useState(1);

  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/');
    } else if (!authLoading && user && user.role === 'ADMIN') {
      navigate('/admin');
    } else if (!authLoading && user && user.role === 'SEVA_VOLUNTEER') {
      navigate('/seva');
    }
  }, [authLoading, user, navigate]);

  const loadReferrals = useCallback(
    async (targetPage = page, q = searchQuery, status = statusFilter) => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({
          page: String(targetPage),
          limit: '20',
          status,
        });
        if (q.trim()) params.set('q', q.trim());

        const res = await apiFetch<MyReferralsResponse>(`/pass/my-referrals?${params.toString()}`);
        setData(res);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load your referrals.');
      } finally {
        setLoading(false);
      }
    },
    [page, searchQuery, statusFilter]
  );

  useEffect(() => {
    if (!user || user.role !== 'DEVOTEE') return;
    loadReferrals(page, searchQuery, statusFilter);
  }, [user, page, searchQuery, statusFilter, loadReferrals]);

  const code = data?.referralCode || user?.referralCode || null;
  const referralPath = data?.referralPath || (code ? `/register?ref=${code}` : null);
  const inviteUrl =
    referralPath && typeof window !== 'undefined'
      ? `${window.location.origin}${referralPath}`
      : '';

  useEffect(() => {
    if (!inviteUrl) return;
    let active = true;
    QRCode.toDataURL(inviteUrl, {
      width: 320,
      margin: 1,
      color: { dark: '#132347', light: '#FFFFFF' },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [inviteUrl]);

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream-50 font-bold text-navy-900">
        Loading My Impact...
      </div>
    );
  }

  const handleCopy = async () => {
    if (!inviteUrl) return;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleWhatsApp = () => {
    if (!inviteUrl) return;
    const msg = `Hare Krishna! You're invited to Abhyudaya 2027 (Sat, 6 Feb 2027 • 3:00 PM onwards, CIDCO Ground, Kharghar — Free Entry). Register with my invite link: ${inviteUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  };

  const handleShareQr = async () => {
    if (!code || !inviteUrl) return;
    const result = await shareInviteQrOrLink(code, inviteUrl, 'Invite Code');
    if (result === 'DOWNLOADED_AND_OPENED') {
      setShareFeedback('QR image downloaded — attach it in WhatsApp to share!');
      setTimeout(() => setShareFeedback(null), 5000);
    }
  };

  const referrals = data?.referrals || [];
  const summary = data?.summary || { totalReferred: 0, checkedInCount: 0 };
  const pagination = data?.pagination || { page: 1, limit: 20, total: 0, totalPages: 1 };

  return (
    <ParticipantShell>
      <div className="space-y-6 animate-fade-up">
        {/* A. Referral Summary Banner */}
        <section className="rounded-3xl bg-white border border-slate-200 shadow-sm overflow-hidden">
          <div className="bg-abhyudaya-ribbon p-6 sm:p-8 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-navy-950/30 border border-white/20 text-[11px] font-extrabold uppercase tracking-wider">
                <Users className="w-3.5 h-3.5 text-amber-200" />
                My Impact
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                {summary.totalReferred}{' '}
                {summary.totalReferred === 1 ? 'Person Invited' : 'People Invited'}
              </h1>
              <p className="text-xs sm:text-sm text-white/95 max-w-xl">
                Your invitation can bring someone closer to a life of purpose.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-center">
              {code && (
                <div className="px-4 py-2.5 rounded-2xl bg-navy-950/35 border border-white/25 text-xs font-extrabold tracking-wider">
                  Code: {code}
                </div>
              )}
              <button
                type="button"
                onClick={() => loadReferrals(page, searchQuery, statusFilter)}
                disabled={loading}
                className="min-h-[40px] px-3.5 py-2 rounded-2xl bg-white/20 hover:bg-white/30 border border-white/25 text-xs font-bold inline-flex items-center gap-1.5 transition"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
          </div>

          {/* B. Referral Link & QR Code */}
          <div className="p-5 sm:p-7 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-4 flex flex-col items-center">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt="Your Abhyudaya Referral QR Code"
                  className="w-44 h-44 rounded-2xl border border-slate-200 p-2 bg-white shadow-sm"
                />
              ) : (
                <div className="w-44 h-44 rounded-2xl bg-cream-50 border border-dashed border-slate-300 flex items-center justify-center text-xs text-slate-400">
                  Generating QR...
                </div>
              )}
              <p className="text-[11px] text-slate-500 font-medium mt-2 text-center">
                Friends can scan this QR to register directly
              </p>
            </div>

            <div className="md:col-span-8 space-y-4">
              {inviteUrl && (
                <div className="space-y-1.5">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    Your Unique Referral Link
                  </div>
                  <div className="rounded-xl bg-cream-50 border border-cream-100 p-3 text-xs font-mono break-all text-navy-900">
                    {inviteUrl}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <button
                  type="button"
                  onClick={handleCopy}
                  disabled={!inviteUrl}
                  className="min-h-[44px] py-2.5 px-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 transition disabled:opacity-50"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-emerald-300" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                  {copied ? 'Copied!' : 'Copy Link'}
                </button>

                <button
                  type="button"
                  onClick={handleWhatsApp}
                  disabled={!inviteUrl}
                  className="min-h-[44px] py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 transition disabled:opacity-50"
                >
                  <Share2 className="w-4 h-4" />
                  WhatsApp
                </button>

                <button
                  type="button"
                  onClick={() => code && inviteUrl && downloadInviteQrPng(code, inviteUrl, 'Invite Code')}
                  disabled={!code || !inviteUrl}
                  className="min-h-[44px] py-2.5 px-3 rounded-xl bg-abhyudaya-cta text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 shadow-sm transition disabled:opacity-50"
                >
                  <Download className="w-4 h-4" />
                  Download QR
                </button>

                <button
                  type="button"
                  onClick={handleShareQr}
                  disabled={!code || !inviteUrl}
                  className="min-h-[44px] py-2.5 px-3 rounded-xl bg-royal-600 hover:bg-royal-700 text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 transition disabled:opacity-50"
                >
                  <Share2 className="w-4 h-4" />
                  Share QR
                </button>
              </div>

              {shareFeedback && (
                <div className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
                  {shareFeedback}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* C. My Referrals (Privacy-safe: Name, ID, Registration Date, Status only) */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-extrabold text-navy-900">
                My Referrals
              </h2>
              <p className="text-xs text-slate-500">
                People who successfully registered through your personal link
                {summary.checkedInCount > 0
                  ? ` • ${summary.checkedInCount} checked in at venue`
                  : ''}
              </p>
            </div>
          </div>

          {error && (
            <div className="rounded-2xl bg-red-50 border border-red-200 p-4 flex items-center justify-between gap-3 text-sm text-red-700">
              <span>{error}</span>
              <button
                type="button"
                onClick={() => loadReferrals(page, searchQuery, statusFilter)}
                className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold shrink-0"
              >
                Retry
              </button>
            </div>
          )}

          {summary.totalReferred > 0 && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setPage(1);
                  setSearchQuery(searchInput);
                }}
                className="relative flex-1 sm:max-w-sm"
              >
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => {
                    setSearchInput(e.target.value);
                    if (e.target.value === '') {
                      setPage(1);
                      setSearchQuery('');
                    }
                  }}
                  placeholder="Search by name or ABH27 ID..."
                  className="w-full min-h-[42px] pl-10 pr-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-medium focus:border-saffron-500 focus:outline-none"
                />
              </form>

              <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200 self-start">
                {(
                  [
                    { id: 'ALL', label: 'All' },
                    { id: 'REGISTERED', label: 'Registered' },
                    { id: 'CHECKED_IN', label: 'Checked In' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setPage(1);
                      setStatusFilter(item.id);
                    }}
                    className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-bold transition ${
                      statusFilter === item.id
                        ? 'bg-navy-900 text-white'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {loading && !data ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm font-semibold text-slate-500">
              Loading your referrals...
            </div>
          ) : summary.totalReferred === 0 ? (
            <div className="rounded-3xl bg-white border border-slate-200 p-8 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-orange-50 text-saffron-600 flex items-center justify-center mx-auto">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-base font-extrabold text-navy-900">
                Your invitation journey starts here
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
                No friends have registered through your link yet. Share your link or QR code on WhatsApp to invite friends and classmates to Abhyudaya 2027.
              </p>
              {inviteUrl && (
                <div className="pt-1 flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-navy-900 text-white text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {copied ? 'Copied!' : 'Copy Link'}
                  </button>
                  <button
                    type="button"
                    onClick={handleWhatsApp}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    Invite on WhatsApp
                  </button>
                </div>
              )}
            </div>
          ) : referrals.length === 0 ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-6 text-center space-y-2">
              <p className="text-sm font-bold text-navy-900">No matching referrals</p>
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  setSearchQuery('');
                  setStatusFilter('ALL');
                  setPage(1);
                }}
                className="text-xs font-bold text-royal-600 hover:underline"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                      <th className="py-3 px-4">Participant</th>
                      <th className="py-3 px-4">Registration Date</th>
                      <th className="py-3 px-4 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {referrals.map((r) => (
                      <tr key={r.registrationId} className="hover:bg-cream-50/70">
                        <td className="py-3.5 px-4">
                          <div className="font-extrabold text-navy-900">{r.fullName}</div>
                          <div className="text-xs font-bold text-saffron-600">
                            {r.registrationId}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-xs font-medium text-slate-600">
                          {new Date(r.registeredAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <span
                            className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-extrabold ${
                              r.status === 'CHECKED_IN'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-blue-50 text-royal-700'
                            }`}
                          >
                            {r.status === 'CHECKED_IN' ? 'Checked In ✓' : 'Confirmed'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden space-y-2.5">
                {referrals.map((r) => (
                  <div
                    key={r.registrationId}
                    className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="font-extrabold text-sm text-navy-900 truncate">
                        {r.fullName}
                      </div>
                      <div className="text-xs font-bold text-saffron-600 mt-0.5">
                        {r.registrationId}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-1">
                        Registered{' '}
                        {new Date(r.registeredAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold shrink-0 ${
                        r.status === 'CHECKED_IN'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-blue-50 text-royal-700'
                      }`}
                    >
                      {r.status === 'CHECKED_IN' ? 'Checked In ✓' : 'Confirmed'}
                    </span>
                  </div>
                ))}
              </div>

              {pagination.totalPages > 1 && (
                <div className="flex items-center justify-between bg-white rounded-2xl border border-slate-200 px-4 py-3 text-xs">
                  <span className="font-bold text-slate-500">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={pagination.page <= 1 || loading}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="min-h-[38px] px-3 rounded-xl border border-slate-200 font-bold text-navy-900 inline-flex items-center gap-1 disabled:opacity-40"
                    >
                      <ChevronLeft className="w-4 h-4" /> Prev
                    </button>
                    <button
                      type="button"
                      disabled={pagination.page >= pagination.totalPages || loading}
                      onClick={() => setPage((p) => p + 1)}
                      className="min-h-[38px] px-3 rounded-xl border border-slate-200 font-bold text-navy-900 inline-flex items-center gap-1 disabled:opacity-40"
                    >
                      Next <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </ParticipantShell>
  );
}
