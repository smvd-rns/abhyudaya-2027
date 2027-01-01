import { Router } from 'express';
import { z } from 'zod';
import { query } from '../config/db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { hashQrToken, isValidQrTokenFormat } from '../services/tokenService.js';
import { invalidateOverviewCache } from '../services/cacheService.js';

export const scannerRouter = Router();

scannerRouter.use(requireAuth, requireRole('SEVA_VOLUNTEER', 'ADMIN'));

const checkinSchema = z.object({
  qrToken: z.string().trim().optional(),
  participantId: z.string().uuid().optional(),
  gateName: z.string().trim().min(1).max(64).default('Gate 1'),
});

const inspectSchema = z.object({
  qrToken: z.string().trim().optional(),
  participantId: z.string().uuid().optional(),
  mode: z.enum(['PRASADAM', 'GIFT']),
});

const redeemSchema = z.object({
  qrToken: z.string().trim().optional(),
  participantId: z.string().uuid().optional(),
  mode: z.enum(['PRASADAM', 'GIFT']),
  counterName: z.string().trim().min(1).max(64).default('Counter 1'),
});

async function resolveParticipant(params: { qrToken?: string; participantId?: string }) {
  if (params.qrToken) {
    if (!isValidQrTokenFormat(params.qrToken)) {
      return { validFormat: false as const, participant: null };
    }
    const tokenHash = hashQrToken(params.qrToken);
    const res = await query<{
      id: string;
      registration_id: string;
      full_name: string;
      category: 'YOUTH' | 'VIP' | 'SEVA';
      city: string | null;
      status: string;
      token_status: string;
    }>(
      `SELECT p.id, p.registration_id, p.full_name, p.category, p.city, p.status, qt.status AS token_status
       FROM qr_tokens qt
       JOIN participants p ON p.id = qt.participant_id
       WHERE qt.token_hash = $1
       LIMIT 1`,
      [tokenHash]
    );
    const row = res.rows[0];
    if (!row || row.status !== 'ACTIVE' || row.token_status !== 'ACTIVE') {
      return { validFormat: true as const, participant: null };
    }
    return { validFormat: true as const, participant: row };
  }

  if (params.participantId) {
    const res = await query<{
      id: string;
      registration_id: string;
      full_name: string;
      category: 'YOUTH' | 'VIP' | 'SEVA';
      city: string | null;
      status: string;
    }>(
      `SELECT id, registration_id, full_name, category, city, status
       FROM participants
       WHERE id = $1 AND status = 'ACTIVE'
       LIMIT 1`,
      [params.participantId]
    );
    return { validFormat: true as const, participant: res.rows[0] || null };
  }

  return { validFormat: false as const, participant: null };
}

function hasScannerPermission(
  user: NonNullable<Express.Request['user']>,
  mode: 'CHECKIN' | 'PRASADAM' | 'GIFT'
): boolean {
  if (user.role === 'ADMIN') return true;
  if (mode === 'CHECKIN') return user.canScanCheckin;
  if (mode === 'PRASADAM') return user.canScanPrasadam;
  return user.canScanGift;
}

scannerRouter.post('/checkin', async (req, res, next) => {
  try {
    if (!hasScannerPermission(req.user!, 'CHECKIN')) {
      res.status(403).json({ error: 'Entry Check-In scanner access is not assigned to you.' });
      return;
    }

    const data = checkinSchema.parse(req.body);
    const scanMethod = data.qrToken ? 'QR' : 'MANUAL';
    const resolved = await resolveParticipant(data);

    if (!resolved.validFormat || !resolved.participant) {
      res.status(404).json({
        status: 'INVALID',
        message: 'Invalid or cancelled QR pass.',
      });
      return;
    }

    const p = resolved.participant;
    // Atomic insert: impossible for 2 concurrent gates to both admit the same participant
    const insertRes = await query<{ scanned_at: string; gate_name: string }>(
      `INSERT INTO checkins (participant_id, gate_name, scanned_by_id, scanned_by_name, scan_method)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (participant_id) DO NOTHING
       RETURNING scanned_at, gate_name`,
      [p.id, data.gateName, req.user!.id, req.user!.fullName, scanMethod]
    );

    if (insertRes.rowCount === 0) {
      const existing = await query<{
        scanned_at: string;
        gate_name: string;
        scanned_by_name: string | null;
      }>(
        `SELECT scanned_at, gate_name, scanned_by_name
         FROM checkins
         WHERE participant_id = $1`,
        [p.id]
      );
      res.json({
        status: 'ALREADY_CHECKED_IN',
        participant: {
          id: p.id,
          registrationId: p.registration_id,
          fullName: p.full_name,
          category: p.category,
        },
        originalCheckin: existing.rows[0] || null,
        message: 'Already Checked In.',
      });
      return;
    }

    await invalidateOverviewCache();
    res.json({
      status: 'APPROVED',
      participant: {
        id: p.id,
        registrationId: p.registration_id,
        fullName: p.full_name,
        category: p.category,
      },
      checkin: insertRes.rows[0],
      message: 'Entry Approved.',
    });
  } catch (err) {
    next(err);
  }
});

