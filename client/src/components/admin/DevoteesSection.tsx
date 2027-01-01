import { useState } from 'react';
import { ChevronLeft, ChevronRight, RefreshCw, Trash2, Users } from 'lucide-react';
import { SecondaryButton } from './Buttons';
import { ConfirmationDialog } from './ConfirmationDialog';
import { EmptyState, ErrorState, LoadingState } from './FeedbackStates';
import { MobileDataCard } from './MobileDataCard';
import { PageHeader } from './PageHeader';
import { ResponsiveTable, type TableColumn } from './ResponsiveTable';
import { SearchBar } from './SearchBar';
import { StatusBadge } from './StatusBadge';

export interface DevoteeRow {
  id: string;
  registrationId: string;
  fullName: string;
  mobile: string | null;
  email: string | null;
  city: string | null;
  referredByCode: string | null;
  inviterName: string | null;
  checkedInAt: string | null;
  prasadamAt: string | null;
  giftAt: string | null;
  createdAt?: string;
}

interface DevoteesSectionProps {
  devotees: DevoteeRow[];
  total: number;
  page: number;
  limit: number;
  search: string;
  loading: boolean;
  error: string | null;
  onSearchChange: (q: string) => void;
  onSearchSubmit: (q?: string) => void;
  onPageChange: (nextPage: number) => void;
  onRefresh: () => void;
  onDelete: (id: string) => Promise<void>;
}

export function DevoteesSection({
  devotees,
  total,
  page,
  limit,
  search,
  loading,
  error,
  onSearchChange,
  onSearchSubmit,
  onPageChange,
  onRefresh,
  onDelete,
}: DevoteesSectionProps) {
  const [deleteTarget, setDeleteTarget] = useState<DevoteeRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await onDelete(deleteTarget.id);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const columns: TableColumn<DevoteeRow>[] = [
    {
      key: 'identity',
      header: 'ID & Name',
      render: (d) => (
        <div>
          <div className="font-extrabold text-navy-900 text-sm">{d.fullName}</div>
          <div className="text-saffron-600 font-bold text-xs">{d.registrationId}</div>
        </div>
      ),
    },
    {
      key: 'contact',
      header: 'Contact',
      render: (d) => (
        <div>
          <div className="font-semibold text-navy-900">{d.mobile || '—'}</div>
          <div className="text-slate-500 truncate max-w-[220px]">{d.email || '—'}</div>
        </div>
      ),
    },
    {
      key: 'invitedBy',
      header: 'Invited By',
      render: (d) =>
        d.referredByCode ? (
          <StatusBadge label={d.inviterName || d.referredByCode} tone="info" />
        ) : (
          <span className="text-slate-400 font-medium">Direct</span>
        ),
    },
    {
      key: 'status',
      header: 'Event-Day Status',
      render: (d) => (
        <div className="flex flex-wrap gap-1.5">
          <StatusBadge done={Boolean(d.checkedInAt)} label="Entry" />
          <StatusBadge done={Boolean(d.prasadamAt)} label="Prasadam" />
          <StatusBadge done={Boolean(d.giftAt)} label="Gift" />
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Action',
      align: 'right',
      render: (d) => (
        <button
          type="button"
          onClick={() => setDeleteTarget(d)}
          title="Delete & Revoke QR"
          aria-label={`Delete ${d.fullName}`}
          className="w-9 h-9 rounded-xl text-red-600 hover:bg-red-50 inline-flex items-center justify-center transition"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Devotees"
        badge={total}
        subtitle="Regular registered devotees (VIP guests are managed in VIPs)."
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

      <SearchBar
        value={search}
        onChange={onSearchChange}
        onSubmit={() => onSearchSubmit(search)}
        onClear={() => onSearchSubmit('')}
        placeholder="Search by Name, Mobile, Email, or ABH27 ID..."
        loading={loading}
      />

      {error && <ErrorState message={error} onRetry={onRefresh} />}

      {loading && devotees.length === 0 && !error && (
        <LoadingState label="Loading devotees..." />
      )}

      {!loading && !error && devotees.length === 0 && (
        <EmptyState
          icon={<Users className="w-6 h-6" />}
          title={search ? 'No matching devotees found' : 'No devotees registered yet'}
          description={
            search
              ? 'Try searching by a different name, 10-digit mobile, email, or Registration ID.'
              : 'Registered public participants will appear here.'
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
            ) : undefined
          }
        />
      )}

      {devotees.length > 0 && (
        <>
          <ResponsiveTable
            columns={columns}
            rows={devotees}
            rowKey={(d) => d.id}
          />

          <div className="lg:hidden space-y-3">
            {devotees.map((d) => (
              <MobileDataCard
                key={d.id}
                title={d.fullName}
                subtitle={d.registrationId}
                badge={
                  d.referredByCode ? (
                    <StatusBadge label={d.inviterName || d.referredByCode} tone="info" />
                  ) : (
                    <StatusBadge label="Direct" tone="neutral" />
                  )
                }
                meta={
                  <div className="grid grid-cols-1 gap-1 pt-0.5">
                    <div>
                      <span className="font-bold text-slate-500">Mobile: </span>
                      <span className="font-semibold text-navy-900">{d.mobile || '—'}</span>
                    </div>
                    <div className="truncate">
                      <span className="font-bold text-slate-500">Email: </span>
                      <span>{d.email || '—'}</span>
                    </div>
                  </div>
                }
                statuses={
                  <>
                    <StatusBadge done={Boolean(d.checkedInAt)} label="Entry" />
                    <StatusBadge done={Boolean(d.prasadamAt)} label="Prasadam" />
                    <StatusBadge done={Boolean(d.giftAt)} label="Gift" />
                  </>
                }
                expandableContent={
                  <div className="space-y-1">
                    <div>
                      <span className="font-bold text-slate-500">City: </span>
                      <span>{d.city || '—'}</span>
                    </div>
                    {d.referredByCode && (
                      <div>
                        <span className="font-bold text-slate-500">Invite Code: </span>
                        <span>{d.referredByCode}</span>
                      </div>
                    )}
                  </div>
                }
                actions={
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(d)}
                    className="min-h-[40px] px-3 py-1.5 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 text-xs font-bold inline-flex items-center gap-1.5 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete &amp; Revoke
                  </button>
                }
              />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between gap-2 bg-white rounded-2xl border border-slate-200 px-4 py-3 text-xs">
              <span className="font-bold text-slate-500">
                Page {page} of {totalPages}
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

      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        title="Delete Devotee Record?"
        description={
          deleteTarget
            ? `This will remove ${deleteTarget.fullName} (${deleteTarget.registrationId}) from active registrations and immediately revoke their QR pass.`
            : ''
        }
        confirmLabel="Delete & Revoke QR"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
