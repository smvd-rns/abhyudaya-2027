import { useState } from 'react';
import { CheckCircle2, Crown, Plus, QrCode, RefreshCw, Trash2 } from 'lucide-react';
import type { EntryPass } from '../../types';
import { PrimaryButton, SecondaryButton } from './Buttons';
import { ConfirmationDialog } from './ConfirmationDialog';
import { EmptyState, ErrorState, LoadingState } from './FeedbackStates';
import { FormModal } from './FormModal';
import { MobileDataCard } from './MobileDataCard';
import { PageHeader } from './PageHeader';
import { ResponsiveTable, type TableColumn } from './ResponsiveTable';
import { SearchBar } from './SearchBar';
import { StatusBadge } from './StatusBadge';

export interface VipRow {
  id: string;
  registrationId: string;
  fullName: string;
  mobile: string | null;
  invitedBy: string | null;
  designation: string | null;
  addedByAdminName: string | null;
  category: 'VIP';
  qrToken: string | null;
  checkedInAt: string | null;
  prasadamAt: string | null;
  giftAt: string | null;
  createdAt: string;
}

interface VipsSectionProps {
  vips: VipRow[];
  search: string;
  loading: boolean;
  error: string | null;
  onSearchChange: (q: string) => void;
  onSearchSubmit: (q?: string) => void;
  onRefresh: () => void;
  onCreateVip: (payload: {
    fullName: string;
    invitedBy: string;
    mobile: string;
    designation: string;
  }) => Promise<VipRow>;
  onDeleteVip: (id: string) => Promise<void>;
  onPreviewPass: (pass: EntryPass) => void;
}

function toEntryPass(v: VipRow): EntryPass {
  return {
    id: v.id,
    registrationId: v.registrationId,
    fullName: v.fullName,
    email: null,
    mobile: v.mobile,
    category: 'VIP',
    city: null,
    district: null,
    qrToken: v.qrToken,
    checkedInAt: v.checkedInAt,
    checkedInGate: null,
    prasadamAt: v.prasadamAt,
    giftAt: v.giftAt,
    createdAt: v.createdAt || new Date().toISOString(),
  };
}

