import { Router } from 'express';
import { z } from 'zod';
import { query, withTransaction } from '../config/db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { createParticipantWithQr } from '../services/passService.js';
import { getCachedOverview, invalidateOverviewCache } from '../services/cacheService.js';
import { getInsightsData, type InsightsRange } from '../services/analyticsService.js';

export const adminRouter = Router();

adminRouter.use(requireAuth, requireRole('ADMIN'));

const createVipSchema = z.object({
  fullName: z.string().trim().min(2, 'VIP Name is required.').max(150),
  invitedBy: z.string().trim().min(2, 'Invited By is required.').max(150),
  mobile: z
    .string()
    .trim()
    .optional()
    .default('')
    .refine((val) => val === '' || /^[6-9]\d{9}$/.test(val), {
      message: 'Enter a valid 10-digit Indian mobile number or leave blank.',
    }),
  designation: z.string().trim().max(200).optional().default(''),
});

const permissionsSchema = z.object({
  canScanCheckin: z.boolean().default(false),
  canScanPrasadam: z.boolean().default(false),
  canScanGift: z.boolean().default(false),
});

async function softDeleteParticipant(participantId: string, adminId: string, adminName: string) {
  await withTransaction(async (client) => {
    const pRes = await client.query<{ user_id: string | null; registration_id: string }>(
      `UPDATE participants
       SET status = 'DELETED', deleted_at = NOW(), deleted_by_user_id = $2, updated_at = NOW()
       WHERE id = $1 AND status = 'ACTIVE'
       RETURNING user_id, registration_id`,
      [participantId, adminId]
    );
    const pRow = pRes.rows[0];
    if (!pRow) return;

    await client.query(
      `UPDATE qr_tokens SET status = 'REVOKED', revoked_at = NOW() WHERE participant_id = $1`,
      [participantId]
    );

    if (pRow.user_id) {
      await client.query(
        `UPDATE users SET is_active = FALSE, approval_status = 'REVOKED', updated_at = NOW()
         WHERE id = $1 AND role = 'DEVOTEE'`,
        [pRow.user_id]
      );
    }

    await client.query(
      `INSERT INTO audit_logs (actor_id, actor_name, action, target_type, target_id)
       VALUES ($1, $2, 'DELETE_PARTICIPANT', 'PARTICIPANT', $3)`,
      [adminId, adminName, pRow.registration_id]
    );
  });
  await invalidateOverviewCache();
}

// 1. Live Overview (Separate Devotee, VIP, and Seva Volunteer counts; cached 15s in Redis)
adminRouter.get('/overview', async (_req, res, next) => {
  try {
    const overview = await getCachedOverview(async () => {
      const statsRes = await query<{
        category: 'YOUTH' | 'VIP' | 'SEVA';
        registered: string;
        checked_in: string;
        prasadam_done: string;
        gift_done: string;
      }>(
        `SELECT p.category,
                COUNT(*)::text AS registered,
                COUNT(c.id)::text AS checked_in,
                COUNT(rp.id)::text AS prasadam_done,
                COUNT(rg.id)::text AS gift_done
         FROM participants p
         LEFT JOIN checkins c ON c.participant_id = p.id
         LEFT JOIN redemptions rp ON rp.participant_id = p.id AND rp.redemption_type = 'PRASADAM'
         LEFT JOIN redemptions rg ON rg.participant_id = p.id AND rg.redemption_type = 'GIFT'
         WHERE p.status = 'ACTIVE'
         GROUP BY p.category`
      );

      const blank = () => ({
        registered: 0,
        checkedIn: 0,
        checkinPending: 0,
        prasadamDone: 0,
        prasadamPending: 0,
        giftDone: 0,
        giftPending: 0,
      });

      const result = {
        devotees: blank(),
        vips: blank(),
        seva: blank(),
        updatedAt: new Date().toISOString(),
      };

      for (const row of statsRes.rows) {
        const reg = Number(row.registered);
        const ci = Number(row.checked_in);
        const pr = Number(row.prasadam_done);
        const gf = Number(row.gift_done);
        const block = {
          registered: reg,
          checkedIn: ci,
          checkinPending: Math.max(0, reg - ci),
          prasadamDone: pr,
          prasadamPending: Math.max(0, reg - pr),
          giftDone: gf,
          giftPending: Math.max(0, reg - gf),
        };
        if (row.category === 'YOUTH') result.devotees = block;
        if (row.category === 'VIP') result.vips = block;
        if (row.category === 'SEVA') result.seva = block;
      }

      return result;
    });

    res.json(overview);
  } catch (err) {
    next(err);
  }
});

