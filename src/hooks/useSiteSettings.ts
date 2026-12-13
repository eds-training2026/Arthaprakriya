import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

export interface SiteSettingsMap {
  stat_colleges: string;
  stat_students_guided: string;
  stat_courses: string;
  stat_established_year: string;
  whatsapp_number: string;
  support_phone: string;
  support_email: string;
  site_name: string;
  office_address: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettingsMap = {
  stat_colleges: '150+',
  stat_students_guided: '45,000+',
  stat_courses: '300+',
  stat_established_year: '2024',
  whatsapp_number: '91XXXXXXXXXX',
  support_phone: '+91XXXXXXXXXX',
  support_email: 'support@arthaprakriya.com',
  site_name: 'Arthaprakriya',
  office_address: 'Academic Counseling Desk · Online & Pan-India Support',
};

const STORAGE_KEY = 'arthaprakriya_site_settings_v2';

function readCachedSettings(): SiteSettingsMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return { ...DEFAULT_SITE_SETTINGS, ...JSON.parse(raw) };
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_SITE_SETTINGS;
}

export function isValidPhone(val?: string | null): boolean {
  if (!val) return false;
  const trimmed = val.trim();
  if (!trimmed || /x/i.test(trimmed)) return false;
  return trimmed.replace(/[^\d]/g, '').length >= 7;
}

export function isValidEmail(val?: string | null): boolean {
  if (!val) return false;
  const trimmed = val.trim().toLowerCase();
  if (!trimmed || trimmed.includes('yourdomain.com') || trimmed.includes('example.com')) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

export function useSiteSettings() {
  const [settings, setSettings] = useState<SiteSettingsMap>(readCachedSettings);
  const [dbSupport, setDbSupport] = useState<{ email: string | null; phone: string | null }>({
    email: null,
    phone: null,
  });
  const [loading, setLoading] = useState(true);

  const refreshSettings = async () => {
    try {
      const { data, error } = await supabase.from('site_settings').select('key, value');
      if (!error && data) {
        const next: Record<string, string> = { ...readCachedSettings() };
        let foundEmail: string | null = null;
        let foundPhone: string | null = null;

        data.forEach((row: { key: string; value: string }) => {
          if (row.key && row.value !== undefined && row.value !== null) {
            next[row.key] = row.value;
            const trimmed = String(row.value).trim();
            if (row.key === 'support_email' && isValidEmail(trimmed)) {
              foundEmail = trimmed;
            }
            if (row.key === 'support_phone' && isValidPhone(trimmed)) {
              foundPhone = trimmed;
            }
          }
        });

        setDbSupport({ email: foundEmail, phone: foundPhone });
        const merged = next as unknown as SiteSettingsMap;
        setSettings(merged);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        } catch {
          // ignore
        }
      }
    } catch {
      // Quietly keep defaults / hide DB-only contact strip if missing
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshSettings();
    const handler = () => refreshSettings();
    window.addEventListener('site-settings-updated', handler);
    return () => window.removeEventListener('site-settings-updated', handler);
  }, []);

  return { settings, dbSupport, loading, refreshSettings };
}
