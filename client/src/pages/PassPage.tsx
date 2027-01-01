import { ArrowLeft, LogOut, WifiOff } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo';
import { DigitalPassCard } from '../components/DigitalPassCard';
import { ParticipantShell } from '../components/participant/ParticipantShell';
import { useAuth } from '../context/AuthContext';

export function PassPage() {
  const navigate = useNavigate();
  const { user, pass, loading, logout } = useAuth();

  if (loading && !pass) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream-50 text-navy-900 font-bold">
        Loading your entry pass...
      </div>
    );
  }

  if (!pass) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-cream-50 p-6 text-center space-y-4">
        <BrandLogo size="md" />
        <h1 className="text-xl font-extrabold text-navy-900">No Active Entry Pass Found</h1>
        <p className="text-sm text-slate-600 max-w-sm">
          Please register or log in with your registered email to view and download your QR Entry Pass.
        </p>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="px-6 py-3 rounded-xl font-bold text-white bg-abhyudaya-cta shadow"
        >
          Go to Home Page
        </button>
      </div>
    );
  }

  // Logged-in participant views QR pass inside ParticipantShell with mobile bottom nav
  if (user && user.role === 'DEVOTEE') {
    return (
      <ParticipantShell>
        <div className="max-w-xl mx-auto space-y-4 animate-fade-up">
          <div className="no-print text-center space-y-1">
            <h1 className="text-xl sm:text-2xl font-extrabold text-navy-900">
              My Abhyudaya Event Pass
            </h1>
            <p className="text-xs text-slate-500">
              Download PNG or keep ready for instant entry at CIDCO Ground
            </p>
          </div>
          <DigitalPassCard pass={pass} />
        </div>
      </ParticipantShell>
    );
  }

  // Offline cached fallback / non-participant pass view
  return (
    <div className="min-h-screen bg-cream-50 pb-12">
      <header className="no-print bg-navy-950 text-white px-4 py-3 border-b border-white/10">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-200 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" /> Home
          </button>
          <span className="text-xs font-bold text-amber-300">
            {user ? `Signed in as ${user.fullName}` : 'Offline Saved Pass'}
          </span>
          {user && (
            <button
              type="button"
              onClick={async () => {
                await logout();
                navigate('/');
              }}
              className="inline-flex items-center gap-1 text-xs font-bold text-slate-300 hover:text-white"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          )}
        </div>
      </header>

      <main className="max-w-xl mx-auto px-4 pt-6 space-y-4">
        {!user && (
          <div className="no-print rounded-xl bg-amber-50 border border-amber-300 px-4 py-2.5 text-xs text-amber-900 flex items-center gap-2">
            <WifiOff className="w-4 h-4 shrink-0" />
            <span>Showing offline cached pass. Save PNG to your gallery for instant entry!</span>
          </div>
        )}

        <DigitalPassCard pass={pass} />
      </main>
    </div>
  );
}