// 2. Devotees List (only YOUTH category)
adminRouter.get('/devotees', async (req, res, next) => {
  try {
    const q = String(req.query.q || '').trim();
    const parsedPage = Number.parseInt(String(req.query.page || '1'), 10);
    const page = Number.isFinite(parsedPage) ? Math.max(1, Math.min(10000, parsedPage)) : 1;
    const limit = 25;
    const offset = (page - 1) * limit;

    const filterSql = q
      ? `AND (p.full_name ILIKE $2 OR p.mobile ILIKE $2 OR p.email ILIKE $2 OR p.registration_id ILIKE $2)`
      : '';
    const params: unknown[] = q ? ['YOUTH', `%${q}%`] : ['YOUTH'];
    const limitParam = params.length + 1;
    const offsetParam = params.length + 2;

    const countRes = await query<{ total: string }>(
      `SELECT COUNT(*)::text AS total FROM participants p WHERE p.category = $1 AND p.status = 'ACTIVE' ${filterSql}`,
      params
    );

    const rowsRes = await query<{
      id: string;
      registration_id: string;
      full_name: string;
      mobile: string | null;
      email: string | null;
      city: string | null;
      referred_by_code: string | null;
      inviter_name: string | null;
      checked_in_at: string | null;
      prasadam_at: string | null;
      gift_at: string | null;
      created_at: string;
    }>(
      `SELECT p.id, p.registration_id, p.full_name, p.mobile, p.email, p.city,
              p.referred_by_code, u_ref.full_name AS inviter_name,
              c.scanned_at AS checked_in_at,
              rp.redeemed_at AS prasadam_at,
              rg.redeemed_at AS gift_at,
              p.created_at
       FROM participants p
       LEFT JOIN users u_ref ON u_ref.id = p.referred_by_user_id
       LEFT JOIN checkins c ON c.participant_id = p.id
       LEFT JOIN redemptions rp ON rp.participant_id = p.id AND rp.redemption_type = 'PRASADAM'
       LEFT JOIN redemptions rg ON rg.participant_id = p.id AND rg.redemption_type = 'GIFT'
       WHERE p.category = $1 AND p.status = 'ACTIVE' ${filterSql}
       ORDER BY p.created_at DESC
       LIMIT $${limitParam} OFFSET $${offsetParam}`,
      [...params, limit, offset]
    );

    res.json({
      total: Number(countRes.rows[0]?.total || 0),
      page,
      limit,
      devotees: rowsRes.rows.map((r) => ({
        id: r.id,
        registrationId: r.registration_id,
        fullName: r.full_name,
        mobile: r.mobile,
        email: r.email,
        city: r.city,
        referredByCode: r.referred_by_code,
        inviterName: r.inviter_name,
        checkedInAt: r.checked_in_at,
        prasadamAt: r.prasadam_at,
        giftAt: r.gift_at,
        createdAt: r.created_at,
      })),
    });
  } catch (err) {
    next(err);
  }
});

