import { useState } from 'react';
import { X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import type { AuthModalMode } from './AuthModal';
import Container from './landing/Container';

interface FooterProps {
  onOpenAuth?: (mode: AuthModalMode) => void;
}

const h = 'mb-3.5 font-old text-[0.95rem] font-extrabold text-ink';
const ul = 'grid gap-2.5 text-[0.95rem] text-abhyuday-soft';

export function Footer({ onOpenAuth }: FooterProps = {}) {
  const navigate = useNavigate();
  const location = useLocation();
  const [policyModal, setPolicyModal] = useState<'PRIVACY' | 'TERMS' | null>(null);

  const jumpTo = (section: string) => {
    if (location.pathname !== '/') {
      navigate(`/#${section}`);
      return;
    }
    document.getElementById(section)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <footer id="contact" className="mt-6 bg-abhyuday-card py-16 text-ink">
        <Container className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div>
            <Link to="/" aria-label="Abhyudaya home">
              <img
                src="/logo-clean.webp"
                alt="Abhyudaya"
                width={1511}
                height={843}
                className="-ml-1.5 h-auto w-[120px]"
              />
            </Link>
            <p className="mt-3 max-w-[34ch] text-abhyuday-soft">
              Naye Kal Ka Yuva Sankalp. Presented by ISKCON Navi Mumbai and IIYC.
            </p>
            <div className="mt-4 flex flex-wrap gap-3 text-xs font-semibold text-abhyuday-soft">
              <button
                type="button"
                onClick={() => setPolicyModal('PRIVACY')}
                className="hover:text-ink underline underline-offset-2"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => setPolicyModal('TERMS')}
                className="hover:text-ink underline underline-offset-2"
              >
                Terms &amp; Conditions
              </button>
            </div>
          </div>

          <div>
            <h3 className={h}>Essential links</h3>
            <ul className={ul}>
              <li>
                <button type="button" onClick={() => jumpTo('about')} className="hover:text-ink hover:underline text-left">
                  About
                </button>
              </li>
              <li>
                <button type="button" onClick={() => jumpTo('nine-sankalps')} className="hover:text-ink hover:underline text-left">
                  Nine Sankalps
                </button>
              </li>
              <li>
                <Link to="/sankalps/nasha-mukti" className="hover:text-ink hover:underline">
                  Nasha Mukti Sankalp
                </Link>
              </li>
              <li>
                <Link to="/bhagavad-gita" className="hover:text-ink hover:underline">
                  Bhagavad Gita
                </Link>
              </li>
              <li>
                <Link to="/matchless-gifts" className="hover:text-ink hover:underline">
                  Matchless Gifts
                </Link>
              </li>
              <li>
                <Link to="/volunteer" className="hover:text-ink hover:underline">
                  Seva Volunteer
                </Link>
              </li>
              {onOpenAuth && (
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('login')}
                    className="hover:text-ink hover:underline text-left"
                  >
                    Login / View My Pass
                  </button>
                </li>
              )}
            </ul>
          </div>

          <div>
            <h3 className={h}>The event</h3>
            <ul className={ul}>
              <li>Saturday, 6 February 2027</li>
              <li>3 PM onwards</li>
              <li>
                <a
                  href="https://maps.google.com/?q=CIDCO+Ground+Kharghar+Navi+Mumbai"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-ink hover:underline"
                >
                  CIDCO Ground, Kharghar
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className={h}>Presented by</h3>
            <ul className="flex flex-wrap items-center gap-x-4 gap-y-3">
              {[
                { name: 'ISKCON Navi Mumbai', src: '/presentdBy/iskcon-navi-mumbai.png', w: 1178, h: 1118 },
                { name: 'IIYC', src: '/presentdBy/iskcon-iiyc.png', w: 1173, h: 1153 },
                { name: 'ISKCON 60th Anniversary', src: '/presentdBy/iskcon-60.png', w: 912, h: 989 },
              ].map((p) => (
                <li key={p.name} className="flex">
                  <img
                    src={p.src}
                    alt={p.name}
                    width={p.w}
                    height={p.h}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className="h-12 w-auto select-none object-contain"
                  />
                </li>
              ))}
            </ul>
          </div>
        </Container>
        <div className="mt-10 border-t border-ink/10 pt-5 text-center text-xs font-medium text-abhyuday-soft">
          © 2027 Abhyudaya • ISKCON Navi Mumbai / IIYC • Free Entry Youth Transformation Movement
        </div>
      </footer>

      {policyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4 backdrop-blur-sm">
          <div className="max-w-lg w-full rounded-2xl bg-abhyuday-paper border border-abhyuday-rule shadow-2xl overflow-hidden">
            <div className="bg-ink text-white px-5 py-4 flex items-center justify-between">
              <h3 className="font-extrabold text-sm">
                {policyModal === 'PRIVACY' ? 'Privacy Policy' : 'Terms & Conditions'}
              </h3>
              <button type="button" onClick={() => setPolicyModal(null)} aria-label="Close">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 text-xs sm:text-sm text-abhyuday-soft space-y-3 leading-relaxed">
              {policyModal === 'PRIVACY' ? (
                <>
                  <p>
                    Abhyudaya 2027 (ISKCON Navi Mumbai / IIYC) collects only essential registration details needed to issue your entry pass, verify attendance at CIDCO Ground, and communicate important event updates.
                  </p>
                  <p>
                    We do not collect Aadhaar numbers or government identity documents. Your QR pass carries only an opaque verification token, never your personal phone or email.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    Entry to Abhyudaya 2027 on Saturday, 6 February 2027 (3:00 PM onwards at CIDCO Ground, Kharghar) is free with a valid digital QR pass.
                  </p>
                  <p>
                    Each pass is valid for single entry per participant. Please carry your downloaded QR pass on your phone for smooth gate check-in, prasadam, and kit collection.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
