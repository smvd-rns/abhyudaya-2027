import { useEffect, useState, type ReactNode } from 'react';
import {
  ArrowLeft,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  QrCode,
  ScanLine,
  User as UserIcon,
  Users,
  X,
} from 'lucide-react';
import type { User } from '../../types';
import { BrandLogo } from '../BrandLogo';

export type SevaTab =
  | 'OVERVIEW'
  | 'REFERRALS'
  | 'SCANNER'
  | 'MY_PASS'
  | 'PROFILE';

interface NavItem {
  id: SevaTab;
  label: string;
  icon: typeof LayoutDashboard;
  badgeCount?: number;
}

interface SevaShellProps {
  user: User;
  registrationId?: string | null;
  activeTab: SevaTab;
  onSelectTab: (tab: SevaTab) => void;
  hasScannerAccess: boolean;
  totalReferred?: number;
  onOpenAdmin?: () => void;
  onLogout: () => void;
  children: ReactNode;
}

export function SevaShell({
  user,
  registrationId,
  activeTab,
  onSelectTab,
  hasScannerAccess,
  totalReferred,
  onOpenAdmin,
  onLogout,
  children,
}: SevaShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const mainMenu: NavItem[] = [
    { id: 'OVERVIEW', label: 'Overview', icon: LayoutDashboard },
    {
      id: 'REFERRALS',
      label: 'My Referrals',
      icon: Users,
      badgeCount: typeof totalReferred === 'number' && totalReferred > 0 ? totalReferred : undefined,
    },
    ...(hasScannerAccess
      ? [{ id: 'SCANNER' as const, label: 'Scanner', icon: ScanLine }]
      : []),
  ];

  const accountMenu: NavItem[] = [
    { id: 'MY_PASS', label: 'My Pass', icon: QrCode },
    { id: 'PROFILE', label: 'Profile', icon: UserIcon },
  ];

  const allItems = [...mainMenu, ...accountMenu];
  const activeNav = allItems.find((item) => item.id === activeTab);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  const handleSelect = (tab: SevaTab) => {
    onSelectTab(tab);
    setDrawerOpen(false);
  };

  const volunteerIdText =
    [user.referralCode, registrationId].filter(Boolean).join(' • ') || 'Pending ID';
  const roleLabel = user.role === 'ADMIN' ? 'Administrator' : 'Seva Volunteer';

  const renderNavGroup = (
    heading: string,
    items: NavItem[],
    isCompactDesktop: boolean,
    mobileDrawer = false
  ) => (
    <div className="space-y-1">
      {!isCompactDesktop && (
        <div className="px-3 pt-2 pb-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
          {heading}
        </div>
      )}
      {items.map((item) => {
        const active = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => handleSelect(item.id)}
            title={isCompactDesktop ? item.label : undefined}
            className={`w-full ${
              mobileDrawer ? 'min-h-[46px] text-sm' : 'min-h-[42px] text-xs sm:text-sm'
            } px-3 py-2 rounded-xl font-bold flex items-center gap-3 transition relative ${
              isCompactDesktop ? 'justify-center' : 'justify-between'
            } ${
              active
                ? 'bg-abhyudaya-cta text-white shadow-lg shadow-orange-500/20'
                : 'text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <span className="flex items-center gap-3 min-w-0">
              <item.icon className="w-4 h-4 shrink-0" />
              {!isCompactDesktop && <span className="truncate">{item.label}</span>}
            </span>
            {!isCompactDesktop && item.badgeCount !== undefined && (
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-black shrink-0 ${
                  active ? 'bg-white text-saffron-600' : 'bg-white/15 text-amber-300'
                }`}
              >
                {item.badgeCount}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );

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
                Seva Portal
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

        {/* Volunteer Identity Block */}
        {!collapsed && (
          <div className="mx-3 mt-3 p-3 rounded-2xl bg-white/5 border border-white/10 space-y-1">
            <div className="text-sm font-extrabold text-white truncate">
              {user.fullName}
            </div>
            <div className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">
              {roleLabel}
            </div>
            <div className="text-[11px] font-mono text-slate-300 truncate">
              {volunteerIdText}
            </div>
          </div>
        )}

        <nav className="p-3 flex-1 space-y-4 overflow-y-auto">
          {renderNavGroup('Main Menu', mainMenu, collapsed)}
          {renderNavGroup('My Account', accountMenu, collapsed)}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-2">
          {user.role === 'ADMIN' && onOpenAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              title={collapsed ? 'Admin Console' : undefined}
              className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              {!collapsed && <span>Admin Console</span>}
            </button>
          )}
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
              aria-label="Open menu"
              className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0 transition"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300 leading-none truncate">
                {roleLabel} {user.referralCode ? `• ${user.referralCode}` : ''}
              </div>
              <div className="text-sm font-extrabold text-white truncate mt-0.5">
                {activeNav?.label || 'Overview'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {hasScannerAccess && activeTab !== 'SCANNER' && (
              <button
                type="button"
                onClick={() => handleSelect('SCANNER')}
                className="min-h-[38px] px-3 py-1.5 rounded-xl bg-abhyudaya-cta text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow"
              >
                <ScanLine className="w-4 h-4" />
                <span>Scanner</span>
              </button>
            )}
            {(!hasScannerAccess || activeTab === 'SCANNER') && (
              <button
                type="button"
                onClick={() => handleSelect('MY_PASS')}
                className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                <QrCode className="w-4 h-4 text-amber-300" />
                <span>My Pass</span>
              </button>
            )}
          </div>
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
            aria-label="Seva Volunteer navigation"
          >
            <div className="px-4 py-3.5 border-b border-white/10 flex items-center justify-between gap-2">
              <BrandLogo size="sm" light showText={false} />
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
                className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mx-3 mt-3 p-3 rounded-2xl bg-white/5 border border-white/10 space-y-0.5">
              <div className="text-sm font-extrabold text-white truncate">
                {user.fullName}
              </div>
              <div className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">
                {roleLabel}
              </div>
              <div className="text-[11px] font-mono text-slate-300 truncate">
                {volunteerIdText}
              </div>
            </div>

            <nav className="p-3 flex-1 space-y-4 overflow-y-auto">
              {renderNavGroup('Main Menu', mainMenu, false, true)}
              {renderNavGroup('My Account', accountMenu, false, true)}
            </nav>

            <div className="p-3 border-t border-white/10 space-y-2">
              {user.role === 'ADMIN' && onOpenAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onOpenAdmin();
                  }}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-bold inline-flex items-center justify-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Admin Console</span>
                </button>
              )}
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

      {/* MAIN CONTENT AREA */}
      <main
        className={`flex-1 w-full min-w-0 transition-all duration-200 ${
          collapsed ? 'lg:pl-[78px]' : 'lg:pl-64'
        }`}
      >
        <div className="max-w-5xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 space-y-6">
          {children}
        </div>
      </main>
    </div>
  );
}
