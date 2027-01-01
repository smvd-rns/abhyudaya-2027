import {
  ArrowRight,
  Copy,
  Gift,
  RefreshCw,
  ScanLine,
  Share2,
  Utensils,
} from 'lucide-react';
import type { User } from '../../types';
import { PrimaryButton, SecondaryButton } from '../admin/Buttons';
import { ErrorState } from '../admin/FeedbackStates';
import { StatusBadge } from '../admin/StatusBadge';
import type { SevaTab } from './SevaShell';

export interface InviteStatsData {
  referralCode: string | null;
  totalInvited: number;
  showInviteeNames: boolean;
  invitees: Array<{
    registrationId: string;
    fullName: string;
    city: string | null;
    createdAt: string;
    checkedIn: boolean;
  }>;
}

interface SevaOverviewSectionProps {
  user: User;
  registrationId?: string | null;
  hasScannerAccess: boolean;
  inviteStats: InviteStatsData | null;
  inviteUrl: string;
  copied: boolean;
  loadingInvites: boolean;
  inviteError: string | null;
  onCopyInvite: () => void;
  onRefreshInvites: () => void;
  onNavigateTab: (tab: SevaTab) => void;
}

export function SevaOverviewSection({
  user,
  registrationId,
  hasScannerAccess,
  inviteStats,
  inviteUrl,
  copied,
  loadingInvites,
  inviteError,
  onCopyInvite,
  onRefreshInvites,
  onNavigateTab,
}: SevaOverviewSectionProps) {
  const firstName = user.fullName.trim().split(/\s+/)[0] || user.fullName;
  const isAdmin = user.role === 'ADMIN';

  const totalReferrals = inviteStats?.totalInvited ?? 0;
  const checkedInCount = inviteStats?.showInviteeNames
    ? inviteStats.invitees.filter((i) => i.checkedIn).length
    : null;

  const permissions = [
    { label: 'Entry Check-In', enabled: user.canScanCheckin || isAdmin, icon: ScanLine },
    { label: 'Prasadam', enabled: user.canScanPrasadam || isAdmin, icon: Utensils },
    { label: 'Gift / Kit', enabled: user.canScanGift || isAdmin, icon: Gift },
  ];

  return (
    <div className="space-y-5">
      {/* Clean Welcome Banner */}
      <section className="rounded-3xl bg-abhyudaya-navy text-white p-5 sm:p-6 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
            {isAdmin ? 'Administrator' : 'Seva Volunteer'}
            {user.referralCode || registrationId
              ? ` • ${user.referralCode || registrationId}`
              : ''}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {firstName}!
          </h1>
          <p className="text-xs sm:text-sm text-slate-200">
            Thank you for serving at Abhyudaya 2027.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          {hasScannerAccess && (
            <PrimaryButton
              onClick={() => onNavigateTab('SCANNER')}
              icon={<ScanLine className="w-4 h-4" />}
            >
              Open Scanner
            </PrimaryButton>
          )}
          <SecondaryButton
            onClick={onRefreshInvites}
            loading={loadingInvites}
            icon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Refresh
          </SecondaryButton>
        </div>
      </section>

      {inviteError && <ErrorState message={inviteError} onRetry={onRefreshInvites} />}

      {/* Minimal 2-Card Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        {/* Card 1: Referral Impact */}
        <section className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm flex flex-col justify-between space-y-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-sm font-extrabold text-navy-900">My Referrals</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Devotees registered via your invite link
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('REFERRALS')}
              className="text-xs font-extrabold text-royal-600 hover:underline inline-flex items-center gap-1 shrink-0"
            >
              Details <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-4xl sm:text-5xl font-black text-navy-900">
              {inviteStats ? totalReferrals.toLocaleString() : '—'}
            </span>
            {checkedInCount !== null && totalReferrals > 0 && (
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                {checkedInCount} checked in
              </span>
            )}
          </div>

          {inviteUrl && (
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={onCopyInvite}
                className="min-h-[42px] px-3 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition"
              >
                <Copy className="w-3.5 h-3.5" />
                {copied ? 'Copied!' : 'Copy Link'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const txt = `Hare Krishna! Register free for Abhyudaya 2027 (6 Feb, 3 PM, CIDCO Ground, Kharghar) using my invite link: ${inviteUrl}`;
                  window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`, '_blank');
                }}
                className="min-h-[42px] px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition"
              >
                <Share2 className="w-3.5 h-3.5" />
                WhatsApp
              </button>
            </div>
          )}
        </section>

        {/* Card 2: Assigned Scanner Permissions */}
        <section className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
          <div>
            <h2 className="text-sm font-extrabold text-navy-900">
              Assigned Responsibilities
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Scanner permissions managed by admin
            </p>
          </div>

          <div className="space-y-2.5">
            {permissions.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="rounded-2xl bg-cream-50 border border-cream-100 px-3.5 py-2.5 flex items-center justify-between gap-2"
                >
                  <span className="flex items-center gap-2.5 text-xs sm:text-sm font-bold text-navy-900">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        item.enabled ? 'text-emerald-600' : 'text-slate-400'
                      }`}
                    />
                    <span>{item.label}</span>
                  </span>
                  <StatusBadge
                    label={item.enabled ? 'Enabled' : 'Not Assigned'}
                    tone={item.enabled ? 'success' : 'neutral'}
                  />
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
