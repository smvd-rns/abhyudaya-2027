import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { OAuth2Client } from 'google-auth-library';
import { z } from 'zod';
import { env } from '../config/env.js';
import { query, withTransaction } from '../config/db.js';
import { rateLimit } from '../middleware/rateLimit.js';
import { requireAuth } from '../middleware/auth.js';
import {
  clearAuthCookie,
  signAuthCookie,
  signVerifiedEmailToken,
  verifyEmailActionToken,
} from '../services/tokenService.js';
import { sendEmailOtp, verifyEmailOtp, verifyTurnstile } from '../services/otpService.js';
import { sendPassEmail } from '../services/passEmailService.js';
import { createParticipantWithQr, getActivePassByUserId } from '../services/passService.js';
import {
  assignReferralCodeInTx,
  ensureUserReferralCode,
  resolveValidReferrer,
} from '../services/referralService.js';
import { invalidateOverviewCache } from '../services/cacheService.js';
import { resolveIndianDistrict, resolveIndianState } from '../data/indiaLocations.js';

export const authRouter = Router();

const BCRYPT_ROUNDS = 10;

const sendOtpSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
  purpose: z.enum(['SIGNUP', 'RESET_PASSWORD']).default('SIGNUP'),
  turnstileToken: z.string().optional(),
});

const verifyOtpSchema = z.object({
  email: z.string().trim().email(),
  otp: z.string().trim().regex(/^\d{6}$/, 'OTP must be 6 digits.'),
  purpose: z.enum(['SIGNUP', 'RESET_PASSWORD']).default('SIGNUP'),
});

const registerSchema = z.object({
  verifiedEmailToken: z.string().min(10, 'Email verification expired. Please verify again.'),
  role: z.enum(['DEVOTEE', 'SEVA_VOLUNTEER']).optional().default('DEVOTEE'),
  fullName: z.string().trim().min(2, 'Full name is required.').max(150),
  mobile: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, 'Please enter a valid 10-digit Indian mobile number.'),
  gender: z.enum(['Male', 'Female', 'Other']),
  age: z.coerce.number().int().min(5, 'Please enter a valid age.').max(100),
  occupation: z.enum(['Student', 'Working Professional', 'Other']),
  institution: z.string().trim().max(200).optional().default(''),
  city: z.string().trim().min(2, 'City / Locality is required.').max(120),
  district: z.string().trim().min(1, 'Please select your District.').max(120),
  state: z.string().trim().min(1, 'Please select your State / Union Territory.').max(120),
  password: z.string().min(6, 'Password must be at least 6 characters.').max(100),
  consentAccepted: z.literal(true, {
    errorMap: () => ({ message: 'Please accept the Terms & Privacy Policy.' }),
  }),
  nashaMuktiPledgeAccepted: z.boolean().optional().default(false),
  referralCode: z.string().trim().max(32).optional().nullable(),
});

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

const resetPasswordSchema = z.object({
  verifiedResetToken: z.string().min(10, 'Reset verification expired. Please try again.'),
  password: z.string().min(6, 'Password must be at least 6 characters.').max(100),
});

function formatUserResponse(row: {
  id: string;
  full_name: string;
  email: string;
  mobile: string | null;
  role: 'DEVOTEE' | 'SEVA_VOLUNTEER' | 'ADMIN';
  approval_status: string;
  can_scan_checkin: boolean;
  can_scan_prasadam: boolean;
  can_scan_gift: boolean;
  referral_code: string | null;
}) {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    mobile: row.mobile,
    role: row.role,
    approvalStatus: row.approval_status,
    canScanCheckin: row.can_scan_checkin,
    canScanPrasadam: row.can_scan_prasadam,
    canScanGift: row.can_scan_gift,
    referralCode: row.referral_code,
  };
}

