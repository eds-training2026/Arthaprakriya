import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { User, Mail, Shield, CheckCircle2, AlertCircle, RefreshCw, Save } from 'lucide-react';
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
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('user_id', user.id)
          .single();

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
        user_id: user.id,
        full_name: fullName,
        phone,
        city,
        interest,
        updated_at: new Date().toISOString(),
      };

      const { error: upsertError } = await supabase
        .from('profiles')
        .upsert(updates, { onConflict: 'user_id' });

      if (upsertError) throw upsertError;

      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <span className="text-xs font-mono uppercase tracking-wider text-emerald-400">Account Settings</span>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Student Profile</h1>
        <p className="text-slate-400 text-xs">Update your personal consultancy profile information.</p>
      </div>

      <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-8 shadow-xl">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3">
            <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin" />
            <p className="text-xs text-slate-400 font-mono">Loading profile...</p>
          </div>
        ) : (
          <form onSubmit={handleSave} className="flex flex-col gap-6">
            {success && (
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-emerald-400 text-xs flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>Profile updated successfully!</span>
              </div>
            )}

            {error && (
              <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-400 text-xs flex items-center gap-3">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Read-only email & role */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-6 border-b border-slate-800">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-slate-400 font-mono">Email Address (Read-only)</label>
                <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 px-4 py-3 rounded-xl text-xs text-slate-400">
                  <Mail className="w-4 h-4 text-slate-500" />
                  <span>{user?.email}</span>
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-slate-400 font-mono">Account Role (Read-only)</label>
                <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 px-4 py-3 rounded-xl text-xs text-slate-400">
                  <Shield className="w-4 h-4 text-emerald-400" />
                  <span className="capitalize font-mono text-emerald-300">Student</span>
                </div>
              </div>
            </div>

            {/* Editable fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-slate-400 font-mono">Full Name</label>
                <input 
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="John Doe"
                  className="bg-slate-950 border border-slate-700 px-4 py-3 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-slate-400 font-mono">Phone Number</label>
                <input 
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="bg-slate-950 border border-slate-700 px-4 py-3 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-slate-400 font-mono">City / Location</label>
                <input 
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="San Francisco, CA"
                  className="bg-slate-950 border border-slate-700 px-4 py-3 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-slate-400 font-mono">Academic Interest</label>
                <input 
                  type="text"
                  value={interest}
                  onChange={(e) => setInterest(e.target.value)}
                  placeholder="Computer Science, AI, Business"
                  className="bg-slate-950 border border-slate-700 px-4 py-3 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <button 
                type="submit"
                disabled={saving}
                className="px-6 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-emerald-600/20 transition-all flex items-center gap-2 disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving Changes...' : 'Save Profile Changes'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
