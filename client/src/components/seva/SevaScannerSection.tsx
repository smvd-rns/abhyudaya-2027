import {
  CheckCircle2,
  Gift,
  Loader2,
  RotateCcw,
  Search,
  ShieldAlert,
  Utensils,
  X,
  XCircle,
} from 'lucide-react';
import { QrCameraScanner } from '../QrCameraScanner';
import { PageHeader } from '../admin/PageHeader';

export type ScanMode = 'CHECKIN' | 'PRASADAM' | 'GIFT';

export interface ScanOutcome {
  kind: 'SUCCESS' | 'DUPLICATE' | 'ELIGIBLE' | 'ERROR';
  title: string;
  subtitle: string;
  participant?: {
    id: string;
    registrationId: string;
    fullName: string;
    category: 'YOUTH' | 'VIP' | 'SEVA';
  };
  gateScanPending?: boolean;
  mode?: ScanMode;
}

export interface SearchRow {
  id: string;
  registrationId: string;
  fullName: string;
  mobile: string | null;
  email: string | null;
  category: 'YOUTH' | 'VIP' | 'SEVA';
  checkedInAt: string | null;
  prasadamAt: string | null;
  giftAt: string | null;
}

interface SevaScannerSectionProps {
  allowedModes: ScanMode[];
  scanMode: ScanMode;
  onSelectMode: (mode: ScanMode) => void;
  locationLabel: string;
  onLocationChange: (val: string) => void;
  busy: boolean;
  outcome: ScanOutcome | null;
  onClearOutcome: () => void;
  onScanToken: (token: string) => void;
  onConfirmRedeem: () => void;
  searchQuery: string;
  onSearchQueryChange: (q: string) => void;
  onSearchSubmit: (e: React.FormEvent) => void;
  searching: boolean;
  hasSearched: boolean;
  searchError: string | null;
  searchResults: SearchRow[];
  onLookupAction: (participantId: string) => void;
}

