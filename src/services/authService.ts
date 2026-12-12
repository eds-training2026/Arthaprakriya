import { supabase } from '../lib/supabaseClient';

export const authService = {
  async signup(name: string, email: string, password: string) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name,
        },
      },
    });

    if (error) throw error;
    return data;
  },

  async login(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;
    return data;
  },

  async logout() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  async getUserRole(userId: string, email?: string): Promise<string> {
    try {
      const { data, error } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userId)
        .single();

      if (error || !data) {
        // Fallback demo heuristic if table doesn't exist yet: 
        // if email contains 'admin' or matches specific admin patterns, return 'admin', otherwise 'student'
        if (email && (email.includes('admin') || email === 'admin@example.com')) {
          return 'admin';
        }
        return 'student';
      }

      return data.role || 'student';
    } catch (err) {
      if (email && (email.includes('admin') || email === 'admin@example.com')) {
        return 'admin';
      }
      return 'student';
    }
  },
};
