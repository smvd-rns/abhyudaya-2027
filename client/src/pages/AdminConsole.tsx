import { useCallback, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { apiFetch, downloadApiCsv } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { DigitalPassCard } from '../components/DigitalPassCard';
import { AdminShell, type AdminTab } from '../components/admin/AdminShell';
import { OverviewSection } from '../components/admin/OverviewSection';
import { InsightsSection } from '../components/admin/InsightsSection';
import { DevoteesSection, type DevoteeRow } from '../components/admin/DevoteesSection';
import { VipsSection, type VipRow } from '../components/admin/VipsSection';
import { SevaVolunteersSection, type SevaRow } from '../components/admin/SevaVolunteersSection';
import {
  VolunteerInvitesSection,
  type VolunteerInviteSummary,
  type VolunteerInvitee,
} from '../components/admin/VolunteerInvitesSection';
import {
  AmbassadorsSection,
  type AmbassadorDetailData,
  type AmbassadorRow,
  type AmbassadorSummaryStats,
} from '../components/admin/AmbassadorsSection';
import type { AdminOverview, EntryPass } from '../types';

export function AdminConsole({ initialTab = 'OVERVIEW' }: { initialTab?: AdminTab } = {}) {
  const navigate = useNavigate();
  const { user, loading, logout } = useAuth();

  const [tab, setTab] = useState<AdminTab>(initialTab);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  // Overview state
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [overviewLoading, setOverviewLoading] = useState(false);
  const [overviewError, setOverviewError] = useState<string | null>(null);

  // Devotees state
  const [devotees, setDevotees] = useState<DevoteeRow[]>([]);
  const [devoteeTotal, setDevoteeTotal] = useState(0);
  const [devoteePage, setDevoteePage] = useState(1);
  const [devoteeLimit, setDevoteeLimit] = useState(25);
  const [devoteeSearch, setDevoteeSearch] = useState('');
  const [devoteesLoading, setDevoteesLoading] = useState(false);
  const [devoteesError, setDevoteesError] = useState<string | null>(null);

  // VIPs state
  const [vips, setVips] = useState<VipRow[]>([]);
  const [vipSearch, setVipSearch] = useState('');
  const [vipsLoading, setVipsLoading] = useState(false);
  const [vipsError, setVipsError] = useState<string | null>(null);
  const [previewPass, setPreviewPass] = useState<EntryPass | null>(null);

  // Seva Volunteers state
  const [activeSeva, setActiveSeva] = useState<SevaRow[]>([]);
  const [pendingSeva, setPendingSeva] = useState<SevaRow[]>([]);
  const [sevaLoading, setSevaLoading] = useState(false);
  const [sevaError, setSevaError] = useState<string | null>(null);

  // Volunteer Invites state
  const [inviteVols, setInviteVols] = useState<VolunteerInviteSummary[]>([]);
  const [selectedVolId, setSelectedVolId] = useState('');
  const [volInvitees, setVolInvitees] = useState<VolunteerInvitee[]>([]);
  const [invitesLoading, setInvitesLoading] = useState(false);
  const [inviteesLoading, setInviteesLoading] = useState(false);
  const [invitesError, setInvitesError] = useState<string | null>(null);

  // Universal Ambassadors state
  const [ambSummary, setAmbSummary] = useState<AmbassadorSummaryStats | null>(null);
  const [ambassadors, setAmbassadors] = useState<AmbassadorRow[]>([]);
  const [ambTotal, setAmbTotal] = useState(0);
  const [ambPage, setAmbPage] = useState(1);
  const [ambLimit, setAmbLimit] = useState(25);
  const [ambSearch, setAmbSearch] = useState('');
  const [ambSort, setAmbSort] = useState('referrals_desc');
  const [ambRoleFilter, setAmbRoleFilter] = useState('ALL');
  const [ambActivityFilter, setAmbActivityFilter] = useState('ALL');
  const [ambLoading, setAmbLoading] = useState(false);
  const [ambError, setAmbError] = useState<string | null>(null);
  const [ambDetail, setAmbDetail] = useState<AmbassadorDetailData | null>(null);
  const [ambDetailLoading, setAmbDetailLoading] = useState(false);
  const [ambDetailError, setAmbDetailError] = useState<string | null>(null);
  const [ambExporting, setAmbExporting] = useState(false);

  useEffect(() => {
    if (!loading && (!user || user.role !== 'ADMIN')) {
      navigate('/');
    }
  }, [loading, user, navigate]);

  const loadOverview = useCallback(async () => {
    setOverviewLoading(true);
    setOverviewError(null);
    try {
      const data = await apiFetch<AdminOverview>('/admin/overview');
      setOverview(data);
    } catch (err) {
      setOverviewError(err instanceof Error ? err.message : 'Failed to load overview.');
    } finally {
      setOverviewLoading(false);
    }
  }, []);

  const loadDevotees = useCallback(
    async (q = devoteeSearch, page = devoteePage) => {
      setDevoteesLoading(true);
      setDevoteesError(null);
      try {
        const data = await apiFetch<{
          total: number;
          page: number;
          limit: number;
          devotees: DevoteeRow[];
        }>(`/admin/devotees?q=${encodeURIComponent(q)}&page=${page}`);
        setDevotees(data.devotees);
        setDevoteeTotal(data.total);
        setDevoteePage(data.page);
        setDevoteeLimit(data.limit);
      } catch (err) {
        setDevoteesError(err instanceof Error ? err.message : 'Failed to load devotees.');
      } finally {
        setDevoteesLoading(false);
      }
    },
    [devoteeSearch, devoteePage]
  );

  const loadVips = useCallback(
    async (q = vipSearch) => {
      setVipsLoading(true);
      setVipsError(null);
      try {
        const data = await apiFetch<{ vips: VipRow[] }>(
          `/admin/vips?q=${encodeURIComponent(q)}`
        );
        setVips(data.vips);
      } catch (err) {
        setVipsError(err instanceof Error ? err.message : 'Failed to load VIP guests.');
      } finally {
        setVipsLoading(false);
      }
    },
    [vipSearch]
  );

  const loadSeva = useCallback(async () => {
    setSevaLoading(true);
    setSevaError(null);
    try {
      const data = await apiFetch<{ active: SevaRow[]; pending: SevaRow[] }>(
        '/admin/seva-volunteers'
      );
      setActiveSeva(data.active);
      setPendingSeva(data.pending);
    } catch (err) {
      setSevaError(err instanceof Error ? err.message : 'Failed to load Seva Volunteers.');
    } finally {
      setSevaLoading(false);
    }
  }, []);

  const loadInvites = useCallback(
    async (volunteerId = selectedVolId, isDetailFetch = false) => {
      if (isDetailFetch) {
        setInviteesLoading(true);
      } else {
        setInvitesLoading(true);
      }
      setInvitesError(null);
      try {
        const data = await apiFetch<{
          volunteers: VolunteerInviteSummary[];
          invitees: VolunteerInvitee[];
        }>(`/admin/volunteer-invites?volunteerId=${encodeURIComponent(volunteerId)}`);
        setInviteVols(data.volunteers);
        setVolInvitees(data.invitees);
      } catch (err) {
        setInvitesError(
          err instanceof Error ? err.message : 'Failed to load volunteer outreach.'
        );
      } finally {
        setInvitesLoading(false);
        setInviteesLoading(false);
      }
    },
    [selectedVolId]
  );

  const loadAmbassadors = useCallback(
    async (
      opts: {
        q?: string;
        page?: number;
        sort?: string;
        roleFilter?: string;
        activityFilter?: string;
      } = {}
    ) => {
      const q = opts.q ?? ambSearch;
      const page = opts.page ?? ambPage;
      const sort = opts.sort ?? ambSort;
      const roleFilter = opts.roleFilter ?? ambRoleFilter;
      const activityFilter = opts.activityFilter ?? ambActivityFilter;

      setAmbLoading(true);
      setAmbError(null);
      try {
        const params = new URLSearchParams({
          q,
          page: String(page),
          limit: '25',
          sort,
          roleFilter,
          activityFilter,
        });
        const data = await apiFetch<{
          summary: AmbassadorSummaryStats;
          total: number;
          page: number;
          limit: number;
          ambassadors: AmbassadorRow[];
        }>(`/admin/ambassadors?${params.toString()}`);

        setAmbSummary(data.summary);
        setAmbassadors(data.ambassadors);
        setAmbTotal(data.total);
        setAmbPage(data.page);
        setAmbLimit(data.limit);
      } catch (err) {
        setAmbError(err instanceof Error ? err.message : 'Failed to load ambassadors.');
      } finally {
        setAmbLoading(false);
      }
    },
    [ambSearch, ambPage, ambSort, ambRoleFilter, ambActivityFilter]
  );

  const loadAmbassadorDetail = useCallback(async (ambassadorId: string) => {
    setAmbDetailLoading(true);
    setAmbDetailError(null);
    setAmbDetail(null);
    try {
      const data = await apiFetch<AmbassadorDetailData>(`/admin/ambassadors/${ambassadorId}`);
      setAmbDetail(data);
    } catch (err) {
      setAmbDetailError(
        err instanceof Error ? err.message : 'Failed to load ambassador referrals.'
      );
    } finally {
      setAmbDetailLoading(false);
    }
  }, []);

  const handleExportAmbassadors = async (
    type: 'summary' | 'referrals',
    ambassadorId?: string
  ) => {
    setAmbExporting(true);
    try {
      const params = new URLSearchParams({
        type,
        q: ambSearch,
        roleFilter: ambRoleFilter,
        activityFilter: ambActivityFilter,
      });
      if (ambassadorId) params.set('ambassadorId', ambassadorId);
      const filename =
        type === 'referrals'
          ? `abhyudaya-referrals-${ambassadorId ? ambassadorId.slice(0, 8) : 'all'}.csv`
          : 'abhyudaya-ambassadors.csv';
      await downloadApiCsv(`/admin/ambassadors/export?${params.toString()}`, filename);
    } catch (err) {
      setAmbError(err instanceof Error ? err.message : 'Export failed.');
    } finally {
      setAmbExporting(false);
    }
  };

  // Preload pending Seva count on initial Admin login so sidebar badge is always accurate
  useEffect(() => {
    if (!user || user.role !== 'ADMIN') return;
    apiFetch<{ active: SevaRow[]; pending: SevaRow[] }>('/admin/seva-volunteers')
      .then((data) => {
        setActiveSeva(data.active);
        setPendingSeva(data.pending);
      })
      .catch(() => {});
  }, [user]);

  useEffect(() => {
    if (!user || user.role !== 'ADMIN') return;
    if (tab === 'OVERVIEW') loadOverview();
    if (tab === 'DEVOTEES') loadDevotees();
    if (tab === 'VIPS') loadVips();
    if (tab === 'SEVA') loadSeva();
    if (tab === 'INVITES') loadInvites();
    if (tab === 'AMBASSADORS') loadAmbassadors();
  }, [tab, user, loadOverview, loadDevotees, loadVips, loadSeva, loadInvites, loadAmbassadors]);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream-50 font-bold text-navy-900">
        Loading Admin Console...
      </div>
    );
  }

  return (
    <>
      <AdminShell
        activeTab={tab}
        onSelectTab={setTab}
        pendingSevaCount={pendingSeva.length}
        adminName={user.fullName}
        onOpenScanner={() => navigate('/seva?view=scanner')}
        onLogout={async () => {
          await logout();
          navigate('/');
        }}
      >
        {tab === 'OVERVIEW' && (
          <OverviewSection
            overview={overview}
            loading={overviewLoading}
            error={overviewError}
            onRefresh={loadOverview}
          />
        )}

        {tab === 'INSIGHTS' && <InsightsSection />}

        {tab === 'DEVOTEES' && (
          <DevoteesSection
            devotees={devotees}
            total={devoteeTotal}
            page={devoteePage}
            limit={devoteeLimit}
            search={devoteeSearch}
            loading={devoteesLoading}
            error={devoteesError}
            onSearchChange={setDevoteeSearch}
            onSearchSubmit={(q = devoteeSearch) => {
              setDevoteePage(1);
              loadDevotees(q, 1);
            }}
            onPageChange={(nextPage) => {
              setDevoteePage(nextPage);
              loadDevotees(devoteeSearch, nextPage);
            }}
            onRefresh={() => loadDevotees(devoteeSearch, devoteePage)}
            onDelete={async (id) => {
              await apiFetch(`/admin/devotees/${id}`, { method: 'DELETE' });
              await loadDevotees(devoteeSearch, devoteePage);
            }}
          />
        )}

        {tab === 'VIPS' && (
          <VipsSection
            vips={vips}
            search={vipSearch}
            loading={vipsLoading}
            error={vipsError}
            onSearchChange={setVipSearch}
            onSearchSubmit={(q = vipSearch) => loadVips(q)}
            onRefresh={() => loadVips(vipSearch)}
            onCreateVip={async (payload) => {
              const res = await apiFetch<{ vip: VipRow }>('/admin/vips', {
                method: 'POST',
                body: JSON.stringify(payload),
              });
              await loadVips(vipSearch);
              return res.vip;
            }}
            onDeleteVip={async (id) => {
              await apiFetch(`/admin/vips/${id}`, { method: 'DELETE' });
              await loadVips(vipSearch);
            }}
            onPreviewPass={setPreviewPass}
          />
        )}

        {tab === 'SEVA' && (
          <SevaVolunteersSection
            activeSeva={activeSeva}
            pendingSeva={pendingSeva}
            loading={sevaLoading}
            error={sevaError}
            onRefresh={loadSeva}
            onTogglePermission={async (row, field) => {
              const next = {
                canScanCheckin: row.canScanCheckin,
                canScanPrasadam: row.canScanPrasadam,
                canScanGift: row.canScanGift,
                [field]: !row[field],
              };
              await apiFetch(`/admin/seva-volunteers/${row.id}/permissions`, {
                method: 'PATCH',
                body: JSON.stringify(next),
              });
              await loadSeva();
            }}
            onApprovePending={async (volId, perms) => {
              await apiFetch(`/admin/seva-volunteers/${volId}/approve`, {
                method: 'POST',
                body: JSON.stringify({
                  canScanCheckin: perms.checkin,
                  canScanPrasadam: perms.prasadam,
                  canScanGift: perms.gift,
                }),
              });
              await loadSeva();
            }}
            onRejectPending={async (volId) => {
              await apiFetch(`/admin/seva-volunteers/${volId}/reject`, {
                method: 'POST',
              });
              await loadSeva();
            }}
            onRevokeAccess={async (volId) => {
              await apiFetch(`/admin/seva-volunteers/${volId}/revoke`, {
                method: 'POST',
              });
              await loadSeva();
            }}
          />
        )}

        {tab === 'INVITES' && (
          <VolunteerInvitesSection
            volunteers={inviteVols}
            selectedVolId={selectedVolId}
            invitees={volInvitees}
            loading={invitesLoading}
            loadingInvitees={inviteesLoading}
            error={invitesError}
            onSelectVolunteer={(volId) => {
              setSelectedVolId(volId);
              loadInvites(volId, true);
            }}
            onClearSelection={() => {
              setSelectedVolId('');
              setVolInvitees([]);
            }}
            onRefresh={() => loadInvites(selectedVolId, false)}
          />
        )}

        {tab === 'AMBASSADORS' && (
          <AmbassadorsSection
            summary={ambSummary}
            ambassadors={ambassadors}
            total={ambTotal}
            page={ambPage}
            limit={ambLimit}
            search={ambSearch}
            sort={ambSort}
            roleFilter={ambRoleFilter}
            activityFilter={ambActivityFilter}
            loading={ambLoading}
            error={ambError}
            detail={ambDetail}
            detailLoading={ambDetailLoading}
            detailError={ambDetailError}
            exporting={ambExporting}
            onSearchChange={setAmbSearch}
            onSearchSubmit={(q = ambSearch) => {
              setAmbPage(1);
              loadAmbassadors({ q, page: 1 });
            }}
            onSortChange={(nextSort) => {
              setAmbSort(nextSort);
              setAmbPage(1);
              loadAmbassadors({ sort: nextSort, page: 1 });
            }}
            onRoleFilterChange={(nextRole) => {
              setAmbRoleFilter(nextRole);
              setAmbPage(1);
              loadAmbassadors({ roleFilter: nextRole, page: 1 });
            }}
            onActivityFilterChange={(nextAct) => {
              setAmbActivityFilter(nextAct);
              setAmbPage(1);
              loadAmbassadors({ activityFilter: nextAct, page: 1 });
            }}
            onPageChange={(nextPage) => {
              setAmbPage(nextPage);
              loadAmbassadors({ page: nextPage });
            }}
            onRefresh={() => loadAmbassadors()}
            onOpenDetail={loadAmbassadorDetail}
            onCloseDetail={() => {
              setAmbDetail(null);
              setAmbDetailError(null);
            }}
            onExportDirectory={() => handleExportAmbassadors('summary')}
            onExportAllReferrals={() => handleExportAmbassadors('referrals')}
            onExportAmbassadorReferrals={(id) => handleExportAmbassadors('referrals', id)}
          />
        )}
      </AdminShell>

      {/* MODAL: VIP PASS PREVIEW */}
      {previewPass && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/75 backdrop-blur-[2px] p-3 sm:p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md relative my-auto">
            <button
              type="button"
              onClick={() => setPreviewPass(null)}
              className="mb-2.5 ml-auto flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-white text-navy-900 text-xs font-extrabold shadow-lg hover:bg-slate-50"
            >
              <X className="w-4 h-4" /> Close Pass
            </button>
            <DigitalPassCard pass={previewPass} compact />
          </div>
        </div>
      )}
    </>
  );
}
