import {
  CheckCircle2,
  Crown,
  Gift,
  RefreshCw,
  ShieldCheck,
  Users,
  Utensils,
} from 'lucide-react';
import type { AdminOverview } from '../../types';
import { SecondaryButton } from './Buttons';
import { ErrorState, LoadingState } from './FeedbackStates';
import { PageHeader } from './PageHeader';
import { StatCard } from './StatCard';

interface OverviewSectionProps {
  overview: AdminOverview | null;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
}

export function OverviewSection({
  overview,
  loading,
  error,
  onRefresh,
}: OverviewSectionProps) {
  const updatedTime = overview?.updatedAt
    ? new Date(overview.updatedAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  const groups = overview
    ? [
        {
          title: 'Devotees (Public Participants)',
          stats: overview.devotees,
          icon: Users,
          pillClass: 'bg-orange-50 text-saffron-600 border-orange-200',
          borderAccent: 'border-l-4 border-l-saffron-500',
        },
        {
          title: 'VIP Guests',
          stats: overview.vips,
          icon: Crown,
          pillClass: 'bg-amber-50 text-amber-800 border-amber-200',
          borderAccent: 'border-l-4 border-l-amber-400',
        },
        {
          title: 'Seva Volunteers',
          stats: overview.seva,
          icon: ShieldCheck,
          pillClass: 'bg-blue-50 text-royal-600 border-blue-200',
          borderAccent: 'border-l-4 border-l-royal-500',
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Event Overview"
        subtitle="Monitor registrations, check-ins and event-day distribution."
        actions={
          <div className="flex items-center gap-2.5">
            {updatedTime && (
              <span className="hidden sm:inline text-[11px] font-semibold text-slate-400">
                Updated {updatedTime}
              </span>
            )}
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

      {error && <ErrorState message={error} onRetry={onRefresh} />}

      {!overview && loading && !error && (
        <LoadingState label="Loading live event metrics..." />
      )}

      {overview && (
        <div className="space-y-6">
          {groups.map((group) => {
            const GroupIcon = group.icon;
            return (
              <section
                key={group.title}
                className="rounded-3xl bg-white/75 border border-slate-200/80 p-3.5 sm:p-5 space-y-3.5 shadow-sm"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div
                    className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-extrabold ${group.pillClass}`}
                  >
                    <GroupIcon className="w-3.5 h-3.5 shrink-0" />
                    <span>{group.title}</span>
                  </div>
                  <span className="text-[11px] font-bold text-slate-500">
                    {group.stats.registered.toLocaleString()} Total
                  </span>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
                  <StatCard
                    label="Total Registered"
                    value={group.stats.registered}
                    accent="navy"
                    icon={<GroupIcon className="w-4 h-4" />}
                  />
                  <StatCard
                    label="Entry Check-In"
                    value={group.stats.checkedIn}
                    pending={group.stats.checkinPending}
                    accent="emerald"
                    icon={<CheckCircle2 className="w-4 h-4" />}
                  />
                  <StatCard
                    label="Prasadam"
                    value={group.stats.prasadamDone}
                    pending={group.stats.prasadamPending}
                    accent="saffron"
                    icon={<Utensils className="w-4 h-4" />}
                  />
                  <StatCard
                    label="Gift / Kit"
                    value={group.stats.giftDone}
                    pending={group.stats.giftPending}
                    accent="royal"
                    icon={<Gift className="w-4 h-4" />}
                  />
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
