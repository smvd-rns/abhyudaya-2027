import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  BookOpen,
  Calendar,
  Download,
  MapPin,
  Printer,
  Share2,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import type { EntryPass } from '../types';
import { downloadPassPng, sharePassViaWhatsApp } from '../lib/passExport';
import { BrandLogo } from './BrandLogo';

export function DigitalPassCard({
  pass,
  compact = false,
}: {
  pass: EntryPass;
  compact?: boolean;
}) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [downloading, setDownloading] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [shareHint, setShareHint] = useState<string | null>(null);

  useEffect(() => {
    if (!pass.qrToken) return;
    QRCode.toDataURL(pass.qrToken, {
      width: 360,
      margin: 1,
      color: { dark: '#132347', light: '#FFFFFF' },
    }).then(setQrDataUrl);
  }, [pass.qrToken]);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadPassPng(pass);
    } finally {
      setDownloading(false);
    }
  };

  const handleWhatsAppShare = async () => {
    setSharing(true);
    setShareHint(null);
    try {
      const outcome = await sharePassViaWhatsApp(pass);
      if (outcome === 'DOWNLOADED_AND_OPENED') {
        setShareHint(
          'QR Pass PNG downloaded — attach the image in the WhatsApp chat that opened.'
        );
      }
    } finally {
      setSharing(false);
    }
  };

  const badgeStyles =
    pass.category === 'VIP'
      ? 'bg-amber-300 text-amber-950'
      : pass.category === 'SEVA'
      ? 'bg-blue-100 text-navy-900'
      : 'bg-navy-900 text-white';

  const badgeLabel =
    pass.category === 'VIP'
      ? 'VIP GUEST PASS'
      : pass.category === 'SEVA'
      ? 'SEVA TEAM PASS'
      : 'YOUTH ENTRY PASS – FREE';

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="rounded-3xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
        {/* 1 & 2 & 3. Abhyudaya Logo, Tagline & Entry Category */}
        <div className="bg-abhyudaya-ribbon px-5 pt-5 pb-4 text-white text-center space-y-2">
          <div className="flex justify-center">
            <BrandLogo size="sm" light />
          </div>
          <p className="text-[11px] font-bold tracking-[0.16em] uppercase text-white/95">
            Naye Kal Ka Yuva Sankalp
          </p>
          <span
            className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[11px] font-extrabold tracking-wider uppercase shadow-sm ${badgeStyles}`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            {badgeLabel}
          </span>
        </div>

        <div className="px-5 py-5 space-y-5">
          {/* 4 & 5. Participant Name & Unique Registration ID */}
          <div className="text-center space-y-1">
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Participant Name
            </p>
            <h2 className="text-2xl font-extrabold text-navy-900 leading-tight break-words">
              {pass.fullName}
            </h2>
            <p className="inline-block mt-1 px-3.5 py-0.5 rounded-full bg-orange-50 border border-orange-200 text-saffron-600 font-extrabold text-sm tracking-wider">
              {pass.registrationId}
            </p>
          </div>

          {/* 6 & 7. Primary Functional QR Code + Short Scanning Instruction */}
          <div className="flex flex-col items-center justify-center">
            {qrDataUrl ? (
              <div className="p-3 rounded-2xl bg-white border-2 border-navy-900/15 shadow-sm">
                <img
                  src={qrDataUrl}
                  alt={`QR Pass ${pass.registrationId}`}
                  className={compact ? 'w-44 h-44' : 'w-52 h-52'}
                />
              </div>
            ) : (
              <div className="w-52 h-52 rounded-2xl bg-slate-100 flex items-center justify-center text-xs text-slate-400">
                Generating QR...
              </div>
            )}
            <p className="text-[11px] font-semibold text-slate-500 mt-2.5 text-center">
              Show this QR pass at Entry Gate, Prasadam &amp; Gift/Kit Counters
            </p>
          </div>

          {/* Perforated Divider */}
          <div className="border-t border-dashed border-slate-200" />

          {/* 8 & 9. THE POWER WITHIN YOU — Inspired by Bhagavad-gita 6.5 */}
          <div className="rounded-2xl bg-parchment border border-amber-200/80 p-4 text-center space-y-2.5">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-saffron-600">
              <BookOpen className="w-3.5 h-3.5" />
              <span>The Power Within You</span>
            </div>

            <p className="font-devanagari text-sm sm:text-base font-semibold text-navy-900 leading-relaxed">
              उद्धरेदात्मनात्मानं नात्मानमवसादयेत् ।
              <br />
              आत्मैव ह्यात्मनो बन्धुरात्मैव रिपुरात्मनः ॥
            </p>

            <p className="font-editorial text-lg font-semibold text-navy-900 leading-snug">
              &ldquo;The journey of transforming the world begins with transforming oneself.&rdquo;
            </p>

            <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-extrabold">
              Inspired by Bhagavad-gita 6.5
            </span>
          </div>

          {/* 10. JUST 0.1% BETTER EVERY DAY — Mathematical Compounding Visual */}
          <div className="rounded-2xl bg-navy-950 text-white p-4 space-y-3">
            <div className="text-center space-y-0.5">
              <p className="text-[11px] font-extrabold uppercase tracking-widest text-amber-300">
                Just 0.1% Better Every Day.
              </p>
              <p className="text-[10px] text-slate-300">
                Illustrative daily compounding analogy over 1 year
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {/* Positive +0.1% */}
              <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/35 p-3 space-y-1.5">
                <div className="flex items-center justify-between text-[10px] font-bold text-emerald-300">
                  <span>Positive +0.1%</span>
                  <TrendingUp className="w-3.5 h-3.5" />
                </div>
                <div className="text-xl font-black text-white">1.44x</div>
                <div className="h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
                  <div className="h-full w-full rounded-full bg-emerald-400" />
                </div>
                <p className="text-[10px] text-emerald-200 font-medium">
                  1.001³⁶⁵ ≈ 44% growth
                </p>
              </div>

              {/* Negative -0.1% */}
              <div className="rounded-xl bg-rose-500/15 border border-rose-400/35 p-3 space-y-1.5">
                <div className="flex items-center justify-between text-[10px] font-bold text-rose-300">
                  <span>Negative -0.1%</span>
                  <TrendingDown className="w-3.5 h-3.5" />
                </div>
                <div className="text-xl font-black text-white">0.69x</div>
                <div className="h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
                  <div className="h-full w-[48%] rounded-full bg-rose-400" />
                </div>
                <p className="text-[10px] text-rose-200 font-medium">
                  0.999³⁶⁵ ≈ 30.6% decline
                </p>
              </div>
            </div>

            <div className="text-center space-y-0.5 pt-0.5">
              <p className="text-xs font-extrabold text-white">
                365 days. Two directions. A remarkable difference.
              </p>
              <p className="text-[11px] text-amber-200">
                Your direction matters more than your starting point.
              </p>
            </div>
          </div>

          {/* Closing Reflection & Event Details */}
          <div className="text-center space-y-1 px-1">
            <p className="text-xs font-extrabold text-navy-900">
              Small steps. Consistent efforts. Extraordinary transformation.
            </p>
            <p className="text-[11px] italic text-slate-600">
              &ldquo;Your tomorrow begins with what you choose to do today.&rdquo;
            </p>
          </div>

          {/* 11. Event Date, Time & Venue */}
          <div className="rounded-2xl bg-cream-50 border border-cream-100 p-3.5 space-y-1.5 text-xs text-navy-900">
            <div className="flex items-center gap-2 font-bold">
              <Calendar className="w-4 h-4 text-saffron-500 shrink-0" />
              <span>Saturday, 6 February 2027 • 3:00 PM Onwards</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600 font-medium">
              <MapPin className="w-4 h-4 text-royal-600 shrink-0" />
              <span>CIDCO Ground, Kharghar, Navi Mumbai</span>
            </div>
            <div className="pt-1 border-t border-cream-100 text-[10px] font-extrabold tracking-wider uppercase text-saffron-600 text-center">
              ABHYUDAYA 2027 | Naye Kal Ka Yuva Sankalp
            </div>
          </div>
        </div>
      </div>

      {/* Offline / Share Actions */}
      <div className="no-print grid grid-cols-1 min-[380px]:grid-cols-3 gap-2 sm:gap-2.5 mt-4">
        <button
          type="button"
          onClick={handleDownload}
          disabled={downloading}
          className="flex flex-col items-center justify-center gap-1 py-3 px-2 rounded-2xl bg-abhyudaya-cta text-white font-bold text-xs shadow-lg shadow-orange-500/20 hover:opacity-95 transition"
        >
          <Download className="w-4 h-4" />
          {downloading ? 'Saving...' : 'Download PNG'}
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="flex flex-col items-center justify-center gap-1 py-3 px-2 rounded-2xl bg-white border border-slate-200 text-navy-900 font-bold text-xs shadow-sm hover:bg-slate-50 transition"
        >
          <Printer className="w-4 h-4 text-royal-600" />
          Print / PDF
        </button>
        <button
          type="button"
          onClick={handleWhatsAppShare}
          disabled={sharing || !pass.qrToken}
          className="flex flex-col items-center justify-center gap-1 py-3 px-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-lg shadow-emerald-600/20 transition disabled:opacity-60"
        >
          <Share2 className="w-4 h-4" />
          {sharing ? 'Preparing...' : 'WhatsApp QR'}
        </button>
      </div>

      {shareHint && (
        <div className="no-print mt-2.5 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-[11px] font-semibold text-emerald-900 text-center">
          {shareHint}
        </div>
      )}
    </div>
  );
}