scannerRouter.post('/inspect', async (req, res, next) => {
  try {
    const data = inspectSchema.parse(req.body);
    if (!hasScannerPermission(req.user!, data.mode)) {
      res.status(403).json({
        error: `${data.mode === 'PRASADAM' ? 'Prasadam' : 'Gift / Kit'} scanner access is not assigned to you.`,
      });
      return;
    }

    const resolved = await resolveParticipant(data);
    if (!resolved.validFormat || !resolved.participant) {
      res.status(404).json({
        status: 'INVALID',
        message: 'Invalid or cancelled QR pass.',
      });
      return;
    }

    const p = resolved.participant;
    const statusRes = await query<{
      checked_in_at: string | null;
      redeemed_at: string | null;
      counter_name: string | null;
      scanned_by_name: string | null;
    }>(
      `SELECT c.scanned_at AS checked_in_at,
              r.redeemed_at, r.counter_name, r.scanned_by_name
       FROM participants p
       LEFT JOIN checkins c ON c.participant_id = p.id
       LEFT JOIN redemptions r ON r.participant_id = p.id AND r.redemption_type = $2
       WHERE p.id = $1`,
      [p.id, data.mode]
    );
    const info = statusRes.rows[0];

    res.json({
      status: info?.redeemed_at ? 'ALREADY_COLLECTED' : 'ELIGIBLE',
      mode: data.mode,
      gateScanPending: !info?.checked_in_at,
      participant: {
        id: p.id,
        registrationId: p.registration_id,
        fullName: p.full_name,
        category: p.category,
      },
      existingRedemption: info?.redeemed_at
        ? {
            redeemedAt: info.redeemed_at,
            counterName: info.counter_name,
            scannedByName: info.scanned_by_name,
          }
        : null,
    });
  } catch (err) {
    next(err);
  }
});

scannerRouter.post('/redeem', async (req, res, next) => {
  try {
    const data = redeemSchema.parse(req.body);
    if (!hasScannerPermission(req.user!, data.mode)) {
      res.status(403).json({
        error: `${data.mode === 'PRASADAM' ? 'Prasadam' : 'Gift / Kit'} scanner access is not assigned to you.`,
      });
      return;
    }

    const scanMethod = data.qrToken ? 'QR' : 'MANUAL';
    const resolved = await resolveParticipant(data);
    if (!resolved.validFormat || !resolved.participant) {
      res.status(404).json({
        status: 'INVALID',
        message: 'Invalid or cancelled QR pass.',
      });
      return;
    }

    const p = resolved.participant;
    // Atomic insert per (participant_id, redemption_type)
    const insertRes = await query<{ redeemed_at: string; counter_name: string }>(
      `INSERT INTO redemptions (participant_id, redemption_type, counter_name, scanned_by_id, scanned_by_name, scan_method)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (participant_id, redemption_type) DO NOTHING
       RETURNING redeemed_at, counter_name`,
      [p.id, data.mode, data.counterName, req.user!.id, req.user!.fullName, scanMethod]
    );

    if (insertRes.rowCount === 0) {
      const existing = await query<{
        redeemed_at: string;
        counter_name: string;
        scanned_by_name: string | null;
      }>(
        `SELECT redeemed_at, counter_name, scanned_by_name
         FROM redemptions
         WHERE participant_id = $1 AND redemption_type = $2`,
        [p.id, data.mode]
      );
      res.json({
        status: 'ALREADY_COLLECTED',
        participant: {
          id: p.id,
          registrationId: p.registration_id,
          fullName: p.full_name,
          category: p.category,
        },
        existingRedemption: existing.rows[0] || null,
        message: 'Already collected.',
      });
      return;
    }

    await invalidateOverviewCache();
    res.json({
      status: 'REDEEMED',
      mode: data.mode,
      participant: {
        id: p.id,
        registrationId: p.registration_id,
        fullName: p.full_name,
        category: p.category,
      },
      redemption: insertRes.rows[0],
      message: `${data.mode === 'PRASADAM' ? 'Prasadam' : 'Gift / Kit'} marked as done.`,
    });
  } catch (err) {
    next(err);
  }
});

scannerRouter.get('/search', async (req, res, next) => {
  try {
    const q = String(req.query.q || '').trim();
    if (q.length < 3) {
      res.json({ results: [] });
      return;
    }

    const like = `%${q}%`;
    const resRows = await query<{
      id: string;
      registration_id: string;
      full_name: string;
      mobile: string | null;
      email: string | null;
      category: 'YOUTH' | 'VIP' | 'SEVA';
      checked_in_at: string | null;
      prasadam_at: string | null;
      gift_at: string | null;
    }>(
      `SELECT p.id, p.registration_id, p.full_name, p.mobile, p.email, p.category,
              c.scanned_at AS checked_in_at,
              rp.redeemed_at AS prasadam_at,
              rg.redeemed_at AS gift_at
       FROM participants p
       LEFT JOIN checkins c ON c.participant_id = p.id
       LEFT JOIN redemptions rp ON rp.participant_id = p.id AND rp.redemption_type = 'PRASADAM'
       LEFT JOIN redemptions rg ON rg.participant_id = p.id AND rg.redemption_type = 'GIFT'
       WHERE p.status = 'ACTIVE'
         AND (
           p.registration_id ILIKE $1
           OR p.mobile ILIKE $1
           OR p.email ILIKE $1
         )
       ORDER BY p.created_at DESC
       LIMIT 15`,
      [like]
    );

    res.json({
      results: resRows.rows.map((r) => ({
        id: r.id,
        registrationId: r.registration_id,
        fullName: r.full_name,
        mobile: r.mobile,
        email: r.email,
        category: r.category,
        checkedInAt: r.checked_in_at,
        prasadamAt: r.prasadam_at,
        giftAt: r.gift_at,
      })),
    });
  } catch (err) {
    next(err);
  }
});