authRouter.post(
  '/send-otp',
  rateLimit({
    prefix: 'otp-ip',
    windowSeconds: 3600,
    maxRequests: 30,
  }),
  async (req, res, next) => {
    try {
      const data = sendOtpSchema.parse(req.body);
      const email = data.email.toLowerCase();

      const humanOk = await verifyTurnstile(data.turnstileToken, req.ip);
      if (!humanOk) {
        res.status(400).json({ error: 'Bot verification failed. Please try again.' });
        return;
      }

      if (data.purpose === 'RESET_PASSWORD') {
        const existing = await query<{ id: string }>(
          `SELECT id FROM users WHERE LOWER(email) = $1 AND is_active = TRUE`,
          [email]
        );
        if (existing.rowCount === 0) {
          res.status(404).json({
            error: 'No account found with this email address. Please sign up first.',
          });
          return;
        }
      }

      const result = await sendEmailOtp(email, data.purpose);
      if (!result.sent) {
        res.status(429).json({
          error: `Please wait ${result.cooldownRemaining} seconds before requesting another OTP.`,
          cooldownRemaining: result.cooldownRemaining,
        });
        return;
      }

      res.json({
        message: `Verification code sent to ${email}.`,
        cooldownRemaining: result.cooldownRemaining,
        ...(result.devOtp ? { devOtp: result.devOtp } : {}),
      });
    } catch (err) {
      next(err);
    }
  }
);

authRouter.post(
  '/verify-otp',
  rateLimit({
    prefix: 'verify-otp',
    windowSeconds: 600,
    maxRequests: 25,
  }),
  async (req, res, next) => {
    try {
      const data = verifyOtpSchema.parse(req.body);
      const email = data.email.toLowerCase();

      const check = await verifyEmailOtp(email, data.otp, data.purpose);
      if (!check.valid) {
        res.status(400).json({ error: check.reason });
        return;
      }

      if (data.purpose === 'SIGNUP') {
        // Smart detection: if email already exists, log straight into their existing Pass/Workspace!
        const existingRes = await query<{
          id: string;
          full_name: string;
          email: string;
          mobile: string | null;
          role: 'DEVOTEE' | 'SEVA_VOLUNTEER' | 'ADMIN';
          approval_status: string;
          can_scan_checkin: boolean;
          can_scan_prasadam: boolean;
          can_scan_gift: boolean;
          referral_code: string | null;
          is_active: boolean;
        }>(
          `SELECT id, full_name, email, mobile, role, approval_status,
                  can_scan_checkin, can_scan_prasadam, can_scan_gift,
                  referral_code, is_active
           FROM users
           WHERE LOWER(email) = $1`,
          [email]
        );

        const existingUser = existingRes.rows[0];
        if (existingUser && existingUser.is_active && existingUser.approval_status !== 'REVOKED') {
          if (!existingUser.referral_code) {
            existingUser.referral_code = await ensureUserReferralCode(existingUser.id);
          }
          signAuthCookie(res, { sub: existingUser.id, role: existingUser.role });
          const pass = await getActivePassByUserId(existingUser.id);
          res.json({
            alreadyRegistered: true,
            user: formatUserResponse(existingUser),
            pass,
          });
          return;
        }

        const verifiedEmailToken = signVerifiedEmailToken(email, 'SIGNUP');
        res.json({
          alreadyRegistered: false,
          verifiedEmailToken,
          email,
        });
        return;
      }

      const verifiedResetToken = signVerifiedEmailToken(email, 'RESET_PASSWORD');
      res.json({
        verifiedResetToken,
        email,
      });
    } catch (err) {
      next(err);
    }
  }
);

const registerRateLimit = rateLimit({
  prefix: 'reg-unified',
  windowSeconds: 3600,
  maxRequests: 25,
});

