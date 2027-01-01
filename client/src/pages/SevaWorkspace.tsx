import { useCallback, useEffect, useMemo, useState } from 'react';
import { Clock, LogOut } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import QRCode from 'qrcode';
import { apiFetch } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from '../components/BrandLogo';
import { SevaShell, type SevaTab } from '../components/seva/SevaShell';
import {
  SevaOverviewSection,
  type InviteStatsData,
} from '../components/seva/SevaOverviewSection';
import { SevaReferralsSection } from '../components/seva/SevaReferralsSection';
import { SevaScannerSection, type ScanMode, type ScanOutcome, type SearchRow } from '../components/seva/SevaScannerSection';
import { SevaPassSection } from '../components/seva/SevaPassSection';
import { SevaProfileSection } from '../components/seva/SevaProfileSection';

function playFeedback(ok: boolean) {
  try {
    if (navigator.vibrate) navigator.vibrate(ok ? [80] : [150, 70, 150]);
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = ok ? 880 : 280;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + (ok ? 0.12 : 0.25));
  } catch {
    // ignore audio issues
  }
}

export function SevaWorkspace() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, pass, loading, logout, setSession, refreshSession } = useAuth();

  const allowedModes = useMemo<ScanMode[]>(() => {
    if (!user) return [];
    const list: ScanMode[] = [];
    if (user.canScanCheckin || user.role === 'ADMIN') list.push('CHECKIN');
    if (user.canScanPrasadam || user.role === 'ADMIN') list.push('PRASADAM');
    if (user.canScanGift || user.role === 'ADMIN') list.push('GIFT');
    return list;
  }, [user]);

  const hasScannerAccess = allowedModes.length > 0;

  // Overview is the default landing screen after login; ?view=scanner supports 1-click Admin shortcut
  const [tab, setTab] = useState<SevaTab>(() =>
    searchParams.get('view') === 'scanner' ? 'SCANNER' : 'OVERVIEW'
  );
  const [scanMode, setScanMode] = useState<ScanMode>('CHECKIN');
  const [locationLabel, setLocationLabel] = useState(
    () => localStorage.getItem('abhyudaya_gate_label') || 'Gate 1'
  );

  const [outcome, setOutcome] = useState<ScanOutcome | null>(null);
  const [busy, setBusy] = useState(false);

  // Manual search fallback
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchRow[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);

  // Invite & referral tracking state
  const [inviteStats, setInviteStats] = useState<InviteStatsData | null>(null);
  const [inviteQrUrl, setInviteQrUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [loadingInvites, setLoadingInvites] = useState(false);
  const [inviteError, setInviteError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && (!user || (user.role !== 'SEVA_VOLUNTEER' && user.role !== 'ADMIN'))) {
      navigate('/');
    }
  }, [loading, user, navigate]);

  useEffect(() => {
    if (allowedModes.length > 0 && !allowedModes.includes(scanMode)) {
      setScanMode(allowedModes[0]);
    }
    if (!hasScannerAccess && tab === 'SCANNER') {
      setTab('OVERVIEW');
    }
  }, [allowedModes, hasScannerAccess, scanMode, tab]);

  useEffect(() => {
    localStorage.setItem('abhyudaya_gate_label', locationLabel);
  }, [locationLabel]);

  const loadInviteStats = useCallback(async () => {
    if (!user || (user.role === 'SEVA_VOLUNTEER' && user.approvalStatus !== 'APPROVED')) {
      return;
    }
    setLoadingInvites(true);
    setInviteError(null);
    try {
      const data = await apiFetch<InviteStatsData>('/pass/my-invites');
      setInviteStats(data);
      if (data?.referralCode) {
        const url = `${window.location.origin}/?ref=${data.referralCode}`;
        const qr = await QRCode.toDataURL(url, { width: 280, margin: 1 });
        setInviteQrUrl(qr);
      }
    } catch (err) {
      setInviteError(err instanceof Error ? err.message : 'Unable to load referral data.');
    } finally {
      setLoadingInvites(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    if (tab === 'OVERVIEW' || tab === 'REFERRALS') {
      loadInviteStats();
    }
  }, [user, tab, loadInviteStats]);

  const handleScanOrLookupAction = async (
    payload: { qrToken?: string; participantId?: string },
    targetMode: ScanMode = scanMode
  ) => {
    if (busy) return;
    setBusy(true);
    try {
      if (targetMode === 'CHECKIN') {
        const res = await apiFetch<{
          status: 'APPROVED' | 'ALREADY_CHECKED_IN';
          participant: ScanOutcome['participant'];
          originalCheckin?: { scanned_at: string; gate_name: string };
        }>('/scanner/checkin', {
          method: 'POST',
          body: JSON.stringify({ ...payload, gateName: locationLabel || 'Gate 1' }),
        });

        if (res.status === 'APPROVED') {
          playFeedback(true);
          setOutcome({
            kind: 'SUCCESS',
            title: 'ENTRY APPROVED',
            subtitle: `Checked in at ${locationLabel}`,
            participant: res.participant,
            mode: 'CHECKIN',
          });
        } else {
          playFeedback(false);
          const timeStr = res.originalCheckin?.scanned_at
            ? new Date(res.originalCheckin.scanned_at).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })
            : '';
          setOutcome({
            kind: 'DUPLICATE',
            title: 'ALREADY CHECKED IN',
            subtitle: `Entered at ${res.originalCheckin?.gate_name || 'Gate'} ${
              timeStr ? `at ${timeStr}` : ''
            }`,
            participant: res.participant,
            mode: 'CHECKIN',
          });
        }
      } else {
        const res = await apiFetch<{
          status: 'ELIGIBLE' | 'ALREADY_COLLECTED';
          gateScanPending: boolean;
          participant: ScanOutcome['participant'];
          existingRedemption?: { redeemedAt: string; counterName: string };
        }>('/scanner/inspect', {
          method: 'POST',
          body: JSON.stringify({ ...payload, mode: targetMode }),
        });

        const itemName = targetMode === 'PRASADAM' ? 'Prasadam' : 'Gift / Kit';
        if (res.status === 'ELIGIBLE') {
          playFeedback(true);
          setOutcome({
            kind: 'ELIGIBLE',
            title: `ELIGIBLE — ${itemName.toUpperCase()} NOT COLLECTED`,
            subtitle: `Hand over ${itemName}, then tap "Mark ${itemName} Done" below.`,
            participant: res.participant,
            gateScanPending: res.gateScanPending,
            mode: targetMode,
          });
        } else {
          playFeedback(false);
          const t = res.existingRedemption?.redeemedAt
            ? new Date(res.existingRedemption.redeemedAt).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })
            : '';
          setOutcome({
            kind: 'DUPLICATE',
            title: `ALREADY COLLECTED (${itemName.toUpperCase()})`,
            subtitle: `Already given at ${res.existingRedemption?.counterName || 'Counter'} ${
              t ? `at ${t}` : ''
            }`,
            participant: res.participant,
            mode: targetMode,
          });
        }
      }
    } catch (err) {
      playFeedback(false);
      setOutcome({
        kind: 'ERROR',
        title: 'INVALID OR CANCELLED PASS',
        subtitle: err instanceof Error ? err.message : 'Pass could not be verified.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmRedeem = async () => {
    if (!outcome?.participant || !outcome.mode || outcome.mode === 'CHECKIN' || busy) return;
    setBusy(true);
    try {
      const res = await apiFetch<{
        status: 'REDEEMED' | 'ALREADY_COLLECTED';
        participant: ScanOutcome['participant'];
        message: string;
      }>('/scanner/redeem', {
        method: 'POST',
        body: JSON.stringify({
          participantId: outcome.participant.id,
          mode: outcome.mode,
          counterName: locationLabel || 'Counter 1',
        }),
      });

      const itemName = outcome.mode === 'PRASADAM' ? 'Prasadam' : 'Gift / Kit';
      if (res.status === 'REDEEMED') {
        playFeedback(true);
        setOutcome({
          kind: 'SUCCESS',
          title: `${itemName.toUpperCase()} MARKED DONE`,
          subtitle: `Recorded at ${locationLabel}`,
          participant: res.participant,
          mode: outcome.mode,
        });
      } else {
        playFeedback(false);
        setOutcome({
          kind: 'DUPLICATE',
          title: 'ALREADY COLLECTED',
          subtitle: 'Another counter just marked this item.',
          participant: res.participant,
          mode: outcome.mode,
        });
      }
    } catch (err) {
      setOutcome({
        kind: 'ERROR',
        title: 'COULD NOT SAVE',
        subtitle: err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchError(null);
    if (q.length < 3) {
      setSearchError('Enter at least 3 characters (Mobile, Email, or ABH27 ID).');
      return;
    }
    setSearching(true);
    setHasSearched(true);
    try {
      const data = await apiFetch<{ results: SearchRow[] }>(
        `/scanner/search?q=${encodeURIComponent(q)}`
      );
      setSearchResults(data.results);
    } catch (err) {
      setSearchError(err instanceof Error ? err.message : 'Search failed.');
    } finally {
      setSearching(false);
    }
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream-50 font-bold text-navy-900">
        Loading Seva Volunteer Portal...
      </div>
    );
  }

  // Pending approval lock screen
  if (user.role === 'SEVA_VOLUNTEER' && user.approvalStatus !== 'APPROVED') {
    return (
      <div className="min-h-screen bg-cream-50 flex flex-col">
        <header className="bg-navy-950 text-white px-4 py-3 flex items-center justify-between">
          <BrandLogo size="sm" light />
          <button
            type="button"
            onClick={async () => {
              await logout();
              navigate('/');
            }}
            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white/10 text-xs font-bold text-slate-200 hover:text-white inline-flex items-center gap-1"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </header>
        <main className="flex-1 flex items-center justify-center p-5">
          <div className="max-w-md w-full rounded-3xl bg-white shadow-xl border border-slate-200 p-7 sm:p-8 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
              <Clock className="w-8 h-8" />
            </div>
            <h1 className="text-xl font-extrabold text-navy-900">
              Pending Admin Approval
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Hare Krishna <strong>{user.fullName}</strong>! Thank you for registering as a Seva Volunteer. Once an Admin approves your account, your <strong>Volunteer Portal</strong>, <strong>Invite Link</strong>, <strong>QR Scanner</strong>, and personal <strong>SEVA QR Pass</strong> will unlock automatically.
            </p>
            <button
              type="button"
              onClick={refreshSession}
              className="w-full min-h-[44px] px-6 py-3 rounded-xl font-bold text-sm text-white bg-abhyudaya-cta shadow"
            >
              Check Approval Status
            </button>
          </div>
        </main>
      </div>
    );
  }

  const inviteUrl = inviteStats?.referralCode
    ? `${window.location.origin}/?ref=${inviteStats.referralCode}`
    : user.referralCode
    ? `${window.location.origin}/?ref=${user.referralCode}`
    : '';

  const handleCopyInvite = () => {
    if (!inviteUrl) return;
    navigator.clipboard.writeText(inviteUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <SevaShell
      user={user}
      registrationId={pass?.registrationId}
      activeTab={tab}
      onSelectTab={setTab}
      hasScannerAccess={hasScannerAccess}
      totalReferred={inviteStats?.totalInvited}
      onOpenAdmin={user.role === 'ADMIN' ? () => navigate('/admin') : undefined}
      onLogout={async () => {
        await logout();
        navigate('/');
      }}
    >
      {tab === 'OVERVIEW' && (
        <SevaOverviewSection
          user={user}
          registrationId={pass?.registrationId}
          hasScannerAccess={hasScannerAccess}
          inviteStats={inviteStats}
          inviteUrl={inviteUrl}
          copied={copied}
          loadingInvites={loadingInvites}
          inviteError={inviteError}
          onCopyInvite={handleCopyInvite}
          onRefreshInvites={loadInviteStats}
          onNavigateTab={setTab}
        />
      )}

      {tab === 'REFERRALS' && (
        <SevaReferralsSection
          inviteStats={inviteStats}
          inviteQrUrl={inviteQrUrl}
          inviteUrl={inviteUrl}
          copied={copied}
          loading={loadingInvites}
          error={inviteError}
          onCopyInvite={handleCopyInvite}
          onRefresh={loadInviteStats}
        />
      )}

      {tab === 'SCANNER' && hasScannerAccess && (
        <SevaScannerSection
          allowedModes={allowedModes}
          scanMode={scanMode}
          onSelectMode={(mode) => {
            setScanMode(mode);
            setOutcome(null);
          }}
          locationLabel={locationLabel}
          onLocationChange={setLocationLabel}
          busy={busy}
          outcome={outcome}
          onClearOutcome={() => setOutcome(null)}
          onScanToken={(token) => handleScanOrLookupAction({ qrToken: token })}
          onConfirmRedeem={handleConfirmRedeem}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          onSearchSubmit={handleSearch}
          searching={searching}
          hasSearched={hasSearched}
          searchError={searchError}
          searchResults={searchResults}
          onLookupAction={(participantId) =>
            handleScanOrLookupAction({ participantId }, scanMode)
          }
        />
      )}

      {tab === 'MY_PASS' && (
        <SevaPassSection pass={pass} onRefreshSession={refreshSession} />
      )}

      {tab === 'PROFILE' && (
        <SevaProfileSection
          user={user}
          pass={pass}
          onSessionUpdated={setSession}
          onViewPass={() => setTab('MY_PASS')}
        />
      )}
    </SevaShell>
  );
}
