import nodemailer from 'nodemailer';
import QRCode from 'qrcode';
import { env } from '../config/env.js';

let passTransporter: nodemailer.Transporter | null = null;

function getPassMailer(): nodemailer.Transporter | null {
  if (!env.enableEmailOtp || !env.smtpHost) return null;
  if (!passTransporter) {
    passTransporter = nodemailer.createTransport({
      host: env.smtpHost,
      port: env.smtpPort,
      secure: env.smtpSecure,
      auth: env.smtpUser ? { user: env.smtpUser, pass: env.smtpPass } : undefined,
    });
  }
  return passTransporter;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export interface PassEmailPayload {
  to: string;
  fullName: string;
  registrationId: string;
  category: 'YOUTH' | 'VIP' | 'SEVA';
  qrToken: string;
}

/**
 * Sends the participant's Abhyudaya 2027 digital QR entry pass via email.
 * Automatically activates when ENABLE_EMAIL_OTP=true and SMTP_HOST is configured.
 * Uses both an inline embedded image (cid) and a downloadable PNG attachment.
 */
export async function sendPassEmail(payload: PassEmailPayload): Promise<boolean> {
  const mailer = getPassMailer();
  if (!mailer) {
    console.log(
      `[Pass Email] skipped (SMTP inactive) -> ${payload.to} (${payload.registrationId})`
    );
    return false;
  }

  const qrBuffer = await QRCode.toBuffer(payload.qrToken, {
    type: 'png',
    width: 420,
    margin: 2,
    color: {
      dark: '#15234f',
      light: '#ffffff',
    },
    errorCorrectionLevel: 'M',
  });

  const safeName = escapeHtml(payload.fullName);
  const safeRegId = escapeHtml(payload.registrationId);
  const safeCategory = escapeHtml(payload.category);
  const cid = 'abhyudaya-qr-pass';
  const filename = `Abhyudaya-2027-Pass-${payload.registrationId}.png`;

  const html = `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; background:#fef6eb; padding:24px 12px; color:#15234f;">
      <div style="max-width:520px; margin:0 auto; background:#ffffff; border-radius:20px; overflow:hidden; border:1px solid #d8d2c3;">
        <div style="background:#15234f; padding:22px 24px; text-align:center; color:#ffffff;">
          <div style="font-size:11px; letter-spacing:2px; text-transform:uppercase; color:#f6a81c; font-weight:700;">
            ISKCON Navi Mumbai • IIYC
          </div>
          <h1 style="margin:6px 0 2px; font-size:24px; font-weight:800; letter-spacing:-0.5px;">
            Abhyudaya 2027
          </h1>
          <div style="font-size:13px; color:#f8e9d4;">
            Your Official Digital Entry Pass
          </div>
        </div>

        <div style="padding:24px; text-align:center;">
          <p style="margin:0 0 8px; font-size:15px; color:#15234f;">
            Hare Krishna, <strong>${safeName}</strong>!
          </p>
          <p style="margin:0 0 18px; font-size:13px; color:#5a564d; line-height:1.6;">
            Thank you for registering for <strong>Abhyudaya 2027 — Naye Kal Ka Yuva Sankalp</strong>.
            Please show the QR code below at the entry gate, prasadam counter, and gift desk.
          </p>

          <div style="display:inline-block; padding:14px; background:#ffffff; border:2px dashed #ee7a1f; border-radius:16px; margin-bottom:14px;">
            <img src="cid:${cid}" alt="Abhyudaya 2027 Entry QR Pass" width="220" height="220" style="display:block; border:0;" />
          </div>

          <div style="background:#f8e9d4; border-radius:12px; padding:14px 16px; text-align:left; margin:12px 0 18px; font-size:13px;">
            <div style="margin-bottom:6px;">
              <span style="color:#5a564d;">Registration ID:</span>
              <strong style="color:#b8431a; font-family:monospace; font-size:14px; margin-left:6px;">${safeRegId}</strong>
            </div>
            <div style="margin-bottom:6px;">
              <span style="color:#5a564d;">Pass Category:</span>
              <strong style="color:#15234f; margin-left:6px;">${safeCategory}</strong>
            </div>
            <div style="margin-bottom:6px;">
              <span style="color:#5a564d;">Date &amp; Time:</span>
              <strong style="color:#15234f; margin-left:6px;">Saturday, 6 February 2027 • 3:00 PM Onwards</strong>
            </div>
            <div>
              <span style="color:#5a564d;">Venue:</span>
              <strong style="color:#15234f; margin-left:6px;">CIDCO Ground, Kharghar, Navi Mumbai</strong>
            </div>
          </div>

          <a href="https://abhyudaya.info/pass" style="display:inline-block; background:#15234f; color:#ffffff; text-decoration:none; padding:12px 26px; border-radius:999px; font-weight:700; font-size:13px;">
            View My Pass Online
          </a>

          <p style="margin:18px 0 0; font-size:11px; color:#5a564d; line-height:1.5;">
            Your QR code is also attached as a PNG file for offline access.<br />
            Each pass is valid for single entry per participant.
          </p>
        </div>
      </div>
    </div>
  `;

  await mailer.sendMail({
    from: env.smtpFrom,
    to: payload.to,
    subject: `Your Abhyudaya 2027 Entry Pass (${payload.registrationId})`,
    html,
    text:
      `Hare Krishna ${payload.fullName}!\n\n` +
      `Your Abhyudaya 2027 Registration ID: ${payload.registrationId}\n` +
      `Category: ${payload.category}\n` +
      `Date: Saturday, 6 February 2027, 3:00 PM Onwards\n` +
      `Venue: CIDCO Ground, Kharghar, Navi Mumbai\n\n` +
      `Your QR pass PNG is attached to this email. You can also view it anytime at https://abhyudaya.info/pass`,
    attachments: [
      {
        filename,
        content: qrBuffer,
        cid,
        contentType: 'image/png',
      },
      {
        filename,
        content: qrBuffer,
        contentType: 'image/png',
      },
    ],
  });

  console.log(`[Pass Email] sent -> ${payload.to} (${payload.registrationId})`);
  return true;
}
