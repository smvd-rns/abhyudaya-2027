import crypto from 'crypto';
import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { store } from '../config/redis.js';

const OTP_TTL_SECONDS = 10 * 60; // 10 minutes
const OTP_COOLDOWN_SECONDS = 60; // 60 seconds resend cooldown
const OTP_MAX_ATTEMPTS = 5;

function hashOtp(email: string, otp: string): string {
  return crypto
    .createHmac('sha256', env.otpSecret)
    .update(`${email.toLowerCase()}:${otp}`)
    .digest('hex');
}

let mailTransporter: nodemailer.Transporter | null = null;
function getMailer(): nodemailer.Transporter | null {
  if (!env.smtpHost) return null;
  if (!mailTransporter) {
    mailTransporter = nodemailer.createTransport({
      host: env.smtpHost,
      port: env.smtpPort,
      secure: env.smtpSecure,
      auth: env.smtpUser ? { user: env.smtpUser, pass: env.smtpPass } : undefined,
    });
  }
  return mailTransporter;
}

export async function verifyTurnstile(token?: string, remoteIp?: string): Promise<boolean> {
  if (!env.turnstileSecretKey) return true;
  if (!token) return false;

  const body = new URLSearchParams({
    secret: env.turnstileSecretKey,
    response: token,
    ...(remoteIp ? { remoteip: remoteIp } : {}),
  });

  const resp = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body,
  });
  if (!resp.ok) return false;
  const data = (await resp.json()) as { success?: boolean };
  return Boolean(data.success);
}

export async function sendEmailOtp(
  rawEmail: string,
  purpose: 'SIGNUP' | 'RESET_PASSWORD'
): Promise<{ cooldownRemaining: number; sent: boolean; devOtp?: string }> {
  const email = rawEmail.trim().toLowerCase();
  const cooldownKey = `otp:cooldown:${purpose}:${email}`;
  const existingCooldown = await store.ttl(cooldownKey);

  if (existingCooldown > 0) {
    return { cooldownRemaining: existingCooldown, sent: false };
  }

  const otp = String(crypto.randomInt(100000, 1000000));
  const record = JSON.stringify({
    hash: hashOtp(email, otp),
    attempts: 0,
  });

  await store.setEx(`otp:data:${purpose}:${email}`, OTP_TTL_SECONDS, record);
  await store.setEx(cooldownKey, OTP_COOLDOWN_SECONDS, '1');

  const subject =
    purpose === 'SIGNUP'
      ? 'Abhyudaya 2027 — Email Verification Code'
      : 'Abhyudaya 2027 — Password Reset Code';

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px;">
      <div style="background: linear-gradient(135deg, #162B4E, #F15A24); color: #fff; padding: 16px 20px; border-radius: 8px; margin-bottom: 18px;">
        <h2 style="margin: 0; font-size: 18px;">Abhyudaya 2027</h2>
        <p style="margin: 4px 0 0; font-size: 12px; opacity: 0.9;">ISKCON Navi Mumbai / IIYC • 6 Feb 2027</p>
      </div>
      <p style="color: #1e293b; font-size: 14px;">Hare Krishna! Use the verification code below to continue:</p>
      <div style="background: #faf7f2; border: 1px dashed #f15a24; border-radius: 8px; padding: 14px; text-align: center; margin: 16px 0;">
        <span style="font-size: 28px; font-weight: 800; letter-spacing: 6px; color: #162B4E;">${otp}</span>
      </div>
      <p style="color: #64748b; font-size: 12px;">This code is valid for 10 minutes. Do not share it with anyone.</p>
    </div>
  `;

  const mailer = env.enableEmailOtp ? getMailer() : null;
  if (mailer) {
    await mailer.sendMail({
      from: env.smtpFrom,
      to: email,
      subject,
      html,
      text: `Your Abhyudaya 2027 verification code is: ${otp} (valid for 10 minutes).`,
    });
    return { cooldownRemaining: OTP_COOLDOWN_SECONDS, sent: true };
  }

  // Show OTP on-screen when email delivery is disabled (ENABLE_EMAIL_OTP != 'true')
  console.log(`[OTP] ${purpose} -> ${email}: ${otp}`);
  return {
    cooldownRemaining: OTP_COOLDOWN_SECONDS,
    sent: true,
    devOtp: otp,
  };
}

export async function verifyEmailOtp(
  rawEmail: string,
  otpInput: string,
  purpose: 'SIGNUP' | 'RESET_PASSWORD'
): Promise<{ valid: boolean; reason?: string }> {
  const email = rawEmail.trim().toLowerCase();
  const dataKey = `otp:data:${purpose}:${email}`;
  const raw = await store.get(dataKey);

  if (!raw) {
    return { valid: false, reason: 'OTP expired or not requested. Please resend.' };
  }

  const parsed = JSON.parse(raw) as { hash: string; attempts: number };
  if (parsed.attempts >= OTP_MAX_ATTEMPTS) {
    await store.del(dataKey);
    return { valid: false, reason: 'Too many invalid attempts. Please request a new OTP.' };
  }

  const candidateHash = hashOtp(email, otpInput.trim());
  const a = Buffer.from(candidateHash);
  const b = Buffer.from(parsed.hash);
  const match = a.length === b.length && crypto.timingSafeEqual(a, b);

  if (!match) {
    parsed.attempts += 1;
    const ttl = Math.max(30, await store.ttl(dataKey));
    await store.setEx(dataKey, ttl, JSON.stringify(parsed));
    return {
      valid: false,
      reason: `Incorrect code. ${OTP_MAX_ATTEMPTS - parsed.attempts} attempts remaining.`,
    };
  }

  await store.del(dataKey);
  return { valid: true };
}
