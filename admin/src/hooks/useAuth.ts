import { useState, useEffect, useCallback } from 'react';
import { AdminProfile } from '../types';
import { logoutAdmin, verifySession } from '../services/api';
import { supabase } from '../services/supabase';

export function useAuth() {
  const [admin, setAdmin] = useState<AdminProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshSession = useCallback(async () => {
    try {
      const profile = await verifySession();
      setAdmin(profile);
    } catch {
      setAdmin(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) return refreshSession();
    });

    if (!supabase) {
      return () => {
        active = false;
      };
    }

    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        setAdmin(null);
      } else if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        refreshSession();
      }
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [refreshSession]);

  const signOut = useCallback(async () => {
    await logoutAdmin();
    setAdmin(null);
  }, []);

  return { admin, setAdmin, loading, signOut };
}
