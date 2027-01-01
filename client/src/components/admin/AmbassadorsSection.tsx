import { useState } from 'react';
import {
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Eye,
  RefreshCw,
  Users,
  X,
} from 'lucide-react';
import { SecondaryButton } from './Buttons';
import { EmptyState, ErrorState, LoadingState } from './FeedbackStates';
import { MobileDataCard } from './MobileDataCard';
import { PageHeader } from './PageHeader';
import { ResponsiveTable, type TableColumn } from './ResponsiveTable';
import { SearchBar } from './SearchBar';
import { StatusBadge } from './StatusBadge';

export interface AmbassadorSummaryStats {
  totalAmbassadors: number;
  activeAmbassadors: number;
  totalReferredRegistrations: number;
  averagePerAmbassador: number;
  topAmbassadors: Array<{
    id: string;
    fullName: string;
    role: string;
    referralCode: string;
    referralCount: number;
    checkedInCount: number;
  }>;
}

export interface AmbassadorRow {
  id: string;
  fullName: string;
  email: string;
  mobile: string | null;
  role: 'DEVOTEE' | 'SEVA_VOLUNTEER' | 'ADMIN';
  referralCode: string;
  registrationId: string | null;
  referralCount: number;
  checkedInCount: number;
  createdAt: string;
}

export interface AmbassadorDetailData {
  ambassador: {
    id: string;
    fullName: string;
    email: string;
    mobile: string | null;
    role: 'DEVOTEE' | 'SEVA_VOLUNTEER' | 'ADMIN';
    referralCode: string | null;
    registrationId: string | null;
    createdAt: string;
    totalReferred: number;
    checkedInCount: number;
  };
  referrals: Array<{
    id: string;
    registrationId: string;
    fullName: string;
    email: string | null;
    mobile: string | null;
    city: string | null;
    category: 'YOUTH' | 'VIP' | 'SEVA';
    referralSource: string | null;
    attributionStatus: string;
    checkedInAt: string | null;
    createdAt: string;
  }>;
}

interface AmbassadorsSectionProps {
  summary: AmbassadorSummaryStats | null;
  ambassadors: AmbassadorRow[];
  total: number;
  page: number;
  limit: number;
  search: string;
  sort: string;
  roleFilter: string;
  activityFilter: string;
  loading: boolean;
  error: string | null;
  detail: AmbassadorDetailData | null;
  detailLoading: boolean;
  detailError: string | null;
  exporting: boolean;
  onSearchChange: (q: string) => void;
  onSearchSubmit: (q?: string) => void;
  onSortChange: (sort: string) => void;
  onRoleFilterChange: (role: string) => void;
  onActivityFilterChange: (activity: string) => void;
  onPageChange: (nextPage: number) => void;
  onRefresh: () => void;
  onOpenDetail: (id: string) => void;
  onCloseDetail: () => void;
  onExportDirectory: () => void;
  onExportAllReferrals: () => void;
  onExportAmbassadorReferrals: (ambassadorId: string) => void;
}

function roleLabel(role: string): string {
  if (role === 'SEVA_VOLUNTEER') return 'Seva Volunteer';
  if (role === 'ADMIN') return 'Admin';
  return 'Devotee';
}

function roleTone(role: string): 'info' | 'warning' | 'neutral' {
  if (role === 'SEVA_VOLUNTEER') return 'warning';
  if (role === 'ADMIN') return 'info';
  return 'neutral';
}