export function VipsSection({
  vips,
  search,
  loading,
  error,
  onSearchChange,
  onSearchSubmit,
  onRefresh,
  onCreateVip,
  onDeleteVip,
  onPreviewPass,
}: VipsSectionProps) {
  const [addOpen, setAddOpen] = useState(false);
  const [vipName, setVipName] = useState('');
  const [vipInvitedBy, setVipInvitedBy] = useState('');
  const [vipMobile, setVipMobile] = useState('');
  const [vipDesignation, setVipDesignation] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<VipRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const openModal = () => {
    setFormError(null);
    setAddOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (vipName.trim().length < 2) {
      setFormError('VIP Name must be at least 2 characters.');
      return;
    }
    if (vipInvitedBy.trim().length < 2) {
      setFormError('Please enter who invited this VIP.');
      return;
    }
    if (vipMobile.trim() !== '' && !/^[6-9]\d{9}$/.test(vipMobile.trim())) {
      setFormError('Enter a valid 10-digit Indian mobile number (starting 6–9) or leave blank.');
      return;
    }

    setSaving(true);
    try {
      const created = await onCreateVip({
        fullName: vipName.trim(),
        invitedBy: vipInvitedBy.trim(),
        mobile: vipMobile.trim(),
        designation: vipDesignation.trim(),
      });
      setAddOpen(false);
      setVipName('');
      setVipInvitedBy('');
      setVipMobile('');
      setVipDesignation('');
      setSuccessMsg(`VIP pass created for ${created.fullName} (${created.registrationId}).`);
      onPreviewPass(toEntryPass(created));
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to create VIP.');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await onDeleteVip(deleteTarget.id);
      setSuccessMsg(`Removed VIP pass for ${deleteTarget.fullName}.`);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const columns: TableColumn<VipRow>[] = [
    {
      key: 'name',
      header: 'VIP Guest',
      render: (v) => (
        <div>
          <div className="font-extrabold text-navy-900 text-sm flex items-center gap-1.5">
            <Crown className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span>{v.fullName}</span>
          </div>
          <div className="text-saffron-600 font-bold text-xs">{v.registrationId}</div>
        </div>
      ),
    },
    {
      key: 'contact',
      header: 'Mobile / Designation',
      render: (v) => (
        <div>
          <div className="font-semibold text-navy-900">{v.mobile || '—'}</div>
          <div className="text-slate-500">{v.designation || '—'}</div>
        </div>
      ),
    },
    {
      key: 'invitedBy',
      header: 'Invited By',
      render: (v) => (
        <div>
          <div className="font-bold text-navy-900">{v.invitedBy || '—'}</div>
          <div className="text-[11px] text-slate-400">
            Added by {v.addedByAdminName || 'Admin'}
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (v) => (
        <div className="flex flex-wrap gap-1.5">
          <StatusBadge done={Boolean(v.checkedInAt)} label="Entry" />
          <StatusBadge done={Boolean(v.prasadamAt)} label="Prasadam" />
          <StatusBadge done={Boolean(v.giftAt)} label="Gift" />
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Pass / Delete',
      align: 'right',
      render: (v) => (
        <div className="inline-flex items-center justify-end gap-1.5 whitespace-nowrap">
          <button
            type="button"
            onClick={() => onPreviewPass(toEntryPass(v))}
            className="min-h-[36px] px-3 py-1.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-xs inline-flex items-center gap-1.5 transition"
          >
            <QrCode className="w-3.5 h-3.5" />
            Pass
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(v)}
            title="Delete VIP"
            aria-label={`Delete ${v.fullName}`}
            className="w-9 h-9 rounded-xl text-red-600 hover:bg-red-50 inline-flex items-center justify-center transition"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="VIP Guests"
        badge={vips.length}
        subtitle="Create instant VIP QR passes and monitor entry, prasadam and gift status."
        actions={
          <>
            <SecondaryButton
              onClick={onRefresh}
              loading={loading}
              icon={<RefreshCw className="w-3.5 h-3.5" />}
            >
              Refresh
            </SecondaryButton>
            <PrimaryButton onClick={openModal} icon={<Plus className="w-4 h-4" />}>
              Add VIP
            </PrimaryButton>
          </>
        }
      />

      {successMsg && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs sm:text-sm font-bold text-emerald-800 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            {successMsg}
          </span>
          <button
            type="button"
            onClick={() => setSuccessMsg(null)}
            className="text-xs underline font-semibold text-emerald-700"
          >
            Dismiss
          </button>
        </div>
      )}

      <SearchBar
        value={search}
        onChange={onSearchChange}
        onSubmit={() => onSearchSubmit(search)}
        onClear={() => onSearchSubmit('')}
        placeholder="Search VIP name, mobile, ID, or Invited By..."
        loading={loading}
      />

      {error && <ErrorState message={error} onRetry={onRefresh} />}

      {loading && vips.length === 0 && !error && (
        <LoadingState label="Loading VIP guests..." />
      )}

      {!loading && !error && vips.length === 0 && (
        <EmptyState
          icon={<Crown className="w-6 h-6 text-amber-500" />}
          title={search ? 'No matching VIP guests found' : 'No VIP guests added yet'}
          description={
            search
              ? 'Try clearing your search filter or check the spelling.'
              : 'Tap "Add VIP" to generate a VIP pass right away.'
          }
          action={
            search ? (
              <SecondaryButton
                onClick={() => {
                  onSearchChange('');
                  onSearchSubmit('');
                }}
              >
                Clear Search
              </SecondaryButton>
            ) : (
              <PrimaryButton onClick={openModal} icon={<Plus className="w-4 h-4" />}>
                Add VIP
              </PrimaryButton>
            )
          }
        />
      )}

      {vips.length > 0 && (
        <>
          <ResponsiveTable
            columns={columns}
            rows={vips}
            rowKey={(v) => v.id}
            headerClassName="bg-amber-50/75 border-b border-amber-200 text-amber-950"
          />

          <div className="lg:hidden space-y-3">
            {vips.map((v) => (
              <MobileDataCard
                key={v.id}
                highlight
                title={
                  <span className="inline-flex items-center gap-1.5">
                    <Crown className="w-4 h-4 text-amber-500 shrink-0" />
                    <span>{v.fullName}</span>
                  </span>
                }
                subtitle={v.registrationId}
                badge={<StatusBadge label="VIP" tone="warning" />}
                meta={
                  <div className="space-y-1">
                    <div>
                      <span className="font-bold text-slate-500">Invited By: </span>
                      <span className="font-bold text-navy-900">{v.invitedBy || '—'}</span>
                    </div>
                    <div>
                      <span className="font-bold text-slate-500">Mobile: </span>
                      <span>{v.mobile || '—'}</span>
                    </div>
                  </div>
                }
                statuses={
                  <>
                    <StatusBadge done={Boolean(v.checkedInAt)} label="Entry" />
                    <StatusBadge done={Boolean(v.prasadamAt)} label="Prasadam" />
                    <StatusBadge done={Boolean(v.giftAt)} label="Gift" />
                  </>
                }
                expandableContent={
                  <div className="space-y-1">
                    <div>
                      <span className="font-bold text-slate-500">Designation / Org: </span>
                      <span>{v.designation || '—'}</span>
                    </div>
                    <div>
                      <span className="font-bold text-slate-500">Added By: </span>
                      <span>{v.addedByAdminName || 'Admin'}</span>
                    </div>
                  </div>
                }
                actions={
                  <div className="flex items-center justify-end gap-2 w-full">
                    <button
                      type="button"
                      onClick={() => onPreviewPass(toEntryPass(v))}
                      className="flex-1 sm:flex-initial min-h-[42px] px-3.5 py-2 rounded-xl bg-navy-900 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
                    >
                      <QrCode className="w-4 h-4" />
                      View QR Pass
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(v)}
                      className="min-h-[42px] px-3.5 py-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 text-xs font-bold inline-flex items-center justify-center gap-1.5"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </button>
                  </div>
                }
              />
            ))}
          </div>
        </>
      )}

      {/* ADD VIP MODAL */}
      <FormModal
        open={addOpen}
        title="Add VIP Guest"
        subtitle="Generates an instant VIP QR Pass ready to view or share"
        onClose={() => !saving && setAddOpen(false)}
      >
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              VIP Name *
            </label>
            <input
              type="text"
              required
              value={vipName}
              onChange={(e) => setVipName(e.target.value)}
              placeholder="Type VIP guest full name"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-navy-900 focus:border-saffron-500 focus:ring-2 focus:ring-saffron-400/20 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Invited By *
            </label>
            <input
              type="text"
              required
              value={vipInvitedBy}
              onChange={(e) => setVipInvitedBy(e.target.value)}
              placeholder="Who invited this VIP?"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-navy-900 focus:border-saffron-500 focus:ring-2 focus:ring-saffron-400/20 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Mobile Number <span className="font-normal text-slate-400">(Optional)</span>
            </label>
            <input
              type="tel"
              inputMode="numeric"
              maxLength={10}
              value={vipMobile}
              onChange={(e) => setVipMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
              placeholder="10-digit mobile"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-navy-900 focus:border-saffron-500 focus:ring-2 focus:ring-saffron-400/20 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Designation / Organisation{' '}
              <span className="font-normal text-slate-400">(Optional)</span>
            </label>
            <input
              type="text"
              value={vipDesignation}
              onChange={(e) => setVipDesignation(e.target.value)}
              placeholder="e.g., Director, CIDCO"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-navy-900 focus:border-saffron-500 focus:ring-2 focus:ring-saffron-400/20 focus:outline-none"
            />
          </div>

          {formError && (
            <div className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
              {formError}
            </div>
          )}

          <div className="pt-1 flex flex-col-reverse sm:flex-row gap-2.5">
            <SecondaryButton
              onClick={() => setAddOpen(false)}
              disabled={saving}
              className="sm:w-1/3"
            >
              Cancel
            </SecondaryButton>
            <PrimaryButton type="submit" loading={saving} className="sm:flex-1">
              {saving ? 'Generating VIP Pass...' : 'Create VIP & Generate QR Pass'}
            </PrimaryButton>
          </div>
        </form>
      </FormModal>

      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        title="Delete VIP Guest?"
        description={
          deleteTarget
            ? `This will remove ${deleteTarget.fullName} (${deleteTarget.registrationId}) and revoke their VIP QR pass.`
            : ''
        }
        confirmLabel="Delete VIP"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