async function handleUnifiedRegister(
  req: Parameters<Parameters<typeof authRouter.post>[1]>[0],
  res: Parameters<Parameters<typeof authRouter.post>[1]>[1],
  next: Parameters<Parameters<typeof authRouter.post>[1]>[2]
) {
  try {
    const data = registerSchema.parse(req.body);
    if (
      (data.occupation === 'Student' || data.occupation === 'Working Professional') &&
      data.institution.trim().length < 2
    ) {
      res.status(400).json({ error: 'Please enter your College or Company name.' });
      return;
    }

    const canonicalState = resolveIndianState(data.state);
    if (!canonicalState) {
      res.status(400).json({ error: 'Please select a valid Indian State or Union Territory.' });
      return;
    }
    const canonicalDistrict = resolveIndianDistrict(canonicalState, data.district);
    if (!canonicalDistrict) {
      res.status(400).json({
        error: 'Selected district does not belong to the selected State / Union Territory.',
      });
      return;
    }

    const isVolunteer = data.role === 'SEVA_VOLUNTEER';
    if (!isVolunteer && data.nashaMuktiPledgeAccepted !== true) {
      res.status(400).json({
        error: 'Please accept the Nasha Mukti Personal Pledge to complete your registration.',
      });
      return;
    }

    let verifiedEmail: string;
    try {
      verifiedEmail = verifyEmailActionToken(data.verifiedEmailToken, 'SIGNUP');
    } catch {
      res.status(400).json({ error: 'Email verification expired. Please verify your email again.' });
      return;
    }

    const dupCheck = await query<{ email: string; mobile: string | null }>(
      `SELECT email, mobile FROM users
       WHERE (LOWER(email) = $1 OR mobile = $2) AND is_active = TRUE
       LIMIT 1`,
      [verifiedEmail, data.mobile]
    );
    if (dupCheck.rowCount && dupCheck.rowCount > 0) {
      const hit = dupCheck.rows[0];
      if (hit.email.toLowerCase() === verifiedEmail) {
        res.status(409).json({
          error: 'This email is already registered. Please log in to continue.',
        });
      } else {
        res.status(409).json({
          error: 'This mobile number is already registered. Please log in using your registered email.',
        });
      }
      return;
    }

    const referrer = !isVolunteer
      ? await resolveValidReferrer(data.referralCode, {
          excludeEmail: verifiedEmail,
          excludeMobile: data.mobile,
        })
      : null;

    const passwordHash = await bcrypt.hash(data.password, BCRYPT_ROUNDS);

    const created = await withTransaction(async (client) => {
      const userRes = await client.query<{
        id: string;
        full_name: string;
        email: string;
        mobile: string | null;
        role: 'DEVOTEE' | 'SEVA_VOLUNTEER' | 'ADMIN';
        approval_status: string;
        can_scan_checkin: boolean;
        can_scan_prasadam: boolean;
        can_scan_gift: boolean;
        referral_code: string | null;
      }>(
        `INSERT INTO users (full_name, email, mobile, password_hash, role, approval_status)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id, full_name, email, mobile, role, approval_status,
                   can_scan_checkin, can_scan_prasadam, can_scan_gift, referral_code`,
        [
          data.fullName,
          verifiedEmail,
          data.mobile,
          passwordHash,
          data.role,
          isVolunteer ? 'PENDING' : 'APPROVED',
        ]
      );
      const userRow = userRes.rows[0];

      if (!isVolunteer) {
        const createdPass = await createParticipantWithQr(client, {
          userId: userRow.id,
          fullName: data.fullName,
          email: verifiedEmail,
          mobile: data.mobile,
          gender: data.gender,
          age: data.age,
          occupation: data.occupation,
          institution: data.institution,
          city: data.city,
          district: canonicalDistrict,
          state: canonicalState,
          category: 'YOUTH',
          referredByUserId: referrer?.userId || null,
          referredByCode: referrer?.referralCode || null,
          referralSource: referrer?.referralSource || null,
          attributionStatus: 'CONFIRMED',
          consentAccepted: true,
          nashaMuktiPledgeAccepted: true,
          nashaMuktiPledgeAcceptedAt: new Date().toISOString(),
        });

        userRow.referral_code = await assignReferralCodeInTx(
          client,
          userRow.id,
          userRow.role,
          createdPass.registrationId
        );
      }

      return userRow;
    });

    await invalidateOverviewCache();
    signAuthCookie(res, { sub: created.id, role: created.role });
    const pass = isVolunteer ? null : await getActivePassByUserId(created.id);

    res.status(201).json({
      user: formatUserResponse(created),
      pass,
    });

    // Send QR entry pass email asynchronously (auto-activates when ENABLE_EMAIL_OTP=true + SMTP set)
    if (pass && pass.qrToken) {
      sendPassEmail({
        to: created.email,
        fullName: created.full_name,
        registrationId: pass.registrationId,
        category: pass.category,
        qrToken: pass.qrToken,
      }).catch((err) => {
        console.warn('[Pass Email Error]', err instanceof Error ? err.message : err);
      });
    }
  } catch (err) {
    next(err);
  }
}

