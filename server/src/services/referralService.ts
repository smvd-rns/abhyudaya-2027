import crypto from 'crypto';
import type { PoolClient } from 'pg';
import { query, withTransaction } from '../config/db.js';
import type { UserRole } from './tokenService.js';

export type ReferralSource = 'PARTICIPANT' | 'VOLUNTEER' | 'ADMIN';

const RANDOM_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function randomToken(len: number): string {
  const bytes = crypto.randomBytes(len);
  let out = '';
  for (let i = 0; i < len; i += 1) {
    out += RANDOM_ALPHABET[bytes[i] % RANDOM_ALPHABET.length];
  }
  return out;
}

function buildCandidateReferralCode(
  role: UserRole,
  registrationId?: string | null,
  attempt = 0
): string {
  const prefix = role === 'SEVA_VOLUNTEER' ? 'VOL' : 'ABH';
  if (attempt === 0 && registrationId) {
    const suffix = registrationId.replace(/^ABH27/i, '');
    if (/^\d{4,}$/.test(suffix)) {
      return `${prefix}${suffix}`;
    }
  }
  return `${prefix}${randomToken(6)}`;
}

/**
 * Ensures idempotent DB columns/indexes and backfills referral identities
 * for pre-existing users on startup. Safe to call repeatedly.
 */
export async function ensureReferralSchemaAndBackfill(): Promise<void> {
  await query(`
    ALTER TABLE participants ADD COLUMN IF NOT EXISTS referral_source VARCHAR(24);
    ALTER TABLE participants ADD COLUMN IF NOT EXISTS attribution_status VARCHAR(24) NOT NULL DEFAULT 'CONFIRMED';
    ALTER TABLE participants ADD COLUMN IF NOT EXISTS nasha_mukti_pledge_accepted BOOLEAN NOT NULL DEFAULT FALSE;
    ALTER TABLE participants ADD COLUMN IF NOT EXISTS nasha_mukti_pledge_accepted_at TIMESTAMPTZ;
    CREATE INDEX IF NOT EXISTS idx_participants_referred_confirmed
      ON participants (referred_by_user_id, created_at DESC)
      WHERE referred_by_user_id IS NOT NULL AND status = 'ACTIVE' AND attribution_status = 'CONFIRMED';
  `);

  // Sync pledge columns ONLY for rows that explicitly stored pledge acceptance in metadata
  await query(`
    UPDATE participants
    SET nasha_mukti_pledge_accepted = TRUE,
        nasha_mukti_pledge_accepted_at = COALESCE(
          NULLIF(metadata->>'nashaMuktiPledgeAcceptedAt', '')::timestamptz,
          created_at
        )
    WHERE nasha_mukti_pledge_accepted = FALSE
      AND COALESCE(metadata->>'nashaMuktiPledgeAccepted', 'false') = 'true';
  `);

  // Backfill referral_source on existing attributed participants
  await query(`
    UPDATE participants p
    SET referral_source = CASE
      WHEN u.role = 'SEVA_VOLUNTEER' THEN 'VOLUNTEER'
      WHEN u.role = 'ADMIN' THEN 'ADMIN'
      ELSE 'PARTICIPANT'
    END
    FROM users u
    WHERE p.referred_by_user_id = u.id
      AND p.referral_source IS NULL;
  `);

  // Backfill missing referral codes on existing eligible DEVOTEE or approved SEVA_VOLUNTEER accounts
  const missingRes = await query<{
    id: string;
    role: UserRole;
    registration_id: string | null;
  }>(`
    SELECT u.id, u.role, p.registration_id
    FROM users u
    LEFT JOIN LATERAL (
      SELECT registration_id
      FROM participants
      WHERE user_id = u.id AND status = 'ACTIVE'
      ORDER BY created_at ASC
      LIMIT 1
    ) p ON TRUE
    WHERE u.referral_code IS NULL
      AND u.is_active = TRUE
      AND u.approval_status = 'APPROVED'
      AND u.role IN ('DEVOTEE', 'SEVA_VOLUNTEER', 'ADMIN')
    LIMIT 500
  `);

  for (const row of missingRes.rows) {
    await withTransaction(async (client) => {
      await assignReferralCodeInTx(client, row.id, row.role, row.registration_id);
    });
  }
}

/**
 * Atomically assigns a unique referral_code to a user inside an open transaction
 * (safe against race-condition unique collisions via PostgreSQL SAVEPOINT).
 */
