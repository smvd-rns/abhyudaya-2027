import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { AuthModalMode } from './AuthModal';
import LandingButton from './landing/Button';

interface NavbarProps {
  onOpenAuth: (mode: AuthModalMode) => void;
}

type NavEntry =
  | { label: string; kind: 'hash'; section: string }
  | { label: string; kind: 'route'; to: string; matchPrefix: string };

const NAV_ITEMS: NavEntry[] = [
  { label: 'Home', kind: 'hash', section: 'top' },
  { label: 'Nine Sankalps', kind: 'hash', section: 'nine-sankalps' },
  { label: 'Matchless Gifts', kind: 'route', to: '/matchless-gifts', matchPrefix: '/matchless-gifts' },
  { label: 'Bhagavad Gita', kind: 'route', to: '/bhagavad-gita', matchPrefix: '/bhagavad-gita' },
  { label: 'About', kind: 'hash', section: 'about' },
  { label: 'Events', kind: 'hash', section: 'events' },
  { label: 'Guests', kind: 'hash', section: 'guests' },
];

const SCROLL_SPY_ORDER = ['about', 'events', 'nine-sankalps', 'guests'] as const;

export function Navbar({ onOpenAuth }: NavbarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [currentSection, setCurrentSection] = useState('top');
  const [mobileOpen, setMobileOpen] = useState(false);

  const isHome = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => {
      setScrolled((was) => (was ? window.scrollY > 12 : window.scrollY > 24));
      if (!isHome) return;
      let id = 'top';
      for (const section of SCROLL_SPY_ORDER) {
        const el = document.getElementById(section);
        if (el && el.getBoundingClientRect().top <= 160) id = section;
      }
      setCurrentSection(id);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isHome]);

  const handleHashClick = (section: string) => {
    setMobileOpen(false);
    if (section === 'top') {
      if (!isHome) {
        navigate('/');
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }
    if (!isHome) {
      navigate(`/#${section}`);
      return;
    }
    document.getElementById(section)?.scrollIntoView({ behavior: 'smooth' });
  };

  const goToWorkspace = () => {
    setMobileOpen(false);
    if (!user) return onOpenAuth('login');
    if (user.role === 'ADMIN') navigate('/admin');
    else if (user.role === 'SEVA_VOLUNTEER') navigate('/seva');
    else navigate('/dashboard');
  };

  const isItemActive = (item: NavEntry): boolean => {
    if (item.kind === 'route') return location.pathname.startsWith(item.matchPrefix);
    if (item.section === 'nine-sankalps' && location.pathname.startsWith('/sankalps')) return true;
    return isHome && currentSection === item.section;
  };

  const userLabel =
    user?.role === 'ADMIN'
      ? 'Admin Console'
      : user?.role === 'SEVA_VOLUNTEER'
      ? 'Seva Workspace'
      : 'My Dashboard';

  return (
    <header
      className={`sticky top-0 z-50 bg-abhyuday-bg/95 text-ink backdrop-blur-md transition-[box-shadow,border-color] duration-200 ease-out border-b ${
        scrolled
          ? 'border-abhyuday-rule/80 shadow-[0_8px_24px_-16px_rgba(21,35,79,0.28)]'
          : 'border-transparent shadow-none'
      }`}
    >
      <div className="mx-auto grid min-h-[68px] sm:min-h-[72px] w-full max-w-[1680px] grid-cols-[auto_1fr_auto] items-center gap-2 px-3.5 sm:gap-6 sm:px-8 lg:px-[5vw]">
        <Link
          to="/"
          onClick={() => {
            setMobileOpen(false);
            if (isHome) window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          aria-label="Abhyudaya, home"
        >
          <img
            src="/logo-clean.webp"
            alt="Abhyudaya"
            width={1511}
            height={843}
            className="-ml-1 sm:-ml-2 block h-auto w-[78px] sm:w-[96px]"
          />
        </Link>

        {/* Desktop Centered Navigation */}
        <ul className="hidden justify-center gap-5 text-[0.88rem] font-semibold lg:flex xl:gap-7 xl:text-[0.92rem]">
          {NAV_ITEMS.map((item) => {
            const active = isItemActive(item);
            const cls = `whitespace-nowrap underline decoration-[2.5px] underline-offset-[12px] transition-[text-decoration-color] duration-300 hover:decoration-sun focus:outline-none focus-visible:ring-2 focus-visible:ring-abhyuday-orange/50 focus-visible:rounded ${
              active ? 'decoration-abhyuday-orange' : 'decoration-transparent'
            }`;
            return (
              <li key={item.label}>
                {item.kind === 'route' ? (
                  <Link
                    to={item.to}
                    aria-current={active ? 'page' : undefined}
                    className={cls}
                  >
                    {item.label}
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleHashClick(item.section)}
                    aria-current={active ? 'true' : undefined}
                    className={`${cls} cursor-pointer bg-transparent border-0 p-0 text-inherit font-inherit`}
                  >
                    {item.label}
                  </button>
                )}
              </li>
            );
          })}
        </ul>

        {/* Right Actions — Exact Same Position Across Every Page */}
        <div className="col-start-3 flex items-center gap-1.5 sm:gap-2.5 justify-self-end">
          {user ? (
            <LandingButton onClick={goToWorkspace} size="sm" variant="solid">
              {userLabel}
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="ml-2 size-4"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </LandingButton>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="hidden cursor-pointer rounded-full px-4 py-2 text-[0.88rem] font-semibold text-ink transition hover:text-abhyuday-orange sm:inline-flex"
              >
                Login
              </button>
              <LandingButton onClick={() => onOpenAuth('register')} size="sm" variant="solid">
                Register
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="ml-2 size-4"
                >
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </LandingButton>
            </>
          )}

          {/* Mobile Drawer Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex lg:hidden items-center justify-center rounded-full p-2 text-ink transition hover:bg-ink/5"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-abhyuday-rule bg-abhyuday-bg text-ink px-5 py-4 space-y-2">
          {NAV_ITEMS.map((item) => {
            const active = isItemActive(item);
            const cls = `block w-full text-left rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
              active
                ? 'bg-abhyuday-card text-rust'
                : 'text-ink hover:bg-abhyuday-card/70'
            }`;
            return item.kind === 'route' ? (
              <Link
                key={item.label}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={cls}
              >
                {item.label}
              </Link>
            ) : (
              <button
                key={item.label}
                type="button"
                onClick={() => handleHashClick(item.section)}
                className={cls}
              >
                {item.label}
              </button>
            );
          })}
          {!user && (
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAuth('login');
              }}
              className="sm:hidden block w-full text-left rounded-xl px-3.5 py-2.5 text-sm font-semibold text-rust hover:bg-abhyuday-card/70"
            >
              Already Registered? Login
            </button>
          )}
        </div>
      )}
    </header>
  );
}
