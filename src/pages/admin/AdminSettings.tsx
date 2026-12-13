import React, { useEffect, useState } from 'react';
import { Settings, CheckCircle2, Globe, PhoneCall, BarChart3, AlertCircle } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { DEFAULT_SITE_SETTINGS, SiteSettingsMap, useSiteSettings } from '../../hooks/useSiteSettings';

export const AdminSettings: React.FC = () => {
  const { settings: loadedSettings } = useSiteSettings();
  const [form, setForm] = useState<SiteSettingsMap>(loadedSettings || DEFAULT_SITE_SETTINGS);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setForm(loadedSettings);
  }, [loadedSettings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const entries = Object.entries(form).map(([key, value]) => ({
        key,
        value: String(value ?? ''),
        updated_at: new Date().toISOString(),
      }));

      const { error: upsertErr } = await supabase
        .from('site_settings')
        .upsert(entries, { onConflict: 'key' });

      if (upsertErr) throw upsertErr;

      try {
        localStorage.setItem('arthaprakriya_site_settings_v2', JSON.stringify(form));
      } catch {
        // ignore storage errors
      }
      window.dispatchEvent(new CustomEvent('site-settings-updated'));
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      setError(err?.message || 'Failed to save settings to Supabase site_settings table.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl flex flex-col gap-8">
      <div className="border-b border-[#E5E7EB] pb-6">
        <span className="eyebrow text-xs uppercase tracking-[0.12em]">Configuration</span>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#000000] tracking-tight mt-1">Website Settings</h1>
        <p className="text-sm text-[#4B5563] mt-1">
          Edit home page counters and contact details stored in <code className="text-black font-semibold">site_settings</code>.
        </p>
      </div>

      {saved && (
        <div
          role="status"
          className="p-4 bg-[#F5F5F5] border border-[#000000] text-[#000000] text-xs font-medium flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Site settings updated successfully.</span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="p-4 bg-[#FEF2F2] border border-[#DC2626] text-[#DC2626] text-xs font-medium flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="bg-[#FFFFFF] border border-[#E5E7EB] p-5 sm:p-8 flex flex-col gap-6">
        {/* Editable Stats Counters */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#000000] uppercase tracking-[0.1em] pb-3 border-b border-[#E5E7EB]">
            <BarChart3 className="w-4 h-4 text-[#DC2626]" aria-hidden="true" />
            <span>Home Page Stats Strip</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="stat-colleges" className="text-xs font-semibold uppercase tracking-[0.08em] text-[#000000]">
                Partner Colleges Count
              </label>
              <input
                id="stat-colleges"
                type="text"
                required
                value={form.stat_colleges}
                onChange={(e) => setForm((s) => ({ ...s, stat_colleges: e.target.value }))}
                className="min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] px-4 py-2.5 text-sm text-[#000000] focus:outline-none focus:border-[#000000] tabular-nums"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="stat-students" className="text-xs font-semibold uppercase tracking-[0.08em] text-[#000000]">
                Students Guided
              </label>
              <input
                id="stat-students"
                type="text"
                required
                value={form.stat_students_guided}
                onChange={(e) => setForm((s) => ({ ...s, stat_students_guided: e.target.value }))}
                className="min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] px-4 py-2.5 text-sm text-[#000000] focus:outline-none focus:border-[#000000] tabular-nums"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="stat-courses" className="text-xs font-semibold uppercase tracking-[0.08em] text-[#000000]">
                Courses &amp; Programs Count
              </label>
              <input
                id="stat-courses"
                type="text"
                required
                value={form.stat_courses}
                onChange={(e) => setForm((s) => ({ ...s, stat_courses: e.target.value }))}
                className="min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] px-4 py-2.5 text-sm text-[#000000] focus:outline-none focus:border-[#000000] tabular-nums"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="stat-year" className="text-xs font-semibold uppercase tracking-[0.08em] text-[#000000]">
                Year Established
              </label>
              <input
                id="stat-year"
                type="text"
                required
                value={form.stat_established_year}
                onChange={(e) => setForm((s) => ({ ...s, stat_established_year: e.target.value }))}
                className="min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] px-4 py-2.5 text-sm text-[#000000] focus:outline-none focus:border-[#000000] tabular-nums"
              />
            </div>
          </div>
        </div>

        {/* Contact Details */}
        <div className="flex flex-col gap-4 pt-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#000000] uppercase tracking-[0.1em] pb-3 border-b border-[#E5E7EB]">
            <PhoneCall className="w-4 h-4 text-[#DC2626]" aria-hidden="true" />
            <span>Support &amp; WhatsApp Contact</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="setting-whatsapp" className="text-xs font-semibold uppercase tracking-[0.08em] text-[#000000]">
                WhatsApp Number (digits w/ country code)
              </label>
              <input
                id="setting-whatsapp"
                type="text"
                required
                value={form.whatsapp_number}
                onChange={(e) => setForm((s) => ({ ...s, whatsapp_number: e.target.value }))}
                placeholder="919876543210"
                className="min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] px-4 py-2.5 text-sm text-[#000000] focus:outline-none focus:border-[#000000] tabular-nums"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="setting-phone" className="text-xs font-semibold uppercase tracking-[0.08em] text-[#000000]">
                Support Phone
              </label>
              <input
                id="setting-phone"
                type="text"
                required
                value={form.support_phone}
                onChange={(e) => setForm((s) => ({ ...s, support_phone: e.target.value }))}
                placeholder="+91 98765 43210"
                className="min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] px-4 py-2.5 text-sm text-[#000000] focus:outline-none focus:border-[#000000] tabular-nums"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="setting-support-email" className="text-xs font-semibold uppercase tracking-[0.08em] text-[#000000]">
                Support Email
              </label>
              <input
                id="setting-support-email"
                type="email"
                required
                value={form.support_email}
                onChange={(e) => setForm((s) => ({ ...s, support_email: e.target.value }))}
                className="min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] px-4 py-2.5 text-sm text-[#000000] focus:outline-none focus:border-[#000000]"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="setting-site-name" className="text-xs font-semibold uppercase tracking-[0.08em] text-[#000000]">
                Site Name
              </label>
              <input
                id="setting-site-name"
                type="text"
                value={form.site_name}
                onChange={(e) => setForm((s) => ({ ...s, site_name: e.target.value }))}
                className="min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] px-4 py-2.5 text-sm text-[#000000] focus:outline-none focus:border-[#000000]"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="setting-office-address" className="text-xs font-semibold uppercase tracking-[0.08em] text-[#000000] flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-[#4B5563]" aria-hidden="true" />
              <span>Office Address / Support Mode</span>
            </label>
            <input
              id="setting-office-address"
              type="text"
              value={form.office_address}
              onChange={(e) => setForm((s) => ({ ...s, office_address: e.target.value }))}
              className="min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] px-4 py-2.5 text-sm text-[#000000] focus:outline-none focus:border-[#000000]"
            />
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t border-[#E5E7EB]">
          <button type="submit" disabled={saving} className="button min-h-[44px] text-xs flex items-center gap-2 disabled:opacity-50">
            <Settings className="w-4 h-4" aria-hidden="true" />
            <span>{saving ? 'Saving Settings...' : 'Save Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
