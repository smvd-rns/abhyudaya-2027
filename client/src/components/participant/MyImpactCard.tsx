import { useEffect, useState } from 'react';
import { ArrowRight, Check, Copy, Share2, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import type { MyReferralsResponse } from '../../types';

export function MyImpactCard() {
  const { user } = useAuth();
  const [data, setData] = useState<MyReferralsResponse | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    apiFetch<MyReferralsResponse>('/pass/my-referrals?limit=1')
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [user]);

  const code = data?.referralCode || user?.referralCode || null;
  const referralPath = data?.referralPath || (code ? `/register?ref=${code}` : null);
  const inviteUrl =
    referralPath && typeof window !== 'undefined'
      ? `${window.location.origin}${referralPath}`
      : '';
  const totalReferred = data?.summary.totalReferred ?? 0;

  const handleCopy = async () => {
    if (!inviteUrl) return;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const handleWhatsApp = () => {
    if (!inviteUrl) return;
    const msg = `Hare Krishna! You're invited to Abhyudaya 2027 (Sat, 6 Feb 2027 • 3:00 PM onwards, CIDCO Ground, Kharghar — Free Entry). Register with my invite link: ${inviteUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <section className="rounded-3xl bg-white border border-slate-200 shadow-sm overflow-hidden">
      <div className="bg-abhyudaya-navy text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-widest text-amber-300">
            <Users className="w-3.5 h-3.5" />
            My Impact
          </div>
          <h2 className="text-lg sm:text-xl font-extrabold">
            Invite Friends to Abhyudaya 2027
          </h2>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
            Your invitation can bring someone closer to a life of purpose.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-white/10 border border-white/15 rounded-2xl px-4 py-3 shrink-0 self-start sm:self-center">
          <div>
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-200">
              People Joined
            </div>
            <div className="text-2xl sm:text-3xl font-black text-white leading-tight">
              {data ? totalReferred.toLocaleString() : '—'}
            </div>
          </div>
          {code && (
            <div className="pl-3 border-l border-white/15 text-right">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                Your Code
              </div>
              <div className="text-xs font-extrabold text-amber-300">{code}</div>
            </div>
          )}
        </div>
      </div>

      <div className="p-5 sm:p-6 space-y-4">
        {inviteUrl && (
          <div className="space-y-1.5">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
              Your Personal Invitation Link
            </div>
            <div className="rounded-xl bg-cream-50 border border-cream-100 px-3.5 py-2.5 text-xs font-mono break-all text-navy-900">
              {inviteUrl}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            disabled={!inviteUrl}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition disabled:opacity-50"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Link Copied!' : 'Copy Referral Link'}
          </button>

          <button
            type="button"
            onClick={handleWhatsApp}
            disabled={!inviteUrl}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition disabled:opacity-50"
          >
            <Share2 className="w-4 h-4" />
            Share on WhatsApp
          </button>

          <Link
            to="/impact"
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-orange-50 hover:bg-orange-100 border border-orange-200 text-saffron-700 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition"
          >
            <span>QR &amp; My Referrals</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
