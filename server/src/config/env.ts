import dotenv from 'dotenv';

dotenv.config();

const isProd = process.env.NODE_ENV === 'production';

function requireSecret(name: string, devFallback: string): string {
  const val = process.env[name]?.trim();
  if (val) return val;
  if (isProd) {
    throw new Error(`Missing required environment variable in production: ${name}`);
  }
  return devFallback;
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd,
  port: Number(process.env.PORT || 6000),
  frontendOrigin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173',
  trustProxy: Number(process.env.TRUST_PROXY || 1),
  databaseUrl:
    process.env.DATABASE_URL ||
    'postgresql://abhyudaya:abhyudaya_secret@127.0.0.1:5432/abhyudaya_2027',
  dbPoolMax: Number(process.env.DB_POOL_MAX || 20),
  redisUrl: process.env.REDIS_URL?.trim() || '',
  jwtSecret: requireSecret('JWT_SECRET', 'dev-jwt-secret-change-before-production-2027'),
  otpSecret: requireSecret('OTP_SECRET', 'dev-otp-secret-change-before-production-2027'),
  qrHmacSecret: requireSecret('QR_HMAC_SECRET', 'dev-qr-secret-change-before-production-2027'),
  turnstileSecretKey: process.env.TURNSTILE_SECRET_KEY?.trim() || '',
  googleClientId: process.env.GOOGLE_CLIENT_ID?.trim() || '',
  smtpHost: process.env.SMTP_HOST?.trim() || '',
  smtpPort: Number(process.env.SMTP_PORT || 587),
  smtpSecure: process.env.SMTP_SECURE === 'true',
  smtpUser: process.env.SMTP_USER?.trim() || '',
  smtpPass: process.env.SMTP_PASS?.trim() || '',
  smtpFrom: process.env.SMTP_FROM || 'Abhyudaya 2027 <noreply@abhyudaya.org>',
  enableEmailOtp: process.env.ENABLE_EMAIL_OTP === 'true',
  cookieSecure: process.env.COOKIE_SECURE
    ? process.env.COOKIE_SECURE === 'true'
    : isProd,
  volunteerShowInviteeNames: process.env.VOLUNTEER_SHOW_INVITEE_NAMES !== 'false',
};
