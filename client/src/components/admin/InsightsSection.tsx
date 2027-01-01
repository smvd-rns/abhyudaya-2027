import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Activity,
  BarChart3,
  Bot,
  Clock,
  Database,
  Eye,
  Globe,
  Laptop,
  Radio,
  RefreshCw,
  Search,
  ShieldCheck,
  Smartphone,
  Tablet,
  Users,
  Zap,
} from 'lucide-react';
import { apiFetch } from '../../lib/api';

type InsightsRange = 'today' | '7d' | '30d' | 'all';

interface InsightsResponse {
  range: InsightsRange;
  dbSize: string;
  live: {
    humans: number;
    bots: number;
    past15mHumans: number;
  };
  summary: {
    uniqueVisitors: number;
    guests: number;
    loggedInUsers: number;
    botsFiltered: number;
    totalPageviews: number;
  };
  trend: {
    day: string;
    label: string;
    uniqueVisitors: number;
    pageviews: number;
  }[];
  topPages: {
    pagePath: string;
    views: number;
    uniqueVisitors: number;
    guestViews: number;
    devoteeViews: number;
  }[];
  devices: {
    type: 'mobile' | 'desktop' | 'tablet';
    count: number;
    percent: number;
  }[];
  stream: {
    total: number;
    page: number;
    limit: number;
    rows: {
      id: string;
      visitorId: string;
      userEmail: string | null;
      userRole: string | null;
      isLoggedIn: boolean;
      pagePath: string;
      pageTitle: string | null;
      referrer: string | null;
      deviceType: string;
      browser: string | null;
      os: string | null;
      createdAt: string;
    }[];
  };
}

const RANGE_OPTIONS: { id: InsightsRange; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: '7d', label: 'Last 7 Days' },
  { id: '30d', label: '30 Days' },
  { id: 'all', label: 'All Time' },
];

function formatTimeIst(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    });
  } catch {
    return iso;
  }
}

function shortVisitor(id: string): string {
  return id.length > 8 ? `${id.slice(0, 7)}` : id;
}

