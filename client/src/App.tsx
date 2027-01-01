import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { GitaProgressProvider } from './context/GitaProgressContext';
import { captureInviteFromUrl } from './lib/invite';
import { VisitorTracker } from './components/VisitorTracker';
import { HomePage } from './pages/HomePage';
import { PassPage } from './pages/PassPage';
import { SankalpDetailPage } from './pages/SankalpDetailPage';
import { SankalpSelectionPage } from './pages/SankalpSelectionPage';
import { DashboardPage } from './pages/DashboardPage';
import { MyImpactPage } from './pages/MyImpactPage';
import { ProfilePage } from './pages/ProfilePage';

// Lazy-load Seva & Admin routes so 1,00,000 public visitors never download scanner/admin code
const VolunteerRegisterPage = lazy(() =>
  import('./pages/VolunteerRegisterPage').then((m) => ({ default: m.VolunteerRegisterPage }))
);
const SevaWorkspace = lazy(() =>
  import('./pages/SevaWorkspace').then((m) => ({ default: m.SevaWorkspace }))
);
const AdminConsole = lazy(() =>
  import('./pages/AdminConsole').then((m) => ({ default: m.AdminConsole }))
);
const MatchlessGiftsPage = lazy(() =>
  import('./pages/MatchlessGiftsPage').then((m) => ({ default: m.MatchlessGiftsPage }))
);
const MatchlessGiftsCoursePage = lazy(() =>
  import('./pages/MatchlessGiftsCoursePage').then((m) => ({
    default: m.MatchlessGiftsCoursePage,
  }))
);
const BhagavadGitaLandingPage = lazy(() =>
  import('./pages/BhagavadGitaLandingPage').then((m) => ({
    default: m.BhagavadGitaLandingPage,
  }))
);
const BhagavadGitaChapterPage = lazy(() =>
  import('./pages/BhagavadGitaChapterPage').then((m) => ({
    default: m.BhagavadGitaChapterPage,
  }))
);

function Loader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-cream-50 font-bold text-navy-900">
      Loading...
    </div>
  );
}

function ReferralCaptureEffect() {
  const location = useLocation();
  useEffect(() => {
    captureInviteFromUrl();
  }, [location.search]);
  return null;
}

export function App() {
  return (
    <AuthProvider>
      <GitaProgressProvider>
        <BrowserRouter>
          <ReferralCaptureEffect />
          <VisitorTracker />
          <Suspense fallback={<Loader />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/register" element={<HomePage defaultOpenRegister />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/impact" element={<MyImpactPage />} />
              <Route path="/sankalps" element={<SankalpSelectionPage />} />
              <Route path="/sankalps/:slug" element={<SankalpDetailPage />} />
              <Route path="/matchless-gifts" element={<MatchlessGiftsPage />} />
              <Route path="/matchless-gifts/:courseSlug" element={<MatchlessGiftsCoursePage />} />
              <Route
                path="/matchless-gifts/:courseSlug/*"
                element={<Navigate to="/matchless-gifts" replace />}
              />
              <Route path="/bhagavad-gita" element={<BhagavadGitaLandingPage />} />
              <Route
                path="/bhagavad-gita/chapter/:chapterNumber"
                element={<BhagavadGitaChapterPage />}
              />
              <Route path="/pass" element={<PassPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/volunteer-register" element={<VolunteerRegisterPage />} />
              <Route path="/register-sevak" element={<VolunteerRegisterPage />} />
              <Route path="/seva" element={<SevaWorkspace />} />
              <Route path="/admin" element={<AdminConsole />} />
              <Route path="/admin/insights" element={<AdminConsole initialTab="INSIGHTS" />} />
              <Route path="/admin/ambassadors" element={<AdminConsole initialTab="AMBASSADORS" />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </GitaProgressProvider>
    </AuthProvider>
  );
}
export default App;
