import { useEffect, useState, type ReactNode } from 'react';
import {
  Award,
  BarChart3,
  Crown,
  LayoutDashboard,
  Link2,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  ScanLine,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { BrandLogo } from '../BrandLogo';

export type AdminTab =
  | 'OVERVIEW'
  | 'INSIGHTS'
  | 'DEVOTEES'
  | 'VIPS'
  | 'SEVA'
  | 'INVITES'
  | 'AMBASSADORS';

interface NavItem {
  id: AdminTab;
  label: string;
  icon: typeof LayoutDashboard;
  badgeCount?: number;
}

interface AdminShellProps {
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  pendingSevaCount?: number;
  adminName: string;
  onOpenScanner: () => void;
  onLogout: () => void;
  children: ReactNode;
}

export function AdminShell({
  activeTab,
  onSelectTab,
  pendingSevaCount = 0,
  adminName,
  onOpenScanner,
  onLogout,
  children,
}: AdminShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navItems: NavItem[] = [
    { id: 'OVERVIEW', label: 'Overview', icon: LayoutDashboard },
    { id: 'INSIGHTS', label: 'Insights', icon: BarChart3 },
    { id: 'DEVOTEES', label: 'Devotees', icon: Users },
    { id: 'VIPS', label: 'VIPs', icon: Crown },
    {
      id: 'SEVA',
      label: 'Seva Volunteers',
      icon: ShieldCheck,
      badgeCount: pendingSevaCount,
    },
    { id: 'INVITES', label: 'Volunteer Invites', icon: Link2 },
    { id: 'AMBASSADORS', label: 'Ambassadors', icon: Award },
  ];

  const activeNav = navItems.find((item) => item.id === activeTab);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  const handleSelect = (tab: AdminTab) => {
    onSelectTab(tab);
    setDrawerOpen(false);
  };

  return (
    <div className="min-h-screen bg-cream-50 flex flex-col lg:flex-row overflow-x-hidden">
      {/* DESKTOP FIXED COLLAPSIBLE SIDEBAR */}
      <aside
        className={`hidden lg:flex flex-col fixed inset-y-0 left-0 z-30 bg-navy-950 text-white border-r border-white/10 transition-all duration-200 ${
          collapsed ? 'w-[78px]' : 'w-64'
        }`}
      >
        <div
          className={`h-16 px-4 border-b border-white/10 flex items-center ${
            collapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          {!collapsed && (
            <div className="flex items-center gap-2 min-w-0">
              <BrandLogo size="sm" light showText={false} />
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300 truncate">
                Admin
              </span>
            </div>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white flex items-center justify-center transition shrink-0"
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        </div>

        <nav className="p-3 flex-1 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                title={collapsed ? item.label : undefined}
                className={`w-full min-h-[44px] px-3 py-2.5 rounded-xl font-bold text-sm flex items-center gap-3 transition relative ${
                  collapsed ? 'justify-center' : 'justify-between'
                } ${
                  active
                    ? 'bg-abhyudaya-cta text-white shadow-lg shadow-orange-500/20'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <item.icon className="w-4 h-4 shrink-0" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </span>
                {!collapsed && item.badgeCount && item.badgeCount > 0 ? (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-black ${
                      active
                        ? 'bg-white text-saffron-600'
                        : 'bg-saffron-500 text-white'
                    }`}
                  >
                    {item.badgeCount}
                  </span>
                ) : null}
                {collapsed && item.badgeCount && item.badgeCount > 0 ? (
                  <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-saffron-400 ring-2 ring-navy-950" />
                ) : null}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-2">
          {!collapsed && (
            <div className="px-3 py-2 rounded-xl bg-white/5 text-[11px] text-slate-300 truncate">
              Signed in as <strong className="text-white">{adminName}</strong>
            </div>
          )}
          <button
            type="button"
            onClick={onOpenScanner}
            title={collapsed ? 'Open QR Scanner' : undefined}
            className="w-full min-h-[44px] px-3 py-2.5 rounded-xl bg-royal-600 hover:bg-royal-500 text-white text-xs font-extrabold inline-flex items-center justify-center gap-2 shadow transition"
          >
            <ScanLine className="w-4 h-4 text-amber-300 shrink-0" />
            {!collapsed && <span>Open QR Scanner</span>}
          </button>
          <button
            type="button"
            onClick={onLogout}
            title={collapsed ? 'Logout' : undefined}
            className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-red-500/15 hover:bg-red-500/25 text-red-200 text-xs font-bold inline-flex items-center justify-center gap-2 transition"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* MOBILE COMPACT TOP HEADER */}
      <header className="lg:hidden sticky top-0 z-30 bg-navy-950 text-white border-b border-white/10">
        <div className="h-14 px-3 sm:px-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0 relative transition"
            >
              <Menu className="w-5 h-5" />
              {pendingSevaCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-saffron-400" />
              )}
            </button>
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300 leading-none">
                Abhyudaya Admin
              </div>
              <div className="text-sm font-extrabold text-white truncate mt-0.5">
                {activeNav?.label || 'Overview'}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenScanner}
            className="min-h-[40px] px-3 py-2 rounded-xl bg-abhyudaya-cta text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow shrink-0"
          >
            <ScanLine className="w-4 h-4" />
            <span>QR Scanner</span>
          </button>
        </div>
      </header>

      {/* MOBILE SLIDE-OUT NAVIGATION DRAWER */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-navy-950/70 backdrop-blur-[2px]"
            onClick={() => setDrawerOpen(false)}
          />
          <div
            className="relative w-72 max-w-[85vw] bg-navy-950 text-white h-full flex flex-col shadow-2xl z-10"
            role="dialog"
            aria-modal="true"
            aria-label="Admin navigation"
          >
            <div className="px-4 py-3.5 border-b border-white/10 flex items-center justify-between gap-2">
              <BrandLogo size="sm" light showText={false} />
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation menu"
                className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-4 py-3 border-b border-white/10 bg-white/5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                Administrator
              </div>
              <div className="text-sm font-extrabold text-white truncate">{adminName}</div>
            </div>

            <nav className="p-3 flex-1 space-y-1.5 overflow-y-auto">
              {navItems.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    className={`w-full min-h-[46px] px-3.5 py-2.5 rounded-xl font-bold text-sm flex items-center justify-between gap-2 transition ${
                      active
                        ? 'bg-abhyudaya-cta text-white shadow-lg'
                        : 'text-slate-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <item.icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                    {item.badgeCount && item.badgeCount > 0 ? (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-black ${
                          active
                            ? 'bg-white text-saffron-600'
                            : 'bg-saffron-500 text-white'
                        }`}
                      >
                        {item.badgeCount}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </nav>

            <div className="p-3 border-t border-white/10 space-y-2">
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onOpenScanner();
                }}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-royal-600 hover:bg-royal-500 text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow"
              >
                <ScanLine className="w-4 h-4 text-amber-300" />
                <span>Open QR Scanner</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onLogout();
                }}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-200 text-sm font-bold inline-flex items-center justify-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MAIN CONTENT SHELL */}
      <main
        className={`flex-1 w-full min-w-0 transition-all duration-200 ${
          collapsed ? 'lg:pl-[78px]' : 'lg:pl-64'
        }`}
      >
        <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 space-y-6">
          {children}
        </div>
      </main>
    </div>
  );
}