export function AmbassadorsSection({
  summary,
  ambassadors,
  total,
  page,
  limit,
  search,
  sort,
  roleFilter,
  activityFilter,
  loading,
  error,
  detail,
  detailLoading,
  detailError,
  exporting,
  onSearchChange,
  onSearchSubmit,
  onSortChange,
  onRoleFilterChange,
  onActivityFilterChange,
  onPageChange,
  onRefresh,
  onOpenDetail,
  onCloseDetail,
  onExportDirectory,
  onExportAllReferrals,
  onExportAmbassadorReferrals,
}: AmbassadorsSectionProps) {
  const [copiedLink, setCopiedLink] = useState(false);

  const totalPages = Math.max(1, Math.ceil(total / limit));
  const detailOpen = Boolean(detail) || detailLoading || Boolean(detailError);

  const buildReferralUrl = (code: string | null, role: string) => {
    if (!code || typeof window === 'undefined') return '';
    return role === 'SEVA_VOLUNTEER'
      ? `${window.location.origin}/?ref=${code}`
      : `${window.location.origin}/register?ref=${code}`;
  };

  const copyDetailLink = async (url: string) => {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const columns: TableColumn<AmbassadorRow>[] = [
    {
      key: 'name',
      header: 'Ambassador',
      render: (a) => (
        <div className="space-y-1">
          <div className="font-extrabold text-navy-900 text-sm">{a.fullName}</div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <StatusBadge label={roleLabel(a.role)} tone={roleTone(a.role)} />
            {a.registrationId && (
              <span className="text-[11px] font-bold text-slate-400">{a.registrationId}</span>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'contact',
      header: 'Contact',
      render: (a) => (
        <div>
          <div className="font-semibold text-navy-900 text-xs">{a.mobile || '—'}</div>
          <div className="text-slate-500 text-xs truncate max-w-[210px]">{a.email}</div>
        </div>
      ),
    },
    {
      key: 'code',
      header: 'Referral Code',
      render: (a) => (
        <span className="px-2.5 py-1 rounded-lg bg-cream-50 border border-amber-200 font-mono text-xs font-extrabold text-navy-900">
          {a.referralCode}
        </span>
      ),
    },
    {
      key: 'count',
      header: 'Registrations',
      render: (a) => (
        <div>
          <div className="text-base font-black text-saffron-600 leading-tight">
            {a.referralCount.toLocaleString()}
          </div>
          {a.referralCount > 0 && (
            <div className="text-[11px] font-semibold text-emerald-700">
              {a.checkedInCount} checked in
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'date',
      header: 'Joined Date',
      render: (a) => (
        <span className="text-xs text-slate-500 font-medium">
          {new Date(a.createdAt).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })}
        </span>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      align: 'right',
      render: (a) => (
        <button
          type="button"
          onClick={() => onOpenDetail(a.id)}
          className="min-h-[36px] px-3 py-1.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold inline-flex items-center gap-1.5 transition"
        >
          <Eye className="w-3.5 h-3.5" />
          Details
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Ambassadors"
        badge={summary ? summary.totalAmbassadors : total}
        subtitle="Universal referral directory across participants and Seva Volunteers."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <SecondaryButton
              onClick={onExportDirectory}
              loading={exporting}
              icon={<Download className="w-3.5 h-3.5" />}
            >
              Export Directory
            </SecondaryButton>
            <SecondaryButton
              onClick={onExportAllReferrals}
              loading={exporting}
              icon={<Download className="w-3.5 h-3.5" />}
            >
              Export Referrals
            </SecondaryButton>
            <SecondaryButton
              onClick={onRefresh}
              loading={loading}
              icon={<RefreshCw className="w-3.5 h-3.5" />}
            >
              Refresh
            </SecondaryButton>
          </div>
        }
      />

      {/* Performance Summary Cards */}
      {summary && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="rounded-2xl bg-white p-4 sm:p-5 border border-slate-200/90 shadow-sm">
              <div className="text-[11px] sm:text-xs font-bold text-slate-500">
                Total Ambassadors
              </div>
              <div className="text-2xl sm:text-3xl font-black text-navy-900 mt-1.5">
                {summary.totalAmbassadors.toLocaleString()}
              </div>
              <div className="text-[11px] font-semibold text-slate-400 mt-1">
                Active referral identities
              </div>
            </div>

            <div className="rounded-2xl bg-white p-4 sm:p-5 border border-slate-200/90 shadow-sm">
              <div className="text-[11px] sm:text-xs font-bold text-slate-500">
                Referring Ambassadors
              </div>
              <div className="text-2xl sm:text-3xl font-black text-royal-600 mt-1.5">
                {summary.activeAmbassadors.toLocaleString()}
              </div>
              <div className="text-[11px] font-semibold text-slate-400 mt-1">
                1+ successful registrations
              </div>
            </div>

            <div className="rounded-2xl bg-white p-4 sm:p-5 border border-slate-200/90 shadow-sm">
              <div className="text-[11px] sm:text-xs font-bold text-slate-500">
                Referred Registrations
              </div>
              <div className="text-2xl sm:text-3xl font-black text-saffron-600 mt-1.5">
                {summary.totalReferredRegistrations.toLocaleString()}
              </div>
              <div className="text-[11px] font-semibold text-slate-400 mt-1">
                Confirmed registrations
              </div>
            </div>

            <div className="rounded-2xl bg-white p-4 sm:p-5 border border-slate-200/90 shadow-sm">
              <div className="text-[11px] sm:text-xs font-bold text-slate-500">
                Avg per Ambassador
              </div>
              <div className="text-2xl sm:text-3xl font-black text-emerald-600 mt-1.5">
                {summary.averagePerAmbassador}
              </div>
              <div className="text-[11px] font-semibold text-slate-400 mt-1">
                Mean across directory
              </div>
            </div>
          </div>

          {summary.topAmbassadors.length > 0 && (
            <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-navy-900">
                <Award className="w-4 h-4 text-saffron-500" />
                Top-Performing Ambassadors
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                {summary.topAmbassadors.map((top, idx) => (
                  <button
                    key={top.id}
                    type="button"
                    onClick={() => onOpenDetail(top.id)}
                    className="rounded-xl bg-cream-50 hover:bg-orange-50/70 border border-amber-200/80 p-3 text-left transition flex flex-col justify-between gap-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-navy-900 text-white text-[10px] font-black">
                        #{idx + 1}
                      </span>
                      <span className="text-[11px] font-mono font-bold text-royal-600">
                        {top.referralCode}
                      </span>
                    </div>
                    <div>
                      <div className="font-extrabold text-xs text-navy-900 truncate">
                        {top.fullName}
                      </div>
                      <div className="text-[11px] text-slate-500">{roleLabel(top.role)}</div>
                    </div>
                    <div className="text-sm font-black text-saffron-600">
                      {top.referralCount} {top.referralCount === 1 ? 'referral' : 'referrals'}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Search, Filters & Sort */}
      <div className="flex flex-col lg:flex-row gap-3">
        <SearchBar
          value={search}
          onChange={onSearchChange}
          onSubmit={() => onSearchSubmit(search)}
          onClear={() => onSearchSubmit('')}
          placeholder="Search by Name, Email, Mobile, or Referral Code..."
          loading={loading}
          className="flex-1"
        />

        <div className="flex flex-wrap gap-2">
          <select
            value={roleFilter}
            onChange={(e) => onRoleFilterChange(e.target.value)}
            aria-label="Filter by role"
            className="min-h-[44px] px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-navy-900 focus:border-saffron-500 focus:outline-none"
          >
            <option value="ALL">All Roles</option>
            <option value="DEVOTEE">Devotees Only</option>
            <option value="SEVA_VOLUNTEER">Seva Volunteers Only</option>
          </select>

          <select
            value={activityFilter}
            onChange={(e) => onActivityFilterChange(e.target.value)}
            aria-label="Filter by referral activity"
            className="min-h-[44px] px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-navy-900 focus:border-saffron-500 focus:outline-none"
          >
            <option value="ALL">All Activity</option>
            <option value="WITH_REFERRALS">With Referrals (1+)</option>
            <option value="ZERO_REFERRALS">0 Referrals</option>
          </select>

          <select
            value={sort}
            onChange={(e) => onSortChange(e.target.value)}
            aria-label="Sort ambassadors"
            className="min-h-[44px] px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-navy-900 focus:border-saffron-500 focus:outline-none"
          >
            <option value="referrals_desc">Most Referrals</option>
            <option value="referrals_asc">Least Referrals</option>
            <option value="newest">Newest Registered</option>
            <option value="name_asc">Name (A–Z)</option>
          </select>
        </div>
      </div>

      {error && <ErrorState message={error} onRetry={onRefresh} />}

      {loading && ambassadors.length === 0 && !error && (
        <LoadingState label="Loading ambassadors directory..." />
      )}

      {!loading && !error && ambassadors.length === 0 && (
        <EmptyState
          icon={<Users className="w-6 h-6" />}
          title="No matching ambassadors"
          description="Try clearing your search or switching the role/activity filters."
          action={
            search || roleFilter !== 'ALL' || activityFilter !== 'ALL' ? (
              <SecondaryButton
                onClick={() => {
                  onSearchChange('');
                  onSearchSubmit('');
                  onRoleFilterChange('ALL');
                  onActivityFilterChange('ALL');
                }}
              >
                Reset Filters
              </SecondaryButton>
            ) : undefined
          }
        />
      )}

      {ambassadors.length > 0 && (
        <>
          <ResponsiveTable
            columns={columns}
            rows={ambassadors}
            rowKey={(a) => a.id}
          />

          <div className="lg:hidden space-y-3">
            {ambassadors.map((a) => (
              <MobileDataCard
                key={a.id}
                title={a.fullName}
                subtitle={`${a.referralCode}${a.registrationId ? ` • ${a.registrationId}` : ''}`}
                badge={<StatusBadge label={roleLabel(a.role)} tone={roleTone(a.role)} />}
                meta={
                  <div className="space-y-1 pt-0.5">
                    <div>
                      <span className="font-bold text-slate-500">Mobile: </span>
                      <span className="font-semibold text-navy-900">{a.mobile || '—'}</span>
                    </div>
                    <div className="truncate">
                      <span className="font-bold text-slate-500">Email: </span>
                      <span>{a.email}</span>
                    </div>
                    <div>
                      <span className="font-bold text-slate-500">Successful Referrals: </span>
                      <span className="font-black text-saffron-600">{a.referralCount}</span>
                      {a.checkedInCount > 0 && (
                        <span className="text-emerald-700 font-semibold">
                          {' '}
                          ({a.checkedInCount} checked in)
                        </span>
                      )}
                    </div>
                  </div>
                }
                actions={
                  <button
                    type="button"
                    onClick={() => onOpenDetail(a.id)}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    View Referrals
                  </button>
                }
              />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between gap-2 bg-white rounded-2xl border border-slate-200 px-4 py-3 text-xs">
              <span className="font-bold text-slate-500">
                Page {page} of {totalPages} ({total.toLocaleString()} total)
              </span>
              <div className="flex items-center gap-2">
                <SecondaryButton
                  onClick={() => onPageChange(page - 1)}
                  disabled={page <= 1 || loading}
                  icon={<ChevronLeft className="w-4 h-4" />}
                  className="min-h-[38px] px-3"
                >
                  Prev
                </SecondaryButton>
                <SecondaryButton
                  onClick={() => onPageChange(page + 1)}
                  disabled={page >= totalPages || loading}
                  icon={<ChevronRight className="w-4 h-4" />}
                  className="min-h-[38px] px-3"
                >
                  Next
                </SecondaryButton>
              </div>
            </div>
          )}
        </>
      )}

      {/* Ambassador Details Modal */}
      {detailOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/75 backdrop-blur-[2px] p-3 sm:p-5 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Ambassador details"
        >
          <div className="w-full max-w-3xl rounded-3xl bg-white shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[90vh] flex flex-col">
            <div className="bg-navy-950 text-white px-5 py-4 flex items-center justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <div className="text-[10px] font-extrabold uppercase tracking-widest text-amber-300">
                  Ambassador Record &amp; Attribution
                </div>
                <h3 className="text-base sm:text-lg font-extrabold truncate">
                  {detail ? detail.ambassador.fullName : 'Loading Ambassador...'}
                </h3>
              </div>
              <button
                type="button"
                onClick={onCloseDetail}
                aria-label="Close ambassador details"
                className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-5 flex-1">
              {detailLoading ? (
                <LoadingState label="Loading ambassador details and referred participants..." />
              ) : detailError ? (
                <ErrorState message={detailError} onRetry={onCloseDetail} />
              ) : detail ? (
                <>
                  {/* Profile & Referral Summary */}
                  <div className="grid sm:grid-cols-2 gap-4 rounded-2xl bg-cream-50 border border-cream-100 p-4">
                    <div className="space-y-1.5 text-xs">
                      <div className="flex items-center gap-2 flex-wrap">
                        <StatusBadge
                          label={roleLabel(detail.ambassador.role)}
                          tone={roleTone(detail.ambassador.role)}
                        />
                        {detail.ambassador.registrationId && (
                          <span className="font-bold text-saffron-600">
                            {detail.ambassador.registrationId}
                          </span>
                        )}
                      </div>
                      <div>
                        <strong className="text-slate-500">Email:</strong>{' '}
                        <span className="text-navy-900 font-semibold">
                          {detail.ambassador.email}
                        </span>
                      </div>
                      <div>
                        <strong className="text-slate-500">Mobile:</strong>{' '}
                        <span className="text-navy-900 font-semibold">
                          {detail.ambassador.mobile || '—'}
                        </span>
                      </div>
                      <div>
                        <strong className="text-slate-500">Joined:</strong>{' '}
                        <span className="text-slate-600">
                          {new Date(detail.ambassador.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <span className="text-slate-500 font-bold uppercase text-[10px]">
                            Total Referrals
                          </span>
                          <div className="text-2xl font-black text-saffron-600">
                            {detail.ambassador.totalReferred}
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-slate-500 font-bold uppercase text-[10px]">
                            Checked In
                          </span>
                          <div className="text-2xl font-black text-emerald-600">
                            {detail.ambassador.checkedInCount}
                          </div>
                        </div>
                      </div>

                      {detail.ambassador.referralCode && (
                        <div className="space-y-1">
                          <div className="text-[10px] font-bold uppercase text-slate-500">
                            Code: <span className="text-navy-900">{detail.ambassador.referralCode}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <div className="flex-1 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 font-mono text-[11px] truncate text-navy-900">
                              {buildReferralUrl(detail.ambassador.referralCode, detail.ambassador.role)}
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                copyDetailLink(
                                  buildReferralUrl(
                                    detail.ambassador.referralCode,
                                    detail.ambassador.role
                                  )
                                )
                              }
                              className="px-2.5 py-1.5 rounded-lg bg-navy-900 text-white text-[11px] font-bold inline-flex items-center gap-1 shrink-0"
                            >
                              {copiedLink ? (
                                <Check className="w-3.5 h-3.5 text-emerald-300" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                              {copiedLink ? 'Copied' : 'Copy'}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Referred Participants List */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-sm font-extrabold text-navy-900">
                        Referred Participants ({detail.referrals.length})
                      </h4>
                      {detail.referrals.length > 0 && (
                        <SecondaryButton
                          onClick={() => onExportAmbassadorReferrals(detail.ambassador.id)}
                          loading={exporting}
                          icon={<Download className="w-3.5 h-3.5" />}
                        >
                          Export CSV
                        </SecondaryButton>
                      )}
                    </div>

                    {detail.referrals.length === 0 ? (
                      <div className="rounded-2xl bg-slate-50 border border-slate-200 p-6 text-center text-xs text-slate-500">
                        No participants have registered through this ambassador&apos;s link yet.
                      </div>
                    ) : (
                      <div className="rounded-2xl border border-slate-200 overflow-hidden">
                        <div className="overflow-x-auto">
                          <table className="w-full text-left border-collapse text-xs">
                            <thead>
                              <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                                <th className="py-2.5 px-3">Participant</th>
                                <th className="py-2.5 px-3">Email &amp; Phone</th>
                                <th className="py-2.5 px-3">Source</th>
                                <th className="py-2.5 px-3">Registered</th>
                                <th className="py-2.5 px-3 text-right">Status</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {detail.referrals.map((r) => (
                                <tr key={r.id} className="hover:bg-cream-50/70">
                                  <td className="py-2.5 px-3">
                                    <div className="font-bold text-navy-900">{r.fullName}</div>
                                    <div className="text-[11px] font-semibold text-saffron-600">
                                      {r.registrationId}
                                    </div>
                                  </td>
                                  <td className="py-2.5 px-3">
                                    <div className="font-semibold text-navy-900">
                                      {r.mobile || '—'}
                                    </div>
                                    <div className="text-slate-500 truncate max-w-[190px]">
                                      {r.email || '—'}
                                    </div>
                                  </td>
                                  <td className="py-2.5 px-3">
                                    <StatusBadge
                                      label={r.referralSource || 'PARTICIPANT'}
                                      tone="neutral"
                                    />
                                  </td>
                                  <td className="py-2.5 px-3 text-slate-500 whitespace-nowrap">
                                    {new Date(r.createdAt).toLocaleDateString('en-IN', {
                                      day: 'numeric',
                                      month: 'short',
                                      year: 'numeric',
                                    })}
                                  </td>
                                  <td className="py-2.5 px-3 text-right">
                                    <StatusBadge
                                      label={r.checkedInAt ? 'Checked In ✓' : 'Confirmed'}
                                      tone={r.checkedInAt ? 'success' : 'info'}
                                    />
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
