import React, { useState } from 'react';
import { Settings, CheckCircle2, Globe, PhoneCall, ShieldCheck } from 'lucide-react';

interface SiteSettingsState {
  siteName: string;
  supportEmail: string;
  officeAddress: string;
  admissionsOpen: boolean;
}

const STORAGE_KEY = 'arthaprakriya_site_settings';

function loadInitialSettings(): SiteSettingsState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore storage errors
  }
  return {
    siteName: 'Arthaprakriya',
    supportEmail: 'support@arthaprakriya.com',
    officeAddress: 'Academic Counseling Desk · Online & Pan-India Support',
    admissionsOpen: true,
  };
}

export const AdminSettings: React.FC = () => {
  const [settings, setSettings] = useState<SiteSettingsState>(loadInitialSettings);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {
      // ignore storage errors
    }
  };

  return (
    <div className="max-w-3xl flex flex-col gap-8">
      <div className="border-b border-[#E5E7EB] pb-6">
        <span className="eyebrow text-xs uppercase tracking-[0.12em]">Configuration</span>
        <h1 className="text-3xl font-bold text-[#000000] tracking-tight mt-1">Website Settings</h1>
        <p className="text-sm text-[#4B5563] mt-1">
          Manage portal preferences and review security &amp; integration configuration.
        </p>
      </div>

      {saved && (
        <div
          role="status"
          className="p-4 bg-[#F5F5F5] border border-[#000000] text-[#000000] text-xs font-medium flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Settings saved.</span>
        </div>
      )}

      <form onSubmit={handleSave} className="bg-[#FFFFFF] border border-[#E5E7EB] p-6 sm:p-8 flex flex-col gap-5">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#000000] uppercase tracking-[0.1em] pb-3 border-b border-[#E5E7EB]">
          <Globe className="w-4 h-4 text-[#DC2626]" aria-hidden="true" />
          <span>General Portal Info</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="setting-site-name" className="text-xs font-semibold uppercase tracking-[0.08em] text-[#000000]">
              Portal Name
            </label>
            <input
              id="setting-site-name"
              type="text"
              value={settings.siteName}
              onChange={(e) => setSettings((s) => ({ ...s, siteName: e.target.value }))}
              className="min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] px-4 py-2.5 text-sm text-[#000000] focus:outline-none focus:border-[#000000]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="setting-support-email" className="text-xs font-semibold uppercase tracking-[0.08em] text-[#000000]">
              Support Email
            </label>
            <input
              id="setting-support-email"
              type="email"
              value={settings.supportEmail}
              onChange={(e) => setSettings((s) => ({ ...s, supportEmail: e.target.value }))}
              className="min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] px-4 py-2.5 text-sm text-[#000000] focus:outline-none focus:border-[#000000]"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="setting-office-address" className="text-xs font-semibold uppercase tracking-[0.08em] text-[#000000]">
            Office Address
          </label>
          <input
            id="setting-office-address"
            type="text"
            value={settings.officeAddress}
            onChange={(e) => setSettings((s) => ({ ...s, officeAddress: e.target.value }))}
            className="min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] px-4 py-2.5 text-sm text-[#000000] focus:outline-none focus:border-[#000000]"
          />
        </div>

        <div className="flex items-center gap-3 pt-1">
          <input
            id="admissions-open"
            type="checkbox"
            checked={settings.admissionsOpen}
            onChange={(e) => setSettings((s) => ({ ...s, admissionsOpen: e.target.checked }))}
            className="w-4 h-4 accent-[#000000]"
          />
          <label htmlFor="admissions-open" className="text-xs font-medium text-[#000000]">
            Admissions &amp; Enquiries Active
          </label>
        </div>

        <div className="flex justify-end pt-4 border-t border-[#E5E7EB]">
          <button type="submit" className="button min-h-[44px] text-xs flex items-center gap-2">
            <Settings className="w-4 h-4" aria-hidden="true" />
            <span>Save Settings</span>
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="bg-[#F5F5F5] border border-[#E5E7EB] p-6 flex flex-col gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#000000] uppercase tracking-[0.08em]">
            <PhoneCall className="w-4 h-4 text-[#DC2626]" aria-hidden="true" />
            <span>Direct Contact Placeholders</span>
          </div>
          <p className="text-xs text-[#4B5563] leading-relaxed">
            Floating WhatsApp (<span className="font-semibold text-[#000000]">wa.me/91XXXXXXXXXX</span>) and Call Now (<span className="font-semibold text-[#000000]">tel:+91XXXXXXXXXX</span>) buttons are active site-wide. Replace the placeholder numbers before launch.
          </p>
        </div>

        <div className="bg-[#F5F5F5] border border-[#E5E7EB] p-6 flex flex-col gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#000000] uppercase tracking-[0.08em]">
            <ShieldCheck className="w-4 h-4 text-[#000000]" aria-hidden="true" />
            <span>RLS &amp; Spam Protection</span>
          </div>
          <p className="text-xs text-[#4B5563] leading-relaxed">
            Public forms enforce client-side limits and submit with <span className="font-semibold text-[#000000]">status: &apos;new&apos;</span> / <span className="font-semibold text-[#000000]">&apos;pending&apos;</span>. Add CAPTCHA or rate limiting before production launch.
          </p>
        </div>
      </div>
    </div>
  );
};
