import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Mail, Shield, CheckCircle2, AlertCircle, RefreshCw, Save } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';

export const DashboardProfile: React.FC = () => {
  const { user } = useAuth();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [interest, setInterest] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchProfile() {
      if (!user) return;
      try {
        setLoading(true);
        const { data } = await supabase
          .from('profiles')
          .select('id, full_name, email, phone, city, interest')
          .eq('id', user.id)
          .maybeSingle();

        if (data) {
          setFullName(data.full_name || user.user_metadata?.full_name || '');
          setPhone(data.phone || '');
          setCity(data.city || '');
          setInterest(data.interest || '');
        } else {
          setFullName(user.user_metadata?.full_name || '');
        }
      } catch (err: any) {
        console.warn('Profile fetch warning:', err.message);
        setFullName(user?.user_metadata?.full_name || '');
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      setSaving(true);
      setError(null);
      setSuccess(false);

      const updates = {
        full_name: fullName.trim(),
        email: user.email || null,
        phone: phone.trim() || null,
        city: city.trim() || null,
        interest: interest.trim() || null,
      };

      const { data: updatedRow, error: updateError } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', user.id)
        .select('id')
        .maybeSingle();

      if (updateError) throw updateError;

      if (!updatedRow) {
        const { error: insertError } = await supabase
          .from('profiles')
          .insert({ id: user.id, ...updates });
        if (insertError) throw insertError;
      }

      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl flex flex-col gap-8">
      <div className="border-b border-[#E5E7EB] pb-6 flex flex-col gap-2">
        <span className="eyebrow text-xs uppercase tracking-[0.12em]">Account Settings</span>
        <h1 className="text-3xl font-bold text-[#000000] tracking-tight">Profile</h1>
        <p className="text-[#4B5563] text-sm">Update your personal profile information.</p>
      </div>

      <div className="bg-[#FFFFFF] border border-[#E5E7EB] p-6 sm:p-8">
        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center gap-3">
            <RefreshCw className="w-6 h-6 text-[#000000] animate-spin" aria-hidden="true" />
            <p className="text-xs text-[#4B5563]">Loading profile...</p>
          </div>
        ) : (
          <form onSubmit={handleSave} className="flex flex-col gap-6">
            {success && (
              <div
                role="status"
                className="p-4 bg-[#F5F5F5] border border-[#000000] text-[#000000] text-xs font-medium flex items-center gap-3"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Profile updated successfully!</span>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="p-4 bg-[#FEF2F2] border border-[#DC2626] text-[#DC2626] text-xs font-medium flex items-center gap-3"
              >
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            {/* Read-only email & role */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-6 border-b border-[#E5E7EB]">
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#4B5563]">
                  Email Address (Read-only)
                </span>
                <div className="min-h-[44px] flex items-center gap-2.5 bg-[#F5F5F5] border border-[#E5E7EB] px-4 py-2.5 text-sm text-[#4B5563]">
                  <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{user?.email}</span>
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#4B5563]">
                  Account Role (Read-only)
                </span>
                <div className="min-h-[44px] flex items-center gap-2.5 bg-[#F5F5F5] border border-[#E5E7EB] px-4 py-2.5 text-sm text-[#000000] font-medium">
                  <Shield className="w-4 h-4 text-[#DC2626] shrink-0" aria-hidden="true" />
                  <span>User</span>
                </div>
              </div>
            </div>

            {/* Editable fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="profile-fullname" className="text-xs font-semibold uppercase tracking-[0.08em] text-[#000000]">
                  Full Name *
                </label>
                <input
                  id="profile-fullname"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="John Doe"
                  className="min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] px-4 py-2.5 text-sm text-[#000000] placeholder:text-[#6B7280] focus:outline-none focus:border-[#000000]"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="profile-phone" className="text-xs font-semibold uppercase tracking-[0.08em] text-[#000000]">
                  Phone Number *
                </label>
                <input
                  id="profile-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] px-4 py-2.5 text-sm text-[#000000] placeholder:text-[#6B7280] focus:outline-none focus:border-[#000000]"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="profile-city" className="text-xs font-semibold uppercase tracking-[0.08em] text-[#000000]">
                  City / Location *
                </label>
                <input
                  id="profile-city"
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Bengaluru"
                  className="min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] px-4 py-2.5 text-sm text-[#000000] placeholder:text-[#6B7280] focus:outline-none focus:border-[#000000]"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="profile-interest" className="text-xs font-semibold uppercase tracking-[0.08em] text-[#000000]">
                  Academic Interest *
                </label>
                <input
                  id="profile-interest"
                  type="text"
                  required
                  value={interest}
                  onChange={(e) => setInterest(e.target.value)}
                  placeholder="Computer Science, AI, Business"
                  className="min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] px-4 py-2.5 text-sm text-[#000000] placeholder:text-[#6B7280] focus:outline-none focus:border-[#000000]"
                />
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-[#E5E7EB]">
              <button
                type="submit"
                disabled={saving}
                className="button min-h-[44px] w-full sm:w-auto text-xs flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Save className="w-4 h-4" aria-hidden="true" />
                <span>{saving ? 'Saving Changes...' : 'Save Profile Changes'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
