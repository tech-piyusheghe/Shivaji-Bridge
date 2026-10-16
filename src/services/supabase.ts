import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Helper to get configuration either from environment variables or runtime localStorage
export const getSupabaseConfig = () => {
  let url = (import.meta.env.VITE_SUPABASE_URL || '').trim();
  let key = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

  // If not configured via environment variables, check localStorage
  if ((!url || url.includes('placeholder') || url === 'https://your-project-ref.supabase.co') && typeof window !== 'undefined') {
    try {
      const storedUrl = localStorage.getItem('sb_supabase_url');
      const storedKey = localStorage.getItem('sb_supabase_anon_key');
      if (storedUrl && storedKey) {
        url = storedUrl.trim();
        key = storedKey.trim();
      }
    } catch {
      // Ignore localStorage access errors
    }
  }

  const configured = Boolean(
    url &&
    key &&
    url !== 'https://your-project-ref.supabase.co' &&
    !url.includes('placeholder') &&
    url.startsWith('https://')
  );

  return {
    isConfigured: configured,
    url,
    anonKey: key,
  };
};

let currentConfig = getSupabaseConfig();

export let isConfigured = currentConfig.isConfigured;

export let supabase: SupabaseClient | null = isConfigured
  ? createClient(currentConfig.url, currentConfig.anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;

// Reinitialize client dynamically when admin updates credentials in UI
export const reinitSupabase = () => {
  currentConfig = getSupabaseConfig();
  isConfigured = currentConfig.isConfigured;
  if (isConfigured) {
    supabase = createClient(currentConfig.url, currentConfig.anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
  } else {
    supabase = null;
  }
  return { isConfigured, supabase };
};

// Save Supabase credentials from Admin UI directly
export const saveSupabaseRuntimeConfig = (url: string, key: string) => {
  try {
    const trimmedUrl = url.trim();
    const trimmedKey = key.trim();
    if (!trimmedUrl.startsWith('https://') || !trimmedUrl.includes('supabase.co')) {
      return { success: false, error: 'कृपया योग्य Supabase Project URL प्रविष्ट करा (उदा. https://xxxx.supabase.co)' };
    }
    if (trimmedKey.length < 20) {
      return { success: false, error: 'कृपया योग्य Supabase Anon Public Key प्रविष्ट करा.' };
    }
    localStorage.setItem('sb_supabase_url', trimmedUrl);
    localStorage.setItem('sb_supabase_anon_key', trimmedKey);
    reinitSupabase();
    return { success: true };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : 'सेव्ह करताना त्रुटी आली' };
  }
};

// Clear runtime credentials
export const clearSupabaseRuntimeConfig = () => {
  try {
    localStorage.removeItem('sb_supabase_url');
    localStorage.removeItem('sb_supabase_anon_key');
    reinitSupabase();
    return true;
  } catch {
    return false;
  }
};

// Test live database connectivity
export const testSupabaseConnection = async (): Promise<{ success: boolean; message: string }> => {
  reinitSupabase();
  if (!isConfigured || !supabase) {
    return {
      success: false,
      message: 'Supabase क्रेडेंशियल्स उपलब्ध नाहीत. कृपया URL आणि Anon Key प्रविष्ट करा.',
    };
  }

  try {
    // Try pinging website_settings or events table
    const { error } = await supabase.from('website_settings').select('id').limit(1);
    if (error) {
      // If table doesn't exist yet, check if basic auth or connection worked
      if (error.code === '42P01') {
        return {
          success: true,
          message: 'Supabase जोडणी यशस्वी झाली! (कृपया schema.sql रन करून टेबल्स तयार करा)',
        };
      }
      return {
        success: false,
        message: `डेटाबेस एरर: ${error.message} (कोड: ${error.code})`,
      };
    }
    return {
      success: true,
      message: 'Supabase क्लाउड डेटाबेसशी थेट आणि यशस्वी जोडणी झाली आहे!',
    };
  } catch (err: unknown) {
    return {
      success: false,
      message: err instanceof Error ? err.message : 'कनेक्शन अयशस्वी झाले. कृपया इंटरनेट व क्रेडेंशियल्स तपासा.',
    };
  }
};

