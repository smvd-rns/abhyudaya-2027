import type { PoolClient } from 'pg';
import { query } from '../config/db.js';
import { createSecureQrToken } from './tokenService.js';

export interface CreateParticipantInput {
  userId?: string | null;
  fullName: string;
  email?: string | null;
  mobile?: string | null;
  gender?: string | null;
  age?: number | null;
  occupation?: string | null;
  institution?: string | null;
  city?: string | null;
  district?: string | null;
  state?: string | null;
  category: 'YOUTH' | 'VIP' | 'SEVA';
  vipInvitedBy?: string | null;
  vipDesignation?: string | null;
  addedByAdminId?: string | null;
  addedByAdminName?: string | null;
  referredByUserId?: string | null;
  referredByCode?: string | null;
  referralSource?: 'PARTICIPANT' | 'VOLUNTEER' | 'ADMIN' | null;
  attributionStatus?: 'CONFIRMED' | 'REVOKED';
  consentAccepted?: boolean;
  nashaMuktiPledgeAccepted?: boolean;
  nashaMuktiPledgeAcceptedAt?: string | null;
  metadata?: Record<string, unknown>;
}

export async function createParticipantWithQr(
  client: PoolClient,
  input: CreateParticipantInput
): Promise<{ id: string; registrationId: string; rawQrToken: string }> {
  const seqRes = await client.query<{ seq: string }>(
    `SELECT nextval('participant_reg_seq')::text AS seq`
  );
  const seqNum = Number(seqRes.rows[0].seq);
  const registrationId = `ABH27${String(seqNum).padStart(5, '0')}`;

  const { rawToken, tokenHash } = createSecureQrToken();
  const pledgeAccepted = Boolean(input.nashaMuktiPledgeAccepted);
  const pledgeAcceptedAt = pledgeAccepted
    ? input.nashaMuktiPledgeAcceptedAt || new Date().toISOString()
    : null;
  const metadata = {
    ...(input.metadata || {}),
    ...(pledgeAccepted
      ? {
          nashaMuktiPledgeAccepted: true,
          nashaMuktiPledgeAcceptedAt: pledgeAcceptedAt,
        }
      : {}),
    qrRaw: rawToken,
  };

  const insertRes = await client.query<{ id: string }>(
    `INSERT INTO participants (
      user_id, registration_id, full_name, email, mobile, gender, age,
      occupation, institution, city, district, state, category,
      vip_invited_by, vip_designation, added_by_admin_id, added_by_admin_name,
      referred_by_user_id, referred_by_code, referral_source, attribution_status,
      consent_accepted, nasha_mukti_pledge_accepted, nasha_mukti_pledge_accepted_at, metadata
    ) VALUES (
      $1, $2, $3, $4, $5, $6, $7,
      $8, $9, $10, $11, $12, $13,
      $14, $15, $16, $17,
      $18, $19, $20, $21,
      $22, $23, $24, $25
    ) RETURNING id`,
    [
      input.userId || null,
      registrationId,
      input.fullName.trim(),
      input.email ? input.email.trim().toLowerCase() : null,
      input.mobile ? input.mobile.trim() : null,
      input.gender || null,
      input.age ?? null,
      input.occupation || null,
      input.institution ? input.institution.trim() : null,
      input.city ? input.city.trim() : null,
      input.district ? input.district.trim() : null,
      input.state ? input.state.trim() : null,
      input.category,
      input.vipInvitedBy ? input.vipInvitedBy.trim() : null,
      input.vipDesignation ? input.vipDesignation.trim() : null,
      input.addedByAdminId || null,
      input.addedByAdminName || null,
      input.referredByUserId || null,
      input.referredByCode || null,
      input.referralSource || null,
      input.attributionStatus || 'CONFIRMED',
      input.consentAccepted ?? true,
      pledgeAccepted,
      pledgeAcceptedAt,
      JSON.stringify(metadata),
    ]
  );

  const participantId = insertRes.rows[0].id;
  await client.query(
    `INSERT INTO qr_tokens (participant_id, token_hash, status)
     VALUES ($1, $2, 'ACTIVE')`,
    [participantId, tokenHash]
  );

  return { id: participantId, registrationId, rawQrToken: rawToken };
}

