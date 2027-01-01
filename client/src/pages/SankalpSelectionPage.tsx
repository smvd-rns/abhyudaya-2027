import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { SANKALPS } from '../data/sankalps';
import { ParticipantShell } from '../components/participant/ParticipantShell';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { AuthModal, type AuthModalMode } from '../components/AuthModal';
import { SankalpCard } from '../components/sankalp/SankalpCard';

export function SankalpSelectionPage() {
  const { user, pass } = useAuth();
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthModalMode>('register');

  const openAuth = (mode: AuthModalMode) => {
    setAuthMode(mode);
    setAuthOpen(true);
  };

  const content = (
    <div className="space-y-6 animate-fade-up">
      <div className="space-y-1.5">
        <p className="text-xs font-extrabold uppercase tracking-widest text-saffron-600">
          Nine Sankalps • One Purpose
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900">
          Which Sankalp Will You Take?
        </h1>
        <p className="text-sm text-slate-600">
          Choose one meaningful commitment to begin your journey. Tap any Sankalp to explore its story and Bhagavad Gita wisdom.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {SANKALPS.map((sankalp) => {
          const isMine = pass?.selectedSankalpId === sankalp.id;
          return (
            <div key={sankalp.id} className="relative flex flex-col">
              {isMine && (
                <div className="absolute top-4 right-4 z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[10px] font-extrabold shadow">
                  <CheckCircle2 className="w-3 h-3" />
                  Active
                </div>
              )}
              <SankalpCard sankalp={sankalp} />
            </div>
          );
        })}
      </div>
    </div>
  );

  if (user && user.role === 'DEVOTEE') {
    return <ParticipantShell>{content}</ParticipantShell>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-cream-50 text-navy-900">
      <Navbar onOpenAuth={openAuth} />
      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-10 w-full">{content}</main>
      <Footer onOpenAuth={openAuth} />
      <AuthModal open={authOpen} initialMode={authMode} onClose={() => setAuthOpen(false)} />
    </div>
  );
}
