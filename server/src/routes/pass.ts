import { Router } from 'express';
import { z } from 'zod';
import { query, withTransaction } from '../config/db.js';
import { env } from '../config/env.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { getActivePassByUserId } from '../services/passService.js';
import { ensureUserReferralCode } from '../services/referralService.js';
import { resolveIndianDistrict, resolveIndianState } from '../data/indiaLocations.js';

export const passRouter = Router();

const VALID_SANKALP_IDS = [
  'every-drop-counts',
  'grow-more-trees',
  'be-a-helping-hand',
  'vocal-for-local',
  'explore-india',
  'healthy-living',
  'yoga-and-sports',
  'natural-farming',
  'clean-communities',
] as const;

const selectSankalpSchema = z.object({
  sankalpId: z.enum(VALID_SANKALP_IDS),
});

const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required.').max(150),
  occupation: z.enum(['Student', 'Working Professional', 'Other']),
  institution: z.string().trim().max(200).optional().default(''),
  city: z.string().trim().min(2, 'City is required.').max(120),
  district: z.string().trim().min(2, 'District is required.').max(120),
  state: z.string().trim().min(2, 'State is required.').max(120),
});

passRouter.get('/my-pass', requireAuth, async (req, res, next) => {
  try {
    const pass = await getActivePassByUserId(req.user!.id);
    if (!pass) {
      res.status(404).json({ error: 'No active entry pass found for this account.' });
      return;
    }
    res.json({ pass });
  } catch (err) {
    next(err);
  }
});

passRouter.put('/sankalp', requireAuth, async (req, res, next) => {
  try {
    const { sankalpId } = selectSankalpSchema.parse(req.body);

    const upd = await query<{ id: string }>(
      `UPDATE participants
       SET selected_sankalp_id = $2,
           sankalp_selected_at = NOW(),
           sankalp_status = 'ACTIVE',
           updated_at = NOW()
       WHERE user_id = $1 AND status = 'ACTIVE'
       RETURNING id`,
      [req.user!.id, sankalpId]
    );

    if (upd.rowCount === 0) {
      res.status(404).json({ error: 'No active participant record found for this account.' });
      return;
    }

    const pass = await getActivePassByUserId(req.user!.id);
    res.json({ pass });
  } catch (err) {
    next(err);
  }
});

passRouter.put('/nasha-mukti-pledge', requireAuth, async (req, res, next) => {
  try {
    const nowIso = new Date().toISOString();
    const patch = JSON.stringify({
      nashaMuktiPledgeAccepted: true,
      nashaMuktiPledgeAcceptedAt: nowIso,
    });

    const upd = await query<{ id: string }>(
      `UPDATE participants
       SET nasha_mukti_pledge_accepted = TRUE,
           nasha_mukti_pledge_accepted_at = COALESCE(nasha_mukti_pledge_accepted_at, $2::timestamptz),
           metadata = COALESCE(metadata, '{}'::jsonb) || $3::jsonb,
           updated_at = NOW()
       WHERE user_id = $1 AND status = 'ACTIVE'
       RETURNING id`,
      [req.user!.id, nowIso, patch]
    );

    if (upd.rowCount === 0) {
      res.status(404).json({ error: 'No active participant record found for this account.' });
      return;
    }

    const pass = await getActivePassByUserId(req.user!.id);
    res.json({ pass });
  } catch (err) {
    next(err);
  }
});

passRouter.patch('/profile', requireAuth, async (req, res, next) => {
  try {
    const data = updateProfileSchema.parse(req.body);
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

    await withTransaction(async (client) => {
      await client.query(
        `UPDATE users SET full_name = $2, updated_at = NOW() WHERE id = $1`,
        [req.user!.id, data.fullName]
      );
      await client.query(
        `UPDATE participants
         SET full_name = $2,
             occupation = $3,
             institution = $4,
             city = $5,
             district = $6,
             state = $7,
             updated_at = NOW()
         WHERE user_id = $1 AND status = 'ACTIVE'`,
        [
          req.user!.id,
          data.fullName,
          data.occupation,
          data.institution,
          data.city,
          canonicalDistrict,
          canonicalState,
        ]
      );
    });

    const pass = await getActivePassByUserId(req.user!.id);
    res.json({
      user: { ...req.user!, fullName: data.fullName },
      pass,
    });
  } catch (err) {
    next(err);
  }
});

passRouter.post('/request-seva', requireAuth, async (req, res, next) => {
  try {
    if (req.user!.role !== 'DEVOTEE') {
      res.status(400).json({ error: 'Your account already has team access.' });
      return;
    }
    await query(
      `UPDATE users SET approval_status = 'PENDING', updated_at = NOW()
       WHERE id = $1 AND role = 'DEVOTEE'`,
      [req.user!.id]
    );
    res.json({ ok: true, approvalStatus: 'PENDING' });
  } catch (err) {
    next(err);
  }
});

