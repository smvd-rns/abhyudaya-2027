import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  Gift,
  Loader2,
  RefreshCw,
  ScanLine,
  ShieldCheck,
  UserCheck,
  UserX,
  Utensils,
} from 'lucide-react';
import { PrimaryButton, SecondaryButton } from './Buttons';
import { ConfirmationDialog } from './ConfirmationDialog';
import { EmptyState, ErrorState, LoadingState } from './FeedbackStates';
import { FormModal } from './FormModal';
import { MobileDataCard } from './MobileDataCard';
import { PageHeader } from './PageHeader';
import { ResponsiveTable, type TableColumn } from './ResponsiveTable';
import { StatusBadge } from './StatusBadge';

export interface SevaRow {
  id: string;
  fullName: string;
  email: string;
  mobile: string | null;
  approvalStatus: 'PENDING' | 'APPROVED';
  canScanCheckin: boolean;
  canScanPrasadam: boolean;
  canScanGift: boolean;
  referralCode: string | null;
  registrationId: string | null;
}

type PermField = 'canScanCheckin' | 'canScanPrasadam' | 'canScanGift';

const PERM_CONFIG: Array<{
  field: PermField;
  key: 'checkin' | 'prasadam' | 'gift';
  label: string;
  icon: typeof ScanLine;
}> = [
  { field: 'canScanCheckin', key: 'checkin', label: 'Check-In', icon: ScanLine },
  { field: 'canScanPrasadam', key: 'prasadam', label: 'Prasadam', icon: Utensils },
  { field: 'canScanGift', key: 'gift', label: 'Gift / Kit', icon: Gift },
];

interface SevaVolunteersSectionProps {
  activeSeva: SevaRow[];
  pendingSeva: SevaRow[];
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  onTogglePermission: (row: SevaRow, field: PermField) => Promise<void>;
  onApprovePending: (
    volId: string,
    perms: { checkin: boolean; prasadam: boolean; gift: boolean }
  ) => Promise<void>;
  onRejectPending: (volId: string) => Promise<void>;
  onRevokeAccess: (volId: string) => Promise<void>;
}

