import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, isConfigured } from '../services/supabase';
import { User, Session } from '@supabase/supabase-js';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  isAdmin: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  isSupabaseConnected: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    // Check initial session
    if (isConfigured && supabase) {
      supabase.auth.getSession().then(({ data: { session } }) => {
        setSession(session);
        setUser(session?.user ?? null);
        setIsAdmin(Boolean(session?.user));
        setLoading(false);
      });

      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        setIsAdmin(Boolean(session?.user));
        setLoading(false);
      });

      return () => subscription.unsubscribe();
    } else {
      // Check local simulated session for instant testing if Supabase is not configured yet
      const savedAdmin = localStorage.getItem('sb_admin_auth');
      if (savedAdmin === 'true') {
        setIsAdmin(true);
      }
      setLoading(false);
    }
  }, []);

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    setLoading(true);

    if (isConfigured && supabase) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          setLoading(false);
          return { success: false, error: error.message };
        }
        setUser(data.user);
        setSession(data.session);
        setIsAdmin(true);
        setLoading(false);
        return { success: true };
      } catch (err: unknown) {
        setLoading(false);
        return { success: false, error: err instanceof Error ? err.message : 'Login failed' };
      }
    } else {
      // Local development / fallback admin authentication
      // Default admin account for testing: admin@shivajibrigade.org / Shivaji@1674
      if (
        (email.trim().toLowerCase() === 'admin@shivajibrigade.org' && password === 'Shivaji@1674') ||
        (email.trim().toLowerCase() === 'admin' && password === 'admin123')
      ) {
        localStorage.setItem('sb_admin_auth', 'true');
        setIsAdmin(true);
        setLoading(false);
        return { success: true };
      } else {
        setLoading(false);
        return {
          success: false,
          error: 'चुकीचा ईमेल किंवा पासवर्ड! (डिफॉल्ट: admin@shivajibrigade.org / Shivaji@1674)'
        };
      }
    }
  };

  const logout = async () => {
    if (isConfigured && supabase) {
      await supabase.auth.signOut();
    }
    localStorage.removeItem('sb_admin_auth');
    setUser(null);
    setSession(null);
    setIsAdmin(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isAdmin,
        loading,
        login,
        logout,
        isSupabaseConnected: isConfigured
      }}
    >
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
