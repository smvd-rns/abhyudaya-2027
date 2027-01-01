import QRCode from 'qrcode';
import type { EntryPass } from '../types';

export async function renderPassPngBlob(pass: EntryPass): Promise<Blob | null> {
  if (!pass.qrToken) return null;

  // Ensure Google Fonts (Plus Jakarta Sans, Noto Sans Devanagari) are ready before drawing
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const width = 900;
  const height = 1780;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Background cream canvas
  ctx.fillStyle = '#FAF7F2';
  ctx.fillRect(0, 0, width, height);

  // Top Abhyudaya gradient banner
  const grad = ctx.createLinearGradient(0, 0, width, 270);
  grad.addColorStop(0, '#F7A61C');
  grad.addColorStop(0.45, '#F15A24');
  grad.addColorStop(1, '#1D6AE5');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, 265);

  // Header branding
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.font = '800 50px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('abhyuday 2027', width / 2, 92);

  ctx.font = '700 21px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.fillText('NAYE KAL KA YUVA SANKALP  •  ISKCON NAVI MUMBAI', width / 2, 138);

  // Category pill
  const catLabel =
    pass.category === 'VIP'
      ? 'VIP GUEST PASS'
      : pass.category === 'SEVA'
      ? 'SEVA TEAM PASS'
      : 'YOUTH ENTRY PASS – FREE';
  ctx.fillStyle = pass.category === 'VIP' ? '#FCD34D' : '#132347';
  ctx.beginPath();
  ctx.roundRect(width / 2 - 205, 168, 410, 48, 24);
  ctx.fill();

  ctx.fillStyle = pass.category === 'VIP' ? '#78350F' : '#FFFFFF';
  ctx.font = '800 20px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(catLabel, width / 2, 199);

  // Main white pass card
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(48, 290, width - 96, 1445, 32);
  ctx.fill();
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Participant Name & Reg ID
  ctx.fillStyle = '#94A3B8';
  ctx.font = '700 18px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('PARTICIPANT NAME', width / 2, 345);

  ctx.fillStyle = '#132347';
  ctx.font = '800 40px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(pass.fullName.slice(0, 30), width / 2, 396);

  ctx.fillStyle = '#FFF7ED';
  ctx.beginPath();
  ctx.roundRect(width / 2 - 125, 416, 250, 40, 20);
  ctx.fill();
  ctx.strokeStyle = '#FED7AA';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#EA580C';
  ctx.font = '800 24px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(pass.registrationId, width / 2, 444);

  // QR Code
  const qrDataUrl = await QRCode.toDataURL(pass.qrToken, {
    width: 400,
    margin: 1,
    color: { dark: '#132347', light: '#FFFFFF' },
  });

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(width / 2 - 196, 474, 392, 392, 24);
  ctx.fill();
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  await new Promise<void>((resolve) => {
    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, width / 2 - 180, 490, 360, 360);
      resolve();
    };
    img.src = qrDataUrl;
  });

  ctx.fillStyle = '#64748B';
  ctx.font = '600 19px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('Show this QR pass at Entry Gate, Prasadam & Gift/Kit Counters', width / 2, 898);

  // Perforated divider
  ctx.save();
  ctx.setLineDash([8, 8]);
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(84, 922);
  ctx.lineTo(width - 84, 922);
  ctx.stroke();
  ctx.restore();

  // THE POWER WITHIN YOU (Parchment Spiritual Wisdom Card)
  ctx.fillStyle = '#FFFBF2';
  ctx.beginPath();
  ctx.roundRect(84, 944, width - 168, 238, 22);
  ctx.fill();
  ctx.strokeStyle = '#FDE68A';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#EA580C';
  ctx.font = '800 18px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('THE POWER WITHIN YOU', width / 2, 980);

  ctx.fillStyle = '#132347';
  ctx.font = '600 24px "Noto Sans Devanagari", "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('उद्धरेदात्मनात्मानं नात्मानमवसादयेत् ।', width / 2, 1024);
  ctx.fillText('आत्मैव ह्यात्मनो बन्धुरात्मैव रिपुरात्मनः ॥', width / 2, 1060);

  ctx.fillStyle = '#1E293B';
  ctx.font = '600 22px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(
    '“The journey of transforming the world begins with transforming oneself.”',
    width / 2,
    1108
  );

  ctx.fillStyle = '#FEF3C7';
  ctx.beginPath();
  ctx.roundRect(width / 2 - 145, 1126, 290, 34, 17);
  ctx.fill();
  ctx.fillStyle = '#78350F';
  ctx.font = '800 16px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('Inspired by Bhagavad-gita 6.5', width / 2, 1149);

  // JUST 0.1% BETTER EVERY DAY (Compounding Infographic Card)
  ctx.fillStyle = '#0D1933';
  ctx.beginPath();
  ctx.roundRect(84, 1202, width - 168, 296, 22);
  ctx.fill();

  ctx.fillStyle = '#FCD34D';
  ctx.font = '800 19px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('JUST 0.1% BETTER EVERY DAY.', width / 2, 1238);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = '500 16px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('Illustrative daily compounding analogy over 1 year', width / 2, 1264);

  // Left Card: Positive +0.1%
  ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
  ctx.beginPath();
  ctx.roundRect(108, 1284, 330, 134, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.45)';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#6EE7B7';
  ctx.font = '700 17px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('Positive +0.1%', 130, 1314);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 34px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('1.44x', 130, 1356);
  ctx.fillStyle = '#34D399';
  ctx.beginPath();
  ctx.roundRect(130, 1370, 286, 8, 4);
  ctx.fill();
  ctx.fillStyle = '#A7F3D0';
  ctx.font = '600 15px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('1.001^365 ≈ 44% growth', 130, 1400);

  // Right Card: Negative -0.1%
  ctx.fillStyle = 'rgba(244, 63, 94, 0.16)';
  ctx.beginPath();
  ctx.roundRect(462, 1284, 330, 134, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(251, 113, 133, 0.45)';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.fillStyle = '#FDA4AF';
  ctx.font = '700 17px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('Negative -0.1%', 484, 1314);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 34px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('0.69x', 484, 1356);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath();
  ctx.roundRect(484, 1370, 286, 8, 4);
  ctx.fill();
  ctx.fillStyle = '#FB7185';
  ctx.beginPath();
  ctx.roundRect(484, 1370, 137, 8, 4);
  ctx.fill();
  ctx.fillStyle = '#FECDD3';
  ctx.font = '600 15px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('0.999^365 ≈ 30.6% decline', 484, 1400);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 19px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('365 days. Two directions. A remarkable difference.', width / 2, 1450);
  ctx.fillStyle = '#FDE68A';
  ctx.font = '600 17px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('Your direction matters more than your starting point.', width / 2, 1478);

  // Closing motivation
  ctx.fillStyle = '#132347';
  ctx.font = '800 20px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('Small steps. Consistent efforts. Extraordinary transformation.', width / 2, 1536);

  ctx.fillStyle = '#475569';
  ctx.font = 'italic 600 18px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('“Your tomorrow begins with what you choose to do today.”', width / 2, 1568);

  // Venue Details Footer Box
  ctx.fillStyle = '#FAF7F2';
  ctx.beginPath();
  ctx.roundRect(84, 1592, width - 168, 120, 20);
  ctx.fill();
  ctx.strokeStyle = '#F3EDE3';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#162B4E';
  ctx.font = '700 22px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('Saturday, 6 February 2027  •  3:00 PM Onwards', width / 2, 1628);

  ctx.fillStyle = '#475569';
  ctx.font = '600 20px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('CIDCO Ground, Kharghar, Navi Mumbai', width / 2, 1660);

  ctx.fillStyle = '#EA580C';
  ctx.font = '800 16px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('ABHYUDAYA 2027  |  Naye Kal Ka Yuva Sankalp', width / 2, 1694);

  return new Promise<Blob | null>((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.download = filename;
  link.href = url;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function downloadPassPng(pass: EntryPass): Promise<void> {
  const blob = await renderPassPngBlob(pass);
  if (!blob) return;
  triggerBlobDownload(blob, `Abhyudaya-Pass-${pass.registrationId}.png`);
}

export async function sharePassViaWhatsApp(
  pass: EntryPass
): Promise<'SHARED_FILE' | 'DOWNLOADED_AND_OPENED' | 'CANCELLED'> {
  const caption =
    pass.category === 'VIP'
      ? `Hare Krishna! You are cordially invited as a VIP Guest to Abhyudaya 2027 (Sat, 6 Feb 2027 • 3:00 PM onwards, CIDCO Ground, Kharghar). Pass ID: ${pass.registrationId}. Please show the attached QR Pass at entry.`
      : `Hare Krishna! Here is the Abhyudaya 2027 QR Entry Pass for ${pass.fullName} (${pass.registrationId}) — Sat, 6 Feb 2027, 3:00 PM at CIDCO Ground, Kharghar. Join free at ${window.location.origin}`;

  const blob = await renderPassPngBlob(pass);
  if (blob && typeof File !== 'undefined') {
    const file = new File([blob], `Abhyudaya-Pass-${pass.registrationId}.png`, {
      type: 'image/png',
    });

    const nav = navigator as Navigator & {
      canShare?: (data?: ShareData) => boolean;
    };

    if (nav.share && nav.canShare?.({ files: [file] })) {
      try {
        await nav.share({
          title: `Abhyudaya 2027 Pass (${pass.registrationId})`,
          text: caption,
          files: [file],
        });
        return 'SHARED_FILE';
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          return 'CANCELLED';
        }
        // Fall through to download + wa.me fallback if file sharing fails unexpectedly
      }
    }

    // Desktop / non-file-share fallback: download QR pass PNG so user can attach it directly in WhatsApp Web
    triggerBlobDownload(blob, `Abhyudaya-Pass-${pass.registrationId}.png`);
  }

  window.open(
    `https://wa.me/?text=${encodeURIComponent(caption)}`,
    '_blank',
    'noopener,noreferrer'
  );
  return 'DOWNLOADED_AND_OPENED';
}

async function renderInviteQrPngBlob(
  referralCode: string,
  inviteUrl: string,
  codeLabel = 'Seva Invite Code'
): Promise<Blob | null> {
  const width = 800;
  const height = 980;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#F7A61C');
  grad.addColorStop(0.5, '#F15A24');
  grad.addColorStop(1, '#1D6AE5');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.font = '800 50px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('Scan. Register. Walk in.', width / 2, 110);

  ctx.font = '600 24px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('Abhyudaya 2027 • 6 Feb, 3 PM • CIDCO Ground, Kharghar', width / 2, 160);

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(140, 210, 520, 560, 28);
  ctx.fill();

  const qrUrl = await QRCode.toDataURL(inviteUrl, {
    width: 440,
    margin: 1,
    color: { dark: '#132347', light: '#FFFFFF' },
  });

  await new Promise<void>((resolve) => {
    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 180, 245, 440, 440);
      resolve();
    };
    img.src = qrUrl;
  });

  ctx.fillStyle = '#132347';
  ctx.font = '700 24px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(`${codeLabel}: ${referralCode}`, width / 2, 735);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 22px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('FREE ENTRY FOR YOUTH • ISKCON NAVI MUMBAI / IIYC', width / 2, 860);

  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

export async function downloadInviteQrPng(
  referralCode: string,
  inviteUrl: string,
  codeLabel = 'Seva Invite Code'
): Promise<void> {
  const blob = await renderInviteQrPngBlob(referralCode, inviteUrl, codeLabel);
  if (!blob) return;
  triggerBlobDownload(blob, `Abhyudaya-Invite-${referralCode}.png`);
}

export async function shareInviteQrOrLink(
  referralCode: string,
  inviteUrl: string,
  codeLabel = 'Invite Code'
): Promise<'SHARED_FILE' | 'DOWNLOADED_AND_OPENED' | 'CANCELLED'> {
  const caption = `Hare Krishna! You're invited to Abhyudaya 2027 (Sat, 6 Feb 2027 • 3:00 PM onwards, CIDCO Ground, Kharghar — Free Entry). Register with my invite link: ${inviteUrl}`;
  const blob = await renderInviteQrPngBlob(referralCode, inviteUrl, codeLabel);

  if (blob && typeof File !== 'undefined') {
    const file = new File([blob], `Abhyudaya-Invite-${referralCode}.png`, {
      type: 'image/png',
    });
    const nav = navigator as Navigator & {
      canShare?: (data?: ShareData) => boolean;
    };
    if (nav.share && nav.canShare?.({ files: [file] })) {
      try {
        await nav.share({
          title: 'Join Me at Abhyudaya 2027',
          text: caption,
          files: [file],
        });
        return 'SHARED_FILE';
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          return 'CANCELLED';
        }
      }
    }
    triggerBlobDownload(blob, `Abhyudaya-Invite-${referralCode}.png`);
  }

  window.open(
    `https://wa.me/?text=${encodeURIComponent(caption)}`,
    '_blank',
    'noopener,noreferrer'
  );
  return 'DOWNLOADED_AND_OPENED';
}