function PermissionToggle({
  label,
  checked,
  saving,
  disabled,
  icon: Icon,
  onToggle,
}: {
  label: string;
  checked: boolean;
  saving: boolean;
  disabled: boolean;
  icon: typeof ScanLine;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled || saving}
      onClick={onToggle}
      className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center justify-between gap-2.5 transition disabled:opacity-60 ${
        checked
          ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
          : 'bg-slate-50 border-slate-200 text-slate-500 hover:border-slate-300'
      }`}
    >
      <span className="inline-flex items-center gap-1.5">
        {saving ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin text-saffron-500" />
        ) : (
          <Icon className={`w-3.5 h-3.5 ${checked ? 'text-emerald-600' : 'text-slate-400'}`} />
        )}
        <span>{label}</span>
      </span>

      <span
        aria-hidden="true"
        className={`w-9 h-5 rounded-full p-0.5 inline-flex items-center transition-colors shrink-0 ${
          checked ? 'bg-emerald-600 justify-end' : 'bg-slate-300 justify-start'
        }`}
      >
        <span className="w-4 h-4 rounded-full bg-white shadow-sm" />
      </span>
    </button>
  );
}

export function SevaVolunteersSection({
  activeSeva,
  pendingSeva,
  loading,
  error,
  onRefresh,
  onTogglePermission,
  onApprovePending,
  onRejectPending,
  onRevokeAccess,
}: SevaVolunteersSectionProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [pendingChecks, setPendingChecks] = useState<
    Record<string, { checkin: boolean; prasadam: boolean; gift: boolean }>
  >({});
  const [savingPermKey, setSavingPermKey] = useState<string | null>(null);
  const [savingRowId, setSavingRowId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    kind: 'success' | 'error';
    text: string;
  } | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const [confirmAction, setConfirmAction] = useState<
    | { type: 'REVOKE'; row: SevaRow }
    | { type: 'REJECT'; row: SevaRow }
    | null
  >(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  const getPendingSel = (id: string) =>
    pendingChecks[id] || { checkin: true, prasadam: false, gift: false };

  const handleToggle = async (row: SevaRow, field: PermField, label: string) => {
    const key = `${row.id}:${field}`;
    if (savingRowId === row.id) return;
    setSavingRowId(row.id);
    setSavingPermKey(key);
    setFeedback(null);
    try {
      await onTogglePermission(row, field);
      const nextState = !row[field] ? 'enabled' : 'disabled';
      setFeedback({
        kind: 'success',
        text: `${label} scanner ${nextState} for ${row.fullName}.`,
      });
    } catch (err) {
      setFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Could not update permission.',
      });
    } finally {
      setSavingRowId(null);
      setSavingPermKey(null);
    }
  };

  const handleApprove = async (p: SevaRow) => {
    const sel = getPendingSel(p.id);
    setSavingRowId(p.id);
    setFeedback(null);
    try {
      await onApprovePending(p.id, sel);
      setFeedback({
        kind: 'success',
        text: `Approved ${p.fullName} as Seva Volunteer.`,
      });
    } catch (err) {
      setFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Could not approve volunteer.',
      });
    } finally {
      setSavingRowId(null);
    }
  };

  const executeConfirmAction = async () => {
    if (!confirmAction) return;
    setConfirmBusy(true);
    setFeedback(null);
    try {
      if (confirmAction.type === 'REVOKE') {
        await onRevokeAccess(confirmAction.row.id);
        setFeedback({
          kind: 'success',
          text: `Removed Seva access for ${confirmAction.row.fullName}.`,
        });
      } else {
        await onRejectPending(confirmAction.row.id);
        setFeedback({
          kind: 'success',
          text: `Rejected Seva request for ${confirmAction.row.fullName}.`,
        });
      }
      setConfirmAction(null);
    } catch (err) {
      setFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Action failed.',
      });
    } finally {
      setConfirmBusy(false);
    }
  };

  const copySignupLink = () => {
    const url = `${window.location.origin}/volunteer-register`;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const columns: TableColumn<SevaRow>[] = [
    {
      key: 'volunteer',
      header: 'Volunteer',
      render: (v) => (
        <div>
          <div className="font-extrabold text-navy-900 text-sm">{v.fullName}</div>
          <div className="text-slate-500">
            {v.mobile || 'No mobile'} • {v.email}
          </div>
        </div>
      ),
    },
    {
      key: 'ids',
      header: 'Code & Pass ID',
      render: (v) => (
        <div>
          <div className="font-bold text-royal-600">{v.referralCode || '—'}</div>
          <div className="text-slate-400">{v.registrationId || '—'}</div>
        </div>
      ),
    },
    {
      key: 'permissions',
      header: 'Scanner Permissions (Toggle)',
      render: (v) => (
        <div className="flex flex-wrap gap-2">
          {PERM_CONFIG.map((perm) => (
            <PermissionToggle
              key={perm.field}
              label={perm.label}
              icon={perm.icon}
              checked={v[perm.field]}
              saving={savingPermKey === `${v.id}:${perm.field}`}
              disabled={savingRowId === v.id}
              onToggle={() => handleToggle(v, perm.field, perm.label)}
            />
          ))}
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      align: 'right',
      render: (v) => (
        <button
          type="button"
          onClick={() => setConfirmAction({ type: 'REVOKE', row: v })}
          className="min-h-[38px] px-3 py-1.5 rounded-xl bg-red-50 text-red-600 font-bold text-xs hover:bg-red-100 inline-flex items-center gap-1.5 transition whitespace-nowrap"
        >
          <UserX className="w-3.5 h-3.5" />
          Remove Access
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Seva Volunteers"
        badge={activeSeva.length}
        subtitle="Approve volunteers and toggle Check-In, Prasadam, or Gift / Kit scanner permissions."
        actions={
          <>
            <SecondaryButton
              onClick={onRefresh}
              loading={loading}
              icon={<RefreshCw className="w-3.5 h-3.5" />}
            >
              Refresh
            </SecondaryButton>
            <PrimaryButton
              onClick={() => setModalOpen(true)}
              icon={<UserCheck className="w-4 h-4" />}
            >
              <span>Add Seva Volunteer</span>
              {pendingSeva.length > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-white text-saffron-600 text-[11px] font-black">
                  {pendingSeva.length}
                </span>
              )}
            </PrimaryButton>
          </>
        }
      />

      {feedback && (
        <div
          className={`rounded-2xl border px-4 py-3 text-xs sm:text-sm font-bold flex items-center justify-between gap-2 ${
            feedback.kind === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            {feedback.kind === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            )}
            {feedback.text}
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs underline font-semibold"
          >
            Dismiss
          </button>
        </div>
      )}

      {pendingSeva.length > 0 && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs sm:text-sm font-extrabold text-amber-950">
                {pendingSeva.length} volunteer {pendingSeva.length === 1 ? 'request' : 'requests'} waiting for approval
              </p>
              <p className="text-xs text-amber-800">
                Review and assign scanner access before they can scan passes.
              </p>
            </div>
          </div>
          <PrimaryButton onClick={() => setModalOpen(true)} className="shrink-0">
            Review Requests ({pendingSeva.length})
          </PrimaryButton>
        </div>
      )}

      {error && <ErrorState message={error} onRetry={onRefresh} />}

      {loading && activeSeva.length === 0 && !error && (
        <LoadingState label="Loading Seva Volunteers..." />
      )}

      {!loading && !error && activeSeva.length === 0 && (
        <EmptyState
          icon={<ShieldCheck className="w-6 h-6 text-royal-600" />}
          title="No approved Seva Volunteers yet"
          description="Volunteers sign up via the volunteer registration link and appear in the approval queue."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <PrimaryButton onClick={() => setModalOpen(true)} icon={<UserCheck className="w-4 h-4" />}>
                Review Pending ({pendingSeva.length})
              </PrimaryButton>
              <SecondaryButton onClick={copySignupLink} icon={<Copy className="w-4 h-4" />}>
                {copiedLink ? 'Copied Link!' : 'Copy Signup URL'}
              </SecondaryButton>
            </div>
          }
        />
      )}

      {activeSeva.length > 0 && (
        <>
          <ResponsiveTable
            columns={columns}
            rows={activeSeva}
            rowKey={(v) => v.id}
          />

          <div className="lg:hidden space-y-3">
            {activeSeva.map((v) => (
              <MobileDataCard
                key={v.id}
                title={v.fullName}
                subtitle={v.referralCode || 'No invite code'}
                badge={
                  v.registrationId ? (
                    <StatusBadge label={v.registrationId} tone="info" />
                  ) : undefined
                }
                meta={
                  <div className="space-y-1">
                    <div>
                      <span className="font-bold text-slate-500">Mobile: </span>
                      <span className="font-semibold text-navy-900">{v.mobile || '—'}</span>
                    </div>
                    <div className="truncate">
                      <span className="font-bold text-slate-500">Email: </span>
                      <span>{v.email}</span>
                    </div>
                  </div>
                }
                actions={
                  <button
                    type="button"
                    onClick={() => setConfirmAction({ type: 'REVOKE', row: v })}
                    className="w-full sm:w-auto min-h-[42px] px-3.5 py-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 text-xs font-bold inline-flex items-center justify-center gap-1.5"
                  >
                    <UserX className="w-4 h-4" />
                    Remove Access
                  </button>
                }
              >
                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                    Scanner Permissions
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {PERM_CONFIG.map((perm) => (
                      <PermissionToggle
                        key={perm.field}
                        label={perm.label}
                        icon={perm.icon}
                        checked={v[perm.field]}
                        saving={savingPermKey === `${v.id}:${perm.field}`}
                        disabled={savingRowId === v.id}
                        onToggle={() => handleToggle(v, perm.field, perm.label)}
                      />
                    ))}
                  </div>
                </div>
              </MobileDataCard>
            ))}
          </div>
        </>
      )}

      {/* APPROVE SEVA VOLUNTEERS MODAL */}
      <FormModal
        open={modalOpen}
        title="Approve Seva Volunteers"
        subtitle="Select scanner permissions for pending volunteer signups"
        headerVariant="navy"
        maxWidthClass="sm:max-w-xl"
        onClose={() => setModalOpen(false)}
      >
        <div className="p-4 sm:p-5 space-y-3">
          {pendingSeva.length === 0 ? (
            <div className="py-6 text-center space-y-3">
              <p className="text-sm font-bold text-navy-900">
                No pending Seva Volunteer requests right now.
              </p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Share the volunteer signup link in your Seva group. New registrations appear here automatically for 1-tap approval.
              </p>
              <SecondaryButton
                onClick={copySignupLink}
                icon={<Copy className="w-4 h-4" />}
              >
                {copiedLink ? 'Copied /volunteer-register!' : 'Copy Volunteer Signup Link'}
              </SecondaryButton>
            </div>
          ) : (
            pendingSeva.map((p) => {
              const sel = getPendingSel(p.id);
              const isRowBusy = savingRowId === p.id;
              return (
                <div
                  key={p.id}
                  className="rounded-2xl border border-slate-200 p-4 space-y-3 bg-cream-50"
                >
                  <div className="space-y-0.5">
                    <div className="font-extrabold text-navy-900 text-sm">{p.fullName}</div>
                    <div className="text-xs text-slate-600 break-words">
                      {p.mobile || 'No mobile'} • {p.email}
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-slate-200/80">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Assign Scanner Access
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {PERM_CONFIG.map((item) => (
                        <PermissionToggle
                          key={item.key}
                          label={item.label}
                          icon={item.icon}
                          checked={sel[item.key]}
                          saving={false}
                          disabled={isRowBusy}
                          onToggle={() =>
                            setPendingChecks((prev) => ({
                              ...prev,
                              [p.id]: { ...sel, [item.key]: !sel[item.key] },
                            }))
                          }
                        />
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      disabled={isRowBusy}
                      onClick={() => setConfirmAction({ type: 'REJECT', row: p })}
                      className="min-h-[42px] px-3 py-2 rounded-xl bg-red-50 text-red-600 text-xs font-bold hover:bg-red-100 transition disabled:opacity-50"
                    >
                      Reject
                    </button>
                    <PrimaryButton
                      onClick={() => handleApprove(p)}
                      loading={isRowBusy}
                      fullWidth
                      className="min-h-[42px]"
                    >
                      Approve Volunteer
                    </PrimaryButton>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </FormModal>

      <ConfirmationDialog
        open={Boolean(confirmAction)}
        title={
          confirmAction?.type === 'REVOKE'
            ? 'Remove Seva Volunteer Access?'
            : 'Reject Volunteer Request?'
        }
        description={
          confirmAction?.type === 'REVOKE'
            ? `This will revoke scanner access and cancel the SEVA QR pass for ${confirmAction.row.fullName}.`
            : confirmAction
            ? `This will decline ${confirmAction.row.fullName}'s Seva Volunteer signup request.`
            : ''
        }
        confirmLabel={
          confirmAction?.type === 'REVOKE' ? 'Remove Access' : 'Reject Request'
        }
        loading={confirmBusy}
        onCancel={() => setConfirmAction(null)}
        onConfirm={executeConfirmAction}
      />
    </div>
  );
}
