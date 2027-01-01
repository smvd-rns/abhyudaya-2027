import { useEffect, useState } from 'react';
import { CheckCircle2, Eye, EyeOff, KeyRound, LogOut, QrCode, Sparkles, User as UserIcon } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import { getSankalpBySlug } from '../data/sankalps';
import {
  INDIAN_STATES,
  INDIAN_UNION_TERRITORIES,
  getDistrictsForState,
} from '../data/indiaLocations';
import { ParticipantShell } from '../components/participant/ParticipantShell';
import { DashboardGitaCard } from '../components/bhagavad-gita/DashboardGitaCard';
import { SearchableSelect } from '../components/SearchableSelect';
import type { EntryPass, User } from '../types';

const STATE_UT_GROUPS = [
  { label: 'States (28)', options: INDIAN_STATES },
  { label: 'Union Territories (8)', options: INDIAN_UNION_TERRITORIES },
] as const;

export function ProfilePage() {
  const navigate = useNavigate();
  const { user, pass, loading, setSession, logout } = useAuth();

  const [fullName, setFullName] = useState('');
  const [occupation, setOccupation] = useState<'Student' | 'Working Professional' | 'Other'>(
    'Student'
  );
  const [institution, setInstitution] = useState('');
  const [stateName, setStateName] = useState('');
  const [district, setDistrict] = useState('');
  const [city, setCity] = useState('');

  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [pwSaving, setPwSaving] = useState(false);
  const [pwSuccess, setPwSuccess] = useState<string | null>(null);
  const [pwError, setPwError] = useState<string | null>(null);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwSuccess(null);
    setPwError(null);
    if (newPassword.length < 6) {
      setPwError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPwError('New passwords do not match.');
      return;
    }
    setPwSaving(true);
    try {
      await apiFetch<{ message: string }>('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setPwSuccess('Password updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (err) {
      setPwError(err instanceof Error ? err.message : 'Unable to change password.');
    } finally {
      setPwSaving(false);
    }
  };

  useEffect(() => {
    if (!loading && !user) {
      navigate('/');
    } else if (!loading && user && user.role === 'ADMIN') {
      navigate('/admin');
    } else if (!loading && user && user.role === 'SEVA_VOLUNTEER') {
      navigate('/seva');
    }
  }, [loading, user, navigate]);

  useEffect(() => {
    if (!pass) return;
    setFullName(pass.fullName || '');
    if (
      pass.occupation === 'Student' ||
      pass.occupation === 'Working Professional' ||
      pass.occupation === 'Other'
    ) {
      setOccupation(pass.occupation);
    }
    setInstitution(pass.institution || '');
    setStateName(pass.state || 'Maharashtra');
    setDistrict(pass.district || '');
    setCity(pass.city || '');
  }, [pass]);

  if (loading || !user || !pass) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream-50 font-bold text-navy-900">
        Loading profile...
      </div>
    );
  }

  const activeSankalp = pass.selectedSankalpId
    ? getSankalpBySlug(pass.selectedSankalpId)
    : undefined;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedMsg(null);
    setError(null);
    if (!stateName) {
      setError('Please select your State / Union Territory.');
      return;
    }
    if (!district) {
      setError('Please select your District.');
      return;
    }
    setSaving(true);
    try {
      const res = await apiFetch<{ user: User; pass: EntryPass | null }>('/pass/profile', {
        method: 'PATCH',
        body: JSON.stringify({
          fullName,
          occupation,
          institution,
          district,
          city,
          state: stateName,
        }),
      });
      setSession(res.user, res.pass);
      setSavedMsg('Profile updated successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ParticipantShell>
      <div className="max-w-2xl mx-auto space-y-5 animate-fade-up">
        {/* Account Header Card */}
        <section className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-14 h-14 rounded-2xl bg-abhyudaya-ribbon text-white flex items-center justify-center text-xl font-black shrink-0 shadow">
              {user.fullName.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-extrabold text-navy-900 truncate">
                {user.fullName}
              </h1>
              <p className="text-xs font-bold text-saffron-600">{pass.registrationId}</p>
              <p className="text-xs text-slate-500 truncate">
                {user.email} • {user.mobile || '—'}
              </p>
            </div>
          </div>

          <Link
            to="/pass"
            className="px-3.5 py-2.5 rounded-xl bg-navy-900 text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0"
          >
            <QrCode className="w-4 h-4 text-amber-300" />
            <span className="hidden sm:inline">My Pass</span>
          </Link>
        </section>

        {/* Active Sankalp Quick Summary */}
        <section className="rounded-2xl bg-parchment border border-amber-200 p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-saffron-600 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                Active Sankalp
              </div>
              <div className="text-sm font-extrabold text-navy-900">
                {activeSankalp
                  ? `${activeSankalp.number}. ${activeSankalp.englishTitle}`
                  : 'No Sankalp selected yet'}
              </div>
            </div>
          </div>
          <Link
            to={activeSankalp ? `/sankalps/${activeSankalp.slug}` : '/sankalps'}
            className="text-xs font-extrabold text-royal-600 hover:underline shrink-0"
          >
            {activeSankalp ? 'View' : 'Choose →'}
          </Link>
        </section>

        {/* Personal Bhagavad Gita Journey Progress */}
        <DashboardGitaCard compact />

        {/* Edit Profile Form */}
        <section className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-7 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <UserIcon className="w-4 h-4 text-saffron-500" />
            <h2 className="text-base font-extrabold text-navy-900">Personal Information</h2>
          </div>

          <form onSubmit={handleSave} className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-saffron-500 focus:outline-none text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5">
                <span className="text-slate-400 block">Email (Verified)</span>
                <span className="font-bold text-navy-900 break-all">{user.email}</span>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5">
                <span className="text-slate-400 block">Mobile Number</span>
                <span className="font-bold text-navy-900">{user.mobile || '—'}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Occupation</label>
              <div className="grid grid-cols-3 gap-1.5">
                {(['Student', 'Working Professional', 'Other'] as const).map((occ) => (
                  <button
                    key={occ}
                    type="button"
                    onClick={() => setOccupation(occ)}
                    className={`py-2 px-1 rounded-lg text-xs font-bold border transition ${
                      occupation === occ
                        ? 'bg-navy-900 text-white border-navy-900'
                        : 'bg-white text-slate-600 border-slate-300'
                    }`}
                  >
                    {occ === 'Working Professional' ? 'Working' : occ}
                  </button>
                ))}
              </div>
            </div>

            {(occupation === 'Student' || occupation === 'Working Professional') && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {occupation === 'Student' ? 'College Name' : 'Company Name'}
                </label>
                <input
                  type="text"
                  required
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-saffron-500 focus:outline-none text-sm"
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  State / Union Territory
                </label>
                <SearchableSelect
                  value={stateName}
                  onChange={(nextState) => {
                    setStateName(nextState);
                    setDistrict('');
                  }}
                  groups={STATE_UT_GROUPS}
                  placeholder="Select State / Union Territory"
                  searchPlaceholder="Search state or UT..."
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">District</label>
                <SearchableSelect
                  value={district}
                  onChange={setDistrict}
                  options={stateName ? getDistrictsForState(stateName) : []}
                  disabled={!stateName}
                  placeholder="Select District"
                  searchPlaceholder="Search district..."
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                City / Locality
              </label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-saffron-500 focus:outline-none text-sm"
              />
            </div>

            {savedMsg && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-bold text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                {savedMsg}
              </div>
            )}
            {error && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-bold text-red-600">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="w-full py-3.5 rounded-xl font-extrabold text-sm text-white bg-abhyudaya-cta shadow disabled:opacity-50"
            >
              {saving ? 'Saving Changes...' : 'Save Profile Changes'}
            </button>
          </form>
        </section>

        {/* Change Password */}
        <section className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold text-navy-900 flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-saffron-500" />
              Change Password
            </h2>
            <button
              type="button"
              onClick={() => setShowPasswords((v) => !v)}
              className="text-xs font-bold text-abhyuday-soft hover:text-ink inline-flex items-center gap-1"
            >
              {showPasswords ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {showPasswords ? 'Hide' : 'Show'}
            </button>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Current Password
              </label>
              <input
                type={showPasswords ? 'text' : 'password'}
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter your current password"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-saffron-500 focus:outline-none text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  New Password
                </label>
                <input
                  type={showPasswords ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-saffron-500 focus:outline-none text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Confirm New Password
                </label>
                <input
                  type={showPasswords ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-saffron-500 focus:outline-none text-sm"
                />
              </div>
            </div>

            {pwSuccess && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-bold text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                {pwSuccess}
              </div>
            )}
            {pwError && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-bold text-red-600">
                {pwError}
              </div>
            )}

            <button
              type="submit"
              disabled={pwSaving}
              className="w-full py-3 rounded-full font-bold text-sm text-white bg-ink hover:bg-[#0d1633] shadow-sm transition disabled:opacity-50"
            >
              {pwSaving ? 'Updating Password...' : 'Update Password'}
            </button>
          </form>
        </section>

        {/* Logout */}
        <button
          type="button"
          onClick={async () => {
            await logout();
            navigate('/');
          }}
          className="w-full py-3.5 rounded-2xl border border-red-200 bg-white text-red-600 font-extrabold text-sm hover:bg-red-50 transition inline-flex items-center justify-center gap-2"
        >
          <LogOut className="w-4 h-4" />
          Sign Out of Abhyudaya
        </button>
      </div>
    </ParticipantShell>
  );
}
