import { useMemo, useState } from 'react';
import { Copy, Download, RefreshCw, Share2, Users } from 'lucide-react';
import { downloadInviteQrPng } from '../../lib/passExport';
import { SecondaryButton } from '../admin/Buttons';
import { EmptyState, ErrorState, LoadingState } from '../admin/FeedbackStates';
import { MobileDataCard } from '../admin/MobileDataCard';
import { PageHeader } from '../admin/PageHeader';
import { ResponsiveTable, type TableColumn } from '../admin/ResponsiveTable';
import { SearchBar } from '../admin/SearchBar';
import { StatusBadge } from '../admin/StatusBadge';
import type { InviteStatsData } from './SevaOverviewSection';

type InviteeItem = InviteStatsData['invitees'][number];

interface SevaReferralsSectionProps {
  inviteStats: InviteStatsData | null;
  inviteQrUrl: string;
  inviteUrl: string;
  copied: boolean;
  loading: boolean;
  error: string | null;
  onCopyInvite: () => void;
  onRefresh: () => void;
}

export function SevaReferralsSection({
  inviteStats,
  inviteQrUrl,
  inviteUrl,
  copied,
  loading,
  error,
  onCopyInvite,
  onRefresh,
}: SevaReferralsSectionProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'CHECKED_IN' | 'REGISTERED'>('ALL');

  const filteredInvitees = useMemo(() => {
    const rows = inviteStats?.invitees || [];
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (statusFilter === 'CHECKED_IN' && !r.checkedIn) return false;
      if (statusFilter === 'REGISTERED' && r.checkedIn) return false;
      if (!q) return true;
      return (
        r.fullName.toLowerCase().includes(q) ||
        r.registrationId.toLowerCase().includes(q) ||
        (r.city && r.city.toLowerCase().includes(q))
      );
    });
  }, [inviteStats?.invitees, search, statusFilter]);

  const columns: TableColumn<InviteeItem>[] = [
    {
      key: 'name',
      header: 'Participant',
      render: (r) => (
        <div>
          <div className="font-extrabold text-navy-900 text-sm">{r.fullName}</div>
          <div className="text-saffron-600 font-bold text-xs">{r.registrationId}</div>
        </div>
      ),
    },
    {
      key: 'city',
      header: 'City',
      render: (r) => <span className="text-slate-600 font-medium">{r.city || '—'}</span>,
    },
    {
      key: 'date',
      header: 'Registered On',
      render: (r) => (
        <span className="text-slate-500">
          {new Date(r.createdAt).toLocaleDateString(undefined, {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      align: 'right',
      render: (r) => (
        <StatusBadge
          label={r.checkedIn ? 'Checked In ✓' : 'Registered'}
          tone={r.checkedIn ? 'success' : 'neutral'}
        />
      ),
    },
  ];

  const shareOnWhatsApp = () => {
    if (!inviteUrl) return;
    const txt = `Hare Krishna! Register free for Abhyudaya 2027 (6 Feb, 3 PM, CIDCO Ground, Kharghar) using my invite link: ${inviteUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`, '_blank');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="My Referrals"
        badge={inviteStats ? inviteStats.totalInvited : 0}
        subtitle="Track devotees registered through your personal Abhyudaya invite link."
        actions={
          <SecondaryButton
            onClick={onRefresh}
            loading={loading}
            icon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Refresh
          </SecondaryButton>
        }
      />

      {error && <ErrorState message={error} onRetry={onRefresh} />}

      {/* A. Referral Summary Card */}
      <section className="rounded-3xl bg-white border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-abhyudaya-ribbon p-5 sm:p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-white/90">
              Total Devotees Referred
            </p>
            <div className="text-4xl sm:text-5xl font-black mt-1">
              {inviteStats ? inviteStats.totalInvited.toLocaleString() : '—'}
            </div>
          </div>
          {inviteStats?.referralCode && (
            <div className="px-3.5 py-2 rounded-2xl bg-white/15 border border-white/20 text-xs font-extrabold tracking-wider self-start sm:self-center">
              Code: {inviteStats.referralCode}
            </div>
          )}
        </div>

        <div className="p-5 sm:p-6 grid md:grid-cols-12 gap-5 items-center">
          <div className="md:col-span-4 flex justify-center">
            {inviteQrUrl ? (
              <img
                src={inviteQrUrl}
                alt="Referral QR Code"
                className="w-44 h-44 rounded-2xl border border-slate-200 p-2 bg-white shadow-sm"
              />
            ) : (
              <div className="w-44 h-44 rounded-2xl bg-cream-50 border border-dashed border-slate-300 flex items-center justify-center text-xs text-slate-400">
                QR pending
              </div>
            )}
          </div>

          <div className="md:col-span-8 space-y-4">
            {inviteUrl && (
              <div className="space-y-1.5">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Your Personal Referral Link
                </div>
                <div className="rounded-xl bg-cream-50 border border-cream-100 p-3 text-xs font-mono break-all text-navy-900">
                  {inviteUrl}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={onCopyInvite}
                disabled={!inviteUrl}
                className="min-h-[44px] py-2.5 px-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                <Copy className="w-4 h-4" />
                {copied ? 'Copied!' : 'Copy Link'}
              </button>
              <button
                type="button"
                onClick={shareOnWhatsApp}
                disabled={!inviteUrl}
                className="min-h-[44px] py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                <Share2 className="w-4 h-4" />
                WhatsApp Share
              </button>
              <button
                type="button"
                onClick={() => {
                  if (inviteStats?.referralCode && inviteUrl) {
                    downloadInviteQrPng(inviteStats.referralCode, inviteUrl);
                  }
                }}
                disabled={!inviteStats?.referralCode || !inviteUrl}
                className="min-h-[44px] py-2.5 px-3 rounded-xl bg-abhyudaya-cta text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 shadow-sm disabled:opacity-50"
              >
                <Download className="w-4 h-4" />
                Download QR
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* B. Registered Devotees List */}
      {loading && !inviteStats && !error && (
        <LoadingState label="Loading your referred devotees..." />
      )}

      {inviteStats && inviteStats.totalInvited === 0 && (
        <EmptyState
          icon={<Users className="w-6 h-6 text-saffron-500" />}
          title="No registrations yet"
          description="No registrations yet. Share your referral link and invite more devotees to Abhyudaya 2027."
          action={
            inviteUrl ? (
              <div className="flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={onCopyInvite}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-navy-900 text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Copy className="w-3.5 h-3.5" />
                  {copied ? 'Copied!' : 'Copy Link'}
                </button>
                <button
                  type="button"
                  onClick={shareOnWhatsApp}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  WhatsApp
                </button>
              </div>
            ) : undefined
          }
        />
      )}

      {inviteStats && inviteStats.totalInvited > 0 && !inviteStats.showInviteeNames && (
        <div className="rounded-2xl bg-white border border-slate-200 p-6 text-center space-y-1.5">
          <p className="text-sm font-extrabold text-navy-900">
            {inviteStats.totalInvited} devotees have registered via your link
          </p>
          <p className="text-xs text-slate-500">
            Individual participant details are currently hidden by event privacy settings.
          </p>
        </div>
      )}

      {inviteStats && inviteStats.showInviteeNames && inviteStats.invitees.length > 0 && (
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <SearchBar
              value={search}
              onChange={setSearch}
              onSubmit={() => {}}
              onClear={() => setSearch('')}
              placeholder="Search by Name, City, or Registration ID..."
              className="sm:max-w-md"
            />
            <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200 self-start">
              {(
                [
                  { id: 'ALL', label: 'All' },
                  { id: 'CHECKED_IN', label: 'Checked In' },
                  { id: 'REGISTERED', label: 'Registered' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setStatusFilter(f.id)}
                  className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-bold transition ${
                    statusFilter === f.id
                      ? 'bg-navy-900 text-white'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {filteredInvitees.length === 0 ? (
            <EmptyState
              title="No matching referrals"
              description="Try clearing your search term or switching the status filter."
              action={
                <SecondaryButton
                  onClick={() => {
                    setSearch('');
                    setStatusFilter('ALL');
                  }}
                >
                  Reset Filters
                </SecondaryButton>
              }
            />
          ) : (
            <>
              <ResponsiveTable
                columns={columns}
                rows={filteredInvitees}
                rowKey={(r) => r.registrationId}
              />

              <div className="lg:hidden space-y-2.5">
                {filteredInvitees.map((r) => (
                  <MobileDataCard
                    key={r.registrationId}
                    title={r.fullName}
                    subtitle={r.registrationId}
                    badge={
                      <StatusBadge
                        label={r.checkedIn ? 'Checked In ✓' : 'Registered'}
                        tone={r.checkedIn ? 'success' : 'neutral'}
                      />
                    }
                    meta={
                      <div className="flex flex-wrap gap-x-4 gap-y-1">
                        <span>
                          <strong className="text-slate-500">City:</strong> {r.city || '—'}
                        </span>
                        <span>
                          <strong className="text-slate-500">Registered:</strong>{' '}
                          {new Date(r.createdAt).toLocaleDateString(undefined, {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                    }
                  />
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
