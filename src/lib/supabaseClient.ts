import { createClient, SupabaseClient } from '@supabase/supabase-js';

const getEnvConfig = () => {
  const url = import.meta.env.VITE_SUPABASE_URL || localStorage.getItem('supabase_url') || 'https://hfswwhpjchewgcvvjhpr.supabase.co';
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || localStorage.getItem('supabase_key') || 'sb_publishable_IjXKp_MP60NxYTtZzoTlJw_5L8YlrrC';
  return { url, key };
};

const { url, key } = getEnvConfig();

export const supabase: SupabaseClient = createClient(url, key, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  }
});

export const setSupabaseCredentials = (newUrl: string, newKey: string) => {
  localStorage.setItem('supabase_url', newUrl);
  localStorage.setItem('supabase_key', newKey);
  window.location.reload();
};

export const hasValidSupabaseConfig = () => {
  return true;
};