export function SevaScannerSection({
  allowedModes,
  scanMode,
  onSelectMode,
  locationLabel,
  onLocationChange,
  busy,
  outcome,
  onClearOutcome,
  onScanToken,
  onConfirmRedeem,
  searchQuery,
  onSearchQueryChange,
  onSearchSubmit,
  searching,
  hasSearched,
  searchError,
  searchResults,
  onLookupAction,
}: SevaScannerSectionProps) {
  return (
    <div className="space-y-4">
      <PageHeader
        title="QR Scanner"
        subtitle="Scan participant passes for your assigned event-day counters."
      />

      {/* Mode Switcher — Only shows modes authorised by Admin */}
      <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-slate-200 shadow-sm space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {allowedModes.includes('CHECKIN') && (
            <button
              type="button"
              onClick={() => onSelectMode('CHECKIN')}
              className={`min-h-[44px] py-2.5 px-3 rounded-xl font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 border-2 transition ${
                scanMode === 'CHECKIN'
                  ? 'border-navy-900 bg-navy-900 text-white shadow-sm'
                  : 'border-slate-200 text-slate-700 hover:border-slate-300'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Entry Check-In</span>
            </button>
          )}
          {allowedModes.includes('PRASADAM') && (
            <button
              type="button"
              onClick={() => onSelectMode('PRASADAM')}
              className={`min-h-[44px] py-2.5 px-3 rounded-xl font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 border-2 transition ${
                scanMode === 'PRASADAM'
                  ? 'border-saffron-500 bg-saffron-500 text-white shadow-sm'
                  : 'border-slate-200 text-slate-700 hover:border-slate-300'
              }`}
            >
              <Utensils className="w-4 h-4 shrink-0" />
              <span>Prasadam</span>
            </button>
          )}
          {allowedModes.includes('GIFT') && (
            <button
              type="button"
              onClick={() => onSelectMode('GIFT')}
              className={`min-h-[44px] py-2.5 px-3 rounded-xl font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 border-2 transition ${
                scanMode === 'GIFT'
                  ? 'border-royal-600 bg-royal-600 text-white shadow-sm'
                  : 'border-slate-200 text-slate-700 hover:border-slate-300'
              }`}
            >
              <Gift className="w-4 h-4 shrink-0" />
              <span>Gift / Kit</span>
            </button>
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2.5 text-xs">
          <label className="font-bold text-slate-500 shrink-0">
            {scanMode === 'CHECKIN' ? 'Assigned Gate:' : 'Assigned Counter:'}
          </label>
          <input
            type="text"
            value={locationLabel}
            onChange={(e) => onLocationChange(e.target.value)}
            className="w-full sm:flex-1 min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-300 font-bold text-navy-900 focus:border-saffron-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Verifying Indicator */}
      {busy && (
        <div className="rounded-2xl bg-navy-900 text-white px-4 py-3 flex items-center justify-center gap-2 text-xs font-extrabold shadow">
          <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
          <span>Verifying pass...</span>
        </div>
      )}

      {/* Scan Outcome Banner */}
      {outcome && (
        <div
          className={`rounded-2xl p-4 sm:p-5 border-2 shadow-lg space-y-3 animate-fade-up ${
            outcome.kind === 'SUCCESS' || outcome.kind === 'ELIGIBLE'
              ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
              : outcome.kind === 'DUPLICATE'
              ? 'bg-amber-50 border-amber-500 text-amber-950'
              : 'bg-red-50 border-red-400 text-red-900'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              {outcome.kind === 'SUCCESS' || outcome.kind === 'ELIGIBLE' ? (
                <CheckCircle2 className="w-7 h-7 text-emerald-600 shrink-0 mt-0.5" />
              ) : outcome.kind === 'DUPLICATE' ? (
                <ShieldAlert className="w-7 h-7 text-amber-600 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-7 h-7 text-red-600 shrink-0 mt-0.5" />
              )}
              <div className="min-w-0">
                <h3 className="font-black text-sm sm:text-base leading-snug">
                  {outcome.title}
                </h3>
                <p className="text-xs font-semibold opacity-90 mt-0.5">
                  {outcome.subtitle}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClearOutcome}
              aria-label="Clear scan result"
              className="p-1.5 rounded-lg hover:bg-black/5 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {outcome.participant && (
            <div className="rounded-xl bg-white/80 border border-black/10 p-3 flex flex-wrap items-center gap-2">
              <span className="font-extrabold text-base text-navy-900">
                {outcome.participant.fullName}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-orange-50 border border-orange-200 text-xs font-extrabold text-saffron-600">
                {outcome.participant.registrationId}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
                  outcome.participant.category === 'VIP'
                    ? 'bg-amber-300 text-amber-950'
                    : outcome.participant.category === 'SEVA'
                    ? 'bg-blue-100 text-navy-900'
                    : 'bg-navy-900 text-white'
                }`}
              >
                {outcome.participant.category}
              </span>
            </div>
          )}

          {outcome.gateScanPending && (
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-amber-100 text-amber-900 px-3 py-1.5 rounded-xl border border-amber-300/70">
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
              <span>Note: Gate scan pending (Allowed to distribute)</span>
            </div>
          )}

          {outcome.kind === 'ELIGIBLE' && outcome.mode && outcome.mode !== 'CHECKIN' ? (
            <button
              type="button"
              disabled={busy}
              onClick={onConfirmRedeem}
              className="w-full min-h-[48px] py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow-md transition disabled:opacity-60"
            >
              {busy
                ? 'Saving...'
                : `Mark ${outcome.mode === 'PRASADAM' ? 'Prasadam' : 'Gift / Kit'} Done`}
            </button>
          ) : (
            <button
              type="button"
              onClick={onClearOutcome}
              className="w-full min-h-[42px] py-2 rounded-xl bg-white/80 hover:bg-white border border-black/10 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Ready for Next Scan
            </button>
          )}
        </div>
      )}

      {/* Camera Scanner */}
      <QrCameraScanner
        active
        locked={busy || outcome?.kind === 'ELIGIBLE'}
        onScan={onScanToken}
      />

      {/* Manual Search Fallback */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-3">
        <div>
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
            Manual Lookup (Lost Phone / Cracked Screen)
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Search participant by 10-digit Mobile, Email, or Registration ID
          </p>
        </div>

        <form onSubmit={onSearchSubmit} className="flex gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            placeholder="Mobile, Email, or ABH27..."
            className="flex-1 min-w-0 min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-saffron-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={searching}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-navy-900 text-white font-bold text-xs inline-flex items-center gap-1.5 shrink-0 disabled:opacity-60"
          >
            {searching ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Search className="w-4 h-4" />
            )}
            <span>Search</span>
          </button>
        </form>

        {searchError && (
          <p className="text-xs font-semibold text-red-600">{searchError}</p>
        )}

        {hasSearched && !searching && searchResults.length === 0 && !searchError && (
          <p className="text-xs text-slate-500 py-2">
            No matching participants found for &ldquo;{searchQuery.trim()}&rdquo;.
          </p>
        )}

        {searchResults.length > 0 && (
          <div className="divide-y divide-slate-100 border-t border-slate-100 pt-2">
            {searchResults.map((row) => (
              <div
                key={row.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
              >
                <div className="min-w-0">
                  <div className="font-bold text-sm text-navy-900 break-words">
                    {row.fullName}{' '}
                    <span className="text-xs font-extrabold text-saffron-600">
                      ({row.registrationId})
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {row.mobile || 'No mobile'} • {row.category}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onLookupAction(row.id)}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl bg-abhyudaya-cta text-white font-bold text-xs shrink-0 disabled:opacity-60"
                >
                  {scanMode === 'CHECKIN'
                    ? row.checkedInAt
                      ? 'Entered ✓'
                      : 'Check-In'
                    : scanMode === 'PRASADAM'
                    ? row.prasadamAt
                      ? 'Given ✓'
                      : 'Check Prasadam'
                    : row.giftAt
                    ? 'Given ✓'
                    : 'Check Gift'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
