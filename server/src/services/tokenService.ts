import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import type { Response } from 'express';
import { env } from '../config/env.js';

export const AUTH_COOKIE_NAME = 'abhyudaya_session';

export type UserRole = 'DEVOTEE' | 'SEVA_VOLUNTEER' | 'ADMIN';

export interface AuthSessionPayload {
  sub: string; // user.id
  role: UserRole;
}

export interface VerifiedEmailPayload {
  email: string;
  purpose: 'SIGNUP' | 'RESET_PASSWORD';
}

export function signAuthCookie(res: Response, payload: AuthSessionPayload): void {
  const token = jwt.sign(payload, env.jwtSecret, { expiresIn: '30d' });
  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: 'lax',
    path: '/',
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
}

export function clearAuthCookie(res: Response): void {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: 'lax',
    path: '/',
  });
}

export function verifyAuthToken(token: string): AuthSessionPayload {
  return jwt.verify(token, env.jwtSecret) as AuthSessionPayload;
}

export function signVerifiedEmailToken(
  email: string,
  purpose: 'SIGNUP' | 'RESET_PASSWORD'
): string {
  return jwt.sign({ email: email.toLowerCase(), purpose }, env.otpSecret, {
    expiresIn: '30m',
  });
}

export function verifyEmailActionToken(
  token: string,
  expectedPurpose: 'SIGNUP' | 'RESET_PASSWORD'
): string {
  const decoded = jwt.verify(token, env.otpSecret) as VerifiedEmailPayload;
  if (decoded.purpose !== expectedPurpose || !decoded.email) {
    throw new Error('Invalid verification token purpose.');
  }
  return decoded.email.toLowerCase();
}

/**
 * Generates an opaque, cryptographically secure QR token (v1.<random>.<hmac16>)
 * and its SHA-256 hash stored in PostgreSQL.
 * No personal data or sequential ID is embedded in the QR payload.
 */
export function createSecureQrToken(): { rawToken: string; tokenHash: string } {
  const randomPart = crypto.randomBytes(16).toString('base64url');
  const sig = crypto
    .createHmac('sha256', env.qrHmacSecret)
    .update(randomPart)
    .digest('base64url')
    .slice(0, 16);
  const rawToken = `ABH1.${randomPart}.${sig}`;
  return { rawToken, tokenHash: hashQrToken(rawToken) };
}

export function hashQrToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken.trim()).digest('hex');
}

export function isValidQrTokenFormat(rawToken: string): boolean {
  const parts = rawToken.trim().split('.');
  if (parts.length !== 3 || parts[0] !== 'ABH1') return false;
  const expectedSig = crypto
    .createHmac('sha256', env.qrHmacSecret)
    .update(parts[1])
    .digest('base64url')
    .slice(0, 16);
  const a = Buffer.from(parts[2]);
  const b = Buffer.from(expectedSig);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