adminRouter.delete('/devotees/:id', async (req, res, next) => {
  try {
    await softDeleteParticipant(req.params.id, req.user!.id, req.user!.fullName);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// 3. VIPs List & Add VIP
adminRouter.get('/vips', async (req, res, next) => {
  try {
    const q = String(req.query.q || '').trim();
    const filterSql = q
      ? `AND (p.full_name ILIKE $2 OR p.mobile ILIKE $2 OR p.vip_invited_by ILIKE $2 OR p.registration_id ILIKE $2)`
      : '';
    const params: unknown[] = q ? ['VIP', `%${q}%`] : ['VIP'];

    const rowsRes = await query<{
      id: string;
      registration_id: string;
      full_name: string;
      mobile: string | null;
      vip_invited_by: string | null;
      vip_designation: string | null;
      added_by_admin_name: string | null;
      metadata: { qrRaw?: string };
      checked_in_at: string | null;
      prasadam_at: string | null;
      gift_at: string | null;
      created_at: string;
    }>(
      `SELECT p.id, p.registration_id, p.full_name, p.mobile,
              p.vip_invited_by, p.vip_designation, p.added_by_admin_name,
              p.metadata,
              c.scanned_at AS checked_in_at,
              rp.redeemed_at AS prasadam_at,
              rg.redeemed_at AS gift_at,
              p.created_at
       FROM participants p
       LEFT JOIN checkins c ON c.participant_id = p.id
       LEFT JOIN redemptions rp ON rp.participant_id = p.id AND rp.redemption_type = 'PRASADAM'
       LEFT JOIN redemptions rg ON rg.participant_id = p.id AND rg.redemption_type = 'GIFT'
       WHERE p.category = $1 AND p.status = 'ACTIVE' ${filterSql}
       ORDER BY p.created_at DESC`,
      params
    );

    res.json({
      vips: rowsRes.rows.map((r) => ({
        id: r.id,
        registrationId: r.registration_id,
        fullName: r.full_name,
        mobile: r.mobile,
        invitedBy: r.vip_invited_by,
        designation: r.vip_designation,
        addedByAdminName: r.added_by_admin_name,
        category: 'VIP' as const,
        qrToken: r.metadata?.qrRaw || null,
        checkedInAt: r.checked_in_at,
        prasadamAt: r.prasadam_at,
        giftAt: r.gift_at,
        createdAt: r.created_at,
      })),
    });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/vips', async (req, res, next) => {
  try {
    const data = createVipSchema.parse(req.body);

    const created = await withTransaction(async (client) => {
      const pass = await createParticipantWithQr(client, {
        fullName: data.fullName,
        mobile: data.mobile || null,
        category: 'VIP',
        vipInvitedBy: data.invitedBy,
        vipDesignation: data.designation || null,
        addedByAdminId: req.user!.id,
        addedByAdminName: req.user!.fullName,
      });

      await client.query(
        `INSERT INTO audit_logs (actor_id, actor_name, action, target_type, target_id, details)
         VALUES ($1, $2, 'CREATE_VIP', 'PARTICIPANT', $3, $4)`,
        [
          req.user!.id,
          req.user!.fullName,
          pass.registrationId,
          JSON.stringify({ fullName: data.fullName, invitedBy: data.invitedBy }),
        ]
      );

      return pass;
    });

    await invalidateOverviewCache();
    res.status(201).json({
      vip: {
        id: created.id,
        registrationId: created.registrationId,
        fullName: data.fullName,
        mobile: data.mobile || null,
        invitedBy: data.invitedBy,
        designation: data.designation || null,
        addedByAdminName: req.user!.fullName,
        category: 'VIP' as const,
        qrToken: created.rawQrToken,
      },
    });
  } catch (err) {
    next(err);
  }
});

adminRouter.delete('/vips/:id', async (req, res, next) => {
  try {
    await softDeleteParticipant(req.params.id, req.user!.id, req.user!.fullName);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// 4. Seva Volunteers (Pending approval modal + Granular scanner permissions + Auto SEVA QR)
adminRouter.get('/seva-volunteers', async (_req, res, next) => {
  try {
    const rowsRes = await query<{
      id: string;
      full_name: string;
      email: string;
      mobile: string | null;
      approval_status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'REVOKED';
      can_scan_checkin: boolean;
      can_scan_prasadam: boolean;
      can_scan_gift: boolean;
      referral_code: string | null;
      created_at: string;
      registration_id: string | null;
    }>(
      `SELECT u.id, u.full_name, u.email, u.mobile, u.approval_status,
              u.can_scan_checkin, u.can_scan_prasadam, u.can_scan_gift,
              u.referral_code, u.created_at, p.registration_id
       FROM users u
       LEFT JOIN participants p ON p.user_id = u.id AND p.status = 'ACTIVE'
       WHERE u.role = 'SEVA_VOLUNTEER'
         AND u.is_active = TRUE
         AND u.approval_status IN ('PENDING', 'APPROVED')
       ORDER BY u.created_at DESC`
    );

    const mapRow = (r: (typeof rowsRes.rows)[number]) => ({
      id: r.id,
      fullName: r.full_name,
      email: r.email,
      mobile: r.mobile,
      approvalStatus: r.approval_status,
      canScanCheckin: r.can_scan_checkin,
      canScanPrasadam: r.can_scan_prasadam,
      canScanGift: r.can_scan_gift,
      referralCode: r.referral_code,
      registrationId: r.registration_id,
      createdAt: r.created_at,
    });

    res.json({
      active: rowsRes.rows.filter((r) => r.approval_status === 'APPROVED').map(mapRow),
      pending: rowsRes.rows.filter((r) => r.approval_status === 'PENDING').map(mapRow),
    });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/seva-volunteers/:id/approve', async (req, res, next) => {
  try {
    const perms = permissionsSchema.parse(req.body || {});
    const targetId = req.params.id;

    const approved = await withTransaction(async (client) => {
      const userRes = await client.query<{
        id: string;
        full_name: string;
        email: string;
        mobile: string | null;
        referral_code: string | null;
      }>(
        `SELECT id, full_name, email, mobile, referral_code
         FROM users
         WHERE id = $1 AND role = 'SEVA_VOLUNTEER' AND is_active = TRUE
         FOR UPDATE`,
        [targetId]
      );
      const u = userRes.rows[0];
      if (!u) return null;

      // Ensure personal SEVA QR pass exists & generate invite code if not yet generated
      const existingPass = await client.query<{ id: string; registration_id: string }>(
        `SELECT id, registration_id FROM participants WHERE user_id = $1 AND status = 'ACTIVE' LIMIT 1`,
        [u.id]
      );

      let regId = existingPass.rows[0]?.registration_id;
      if (!existingPass.rows[0]) {
        const createdPass = await createParticipantWithQr(client, {
          userId: u.id,
          fullName: u.full_name,
          email: u.email,
          mobile: u.mobile,
          category: 'SEVA',
        });
        regId = createdPass.registrationId;
      }

      const referralCode = u.referral_code || `VOL${regId!.replace('ABH27', '')}`;

      await client.query(
        `UPDATE users
         SET approval_status = 'APPROVED',
             can_scan_checkin = $2,
             can_scan_prasadam = $3,
             can_scan_gift = $4,
             referral_code = $5,
             updated_at = NOW()
         WHERE id = $1`,
        [u.id, perms.canScanCheckin, perms.canScanPrasadam, perms.canScanGift, referralCode]
      );

      await client.query(
        `INSERT INTO audit_logs (actor_id, actor_name, action, target_type, target_id, details)
         VALUES ($1, $2, 'APPROVE_SEVA', 'USER', $3, $4)`,
        [req.user!.id, req.user!.fullName, u.id, JSON.stringify({ ...perms, referralCode })]
      );

      return { id: u.id, referralCode, registrationId: regId };
    });

    if (!approved) {
      res.status(404).json({ error: 'Seva Volunteer request not found.' });
      return;
    }

    await invalidateOverviewCache();
    res.json({ ok: true, volunteer: approved });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/seva-volunteers/:id/reject', async (req, res, next) => {
  try {
    await query(
      `UPDATE users SET approval_status = 'REJECTED', is_active = FALSE, updated_at = NOW()
       WHERE id = $1 AND role = 'SEVA_VOLUNTEER'`,
      [req.params.id]
    );
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

adminRouter.patch('/seva-volunteers/:id/permissions', async (req, res, next) => {
  try {
    const perms = permissionsSchema.parse(req.body);
    const upd = await query(
      `UPDATE users
       SET can_scan_checkin = $2, can_scan_prasadam = $3, can_scan_gift = $4, updated_at = NOW()
       WHERE id = $1 AND role = 'SEVA_VOLUNTEER' AND approval_status = 'APPROVED'`,
      [req.params.id, perms.canScanCheckin, perms.canScanPrasadam, perms.canScanGift]
    );
    if (upd.rowCount === 0) {
      res.status(404).json({ error: 'Approved Seva Volunteer not found.' });
      return;
    }
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/seva-volunteers/:id/revoke', async (req, res, next) => {
  try {
    await withTransaction(async (client) => {
      await client.query(
        `UPDATE users
         SET approval_status = 'REVOKED', is_active = FALSE,
             can_scan_checkin = FALSE, can_scan_prasadam = FALSE, can_scan_gift = FALSE,
             updated_at = NOW()
         WHERE id = $1 AND role = 'SEVA_VOLUNTEER'`,
        [req.params.id]
      );
      const pRes = await client.query<{ id: string }>(
        `UPDATE participants SET status = 'DELETED', deleted_at = NOW(), deleted_by_user_id = $2
         WHERE user_id = $1 AND status = 'ACTIVE' RETURNING id`,
        [req.params.id, req.user!.id]
      );
      if (pRes.rows[0]) {
        await client.query(
          `UPDATE qr_tokens SET status = 'REVOKED', revoked_at = NOW() WHERE participant_id = $1`,
          [pRes.rows[0].id]
        );
      }
    });
    await invalidateOverviewCache();
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// 5. Volunteer Invites Page (Outreach tracking per Seva Volunteer)
adminRouter.get('/volunteer-invites', async (req, res, next) => {
  try {
    const selectedVolunteerId = String(req.query.volunteerId || '').trim();

    const volunteersRes = await query<{
      id: string;
      full_name: string;
      mobile: string | null;
      email: string;
      referral_code: string | null;
      invited_count: string;
      checked_in_count: string;
    }>(
      `SELECT u.id, u.full_name, u.mobile, u.email, u.referral_code,
              COUNT(p.id)::text AS invited_count,
              COUNT(c.id)::text AS checked_in_count
       FROM users u
       LEFT JOIN participants p ON p.referred_by_user_id = u.id AND p.status = 'ACTIVE'
       LEFT JOIN checkins c ON c.participant_id = p.id
       WHERE u.role = 'SEVA_VOLUNTEER' AND u.approval_status = 'APPROVED' AND u.is_active = TRUE
       GROUP BY u.id
       ORDER BY COUNT(p.id) DESC, u.full_name ASC`
    );

    let invitees: Array<{
      id: string;
      registrationId: string;
      fullName: string;
      mobile: string | null;
      email: string | null;
      city: string | null;
      checkedInAt: string | null;
      createdAt: string;
    }> = [];

    if (selectedVolunteerId) {
      const devRes = await query<{
        id: string;
        registration_id: string;
        full_name: string;
        mobile: string | null;
        email: string | null;
        city: string | null;
        checked_in_at: string | null;
        created_at: string;
      }>(
        `SELECT p.id, p.registration_id, p.full_name, p.mobile, p.email, p.city,
                c.scanned_at AS checked_in_at, p.created_at
         FROM participants p
         LEFT JOIN checkins c ON c.participant_id = p.id
         WHERE p.referred_by_user_id = $1 AND p.status = 'ACTIVE'
         ORDER BY p.created_at DESC`,
        [selectedVolunteerId]
      );
      invitees = devRes.rows.map((r) => ({
        id: r.id,
        registrationId: r.registration_id,
        fullName: r.full_name,
        mobile: r.mobile,
        email: r.email,
        city: r.city,
        checkedInAt: r.checked_in_at,
        createdAt: r.created_at,
      }));
    }

    res.json({
      volunteers: volunteersRes.rows.map((v) => ({
        id: v.id,
        fullName: v.full_name,
        mobile: v.mobile,
        email: v.email,
        referralCode: v.referral_code,
        invitedCount: Number(v.invited_count),
        checkedInCount: Number(v.checked_in_count),
      })),
      invitees,
    });
  } catch (err) {
    next(err);
  }
});

function escapeCsvCell(val: unknown): string {
  const s = val === null || val === undefined ? '' : String(val);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

const uuidParamSchema = z.string().uuid('Invalid ambassador ID.');

function buildAmbassadorWhere(queryParams: Record<string, unknown>) {
  const q = String(queryParams.q || '').trim();
  const roleFilter = String(queryParams.roleFilter || 'ALL').toUpperCase();
  const activityFilter = String(queryParams.activityFilter || 'ALL').toUpperCase();

  const whereParts: string[] = [
    `u.is_active = TRUE`,
    `u.approval_status = 'APPROVED'`,
    `u.referral_code IS NOT NULL`,
  ];
  const params: unknown[] = [];

  if (q) {
    params.push(`%${q}%`);
    whereParts.push(
      `(u.full_name ILIKE $${params.length} OR u.email ILIKE $${params.length} OR COALESCE(u.mobile, '') ILIKE $${params.length} OR UPPER(u.referral_code) ILIKE UPPER($${params.length}))`
    );
  }

  if (roleFilter === 'DEVOTEE' || roleFilter === 'SEVA_VOLUNTEER' || roleFilter === 'ADMIN') {
    params.push(roleFilter);
    whereParts.push(`u.role = $${params.length}`);
  }

  const havingSql =
    activityFilter === 'WITH_REFERRALS'
      ? `HAVING COUNT(p.id) > 0`
      : activityFilter === 'ZERO_REFERRALS'
      ? `HAVING COUNT(p.id) = 0`
      : '';

  return { whereSql: whereParts.join(' AND '), params, havingSql };
}

// 6. Universal Ambassadors Directory & Summary
adminRouter.get('/ambassadors', async (req, res, next) => {
  try {
    const sortParam = String(req.query.sort || 'referrals_desc');
    const parsedPage = Number.parseInt(String(req.query.page || '1'), 10);
    const page = Number.isFinite(parsedPage) ? Math.max(1, Math.min(10000, parsedPage)) : 1;
    const parsedLimit = Number.parseInt(String(req.query.limit || '25'), 10);
    const limit = Number.isFinite(parsedLimit) ? Math.min(100, Math.max(1, parsedLimit)) : 25;
    const offset = (page - 1) * limit;

    const orderBySql =
      sortParam === 'referrals_asc'
        ? `COUNT(p.id) ASC, u.created_at DESC`
        : sortParam === 'newest'
        ? `u.created_at DESC`
        : sortParam === 'name_asc'
        ? `u.full_name ASC`
        : `COUNT(p.id) DESC, COUNT(c.id) DESC, u.created_at ASC`;

    const [summaryRes, topRes] = await Promise.all([
      query<{
        total_ambassadors: string;
        active_ambassadors: string;
        total_referred: string;
      }>(
        `WITH counts AS (
           SELECT u.id, COUNT(p.id) AS ref_count
           FROM users u
           LEFT JOIN participants p
             ON p.referred_by_user_id = u.id
             AND p.status = 'ACTIVE'
             AND p.attribution_status = 'CONFIRMED'
           WHERE u.is_active = TRUE
             AND u.approval_status = 'APPROVED'
             AND u.referral_code IS NOT NULL
           GROUP BY u.id
         )
         SELECT COUNT(*)::text AS total_ambassadors,
                COUNT(*) FILTER (WHERE ref_count > 0)::text AS active_ambassadors,
                COALESCE(SUM(ref_count), 0)::text AS total_referred
         FROM counts`
      ),
      query<{
        id: string;
        full_name: string;
        role: string;
        referral_code: string;
        referral_count: string;
        checked_in_count: string;
      }>(
        `SELECT u.id, u.full_name, u.role, u.referral_code,
                COUNT(p.id)::text AS referral_count,
                COUNT(c.id)::text AS checked_in_count
         FROM users u
         INNER JOIN participants p
           ON p.referred_by_user_id = u.id
           AND p.status = 'ACTIVE'
           AND p.attribution_status = 'CONFIRMED'
         LEFT JOIN checkins c ON c.participant_id = p.id
         WHERE u.is_active = TRUE
           AND u.approval_status = 'APPROVED'
           AND u.referral_code IS NOT NULL
         GROUP BY u.id
         ORDER BY COUNT(p.id) DESC, COUNT(c.id) DESC, u.full_name ASC
         LIMIT 5`
      ),
    ]);

    const totalAmbassadors = Number(summaryRes.rows[0]?.total_ambassadors || 0);
    const activeAmbassadors = Number(summaryRes.rows[0]?.active_ambassadors || 0);
    const totalReferredRegistrations = Number(summaryRes.rows[0]?.total_referred || 0);
    const averagePerAmbassador =
      totalAmbassadors > 0
        ? Number((totalReferredRegistrations / totalAmbassadors).toFixed(2))
        : 0;

    const { whereSql, params, havingSql } = buildAmbassadorWhere(
      req.query as Record<string, unknown>
    );

    const [filteredCountRes, listRes] = await Promise.all([
      query<{ total: string }>(
        `SELECT COUNT(*)::text AS total
         FROM (
           SELECT u.id
           FROM users u
           LEFT JOIN participants p
             ON p.referred_by_user_id = u.id
             AND p.status = 'ACTIVE'
             AND p.attribution_status = 'CONFIRMED'
           WHERE ${whereSql}
           GROUP BY u.id
           ${havingSql}
         ) sub`,
        params
      ),
      query<{
        id: string;
        full_name: string;
        email: string;
        mobile: string | null;
        role: 'DEVOTEE' | 'SEVA_VOLUNTEER' | 'ADMIN';
        referral_code: string;
        registration_id: string | null;
        referral_count: string;
        checked_in_count: string;
        created_at: string;
      }>(
        `SELECT u.id, u.full_name, u.email, u.mobile, u.role, u.referral_code,
                self_p.registration_id,
                COUNT(p.id)::text AS referral_count,
                COUNT(c.id)::text AS checked_in_count,
                u.created_at
         FROM users u
         LEFT JOIN LATERAL (
           SELECT registration_id
           FROM participants
           WHERE user_id = u.id AND status = 'ACTIVE'
           ORDER BY created_at ASC
           LIMIT 1
         ) self_p ON TRUE
         LEFT JOIN participants p
           ON p.referred_by_user_id = u.id
           AND p.status = 'ACTIVE'
           AND p.attribution_status = 'CONFIRMED'
         LEFT JOIN checkins c ON c.participant_id = p.id
         WHERE ${whereSql}
         GROUP BY u.id, self_p.registration_id
         ${havingSql}
         ORDER BY ${orderBySql}
         LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
        [...params, limit, offset]
      ),
    ]);

    res.json({
      summary: {
        totalAmbassadors,
        activeAmbassadors,
        totalReferredRegistrations,
        averagePerAmbassador,
        topAmbassadors: topRes.rows.map((r) => ({
          id: r.id,
          fullName: r.full_name,
          role: r.role,
          referralCode: r.referral_code,
          referralCount: Number(r.referral_count),
          checkedInCount: Number(r.checked_in_count),
        })),
      },
      total: Number(filteredCountRes.rows[0]?.total || 0),
      page,
      limit,
      ambassadors: listRes.rows.map((r) => ({
        id: r.id,
        fullName: r.full_name,
        email: r.email,
        mobile: r.mobile,
        role: r.role,
        referralCode: r.referral_code,
        registrationId: r.registration_id,
        referralCount: Number(r.referral_count),
        checkedInCount: Number(r.checked_in_count),
        createdAt: r.created_at,
      })),
    });
  } catch (err) {
    next(err);
  }
});

// 7. Export Ambassadors / Referral Attribution Records (CSV with audit logging)
adminRouter.get('/ambassadors/export', async (req, res, next) => {
  try {
    const exportType = String(req.query.type || 'summary').toLowerCase();
    const ambassadorId = String(req.query.ambassadorId || '').trim();

    if (ambassadorId) {
      uuidParamSchema.parse(ambassadorId);
    }

    if (exportType === 'referrals' || ambassadorId) {
      const refParams: unknown[] = [];
      let extraFilter = '';
      if (ambassadorId) {
        refParams.push(ambassadorId);
        extraFilter = `AND p.referred_by_user_id = $1`;
      }

      const rowsRes = await query<{
        ambassador_name: string;
        ambassador_email: string;
        ambassador_code: string | null;
        ambassador_role: string;
        referred_reg_id: string;
        referred_name: string;
        referred_email: string | null;
        referred_mobile: string | null;
        referral_source: string | null;
        attribution_status: string;
        checked_in_at: string | null;
        created_at: string;
      }>(
        `SELECT u.full_name AS ambassador_name,
                u.email AS ambassador_email,
                u.referral_code AS ambassador_code,
                u.role AS ambassador_role,
                p.registration_id AS referred_reg_id,
                p.full_name AS referred_name,
                p.email AS referred_email,
                p.mobile AS referred_mobile,
                COALESCE(p.referral_source,
                  CASE WHEN u.role = 'SEVA_VOLUNTEER' THEN 'VOLUNTEER'
                       WHEN u.role = 'ADMIN' THEN 'ADMIN'
                       ELSE 'PARTICIPANT' END) AS referral_source,
                p.attribution_status,
                c.scanned_at AS checked_in_at,
                p.created_at
         FROM participants p
         INNER JOIN users u ON u.id = p.referred_by_user_id
         LEFT JOIN checkins c ON c.participant_id = p.id
         WHERE p.status = 'ACTIVE' ${extraFilter}
         ORDER BY p.created_at DESC
         LIMIT 50000`,
        refParams
      );

      await query(
        `INSERT INTO audit_logs (actor_id, actor_name, action, target_type, target_id, details)
         VALUES ($1, $2, 'EXPORT_AMBASSADOR_REFERRALS', 'AMBASSADOR', $3, $4)`,
        [
          req.user!.id,
          req.user!.fullName,
          ambassadorId || 'ALL',
          JSON.stringify({ rowCount: rowsRes.rows.length }),
        ]
      );

      const header = [
        'Ambassador Name',
        'Ambassador Email',
        'Referral Code',
        'Ambassador Role',
        'Referred Reg ID',
        'Referred Name',
        'Referred Email',
        'Referred Mobile',
        'Referral Source',
        'Attribution Status',
        'Entry Check-In',
        'Registered At',
      ];
      const lines = [
        header.map(escapeCsvCell).join(','),
        ...rowsRes.rows.map((r) =>
          [
            r.ambassador_name,
            r.ambassador_email,
            r.ambassador_code,
            r.ambassador_role,
            r.referred_reg_id,
            r.referred_name,
            r.referred_email,
            r.referred_mobile,
            r.referral_source,
            r.attribution_status,
            r.checked_in_at ? 'Checked In' : 'Registered',
            r.created_at,
          ]
            .map(escapeCsvCell)
            .join(',')
        ),
      ];

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="abhyudaya-referrals-${ambassadorId ? ambassadorId.slice(0, 8) : 'all'}.csv"`
      );
      res.send(lines.join('\r\n'));
      return;
    }

    const { whereSql, params, havingSql } = buildAmbassadorWhere(
      req.query as Record<string, unknown>
    );

    const dirRes = await query<{
      full_name: string;
      email: string;
      mobile: string | null;
      role: string;
      referral_code: string;
      registration_id: string | null;
      referral_count: string;
      checked_in_count: string;
      created_at: string;
    }>(
      `SELECT u.full_name, u.email, u.mobile, u.role, u.referral_code,
              self_p.registration_id,
              COUNT(p.id)::text AS referral_count,
              COUNT(c.id)::text AS checked_in_count,
              u.created_at
       FROM users u
       LEFT JOIN LATERAL (
         SELECT registration_id
         FROM participants
         WHERE user_id = u.id AND status = 'ACTIVE'
         ORDER BY created_at ASC
         LIMIT 1
       ) self_p ON TRUE
       LEFT JOIN participants p
         ON p.referred_by_user_id = u.id
         AND p.status = 'ACTIVE'
         AND p.attribution_status = 'CONFIRMED'
       LEFT JOIN checkins c ON c.participant_id = p.id
       WHERE ${whereSql}
       GROUP BY u.id, self_p.registration_id
       ${havingSql}
       ORDER BY COUNT(p.id) DESC, u.created_at ASC
       LIMIT 50000`,
      params
    );

    await query(
      `INSERT INTO audit_logs (actor_id, actor_name, action, target_type, target_id, details)
       VALUES ($1, $2, 'EXPORT_AMBASSADORS', 'AMBASSADOR', 'DIRECTORY', $3)`,
      [req.user!.id, req.user!.fullName, JSON.stringify({ rowCount: dirRes.rows.length })]
    );

    const header = [
      'Participant Name',
      'Email',
      'Phone Number',
      'Role',
      'Registration ID',
      'Referral Code',
      'Successful Registrations',
      'Checked In Referrals',
      'Registration Date',
    ];
    const lines = [
      header.map(escapeCsvCell).join(','),
      ...dirRes.rows.map((r) =>
        [
          r.full_name,
          r.email,
          r.mobile,
          r.role,
          r.registration_id,
          r.referral_code,
          r.referral_count,
          r.checked_in_count,
          r.created_at,
        ]
          .map(escapeCsvCell)
          .join(',')
      ),
    ];

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="abhyudaya-ambassadors.csv"');
    res.send(lines.join('\r\n'));
  } catch (err) {
    next(err);
  }
});

// 8. Individual Ambassador Details + Full Referred Participant Contact Info (Admin Only)
adminRouter.get('/ambassadors/:id', async (req, res, next) => {
  try {
    const ambassadorId = uuidParamSchema.parse(req.params.id);

    const ambRes = await query<{
      id: string;
      full_name: string;
      email: string;
      mobile: string | null;
      role: 'DEVOTEE' | 'SEVA_VOLUNTEER' | 'ADMIN';
      referral_code: string | null;
      registration_id: string | null;
      created_at: string;
    }>(
      `SELECT u.id, u.full_name, u.email, u.mobile, u.role, u.referral_code,
              self_p.registration_id, u.created_at
       FROM users u
       LEFT JOIN LATERAL (
         SELECT registration_id
         FROM participants
         WHERE user_id = u.id AND status = 'ACTIVE'
         ORDER BY created_at ASC
         LIMIT 1
       ) self_p ON TRUE
       WHERE u.id = $1 AND u.is_active = TRUE
       LIMIT 1`,
      [ambassadorId]
    );

    const amb = ambRes.rows[0];
    if (!amb) {
      res.status(404).json({ error: 'Ambassador not found.' });
      return;
    }

    const refRes = await query<{
      id: string;
      registration_id: string;
      full_name: string;
      email: string | null;
      mobile: string | null;
      city: string | null;
      category: 'YOUTH' | 'VIP' | 'SEVA';
      referral_source: string | null;
      attribution_status: string;
      checked_in_at: string | null;
      created_at: string;
    }>(
      `SELECT p.id, p.registration_id, p.full_name, p.email, p.mobile, p.city,
              p.category,
              COALESCE(p.referral_source,
                CASE WHEN $2 = 'SEVA_VOLUNTEER' THEN 'VOLUNTEER'
                     WHEN $2 = 'ADMIN' THEN 'ADMIN'
                     ELSE 'PARTICIPANT' END) AS referral_source,
              p.attribution_status,
              c.scanned_at AS checked_in_at,
              p.created_at
       FROM participants p
       LEFT JOIN checkins c ON c.participant_id = p.id
       WHERE p.referred_by_user_id = $1
         AND p.status = 'ACTIVE'
         AND p.attribution_status = 'CONFIRMED'
       ORDER BY p.created_at DESC
       LIMIT 500`,
      [ambassadorId, amb.role]
    );

    const totalReferred = refRes.rows.length;
    const checkedInCount = refRes.rows.filter((r) => Boolean(r.checked_in_at)).length;

    res.json({
      ambassador: {
        id: amb.id,
        fullName: amb.full_name,
        email: amb.email,
        mobile: amb.mobile,
        role: amb.role,
        referralCode: amb.referral_code,
        registrationId: amb.registration_id,
        createdAt: amb.created_at,
        totalReferred,
        checkedInCount,
      },
      referrals: refRes.rows.map((r) => ({
        id: r.id,
        registrationId: r.registration_id,
        fullName: r.full_name,
        email: r.email,
        mobile: r.mobile,
        city: r.city,
        category: r.category,
        referralSource: r.referral_source,
        attributionStatus: r.attribution_status,
        checkedInAt: r.checked_in_at,
        createdAt: r.created_at,
      })),
    });
  } catch (err) {
    next(err);
  }
});

// 9. Self-Hosted Platform Insights & Telemetry
adminRouter.get('/insights', async (req, res, next) => {
  try {
    const rawRange = String(req.query.range || '7d').toLowerCase();
    const range: InsightsRange =
      rawRange === 'today' || rawRange === '7d' || rawRange === '30d' || rawRange === 'all'
        ? rawRange
        : '7d';

    const rawVisitor = String(req.query.visitor || 'all').toLowerCase();
    const visitorFilter: 'all' | 'guest' | 'devotee' =
      rawVisitor === 'guest' || rawVisitor === 'devotee' ? rawVisitor : 'all';

    const rawDevice = String(req.query.device || 'all').toLowerCase();
    const deviceFilter: 'all' | 'mobile' | 'desktop' | 'tablet' =
      rawDevice === 'mobile' || rawDevice === 'desktop' || rawDevice === 'tablet'
        ? rawDevice
        : 'all';

    const search = String(req.query.q || '').trim().slice(0, 120);
    const page = Math.max(1, parseInt(String(req.query.page || '1'), 10) || 1);
    const limit = Math.min(100, Math.max(5, parseInt(String(req.query.limit || '15'), 10) || 15));

    const data = await getInsightsData({
      range,
      search,
      visitorFilter,
      deviceFilter,
      page,
      limit,
    });

    res.json(data);
  } catch (err) {
    next(err);
  }
});
