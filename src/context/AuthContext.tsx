import React, { createContext, useContext, useEffect, useState } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabaseClient';
import { authService } from '../services/authService';

interface AuthContextType {
  session: Session | null;
  user: User | null;
  role: string | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<any>;
  signUp: (name: string, email: string, password: string) => Promise<any>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let mounted = true;

    // Get initial session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!mounted) return;
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        const userRole = await authService.getUserRole(session.user.id, session.user.email);
        if (mounted) setRole(userRole);
      } else {
        setRole(null);
      }
      if (mounted) setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return;
      if (event === 'SIGNED_IN') {
        try {
          sessionStorage.removeItem('ap_welcome_dismissed');
        } catch {
          // ignore storage errors
        }
      }
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        setLoading(true);
        const userRole = await authService.getUserRole(session.user.id, session.user.email);
        if (mounted) {
          setRole(userRole);
          setLoading(false);
        }
      } else {
        if (mounted) {
          setRole(null);
          setLoading(false);
        }
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      sessionStorage.removeItem('ap_welcome_dismissed');
    } catch {
      // ignore storage errors
    }
    return await authService.login(email, password);
  };

  const signUp = async (name: string, email: string, password: string) => {
    try {
      sessionStorage.removeItem('ap_welcome_dismissed');
    } catch {
      // ignore storage errors
    }
    return await authService.signup(name, email, password);
  };

  const signOut = async () => {
    try {
      sessionStorage.removeItem('ap_welcome_dismissed');
    } catch {
      // ignore storage errors
    }
    await authService.logout();
    setRole(null);
  };

  return (
    <AuthContext.Provider value={{ session, user, role, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
