import { Award, ChevronRight, Link2, RefreshCw, Users } from 'lucide-react';
import { SecondaryButton } from './Buttons';
import { EmptyState, ErrorState, LoadingState } from './FeedbackStates';
import { PageHeader } from './PageHeader';
import { StatusBadge } from './StatusBadge';

export interface VolunteerInviteSummary {
  id: string;
  fullName: string;
  mobile: string | null;
  email: string;
  referralCode: string | null;
  invitedCount: number;
  checkedInCount: number;
}

export interface VolunteerInvitee {
  id: string;
  registrationId: string;
  fullName: string;
  mobile: string | null;
  email?: string | null;
  city: string | null;
  checkedInAt: string | null;
}

interface VolunteerInvitesSectionProps {
  volunteers: VolunteerInviteSummary[];
  selectedVolId: string;
  invitees: VolunteerInvitee[];
  loading: boolean;
  loadingInvitees: boolean;
  error: string | null;
  onSelectVolunteer: (volId: string) => void;
  onClearSelection: () => void;
  onRefresh: () => void;
}

export function VolunteerInvitesSection({
  volunteers,
  selectedVolId,
  invitees,
  loading,
  loadingInvitees,
  error,
  onSelectVolunteer,
  onClearSelection,
  onRefresh,
}: VolunteerInvitesSectionProps) {
  const selectedVol = volunteers.find((v) => v.id === selectedVolId) || null;

  return (
    <div className="space-y-4">
      <PageHeader
        title="Volunteer Invite Outreach"
        badge={volunteers.length}
        subtitle="Select a Seva Volunteer to view devotees enrolled via their invite link."
        backLabel={selectedVol ? 'Back to All Volunteers' : undefined}
        onBack={selectedVol ? onClearSelection : undefined}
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

      {loading && volunteers.length === 0 && !error && (
        <LoadingState label="Loading volunteer outreach summary..." />
      )}

      {!loading && !error && volunteers.length === 0 && (
        <EmptyState
          icon={<Link2 className="w-6 h-6" />}
          title="No approved Seva Volunteers yet"
          description="Once Seva Volunteers are approved, their invite outreach counts and enrolled devotees appear here."
        />
      )}

      {volunteers.length > 0 && (
        <>
          {/* DESKTOP: 2-PANEL LAYOUT */}
          <div className="hidden lg:grid lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
              <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Seva Volunteers ({volunteers.length})
              </div>
              <div className="divide-y divide-slate-100 max-h-[560px] overflow-y-auto">
                {volunteers.map((v) => {
                  const isSelected = selectedVolId === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => onSelectVolunteer(v.id)}
                      className={`w-full p-4 text-left flex items-center justify-between gap-3 transition ${
                        isSelected
                          ? 'bg-orange-50/80 border-l-4 border-l-saffron-500'
                          : 'hover:bg-cream-50'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-extrabold text-sm text-navy-900 truncate">
                          {v.fullName}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5 truncate">
                          <span className="font-bold text-royal-600">
                            {v.referralCode || 'No code'}
                          </span>
                          {' • '}
                          {v.mobile || 'No mobile'}
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5 shrink-0">
                        <div className="text-right">
                          <div className="text-lg font-black text-saffron-600 leading-none">
                            {v.invitedCount}
                          </div>
                          <div className="text-[11px] font-bold text-emerald-700 mt-1">
                            {v.checkedInCount} entered
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-300" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
              <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center justify-between">
                <span>
                  {selectedVol
                    ? `Enrolled via ${selectedVol.fullName}`
                    : 'Enrolled Devotees'}
                </span>
                {selectedVol && (
                  <span className="text-saffron-600">{invitees.length} total</span>
                )}
              </div>

              {!selectedVol ? (
                <div className="p-12 text-center text-sm text-slate-400 flex flex-col items-center gap-2.5 my-auto">
                  <Award className="w-9 h-9 text-slate-300" />
                  <span className="font-semibold text-slate-500">
                    Select a Seva Volunteer on the left to inspect their enrolled devotees.
                  </span>
                </div>
              ) : loadingInvitees ? (
                <div className="p-8">
                  <LoadingState label="Loading enrolled devotees..." />
                </div>
              ) : invitees.length === 0 ? (
                <div className="p-12 text-center text-sm text-slate-500 my-auto">
                  No devotees have registered via{' '}
                  <strong className="text-navy-900">{selectedVol.fullName}</strong>&apos;s invite link yet.
                </div>
              ) : (
                <div className="divide-y divide-slate-100 max-h-[560px] overflow-y-auto">
                  {invitees.map((d) => (
                    <div
                      key={d.id}
                      className="p-4 flex items-center justify-between gap-3 hover:bg-cream-50/70"
                    >
                      <div className="min-w-0">
                        <div className="font-extrabold text-sm text-navy-900">
                          {d.fullName}{' '}
                          <span className="text-xs font-bold text-saffron-600 ml-1">
                            {d.registrationId}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5 truncate">
                          {d.mobile || '—'} • {d.city || '—'}
                        </div>
                      </div>
                      <StatusBadge done={Boolean(d.checkedInAt)} label="Entry" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* MOBILE: SEQUENTIAL 2-STEP FLOW */}
          <div className="lg:hidden space-y-3">
            {!selectedVol ? (
              volunteers.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => onSelectVolunteer(v.id)}
                  className="w-full rounded-2xl bg-white border border-slate-200 p-4 shadow-sm text-left flex items-center justify-between gap-3 active:scale-[0.99] transition"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="font-extrabold text-sm text-navy-900 truncate">
                      {v.fullName}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      <span className="font-bold text-royal-600">
                        {v.referralCode || 'No code'}
                      </span>
                      {' • '}
                      {v.mobile || 'No mobile'}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-right">
                      <div className="text-lg font-black text-saffron-600 leading-none">
                        {v.invitedCount}
                      </div>
                      <div className="text-[11px] font-bold text-emerald-700 mt-0.5">
                        {v.checkedInCount} entered
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-slate-400" />
                  </div>
                </button>
              ))
            ) : (
              <div className="space-y-3">
                <div className="rounded-2xl bg-abhyudaya-navy text-white p-4 space-y-2 shadow">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                        Selected Volunteer
                      </div>
                      <h2 className="text-base font-extrabold truncate">
                        {selectedVol.fullName}
                      </h2>
                      <p className="text-xs text-slate-300">
                        {selectedVol.referralCode || 'No code'} • {selectedVol.mobile || 'No mobile'}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-2xl font-black text-amber-300 leading-none">
                        {selectedVol.invitedCount}
                      </div>
                      <div className="text-[10px] font-bold text-slate-200 mt-1">
                        Enrolled
                      </div>
                    </div>
                  </div>
                </div>

                {loadingInvitees ? (
                  <LoadingState label="Loading enrolled devotees..." />
                ) : invitees.length === 0 ? (
                  <EmptyState
                    icon={<Users className="w-6 h-6" />}
                    title="No enrolled devotees yet"
                    description={`No devotees have registered through ${selectedVol.fullName}'s invite link yet.`}
                  />
                ) : (
                  <div className="space-y-2.5">
                    {invitees.map((d) => (
                      <div
                        key={d.id}
                        className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="font-extrabold text-sm text-navy-900 truncate">
                            {d.fullName}
                          </div>
                          <div className="text-xs font-bold text-saffron-600">
                            {d.registrationId}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5 truncate">
                            {d.mobile || '—'} • {d.city || '—'}
                          </div>
                        </div>
                        <StatusBadge done={Boolean(d.checkedInAt)} label="Entry" />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