export async function assignReferralCodeInTx(
  client: PoolClient,
  userId: string,
  role: UserRole,
  registrationId?: string | null
): Promise<string> {
  const existing = await client.query<{ referral_code: string | null }>(
    `SELECT referral_code FROM users WHERE id = $1`,
    [userId]
  );
  if (existing.rows[0]?.referral_code) {
    return existing.rows[0].referral_code;
  }

  for (let attempt = 0; attempt < 8; attempt += 1) {
    const candidate = buildCandidateReferralCode(role, registrationId, attempt);
    const sp = `sp_ref_${attempt}`;
    await client.query(`SAVEPOINT ${sp}`);
    try {
      const upd = await client.query<{ referral_code: string }>(
        `UPDATE users
         SET referral_code = COALESCE(referral_code, $2),
             updated_at = NOW()
         WHERE id = $1
         RETURNING referral_code`,
        [userId, candidate]
      );
      await client.query(`RELEASE SAVEPOINT ${sp}`);
      if (upd.rows[0]?.referral_code) {
        return upd.rows[0].referral_code;
      }
    } catch (err: unknown) {
      await client.query(`ROLLBACK TO SAVEPOINT ${sp}`);
      const pgCode = (err as { code?: string })?.code;
      if (pgCode !== '23505') {
        throw err;
      }
    }
  }

  throw new Error('Unable to generate a unique referral code. Please try again.');
}

/**
 * Lazy referral code guarantee for existing/logged-in users.
 * Pending or revoked Seva Volunteers do not receive an invite code until approved.
 */
export async function ensureUserReferralCode(userId: string): Promise<string | null> {
  const res = await query<{
    role: UserRole;
    approval_status: string;
    referral_code: string | null;
    is_active: boolean;
    registration_id: string | null;
  }>(
    `SELECT u.role, u.approval_status, u.referral_code, u.is_active,
            (
              SELECT p.registration_id
              FROM participants p
              WHERE p.user_id = u.id AND p.status = 'ACTIVE'
              ORDER BY p.created_at ASC
              LIMIT 1
            ) AS registration_id
     FROM users u
     WHERE u.id = $1`,
    [userId]
  );

  const row = res.rows[0];
  if (!row || !row.is_active || row.approval_status === 'REVOKED') return null;
  if (row.role === 'SEVA_VOLUNTEER' && row.approval_status !== 'APPROVED') return null;
  if (row.referral_code) return row.referral_code;

  return withTransaction(async (client) => {
    return assignReferralCodeInTx(client, userId, row.role, row.registration_id);
  });
}

/**
 * Validates and resolves a referral code server-side.
 * Supports both Participant (ABH...) and Seva Volunteer (VOL...) codes seamlessly,
 * enforces anti-self-referral checks, and safely ignores invalid/unknown codes.
 */
export async function resolveValidReferrer(
  rawCode: string | null | undefined,
  opts: {
    excludeUserId?: string;
    excludeEmail?: string;
    excludeMobile?: string | null;
  } = {}
): Promise<{
  userId: string;
  referralCode: string;
  referralSource: ReferralSource;
} | null> {
  const code = rawCode?.trim();
  if (!code || !/^[A-Za-z0-9_-]{3,32}$/.test(code)) {
    return null;
  }

  const refRes = await query<{
    id: string;
    email: string;
    mobile: string | null;
    role: UserRole;
    referral_code: string;
  }>(
    `SELECT id, email, mobile, role, referral_code
     FROM users
     WHERE UPPER(referral_code) = UPPER($1)
       AND approval_status = 'APPROVED'
       AND is_active = TRUE
       AND role IN ('DEVOTEE', 'SEVA_VOLUNTEER', 'ADMIN')
     LIMIT 1`,
    [code]
  );

  const ref = refRes.rows[0];
  if (!ref || !ref.referral_code) return null;

  // Prevent self-referral by user ID, email, or mobile number
  if (opts.excludeUserId && ref.id === opts.excludeUserId) return null;
  if (opts.excludeEmail && ref.email.toLowerCase() === opts.excludeEmail.toLowerCase()) {
    return null;
  }
  if (opts.excludeMobile && ref.mobile && ref.mobile.trim() === opts.excludeMobile.trim()) {
    return null;
  }

  const referralSource: ReferralSource =
    ref.role === 'SEVA_VOLUNTEER'
      ? 'VOLUNTEER'
      : ref.role === 'ADMIN'
      ? 'ADMIN'
      : 'PARTICIPANT';

  return {
    userId: ref.id,
    referralCode: ref.referral_code,
    referralSource,
  };
}