authRouter.post('/register', registerRateLimit, handleUnifiedRegister);
authRouter.post('/register/devotee', registerRateLimit, handleUnifiedRegister);

authRouter.post(
  '/login',
  rateLimit({
    prefix: 'login',
    windowSeconds: 900,
    maxRequests: 40,
  }),
  async (req, res, next) => {
    try {
      const data = loginSchema.parse(req.body);
      const email = data.email.toLowerCase();

      const result = await query<{
        id: string;
        full_name: string;
        email: string;
        mobile: string | null;
        password_hash: string;
        role: 'DEVOTEE' | 'SEVA_VOLUNTEER' | 'ADMIN';
        approval_status: string;
        can_scan_checkin: boolean;
        can_scan_prasadam: boolean;
        can_scan_gift: boolean;
        referral_code: string | null;
        is_active: boolean;
      }>(
        `SELECT id, full_name, email, mobile, password_hash, role, approval_status,
                can_scan_checkin, can_scan_prasadam, can_scan_gift, referral_code, is_active
         FROM users
         WHERE LOWER(email) = $1
         LIMIT 1`,
        [email]
      );

      const userRow = result.rows[0];
      if (!userRow || !userRow.is_active || userRow.approval_status === 'REVOKED') {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }

      const passwordOk = await bcrypt.compare(data.password, userRow.password_hash);
      if (!passwordOk) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }

      if (!userRow.referral_code) {
        userRow.referral_code = await ensureUserReferralCode(userRow.id);
      }

      signAuthCookie(res, { sub: userRow.id, role: userRow.role });
      const pass = await getActivePassByUserId(userRow.id);

      res.json({
        user: formatUserResponse(userRow),
        pass,
      });
    } catch (err) {
      next(err);
    }
  }
);

authRouter.post(
  '/reset-password',
  rateLimit({
    prefix: 'reset-pw',
    windowSeconds: 900,
    maxRequests: 15,
  }),
  async (req, res, next) => {
  try {
    const data = resetPasswordSchema.parse(req.body);
    let verifiedEmail: string;
    try {
      verifiedEmail = verifyEmailActionToken(data.verifiedResetToken, 'RESET_PASSWORD');
    } catch {
      res.status(400).json({ error: 'Verification expired. Please request a new OTP.' });
      return;
    }

    const passwordHash = await bcrypt.hash(data.password, BCRYPT_ROUNDS);
    const updateRes = await query<{
      id: string;
      full_name: string;
      email: string;
      mobile: string | null;
      role: 'DEVOTEE' | 'SEVA_VOLUNTEER' | 'ADMIN';
      approval_status: string;
      can_scan_checkin: boolean;
      can_scan_prasadam: boolean;
      can_scan_gift: boolean;
      referral_code: string | null;
    }>(
      `UPDATE users
       SET password_hash = $1, updated_at = NOW()
       WHERE LOWER(email) = $2 AND is_active = TRUE
       RETURNING id, full_name, email, mobile, role, approval_status,
                 can_scan_checkin, can_scan_prasadam, can_scan_gift, referral_code`,
      [passwordHash, verifiedEmail]
    );

    const userRow = updateRes.rows[0];
    if (!userRow) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }

    if (!userRow.referral_code) {
      userRow.referral_code = await ensureUserReferralCode(userRow.id);
    }

    signAuthCookie(res, { sub: userRow.id, role: userRow.role });
    const pass = await getActivePassByUserId(userRow.id);

    res.json({
      message: 'Password updated successfully.',
      user: formatUserResponse(userRow),
      pass,
    });
  } catch (err) {
    next(err);
  }
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required.'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters.').max(100),
});