export function InsightsSection() {
  const [range, setRange] = useState<InsightsRange>('7d');
  const [metric, setMetric] = useState<'uniqueVisitors' | 'pageviews'>('uniqueVisitors');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [visitorFilter, setVisitorFilter] = useState<'all' | 'guest' | 'devotee'>('all');
  const [deviceFilter, setDeviceFilter] = useState<'all' | 'mobile' | 'desktop' | 'tablet'>('all');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(15);

  const [data, setData] = useState<InsightsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isFirstSearchEffect = useRef(true);
  const requestSeqRef = useRef(0);

  useEffect(() => {
    if (isFirstSearchEffect.current) {
      isFirstSearchEffect.current = false;
      return;
    }
    const t = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const loadInsights = useCallback(
    async (silent = false) => {
      const seq = ++requestSeqRef.current;
      if (!silent) setLoading(true);
      setError(null);
      try {
        const qs = new URLSearchParams({
          range,
          visitor: visitorFilter,
          device: deviceFilter,
          page: String(page),
          limit: String(limit),
          ...(debouncedSearch ? { q: debouncedSearch } : {}),
        });
        const res = await apiFetch<InsightsResponse>(`/admin/insights?${qs.toString()}`);
        if (seq === requestSeqRef.current) {
          setData(res);
        }
      } catch (err) {
        if (seq === requestSeqRef.current && !silent) {
          setError(err instanceof Error ? err.message : 'Failed to load insights.');
        }
      } finally {
        if (seq === requestSeqRef.current && !silent) {
          setLoading(false);
        }
      }
    },
    [range, visitorFilter, deviceFilter, page, limit, debouncedSearch]
  );

  useEffect(() => {
    loadInsights(false);
  }, [loadInsights]);

  // Auto-refresh live pulse every 20 seconds
  useEffect(() => {
    const id = window.setInterval(() => {
      if (!document.hidden) loadInsights(true);
    }, 20_000);
    return () => window.clearInterval(id);
  }, [loadInsights]);

  const maxTrendValue = Math.max(
    1,
    ...(data?.trend.map((d) => (metric === 'uniqueVisitors' ? d.uniqueVisitors : d.pageviews)) || [1])
  );

  const totalPages = data ? Math.max(1, Math.ceil(data.stream.total / data.stream.limit)) : 1;

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Top Header Card */}
      <div className="rounded-3xl bg-white border border-slate-200 p-4 sm:p-5 shadow-sm flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-navy-900 tracking-tight">
              Platform Insights &amp; Telemetry
            </h1>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-orange-50 border border-orange-200 text-[11px] font-bold text-saffron-600 whitespace-nowrap">
              <Zap className="w-3 h-3" />
              Self-Hosted Live
            </span>
            {data && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-[11px] font-bold text-slate-700 whitespace-nowrap">
                <Database className="w-3 h-3" />
                DB Space: {data.dbSize}
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-slate-500">
            Zero third-party tracking. Real-time telemetry on visitors, guests, registered devotees, and page reach.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-nowrap overflow-x-auto pb-0.5 xl:pb-0">
          <div className="inline-flex items-center rounded-full bg-cream-50 border border-slate-200 p-1 shrink-0">
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setRange(opt.id);
                  setPage(1);
                }}
                className={`px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-bold transition whitespace-nowrap ${
                  range === opt.id
                    ? 'bg-white text-navy-900 shadow-sm border border-slate-200'
                    : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => loadInsights(false)}
            disabled={loading}
            aria-label="Refresh insights"
            title="Refresh insights"
            className="w-9 h-9 rounded-full bg-white border border-slate-200 hover:bg-cream-50 flex items-center justify-center text-slate-600 transition disabled:opacity-50 shrink-0"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs sm:text-sm font-semibold text-red-700">
          {error}
        </div>
      )}

      {/* Active Live Right Now Banner */}
      <div className="rounded-2xl bg-emerald-50/80 border border-emerald-200 px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse shrink-0" />
          <div>
            <p className="text-sm font-extrabold text-navy-900">
              Active Live Right Now{' '}
              <span className="font-medium text-xs text-slate-500">(past 5 mins)</span>
            </p>
            <p className="text-xs text-slate-600">
              Real-time pulse of devotees &amp; visitors browsing your site (auto-updates every 20s)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-emerald-200 text-emerald-700">
            <Radio className="w-3.5 h-3.5" />
            Live Humans <strong className="font-black">{data?.live.humans ?? 0} active</strong>
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-200 text-slate-700">
            <Bot className="w-3.5 h-3.5 text-slate-500" />
            Bots / Crawlers <strong>{data?.live.bots ?? 0}</strong>
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-orange-200 text-slate-700">
            <Clock className="w-3.5 h-3.5 text-saffron-500" />
            Past 15m <strong>{data?.live.past15mHumans ?? 0} humans</strong>
          </span>
        </div>
      </div>

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {[
          {
            label: 'Unique Visitors',
            value: data?.summary.uniqueVisitors ?? 0,
            sub: 'Unique devices browsing portal',
            icon: Users,
          },
          {
            label: 'Guests & Visitors',
            value: data?.summary.guests ?? 0,
            sub: 'Public unauthenticated viewers',
            icon: Globe,
          },
          {
            label: 'Logged-In Devotees',
            value: data?.summary.loggedInUsers ?? 0,
            sub: 'Registered & signed-in accounts',
            icon: ShieldCheck,
          },
          {
            label: 'Bots Filtered',
            value: data?.summary.botsFiltered ?? 0,
            sub: 'WhatsApp, Google, Meta crawlers',
            icon: Bot,
          },
          {
            label: 'Total Pageviews',
            value: data?.summary.totalPageviews ?? 0,
            sub: 'Human page visits in range',
            icon: Eye,
          },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-2xl sm:rounded-3xl bg-white border border-slate-200 p-4 shadow-sm flex flex-col justify-between gap-3 h-full"
          >
            <div className="flex items-start justify-between gap-2 min-h-[36px]">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 leading-snug">
                {card.label}
              </p>
              <span className="w-8 h-8 rounded-full bg-orange-50 border border-orange-200 text-saffron-500 flex items-center justify-center shrink-0">
                <card.icon className="w-4 h-4" />
              </span>
            </div>
            <div className="mt-auto">
              <p className="text-2xl sm:text-3xl font-black text-navy-900 tracking-tight tabular-nums leading-none">
                {card.value.toLocaleString('en-IN')}
              </p>
              <p className="text-[11px] text-slate-500 mt-2 leading-snug min-h-[30px]">
                {card.sub}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Daily Traffic Trend Chart */}
      <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-navy-900 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-saffron-500" />
              Daily Traffic Trend
            </h2>
            <p className="text-xs text-slate-500">
              Showing {data?.trend.length ?? 0} active day{data?.trend.length === 1 ? '' : 's'} (IST)
            </p>
          </div>
          <div className="inline-flex items-center rounded-full bg-cream-50 border border-slate-200 p-1 self-start">
            <button
              type="button"
              onClick={() => setMetric('uniqueVisitors')}
              className={`px-3 py-1 rounded-full text-xs font-bold transition ${
                metric === 'uniqueVisitors'
                  ? 'bg-white text-navy-900 shadow-sm border border-slate-200'
                  : 'text-slate-600'
              }`}
            >
              Unique Visitors
            </button>
            <button
              type="button"
              onClick={() => setMetric('pageviews')}
              className={`px-3 py-1 rounded-full text-xs font-bold transition ${
                metric === 'pageviews'
                  ? 'bg-white text-navy-900 shadow-sm border border-slate-200'
                  : 'text-slate-600'
              }`}
            >
              Pageviews
            </button>
          </div>
        </div>

        {!data || data.trend.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-400 font-medium">
            No visit data recorded yet for this range. Visits will appear here automatically!
          </div>
        ) : (
          <div className="overflow-x-auto pb-2">
            <div className="relative flex items-end justify-around gap-3 min-w-[320px] h-48 px-2 pt-6 border-b border-slate-200 bg-[linear-gradient(to_top,rgba(226,232,240,0.45)_1px,transparent_1px)] bg-[length:100%_25%]">
              {data.trend.map((d) => {
                const val = metric === 'uniqueVisitors' ? d.uniqueVisitors : d.pageviews;
                const heightPct = Math.max(10, Math.round((val / maxTrendValue) * 100));
                return (
                  <div key={d.day} className="flex flex-col items-center justify-end h-full flex-1 min-w-[44px] max-w-[76px] gap-1.5">
                    <span className="text-[11px] font-bold text-slate-700 tabular-nums">
                      {val.toLocaleString('en-IN')}
                    </span>
                    <div
                      title={`${d.label}: ${val.toLocaleString('en-IN')} ${
                        metric === 'uniqueVisitors' ? 'unique visitors' : 'pageviews'
                      }`}
                      style={{ height: `${heightPct}%` }}
                      className="w-8 sm:w-10 rounded-t-xl bg-gradient-to-t from-saffron-500 to-amber-400 shadow-sm transition-all duration-300"
                    />
                  </div>
                );
              })}
            </div>
            <div className="flex items-center justify-around gap-3 min-w-[320px] px-2 pt-2">
              {data.trend.map((d) => (
                <span
                  key={d.day}
                  className="flex-1 min-w-[44px] max-w-[84px] text-center text-[11px] font-medium text-slate-500 truncate"
                >
                  {d.label}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Most Visited Pages & Visitor Devices */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 rounded-3xl bg-white border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-navy-900 flex items-center gap-2">
                <Eye className="w-4 h-4 text-saffron-500" />
                Most Visited Pages
              </h2>
              <p className="text-xs text-slate-500">
                Distribution between public guests and logged-in devotees
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-cream-50 border border-slate-200 text-xs font-extrabold text-navy-900">
              Total Pageviews: {(data?.summary.totalPageviews ?? 0).toLocaleString('en-IN')}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Page Path</th>
                  <th className="py-3 px-3 text-right">Views</th>
                  <th className="py-3 px-3 text-right">Unique</th>
                  <th className="py-3 px-4 text-right">Guest vs Devotee</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {!data || data.topPages.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-slate-400">
                      No page visits recorded yet.
                    </td>
                  </tr>
                ) : (
                  data.topPages.map((p) => {
                    const total = Math.max(1, p.guestViews + p.devoteeViews);
                    const devPct = Math.round((p.devoteeViews / total) * 100);
                    return (
                      <tr key={p.pagePath} className="hover:bg-cream-50/70">
                        <td className="py-3 px-4">
                          <span className="inline-block max-w-[260px] truncate px-2.5 py-1 rounded-full bg-slate-100 font-mono text-[11px] font-bold text-navy-900">
                            {p.pagePath}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right font-extrabold text-navy-900">
                          {p.views.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-3 text-right font-extrabold text-saffron-600">
                          {p.uniqueVisitors.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex flex-col items-end gap-1">
                            <div className="flex items-center gap-1.5 text-[10px] font-bold">
                              <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                                {p.guestViews} G
                              </span>
                              <span className="px-1.5 py-0.5 rounded bg-orange-50 text-saffron-600 border border-orange-200">
                                {p.devoteeViews} D
                              </span>
                            </div>
                            <div className="w-24 h-1.5 rounded-full bg-slate-200 overflow-hidden flex justify-end">
                              <div
                                style={{ width: `${devPct}%` }}
                                className="h-full bg-saffron-500 rounded-full"
                              />
                            </div>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-3xl bg-white border border-slate-200 p-5 shadow-sm space-y-4">
          <div>
            <h2 className="text-base font-extrabold text-navy-900 flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-saffron-500" />
              Visitor Devices
            </h2>
            <p className="text-xs text-slate-500">
              Distribution across mobile, desktop, and tablets
            </p>
          </div>

          <div className="space-y-3">
            {(data?.devices || [
              { type: 'mobile', count: 0, percent: 0 },
              { type: 'desktop', count: 0, percent: 0 },
              { type: 'tablet', count: 0, percent: 0 },
            ]).map((d) => {
              const Icon =
                d.type === 'mobile' ? Smartphone : d.type === 'tablet' ? Tablet : Laptop;
              const label =
                d.type === 'mobile' ? 'Mobile' : d.type === 'tablet' ? 'Tablet' : 'Desktop';
              return (
                <div
                  key={d.type}
                  className="rounded-2xl border border-slate-200 p-3.5 space-y-2 bg-cream-50/40"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-navy-900">
                    <span className="inline-flex items-center gap-2">
                      <Icon className="w-4 h-4 text-slate-500" />
                      {label}
                    </span>
                    <span>
                      {d.count.toLocaleString('en-IN')}{' '}
                      <span className="text-slate-500 font-semibold">({d.percent}%)</span>
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      style={{ width: `${d.percent}%` }}
                      className="h-full rounded-full bg-saffron-500 transition-all duration-300"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live Visitor Activity Stream */}
      <div className="rounded-3xl bg-white border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-navy-900 flex items-center gap-2">
                <Activity className="w-4 h-4 text-saffron-500" />
                Live Visitor Activity Stream
              </h2>
              <p className="text-xs text-slate-500">
                Paginated real-time log of visits with instant search and filters
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
              <span>Rows:</span>
              <select
                value={limit}
                onChange={(e) => {
                  setLimit(Number(e.target.value));
                  setPage(1);
                }}
                className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-navy-900 focus:outline-none focus:border-saffron-500"
              >
                <option value={15}>15</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by path, email, or referrer..."
                className="w-full pl-9 pr-4 py-2 rounded-full border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-saffron-500"
              />
            </div>
            <select
              value={visitorFilter}
              onChange={(e) => {
                setVisitorFilter(e.target.value as 'all' | 'guest' | 'devotee');
                setPage(1);
              }}
              className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-navy-900 focus:outline-none focus:border-saffron-500"
            >
              <option value="all">All Visitors</option>
              <option value="guest">Guests Only</option>
              <option value="devotee">Logged-In Only</option>
            </select>
            <select
              value={deviceFilter}
              onChange={(e) => {
                setDeviceFilter(e.target.value as 'all' | 'mobile' | 'desktop' | 'tablet');
                setPage(1);
              }}
              className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-navy-900 focus:outline-none focus:border-saffron-500"
            >
              <option value="all">All Devices</option>
              <option value="mobile">Mobile</option>
              <option value="desktop">Desktop</option>
              <option value="tablet">Tablet</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4 whitespace-nowrap">Time</th>
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Page &amp; Title</th>
                <th className="py-3 px-4 whitespace-nowrap">Device &amp; Browser</th>
                <th className="py-3 px-4">Referrer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {!data || data.stream.rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-400">
                    No matching visits found.
                  </td>
                </tr>
              ) : (
                data.stream.rows.map((row) => (
                  <tr key={row.id} className="hover:bg-cream-50/70">
                    <td className="py-3 px-4 whitespace-nowrap text-slate-600 font-medium">
                      {formatTimeIst(row.createdAt)}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      {row.isLoggedIn ? (
                        <div className="inline-flex items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded-full bg-orange-50 border border-orange-200 text-[10px] font-extrabold text-saffron-600">
                            {row.userRole === 'ADMIN'
                              ? 'Admin'
                              : row.userRole === 'SEVA_VOLUNTEER'
                              ? 'Seva'
                              : 'Devotee'}
                          </span>
                          <span className="font-semibold text-navy-900 max-w-[170px] truncate">
                            {row.userEmail || 'User'}
                          </span>
                        </div>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[10px] font-bold text-slate-600 font-mono">
                          Guest ({shortVisitor(row.visitorId)})
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-navy-900 max-w-[260px] truncate">
                        {row.pagePath}
                      </div>
                      {row.pageTitle && (
                        <div className="text-[11px] text-slate-500 max-w-[260px] truncate">
                          {row.pageTitle}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-slate-700">
                      <span className="font-bold capitalize">{row.deviceType}</span>
                      {(row.browser || row.os) && (
                        <span className="text-slate-500">
                          {' '}
                          ({row.browser || 'Browser'}
                          {row.os ? ` on ${row.os}` : ''})
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      {row.referrer ? (
                        <span className="font-semibold text-saffron-600">{row.referrer}</span>
                      ) : (
                        <span className="italic text-slate-400">Direct / Bookmark</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
          <span>
            Showing <strong>{data?.stream.rows.length ?? 0}</strong> of{' '}
            <strong>{(data?.stream.total ?? 0).toLocaleString('en-IN')}</strong> visits
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 rounded-lg border border-slate-200 font-bold disabled:opacity-40 hover:bg-cream-50"
            >
              Prev
            </button>
            <span className="font-bold text-navy-900">
              {page} / {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1.5 rounded-lg border border-slate-200 font-bold disabled:opacity-40 hover:bg-cream-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
