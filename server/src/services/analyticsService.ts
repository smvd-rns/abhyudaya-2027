import crypto from 'crypto';
import { query } from '../config/db.js';
import { env } from '../config/env.js';

const BOT_PATTERN =
  /(bot|crawl|spider|slurp|mediapartners|facebookexternalhit|whatsapp|telegrambot|twitterbot|linkedinbot|discordbot|pinterest|bingpreview|googlebot|bingbot|yandex|duckduckbot|baiduspider|applebot|semrush|ahrefs|mj12bot|dotbot|uptime|headless|lighthouse|curl|wget|python-requests|go-http-client)/i;

export async function ensureAnalyticsSchema(): Promise<void> {
  await query(`
    CREATE TABLE IF NOT EXISTS site_visits (
      id             BIGSERIAL PRIMARY KEY,
      visitor_id     VARCHAR(64) NOT NULL,
      user_id        UUID REFERENCES users(id) ON DELETE SET NULL,
      user_email     VARCHAR(255),
      user_role      VARCHAR(30),
      is_logged_in   BOOLEAN NOT NULL DEFAULT FALSE,
      page_path      VARCHAR(255) NOT NULL,
      page_title     VARCHAR(255),
      referrer       VARCHAR(500),
      ip_hash        CHAR(64),
      device_type    VARCHAR(24) NOT NULL DEFAULT 'desktop',
      browser        VARCHAR(64),
      os             VARCHAR(64),
      is_bot         BOOLEAN NOT NULL DEFAULT FALSE,
      created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_site_visits_created_at ON site_visits (created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_site_visits_visitor_id ON site_visits (visitor_id);
    CREATE INDEX IF NOT EXISTS idx_site_visits_is_logged_in ON site_visits (is_logged_in);
    CREATE INDEX IF NOT EXISTS idx_site_visits_page_path ON site_visits (page_path);
    CREATE INDEX IF NOT EXISTS idx_site_visits_is_bot_created ON site_visits (is_bot, created_at DESC);
  `);
}

export function hashVisitorIp(ip: string): string {
  return crypto
    .createHmac('sha256', env.jwtSecret)
    .update(ip || 'unknown')
    .digest('hex');
}

export function parseUserAgent(uaRaw: string): {
  deviceType: 'mobile' | 'tablet' | 'desktop';
  browser: string;
  os: string;
  isBot: boolean;
} {
  const ua = uaRaw || '';
  const isBot = !ua || BOT_PATTERN.test(ua);

  let deviceType: 'mobile' | 'tablet' | 'desktop' = 'desktop';
  if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/i.test(ua)) {
    deviceType = 'tablet';
  } else if (/mobi|iphone|ipod|android|blackberry|opera mini|iemobile/i.test(ua)) {
    deviceType = 'mobile';
  }

  let browser = 'Other';
  if (/edg\//i.test(ua)) browser = 'Edge';
  else if (/opr\//i.test(ua) || /opera/i.test(ua)) browser = 'Opera';
  else if (/chrome|crios/i.test(ua)) browser = 'Chrome';
  else if (/firefox|fxios/i.test(ua)) browser = 'Firefox';
  else if (/safari/i.test(ua)) browser = 'Safari';

  let os = 'Other';
  if (/windows/i.test(ua)) os = 'Windows';
  else if (/android/i.test(ua)) os = 'Android';
  else if (/iphone|ipad|ipod/i.test(ua)) os = 'iOS';
  else if (/mac os x|macintosh/i.test(ua)) os = 'macOS';
  else if (/linux/i.test(ua)) os = 'Linux';

  return { deviceType, browser, os, isBot };
}

export function normalizeReferrer(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const u = new URL(trimmed);
    // Ignore internal navigation from the same site
    if (/^(abhyudaya\.info|www\.abhyudaya\.info|localhost|127\.0\.0\.1)$/i.test(u.hostname)) {
      return null;
    }
    return `${u.hostname}${u.pathname === '/' ? '/' : u.pathname}`.slice(0, 200);
  } catch {
    return trimmed.slice(0, 200);
  }
}

export type InsightsRange = 'today' | '7d' | '30d' | 'all';

