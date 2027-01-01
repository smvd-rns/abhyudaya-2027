import { useEffect, useState } from 'react';
import { CheckCircle2, QrCode, ShieldCheck, User as UserIcon } from 'lucide-react';
import type { EntryPass, User } from '../../types';
import { apiFetch } from '../../lib/api';
import { PrimaryButton, SecondaryButton } from '../admin/Buttons';
import { PageHeader } from '../admin/PageHeader';
import { StatusBadge } from '../admin/StatusBadge';

const MAHARASHTRA_DISTRICTS = [
  'Raigad',
  'Thane',
  'Mumbai City',
  'Mumbai Suburban',
  'Palghar',
  'Pune',
  'Nashik',
  'Nagpur',
  'Chhatrapati Sambhajinagar',
  'Kolhapur',
  'Satara',
  'Solapur',
  'Other / Outside Maharashtra',
];

interface SevaProfileSectionProps {
  user: User;
  pass: EntryPass | null;
  onSessionUpdated: (user: User, pass: EntryPass | null) => void;
  onViewPass: () => void;
}

export function SevaProfileSection({
  user,
  pass,
  onSessionUpdated,
  onViewPass,
}: SevaProfileSectionProps) {
  const [fullName, setFullName] = useState(user.fullName);
  const [occupation, setOccupation] = useState<'Student' | 'Working Professional' | 'Other'>(
    'Student'
  );
  const [institution, setInstitution] = useState('');
  const [district, setDistrict] = useState('Raigad');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('Maharashtra');

  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setFullName(pass?.fullName || user.fullName);
    if (
      pass?.occupation === 'Student' ||
      pass?.occupation === 'Working Professional' ||
      pass?.occupation === 'Other'
    ) {
      setOccupation(pass.occupation);
    }
    setInstitution(pass?.institution || '');
    setDistrict(pass?.district || 'Raigad');
    setCity(pass?.city || '');
    setStateName(pass?.state || 'Maharashtra');
  }, [user.fullName, pass]);

  const roleDisplay = user.role === 'ADMIN' ? 'Administrator' : 'Seva Volunteer';
  const volunteerIds = [user.referralCode, pass?.registrationId].filter(Boolean).join(' • ');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedMsg(null);
    setError(null);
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
      onSessionUpdated(res.user, res.pass);
      setSavedMsg('Profile updated successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Profile"
        subtitle="Your volunteer identity, contact information, and account details."
        actions={
          pass ? (
            <SecondaryButton
              onClick={onViewPass}
              icon={<QrCode className="w-4 h-4 text-saffron-600" />}
            >
              My QR Pass
            </SecondaryButton>
          ) : undefined
        }
      />

      {/* Account Summary Card */}
      <section className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-14 h-14 rounded-2xl bg-abhyudaya-ribbon text-white flex items-center justify-center text-xl font-black shrink-0 shadow">
              {user.fullName.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 space-y-0.5">
              <h2 className="text-lg sm:text-xl font-extrabold text-navy-900 truncate">
                {user.fullName}
              </h2>
              <p className="text-xs font-bold text-saffron-600 font-mono">
                {volunteerIds || 'Volunteer ID Pending'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <StatusBadge label={roleDisplay} tone="info" />
            <StatusBadge
              label={`Status: ${user.approvalStatus}`}
              tone={user.approvalStatus === 'APPROVED' ? 'success' : 'warning'}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-4 border-t border-slate-100 text-xs">
          <div className="rounded-2xl bg-cream-50 border border-cream-100 p-3.5">
            <div className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">
              Email Address
            </div>
            <div className="font-bold text-navy-900 mt-1 break-all">{user.email}</div>
          </div>
          <div className="rounded-2xl bg-cream-50 border border-cream-100 p-3.5">
            <div className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">
              Mobile Number
            </div>
            <div className="font-bold text-navy-900 mt-1">{user.mobile || '—'}</div>
          </div>
          <div className="rounded-2xl bg-cream-50 border border-cream-100 p-3.5">
            <div className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">
              Volunteer / Invite Code
            </div>
            <div className="font-bold text-royal-600 font-mono mt-1">
              {user.referralCode || '—'}
            </div>
          </div>
        </div>
      </section>

      {/* Editable Personal Information (only when participant record exists, as required by /pass/profile) */}
      {pass ? (
        <section className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <UserIcon className="w-4 h-4 text-saffron-500" />
            <h2 className="text-base font-extrabold text-navy-900">Edit Personal Details</h2>
          </div>

          <form onSubmit={handleSave} className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-saffron-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
              {(['Student', 'Working Professional', 'Other'] as const).map((occ) => (
                <button
                  key={occ}
                  type="button"
                  onClick={() => setOccupation(occ)}
                  className={`min-h-[42px] py-2 px-3 rounded-xl font-bold border-2 transition ${
                    occupation === occ
                      ? 'border-saffron-500 bg-orange-50 text-saffron-600'
                      : 'border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  {occ}
                </button>
              ))}
            </div>

            {occupation !== 'Other' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {occupation === 'Student' ? 'College / University' : 'Company / Organisation'} *
                </label>
                <input
                  type="text"
                  required
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-saffron-500 focus:outline-none"
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">District *</label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:border-saffron-500 focus:outline-none"
                >
                  {MAHARASHTRA_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">City / Node *</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-saffron-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">State *</label>
              <input
                type="text"
                required
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-saffron-500 focus:outline-none"
              />
            </div>

            {error && (
              <div className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
                {error}
              </div>
            )}
            {savedMsg && (
              <div className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{savedMsg}</span>
              </div>
            )}

            <div className="pt-1">
              <PrimaryButton type="submit" loading={saving}>
                {saving ? 'Saving...' : 'Save Profile Changes'}
              </PrimaryButton>
            </div>
          </form>
        </section>
      ) : (
        <div className="rounded-2xl bg-white border border-slate-200 p-4 flex items-start gap-3 text-xs text-slate-600 shadow-sm">
          <ShieldCheck className="w-4 h-4 text-royal-600 shrink-0 mt-0.5" />
          <span>
            Account identity is managed centrally. Email, mobile, and role assignments are read-only here.
          </span>
        </div>
      )}
    </div>
  );
}
