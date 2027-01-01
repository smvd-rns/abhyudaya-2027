import { BookOpen, Compass, ExternalLink, Gift, Home, LogOut, QrCode, Share2, User as UserIcon } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { BrandLogo } from '../BrandLogo';

interface ParticipantShellProps {
  children: React.ReactNode;
}

export function ParticipantShell({ children }: ParticipantShellProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const navItems = [
    { label: 'Dashboard', mobileLabel: 'Dash', to: '/dashboard', icon: Home },
    { label: 'Sankalps', mobileLabel: 'Sankalps', to: '/sankalps', icon: Compass },
    { label: 'My Impact', mobileLabel: 'Impact', to: '/impact', icon: Share2 },
    { label: 'Matchless Gifts', mobileLabel: 'Gifts', to: '/matchless-gifts', icon: Gift },
    { label: 'Bhagavad Gita', mobileLabel: 'Gita', to: '/bhagavad-gita', icon: BookOpen },
    { label: 'My Pass', mobileLabel: 'Pass', to: '/pass', icon: QrCode },
    { label: 'Profile', mobileLabel: 'Profile', to: '/profile', icon: UserIcon },
  ];

  const isActive = (path: string) => {
    if (path === '/sankalps') {
      return location.pathname === '/sankalps' || location.pathname.startsWith('/sankalps/');
    }
    if (path === '/matchless-gifts') {
      return (
        location.pathname === '/matchless-gifts' ||
        location.pathname.startsWith('/matchless-gifts/')
      );
    }
    if (path === '/bhagavad-gita') {
      return (
        location.pathname === '/bhagavad-gita' ||
        location.pathname.startsWith('/bhagavad-gita/')
      );
    }
    return location.pathname === path;
  };

  return (
    <div className="min-h-screen flex flex-col bg-cream-50 text-navy-900">
      {/* Compact Header (Mobile & Desktop) */}
      <header className="no-print sticky top-0 z-30 bg-abhyuday-bg/95 backdrop-blur-md text-ink border-b border-abhyuday-rule/80">
        <div className="max-w-5xl mx-auto px-3.5 sm:px-4 py-2.5 flex items-center justify-between gap-2 sm:gap-3">
          <Link to="/" className="shrink-0" title="Go to main Abhyudaya home page">
            <BrandLogo size="sm" />
          </Link>

          {/* Desktop Compact Top Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const active = isActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`px-2.5 xl:px-3 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition ${
                    active
                      ? 'bg-ink text-white shadow-sm'
                      : 'text-ink/80 hover:bg-abhyuday-card hover:text-ink'
                  }`}
                >
                  <item.icon className="w-3.5 h-3.5 shrink-0" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Home / User / Logout */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Link
              to="/"
              className="px-2.5 py-1.5 rounded-full bg-abhyuday-card border border-abhyuday-rule hover:bg-sun/30 text-[11px] font-bold text-ink inline-flex items-center gap-1 whitespace-nowrap transition"
              title="Back to main website home page"
            >
              <ExternalLink className="w-3.5 h-3.5 text-rust" />
              <span>Main Site</span>
            </Link>
            {user && (
              <>
                <Link
                  to="/profile"
                  className="w-8 h-8 rounded-full bg-abhyuday-card border border-abhyuday-rule flex items-center justify-center text-xs font-extrabold text-rust hover:bg-sun/30 transition"
                  title="Profile"
                >
                  {user.fullName.charAt(0).toUpperCase()}
                </Link>
                <button
                  type="button"
                  onClick={async () => {
                    await logout();
                    navigate('/');
                  }}
                  className="px-2.5 py-1.5 rounded-full bg-white border border-abhyuday-rule hover:bg-abhyuday-card text-[11px] font-bold text-ink inline-flex items-center gap-1 transition"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Scrollable Content (Padded for fixed mobile bottom nav) */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 pt-5 pb-24 lg:pb-12">
        {children}
      </main>

      {/* Fixed Bottom Navigation on Mobile & Tablet — scrolls horizontally on narrow phones */}
      <nav
        aria-label="Participant navigation"
        className="no-print lg:hidden fixed bottom-0 inset-x-0 z-40 bg-abhyuday-bg/95 backdrop-blur-lg border-t border-abhyuday-rule shadow-[0_-4px_20px_rgba(21,35,79,0.08)]"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="flex h-16 max-w-2xl mx-auto overflow-x-auto px-1">
          {navItems.map((item) => {
            const active = isActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`relative flex flex-1 min-w-[64px] shrink-0 flex-col items-center justify-center gap-1 px-1 transition-colors ${
                  active ? 'text-rust' : 'text-abhyuday-soft hover:text-ink'
                }`}
              >
                {active && (
                  <span className="absolute top-0 w-7 h-0.5 rounded-full bg-abhyuday-orange" />
                )}
                <item.icon className={`w-4 h-4 sm:w-5 sm:h-5 ${active ? 'stroke-[2.5]' : 'stroke-[1.9]'}`} />
                <span className={`text-[10px] leading-none whitespace-nowrap ${active ? 'font-extrabold' : 'font-semibold'}`}>
                  {item.mobileLabel}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