passRouter.get(
  '/my-invites',
  requireAuth,
  requireRole('SEVA_VOLUNTEER', 'ADMIN'),
  async (req, res, next) => {
    try {
      const countRes = await query<{ total: string }>(
        `SELECT COUNT(*)::text AS total
         FROM participants
         WHERE referred_by_user_id = $1 AND status = 'ACTIVE'`,
        [req.user!.id]
      );
      const totalInvited = Number(countRes.rows[0]?.total || 0);

      let invitees: Array<{
        registrationId: string;
        fullName: string;
        city: string | null;
        createdAt: string;
        checkedIn: boolean;
      }> = [];

      if (env.volunteerShowInviteeNames) {
        const listRes = await query<{
          registration_id: string;
          full_name: string;
          city: string | null;
          created_at: string;
          checked_in_at: string | null;
        }>(
          `SELECT p.registration_id, p.full_name, p.city, p.created_at, c.scanned_at AS checked_in_at
           FROM participants p
           LEFT JOIN checkins c ON c.participant_id = p.id
           WHERE p.referred_by_user_id = $1 AND p.status = 'ACTIVE'
           ORDER BY p.created_at DESC
           LIMIT 200`,
          [req.user!.id]
        );
        invitees = listRes.rows.map((r) => ({
          registrationId: r.registration_id,
          fullName: r.full_name,
          city: r.city,
          createdAt: r.created_at,
          checkedIn: Boolean(r.checked_in_at),
        }));
      }

      res.json({
        referralCode: req.user!.referralCode,
        totalInvited,
        showInviteeNames: env.volunteerShowInviteeNames,
        invitees,
      });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * Universal Ambassador endpoint for all eligible logged-in participants (DEVOTEE, approved SEVA_VOLUNTEER, ADMIN).
 * Privacy-safe: returns only referred participant name, registration ID, registration date, and status — never emails or phones.
 */
passRouter.get('/my-referrals', requireAuth, async (req, res, next) => {
  try {
    if (req.user!.role === 'SEVA_VOLUNTEER' && req.user!.approvalStatus !== 'APPROVED') {
      res.status(403).json({ error: 'Seva Volunteer account is pending Admin approval.' });
      return;
    }

    const referralCode = req.user!.referralCode || (await ensureUserReferralCode(req.user!.id));
    const q = String(req.query.q || '').trim();
    const statusFilter = String(req.query.status || 'ALL').toUpperCase();
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(50, Math.max(1, Number(req.query.limit || 25)));
    const offset = (page - 1) * limit;

    const summaryRes = await query<{ total_referred: string; checked_in_count: string }>(
      `SELECT COUNT(*)::text AS total_referred,
              COUNT(c.id)::text AS checked_in_count
       FROM participants p
       LEFT JOIN checkins c ON c.participant_id = p.id
       WHERE p.referred_by_user_id = $1
         AND p.status = 'ACTIVE'
         AND p.attribution_status = 'CONFIRMED'`,
      [req.user!.id]
    );

    const summary = {
      totalReferred: Number(summaryRes.rows[0]?.total_referred || 0),
      checkedInCount: Number(summaryRes.rows[0]?.checked_in_count || 0),
    };

    const whereParts: string[] = [
      `p.referred_by_user_id = $1`,
      `p.status = 'ACTIVE'`,
      `p.attribution_status = 'CONFIRMED'`,
    ];
    const params: unknown[] = [req.user!.id];

    if (q) {
      params.push(`%${q}%`);
      whereParts.push(`(p.full_name ILIKE $${params.length} OR p.registration_id ILIKE $${params.length})`);
    }
    if (statusFilter === 'CHECKED_IN') {
      whereParts.push(`c.id IS NOT NULL`);
    } else if (statusFilter === 'REGISTERED') {
      whereParts.push(`c.id IS NULL`);
    }

    const whereSql = whereParts.join(' AND ');

    const filteredCountRes = await query<{ total: string }>(
      `SELECT COUNT(*)::text AS total
       FROM participants p
       LEFT JOIN checkins c ON c.participant_id = p.id
       WHERE ${whereSql}`,
      params
    );
    const totalFiltered = Number(filteredCountRes.rows[0]?.total || 0);

    const rowsRes = await query<{
      registration_id: string;
      full_name: string;
      created_at: string;
      checked_in_at: string | null;
    }>(
      `SELECT p.registration_id, p.full_name, p.created_at, c.scanned_at AS checked_in_at
       FROM participants p
       LEFT JOIN checkins c ON c.participant_id = p.id
       WHERE ${whereSql}
       ORDER BY p.created_at DESC
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limit, offset]
    );

    res.json({
      referralCode,
      referralPath: referralCode
        ? req.user!.role === 'SEVA_VOLUNTEER'
          ? `/?ref=${referralCode}`
          : `/register?ref=${referralCode}`
        : null,
      summary,
      referrals: rowsRes.rows.map((r) => ({
        registrationId: r.registration_id,
        fullName: r.full_name,
        registeredAt: r.created_at,
        status: r.checked_in_at ? ('CHECKED_IN' as const) : ('REGISTERED' as const),
      })),
      pagination: {
        page,
        limit,
        total: totalFiltered,
        totalPages: Math.max(1, Math.ceil(totalFiltered / limit)),
      },
    });
  } catch (err) {
    next(err);
  }
});