function getRangeClause(range: InsightsRange): string {
  if (range === 'today') return `created_at >= CURRENT_DATE`;
  if (range === '7d') return `created_at >= NOW() - INTERVAL '7 days'`;
  if (range === '30d') return `created_at >= NOW() - INTERVAL '30 days'`;
  return `TRUE`;
}

export async function getInsightsData(options: {
  range: InsightsRange;
  search: string;
  visitorFilter: 'all' | 'guest' | 'devotee';
  deviceFilter: 'all' | 'mobile' | 'desktop' | 'tablet';
  page: number;
  limit: number;
}) {
  const rangeClause = getRangeClause(options.range);

  const [
    dbSizeRes,
    liveRes,
    summaryRes,
    trendRes,
    topPagesRes,
    devicesRes,
  ] = await Promise.all([
    query<{ size: string }>(`SELECT pg_size_pretty(pg_database_size(current_database())) AS size`),
    query<{
      live_humans: string;
      live_bots: string;
      past15m_humans: string;
    }>(`
      SELECT
        COUNT(DISTINCT visitor_id) FILTER (WHERE is_bot = FALSE AND created_at >= NOW() - INTERVAL '5 minutes')::text AS live_humans,
        COUNT(*) FILTER (WHERE is_bot = TRUE AND created_at >= NOW() - INTERVAL '5 minutes')::text AS live_bots,
        COUNT(DISTINCT visitor_id) FILTER (WHERE is_bot = FALSE AND created_at >= NOW() - INTERVAL '15 minutes')::text AS past15m_humans
      FROM site_visits
      WHERE created_at >= NOW() - INTERVAL '15 minutes'
    `),
    query<{
      unique_visitors: string;
      guests: string;
      logged_in_users: string;
      bots_filtered: string;
      total_pageviews: string;
    }>(`
      SELECT
        COUNT(DISTINCT visitor_id) FILTER (WHERE is_bot = FALSE)::text AS unique_visitors,
        COUNT(DISTINCT visitor_id) FILTER (WHERE is_bot = FALSE AND is_logged_in = FALSE)::text AS guests,
        COUNT(DISTINCT user_id) FILTER (WHERE is_bot = FALSE AND is_logged_in = TRUE)::text AS logged_in_users,
        COUNT(*) FILTER (WHERE is_bot = TRUE)::text AS bots_filtered,
        COUNT(*) FILTER (WHERE is_bot = FALSE)::text AS total_pageviews
      FROM site_visits
      WHERE ${rangeClause}
    `),
    query<{
      day: string;
      label: string;
      unique_visitors: string;
      pageviews: string;
    }>(`
      SELECT
        TO_CHAR(created_at AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM-DD') AS day,
        TO_CHAR(created_at AT TIME ZONE 'Asia/Kolkata', 'DD Mon') AS label,
        COUNT(DISTINCT visitor_id)::text AS unique_visitors,
        COUNT(*)::text AS pageviews
      FROM site_visits
      WHERE is_bot = FALSE AND ${rangeClause}
      GROUP BY day, label
      ORDER BY day ASC
      LIMIT 31
    `),
    query<{
      page_path: string;
      views: string;
      unique_visitors: string;
      guest_views: string;
      devotee_views: string;
    }>(`
      SELECT
        page_path,
        COUNT(*)::text AS views,
        COUNT(DISTINCT visitor_id)::text AS unique_visitors,
        COUNT(*) FILTER (WHERE is_logged_in = FALSE)::text AS guest_views,
        COUNT(*) FILTER (WHERE is_logged_in = TRUE)::text AS devotee_views
      FROM site_visits
      WHERE is_bot = FALSE AND ${rangeClause}
      GROUP BY page_path
      ORDER BY COUNT(*) DESC
      LIMIT 15
    `),
    query<{
      device_type: string;
      count: string;
    }>(`
      SELECT
        device_type,
        COUNT(DISTINCT visitor_id)::text AS count
      FROM site_visits
      WHERE is_bot = FALSE AND ${rangeClause}
      GROUP BY device_type
    `),
  ]);

  // Activity stream filters
  const whereParts: string[] = ['is_bot = FALSE', rangeClause];
  const params: unknown[] = [];

  if (options.visitorFilter === 'guest') {
    whereParts.push('is_logged_in = FALSE');
  } else if (options.visitorFilter === 'devotee') {
    whereParts.push('is_logged_in = TRUE');
  }

  if (options.deviceFilter !== 'all') {
    params.push(options.deviceFilter);
    whereParts.push(`device_type = $${params.length}`);
  }

  if (options.search) {
    params.push(`%${options.search}%`);
    whereParts.push(
      `(page_path ILIKE $${params.length} OR COALESCE(user_email, '') ILIKE $${params.length} OR COALESCE(referrer, '') ILIKE $${params.length} OR COALESCE(page_title, '') ILIKE $${params.length})`
    );
  }

  const whereSql = whereParts.join(' AND ');
  const offset = (options.page - 1) * options.limit;

  const [streamCountRes, streamRes] = await Promise.all([
    query<{ total: string }>(
      `SELECT COUNT(*)::text AS total FROM site_visits WHERE ${whereSql}`,
      params
    ),
    query<{
      id: string;
      visitor_id: string;
      user_email: string | null;
      user_role: string | null;
      is_logged_in: boolean;
      page_path: string;
      page_title: string | null;
      referrer: string | null;
      device_type: string;
      browser: string | null;
      os: string | null;
      created_at: string;
    }>(
      `SELECT id, visitor_id, user_email, user_role, is_logged_in,
              page_path, page_title, referrer, device_type, browser, os, created_at
       FROM site_visits
       WHERE ${whereSql}
       ORDER BY created_at DESC
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, options.limit, offset]
    ),
  ]);

  const deviceMap: Record<'mobile' | 'desktop' | 'tablet', number> = {
    mobile: 0,
    desktop: 0,
    tablet: 0,
  };
  for (const row of devicesRes.rows) {
    const k = row.device_type.toLowerCase();
    if (k === 'mobile' || k === 'desktop' || k === 'tablet') {
      deviceMap[k] = Number(row.count);
    }
  }
  const deviceTotal = deviceMap.mobile + deviceMap.desktop + deviceMap.tablet;

  return {
    range: options.range,
    dbSize: dbSizeRes.rows[0]?.size || '0 MB',
    live: {
      humans: Number(liveRes.rows[0]?.live_humans || 0),
      bots: Number(liveRes.rows[0]?.live_bots || 0),
      past15mHumans: Number(liveRes.rows[0]?.past15m_humans || 0),
    },
    summary: {
      uniqueVisitors: Number(summaryRes.rows[0]?.unique_visitors || 0),
      guests: Number(summaryRes.rows[0]?.guests || 0),
      loggedInUsers: Number(summaryRes.rows[0]?.logged_in_users || 0),
      botsFiltered: Number(summaryRes.rows[0]?.bots_filtered || 0),
      totalPageviews: Number(summaryRes.rows[0]?.total_pageviews || 0),
    },
    trend: trendRes.rows.map((r) => ({
      day: r.day,
      label: r.label,
      uniqueVisitors: Number(r.unique_visitors),
      pageviews: Number(r.pageviews),
    })),
    topPages: topPagesRes.rows.map((r) => ({
      pagePath: r.page_path,
      views: Number(r.views),
      uniqueVisitors: Number(r.unique_visitors),
      guestViews: Number(r.guest_views),
      devoteeViews: Number(r.devotee_views),
    })),
    devices: (['mobile', 'desktop', 'tablet'] as const).map((type) => ({
      type,
      count: deviceMap[type],
      percent: deviceTotal > 0 ? Math.round((deviceMap[type] / deviceTotal) * 100) : 0,
    })),
    stream: {
      total: Number(streamCountRes.rows[0]?.total || 0),
      page: options.page,
      limit: options.limit,
      rows: streamRes.rows.map((r) => ({
        id: r.id,
        visitorId: r.visitor_id,
        userEmail: r.user_email,
        userRole: r.user_role,
        isLoggedIn: r.is_logged_in,
        pagePath: r.page_path,
        pageTitle: r.page_title,
        referrer: r.referrer,
        deviceType: r.device_type,
        browser: r.browser,
        os: r.os,
        createdAt: r.created_at,
      })),
    },
  };
}
