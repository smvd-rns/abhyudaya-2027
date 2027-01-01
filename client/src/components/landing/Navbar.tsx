import { Navbar } from '../Navbar';
import type { AuthModalMode } from '../AuthModal';

export default function LandingNavbar({
  onRegisterClick,
  onLoginClick,
}: {
  onRegisterClick: () => void;
  onLoginClick: () => void;
  isLoggedIn?: boolean;
  userLabel?: string;
  onDashboardClick?: () => void;
}) {
  const handleOpenAuth = (mode: AuthModalMode) => {
    if (mode === 'login') onLoginClick();
    else onRegisterClick();
  };
  return <Navbar onOpenAuth={handleOpenAuth} />;
}
