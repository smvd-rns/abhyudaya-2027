import type { NextFunction, Request, Response } from 'express';
import { query } from '../config/db.js';
import { AUTH_COOKIE_NAME, UserRole, verifyAuthToken } from '../services/tokenService.js';

export interface AuthenticatedUser {
  id: string;
  fullName: string;
  email: string;
  mobile: string | null;
  role: UserRole;
  approvalStatus: 'PENDING' | 'APPROVED' | 'REJECTED' | 'REVOKED';
  canScanCheckin: boolean;
  canScanPrasadam: boolean;
  canScanGift: boolean;
  referralCode: string | null;
  isActive: boolean;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = req.cookies?.[AUTH_COOKIE_NAME];
    if (!token) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const decoded = verifyAuthToken(token);
    const result = await query<{
      id: string;
      full_name: string;
      email: string;
      mobile: string | null;
      role: UserRole;
      approval_status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'REVOKED';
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
       WHERE id = $1`,
      [decoded.sub]
    );

    const row = result.rows[0];
    if (!row || !row.is_active || row.approval_status === 'REVOKED') {
      res.status(401).json({ error: 'Session invalid or account deactivated.' });
      return;
    }

    req.user = {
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
      isActive: row.is_active,
    };
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired session.' });
  }
}

export function requireRole(...roles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!roles.includes(req.user.role)) {
      res.status(403).json({ error: 'You do not have permission for this action.' });
      return;
    }
    if (req.user.role === 'SEVA_VOLUNTEER' && req.user.approvalStatus !== 'APPROVED') {
      res.status(403).json({ error: 'Seva Volunteer account is pending Admin approval.' });
      return;
    }
    next();
  };
}