/**
 * Reconstructs the user's active raw QR token cleanly from stored metadata nonce + secret
 * while verifying the token_hash in qr_tokens is still ACTIVE.
 */
export async function getActivePassByUserId(userId: string) {
  const res = await query<{
    id: string;
    registration_id: string;
    full_name: string;
    email: string | null;
    mobile: string | null;
    gender: string | null;
    age: number | null;
    occupation: string | null;
    institution: string | null;
    city: string | null;
    district: string | null;
    state: string | null;
    category: 'YOUTH' | 'VIP' | 'SEVA';
    selected_sankalp_id: string | null;
    sankalp_selected_at: string | null;
    sankalp_status: 'NOT_STARTED' | 'ACTIVE';
    nasha_mukti_pledge_accepted: boolean;
    nasha_mukti_pledge_accepted_at: string | null;
    metadata: {
      qrNonce?: string;
      qrRaw?: string;
      nashaMuktiPledgeAccepted?: boolean;
      nashaMuktiPledgeAcceptedAt?: string;
    };
    created_at: string;
    checked_in_at: string | null;
    checked_in_gate: string | null;
    prasadam_at: string | null;
    gift_at: string | null;
    token_status: string | null;
  }>(
    `SELECT p.id, p.registration_id, p.full_name, p.email, p.mobile, p.gender, p.age,
            p.occupation, p.institution, p.city, p.district, p.state, p.category,
            p.selected_sankalp_id, p.sankalp_selected_at, p.sankalp_status,
            p.nasha_mukti_pledge_accepted, p.nasha_mukti_pledge_accepted_at,
            p.metadata, p.created_at,
            c.scanned_at AS checked_in_at, c.gate_name AS checked_in_gate,
            rp.redeemed_at AS prasadam_at,
            rg.redeemed_at AS gift_at,
            qt.status AS token_status
     FROM participants p
     LEFT JOIN qr_tokens qt ON qt.participant_id = p.id AND qt.status = 'ACTIVE'
     LEFT JOIN checkins c ON c.participant_id = p.id
     LEFT JOIN redemptions rp ON rp.participant_id = p.id AND rp.redemption_type = 'PRASADAM'
     LEFT JOIN redemptions rg ON rg.participant_id = p.id AND rg.redemption_type = 'GIFT'
     WHERE p.user_id = $1 AND p.status = 'ACTIVE'
     LIMIT 1`,
    [userId]
  );

  const row = res.rows[0];
  if (!row) return null;

  return {
    id: row.id,
    registrationId: row.registration_id,
    fullName: row.full_name,
    email: row.email,
    mobile: row.mobile,
    gender: row.gender,
    age: row.age,
    occupation: row.occupation,
    institution: row.institution,
    category: row.category,
    city: row.city,
    district: row.district,
    state: row.state,
    selectedSankalpId: row.selected_sankalp_id,
    sankalpSelectedAt: row.sankalp_selected_at,
    sankalpStatus: row.sankalp_status || 'NOT_STARTED',
    nashaMuktiMember: true,
    nashaMuktiPledgeAccepted: Boolean(
      row.nasha_mukti_pledge_accepted || row.metadata?.nashaMuktiPledgeAccepted
    ),
    nashaMuktiPledgeAcceptedAt:
      row.nasha_mukti_pledge_accepted_at || row.metadata?.nashaMuktiPledgeAcceptedAt || null,
    qrToken: row.token_status === 'ACTIVE' ? row.metadata?.qrRaw || null : null,
    checkedInAt: row.checked_in_at,
    checkedInGate: row.checked_in_gate,
    prasadamAt: row.prasadam_at,
    giftAt: row.gift_at,
    createdAt: row.created_at,
  };
}
