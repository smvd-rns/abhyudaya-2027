import { Router } from 'express';
import { z } from 'zod';
import { query } from '../config/db.js';
import { rateLimit } from '../middleware/rateLimit.js';
import { AUTH_COOKIE_NAME, verifyAuthToken } from '../services/tokenService.js';
import {
  hashVisitorIp,
  normalizeReferrer,
  parseUserAgent,
} from '../services/analyticsService.js';

export const analyticsRouter = Router();

const trackSchema = z.object({
  visitorId: z.string().trim().min(6).max(64),
  pagePath: z.string().trim().min(1).max(255),
  pageTitle: z.string().trim().max(255).optional().default(''),
  referrer: z.string().trim().max(500).optional().default(''),
});

analyticsRouter.post(
  '/track',
  rateLimit({
    prefix: 'track-visit',
    windowSeconds: 60,
    maxRequests: 120,
  }),
  async (req, res) => {
    try {
      const data = trackSchema.parse(req.body);
      const safePath = data.pagePath.startsWith('/') ? data.pagePath : `/${data.pagePath}`;
      const ua = String(req.headers['user-agent'] || '');
      const { deviceType, browser, os, isBot } = parseUserAgent(ua);
      const referrer = normalizeReferrer(data.referrer);
      const ipHash = hashVisitorIp(req.ip || '');

      let userId: string | null = null;
      let userEmail: string | null = null;
      let userRole: string | null = null;
      let isLoggedIn = false;

      const token = req.cookies?.[AUTH_COOKIE_NAME];
      if (token) {
        try {
          const decoded = verifyAuthToken(token);
          const uRes = await query<{ id: string; email: string; role: string; is_active: boolean }>(
            `SELECT id, email, role, is_active FROM users WHERE id = $1 LIMIT 1`,
            [decoded.sub]
          );
          const u = uRes.rows[0];
          if (u && u.is_active) {
            userId = u.id;
            userEmail = u.email;
            userRole = u.role;
            isLoggedIn = true;
          }
        } catch {
          // Invalid cookie — treat visit as guest
        }
      }

      await query(
        `INSERT INTO site_visits (
           visitor_id, user_id, user_email, user_role, is_logged_in,
           page_path, page_title, referrer, ip_hash,
           device_type, browser, os, is_bot
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
        [
          data.visitorId,
          userId,
          userEmail,
          userRole,
          isLoggedIn,
          safePath.slice(0, 255),
          data.pageTitle ? data.pageTitle.slice(0, 255) : null,
          referrer,
          ipHash,
          deviceType,
          browser,
          os,
          isBot,
        ]
      );

      res.json({ ok: true });
    } catch {
      // Never break user browsing if telemetry fails
      res.status(200).json({ ok: false });
    }
  }
);