authRouter.post(
  '/change-password',
  requireAuth,
  rateLimit({
    prefix: 'change-pw',
    windowSeconds: 900,
    maxRequests: 15,
    keyFn: (req) => req.user?.id || req.ip || 'unknown',
  }),
  async (req, res, next) => {
    try {
      const data = changePasswordSchema.parse(req.body);

      const userRes = await query<{ password_hash: string }>(
        `SELECT password_hash FROM users WHERE id = $1 AND is_active = TRUE`,
        [req.user!.id]
      );
      const row = userRes.rows[0];
      if (!row) {
        res.status(404).json({ error: 'Account not found.' });
        return;
      }

      const match = await bcrypt.compare(data.currentPassword, row.password_hash);
      if (!match) {
        res.status(400).json({ error: 'Current password is incorrect.' });
        return;
      }

      const newHash = await bcrypt.hash(data.newPassword, BCRYPT_ROUNDS);
      await query(
        `UPDATE users SET password_hash = $2, updated_at = NOW() WHERE id = $1`,
        [req.user!.id, newHash]
      );

      res.json({ message: 'Password changed successfully.' });
    } catch (err) {
      next(err);
    }
  }
);

const googleAuthSchema = z.object({
  credential: z.string().min(20, 'Missing Google credential token.'),
});

const googleClient = new OAuth2Client();

authRouter.post(
  '/google',
  rateLimit({
    prefix: 'google-auth',
    windowSeconds: 900,
    maxRequests: 40,
  }),
  async (req, res, next) => {
    try {
      if (!env.googleClientId) {
        res.status(503).json({ error: 'Google Sign-In is not configured on this server.' });
        return;
      }

      const { credential } = googleAuthSchema.parse(req.body);
      let payload;
      try {
        const ticket = await googleClient.verifyIdToken({
          idToken: credential,
          audience: env.googleClientId,
        });
        payload = ticket.getPayload();
      } catch {
        res.status(401).json({ error: 'Invalid or expired Google sign-in token.' });
        return;
      }

      if (!payload?.email || !payload.email_verified) {
        res.status(400).json({ error: 'Your Google account email is not verified.' });
        return;
      }

      const email = payload.email.toLowerCase();
      const existingRes = await query<{
        id: string;
        full_name: string;
        email: string;
        mobile: string | null;
        role: 'DEVOTEE' | 'SEVA_VOLUNTEER' | 'ADMIN';
        approval_status: string;
        can_scan_checkin: boolean;
        can_scan_prasadam: boolean;
        can_scan_gift: boolean;
        referral_code: string | null;
        is_active: boolean;
      }>(
        `SELECT id, full_name, email, mobile, role, approval_status,
                can_scan_checkin, can_scan_prasadam, can_scan_gift,
                referral_code, is_active
         FROM users
         WHERE LOWER(email) = $1
         LIMIT 1`,
        [email]
      );

      const existingUser = existingRes.rows[0];
      if (existingUser) {
        if (!existingUser.is_active || existingUser.approval_status === 'REVOKED') {
          res.status(403).json({ error: 'This account has been deactivated.' });
          return;
        }
        if (!existingUser.referral_code) {
          existingUser.referral_code = await ensureUserReferralCode(existingUser.id);
        }
        signAuthCookie(res, { sub: existingUser.id, role: existingUser.role });
        const pass = await getActivePassByUserId(existingUser.id);
        res.json({
          alreadyRegistered: true,
          user: formatUserResponse(existingUser),
          pass,
        });
        return;
      }

      // New user: Google already verified their email — skip OTP completely!
      const verifiedEmailToken = signVerifiedEmailToken(email, 'SIGNUP');
      res.json({
        alreadyRegistered: false,
        verifiedEmailToken,
        email,
        fullName: payload.name || '',
      });
    } catch (err) {
      next(err);
    }
  }
);

authRouter.post('/logout', (_req, res) => {
  clearAuthCookie(res);
  res.json({ ok: true });
});

authRouter.get('/me', requireAuth, async (req, res, next) => {
  try {
    if (!req.user!.referralCode) {
      req.user!.referralCode = await ensureUserReferralCode(req.user!.id);
    }
    const pass = await getActivePassByUserId(req.user!.id);
    res.json({
      user: req.user,
      pass,
    });
  } catch (err) {
    next(err);
  }
});
