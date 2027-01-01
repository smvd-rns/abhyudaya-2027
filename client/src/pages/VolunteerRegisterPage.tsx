import { useState } from 'react';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo';
import { RegistrationFlowForm } from '../components/RegistrationFlowForm';
import { AuthModal } from '../components/AuthModal';
import type { User } from '../types';

export function VolunteerRegisterPage() {
  const navigate = useNavigate();
  const [loginOpen, setLoginOpen] = useState(false);

  const handleSuccess = (user: User) => {
    if (user.role === 'ADMIN') navigate('/admin');
    else if (user.role === 'SEVA_VOLUNTEER') navigate('/seva');
    else navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-abhyuday-bg text-ink flex flex-col">
      <header className="px-4 sm:px-6 py-4 flex items-center justify-between max-w-5xl mx-auto w-full">
        <button type="button" onClick={() => navigate('/')} className="cursor-pointer">
          <BrandLogo size="sm" />
        </button>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-abhyuday-soft hover:text-ink transition"
        >
          <ArrowLeft className="w-4 h-4" /> Public Home
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 pb-12">
        <div className="w-full max-w-lg rounded-3xl bg-white shadow-xl border border-abhyuday-rule overflow-hidden">
          <div className="bg-abhyuday-card border-b border-abhyuday-rule px-6 py-5 text-ink">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sun/30 text-[11px] font-bold uppercase tracking-wider mb-2 text-ink">
              <ShieldCheck className="w-3.5 h-3.5 text-rust" />
              Seva Team Onboarding
            </div>
            <h1 className="font-head text-xl font-extrabold">Seva Volunteer Registration</h1>
            <p className="text-xs text-abhyuday-soft mt-0.5 font-medium">
              Abhyudaya 2027 • ISKCON Navi Mumbai / IIYC
            </p>
          </div>

          <div className="p-6">
            <RegistrationFlowForm role="SEVA_VOLUNTEER" onSuccess={handleSuccess} />

            <div className="mt-5 pt-4 border-t border-abhyuday-rule/60 text-center text-xs text-abhyuday-soft">
              Already registered as a Seva Volunteer?{' '}
              <button
                type="button"
                onClick={() => setLoginOpen(true)}
                className="font-bold text-rust hover:underline"
              >
                Login here
              </button>
            </div>
          </div>
        </div>
      </main>

      <AuthModal
        open={loginOpen}
        initialMode="login"
        onClose={() => setLoginOpen(false)}
      />
    </div>
  );
}
