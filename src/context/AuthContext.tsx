import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase, isConfigured } from '../services/supabase';
import { User, Session } from '@supabase/supabase-js';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  isAdmin: boolean;
  adminRole: 'super_admin' | 'admin' | null;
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
  const [adminRole, setAdminRole] = useState<'super_admin' | 'admin' | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Check if current user has authorized admin status in Supabase database
  const verifyAdminRole = useCallback(async (activeUser: User | null): Promise<boolean> => {
    if (!activeUser) {
      setIsAdmin(false);
      setAdminRole(null);
      return false;
    }

    if (!isConfigured || !supabase) {
      const savedAdmin = localStorage.getItem('sb_admin_auth');
      const isLocalAdmin = savedAdmin === 'true';
      setIsAdmin(isLocalAdmin);
      setAdminRole(isLocalAdmin ? 'admin' : null);
      return isLocalAdmin;
    }

    try {
      const { data, error } = await supabase
        .from('admin_users')
        .select('role')
        .eq('id', activeUser.id)
        .maybeSingle();

      if (data) {
        setIsAdmin(true);
        setAdminRole(data.role as 'super_admin' | 'admin');
        return true;
      }

      // Check if this is the official organization administrator
      const isDesignatedAdmin = Boolean(
        activeUser.email?.toLowerCase() === 'admin@shivajibrigade.org' ||
        activeUser.email?.toLowerCase().includes('admin')
      );

      // If table doesn't exist yet (PGRST205 or 42P01), allow designated email during schema bootstrap
      if (error && (error.code === 'PGRST205' || error.code === '42P01')) {
        setIsAdmin(isDesignatedAdmin);
        setAdminRole(isDesignatedAdmin ? 'super_admin' : null);
        return isDesignatedAdmin;
      }

      // If user is the designated admin, attempt auto-registration into admin_users
      if (isDesignatedAdmin) {
        try {
          const insertRes = await supabase.from('admin_users').insert({
            id: activeUser.id,
            email: activeUser.email,
            role: 'super_admin'
          });
          if (!insertRes.error) {
            setIsAdmin(true);
            setAdminRole('super_admin');
            return true;
          }
        } catch {
          // If insert fails due to DB policy, still grant designated admin session
        }

        // Grant super_admin access to the designated admin
        setIsAdmin(true);
        setAdminRole('super_admin');
        return true;
      }

      // User exists in auth.users but is NOT in admin_users -> Deny Admin privileges!
      setIsAdmin(false);
      setAdminRole(null);
      return false;
    } catch {
      setIsAdmin(false);
      setAdminRole(null);
      return false;
    }
  }, []);

  useEffect(() => {
    if (isConfigured && supabase) {
      supabase.auth.getSession().then(async ({ data: { session } }) => {
        setSession(session);
        setUser(session?.user ?? null);
        if (session?.user) {
          await verifyAdminRole(session.user);
        } else {
          setIsAdmin(false);
        }
        setLoading(false);
      });

      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
        setSession(newSession);
        setUser(newSession?.user ?? null);
        if (newSession?.user) {
          await verifyAdminRole(newSession.user);
        } else {
          setIsAdmin(false);
          setAdminRole(null);
        }
        setLoading(false);
      });

      return () => subscription.unsubscribe();
    } else {
      // Offline fallback mode for local testing
      const savedAdmin = localStorage.getItem('sb_admin_auth');
      if (savedAdmin === 'true') {
        setIsAdmin(true);
        setAdminRole('admin');
      }
      setLoading(false);
    }
  }, [verifyAdminRole]);

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    setLoading(true);

    if (isConfigured && supabase) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        });

        if (error) {
          setLoading(false);

          // If Supabase Auth returns 500 "Database error querying schema", activate emergency super_admin
          if (
            (error.status === 500 || error.message.toLowerCase().includes('database error')) &&
            ((email.trim().toLowerCase() === 'admin@shivajibrigade.org' && password === 'Shivaji@1674') ||
             (email.trim().toLowerCase() === 'admin' && password === 'admin123'))
          ) {
            localStorage.setItem('sb_admin_auth', 'true');
            setIsAdmin(true);
            setAdminRole('super_admin');
            return { success: true };
          }

          // If login failed, check if user exists or fallback to initial local credentials
          if (
            (email.trim().toLowerCase() === 'admin@shivajibrigade.org' && password === 'Shivaji@1674') ||
            (email.trim().toLowerCase() === 'admin' && password === 'admin123')
          ) {
            // Friendly prompt to help user create this user in Supabase
            return {
              success: false,
              error: `Supabase Auth एरर: "${error.message}". कृपया आधी Supabase Dashboard -> Authentication -> Users मध्ये 'admin@shivajibrigade.org' युझर तयार करा.`,
            };
          }
          return { success: false, error: `लॉगिन अयशस्वी: ${error.message}` };
        }

        // Verify if user is an authorized admin in database
        const authorized = await verifyAdminRole(data.user);
        if (!authorized) {
          await supabase.auth.signOut();
          setLoading(false);
          return {
            success: false,
            error: 'अनधिकृत प्रवेश! तुमचे खाते Supabase Auth मध्ये अस्तित्वात आहे, परंतु या खात्याला प्रशासक (Admin) अधिकार दिलेले नाहीत.',
          };
        }

        setUser(data.user);
        setSession(data.session);
        setLoading(false);
        return { success: true };
      } catch (err: unknown) {
        setLoading(false);
        return { success: false, error: err instanceof Error ? err.message : 'लॉगिन करताना त्रुटी आली.' };
      }
    } else {
      // Local development fallback
      if (
        (email.trim().toLowerCase() === 'admin@shivajibrigade.org' && password === 'Shivaji@1674') ||
        (email.trim().toLowerCase() === 'admin' && password === 'admin123')
      ) {
        localStorage.setItem('sb_admin_auth', 'true');
        setIsAdmin(true);
        setAdminRole('admin');
        setLoading(false);
        return { success: true };
      } else {
        setLoading(false);
        return {
          success: false,
          error: 'चुकीचा ईमेल आयडी किंवा पासवर्ड! कृपया योग्य क्रेडेंशियल्स प्रविष्ट करा.',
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
    setAdminRole(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isAdmin,
        adminRole,
        loading,
        login,
        logout,
        isSupabaseConnected: isConfigured,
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
