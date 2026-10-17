import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Normalize Supabase URL by removing any trailing slashes or /rest/v1
export const sanitizeSupabaseUrl = (rawUrl: string): string => {
  if (!rawUrl) return '';
  return rawUrl
    .trim()
    .replace(/\/rest\/v1\/?$/i, '')
    .replace(/\/+$/, '');
};

// Helper to get configuration either from environment variables or runtime localStorage
export const getSupabaseConfig = () => {
  let url = sanitizeSupabaseUrl(import.meta.env.VITE_SUPABASE_URL || '');
  let key = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

  // If not configured via environment variables, check localStorage
  if ((!url || url.includes('placeholder') || url === 'https://your-project-ref.supabase.co') && typeof window !== 'undefined') {
    try {
      const storedUrl = localStorage.getItem('sb_supabase_url');
      const storedKey = localStorage.getItem('sb_supabase_anon_key');
      if (storedUrl && storedKey) {
        url = sanitizeSupabaseUrl(storedUrl);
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
    url.startsWith('https://') &&
    key.length >= 20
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
    const cleanUrl = sanitizeSupabaseUrl(url);
    const trimmedKey = key.trim();
    if (!cleanUrl.startsWith('https://') || !cleanUrl.includes('supabase.co')) {
      return { success: false, error: 'कृपया योग्य Supabase Project URL प्रविष्ट करा (उदा. https://xxxx.supabase.co)' };
    }
    if (trimmedKey.length < 20) {
      return { success: false, error: 'कृपया योग्य Supabase Anon / Publishable Key प्रविष्ट करा.' };
    }
    localStorage.setItem('sb_supabase_url', cleanUrl);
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

// Test live database connectivity and table schema
export const testSupabaseConnection = async (): Promise<{
  success: boolean;
  message: string;
  schemaReady?: boolean;
}> => {
  reinitSupabase();
  if (!isConfigured || !supabase) {
    return {
      success: false,
      message: 'Supabase क्रेडेंशियल्स उपलब्ध नाहीत. कृपया URL आणि Anon Key प्रविष्ट करा.',
      schemaReady: false,
    };
  }

  try {
    // Try querying website_settings table
    const { data, error } = await supabase.from('website_settings').select('id').limit(1);
    if (error) {
      // If table doesn't exist yet (PGRST205 or 42P01)
      if (error.code === '42P01' || error.code === 'PGRST205' || error.message.includes('schema cache')) {
        return {
          success: true,
          schemaReady: false,
          message: 'Supabase प्रोजेक्टशी यशस्वी थेट जोडणी झाली! परंतु डेटाबेस टेबल्स अद्याप तयार केलेले नाहीत. कृपया Supabase SQL Editor मध्ये जाऊन schema.sql रन करा.',
        };
      }
      return {
        success: false,
        schemaReady: false,
        message: `डेटाबेस एरर: ${error.message} (कोड: ${error.code})`,
      };
    }

    return {
      success: true,
      schemaReady: true,
      message: `Supabase क्लाउड डेटाबेसशी थेट आणि यशस्वी जोडणी झाली आहे! (${data?.length || 0} सेटिंग्ज रेकॉर्ड्स उपलब्ध)`,
    };
  } catch (err: unknown) {
    return {
      success: false,
      schemaReady: false,
      message: err instanceof Error ? err.message : 'कनेक्शन अयशस्वी झाले. कृपया इंटरनेट व क्रेडेंशियल्स तपासा.',
    };
  }
};

/**
 * Setup Realtime Database Subscriptions for automatic multi-device sync
 */
export const subscribeToRealtimeChanges = (
  onTableChange: (table: string, payload: unknown) => void
): (() => void) => {
  if (!isConfigured || !supabase) {
    return () => {};
  }

  const channel = supabase
    .channel('public:db-changes')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'events' }, (payload) => {
      onTableChange('events', payload);
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'photo_albums' }, (payload) => {
      onTableChange('photo_albums', payload);
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'gallery_images' }, (payload) => {
      onTableChange('gallery_images', payload);
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'announcements' }, (payload) => {
      onTableChange('announcements', payload);
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'website_settings' }, (payload) => {
      onTableChange('website_settings', payload);
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'committee_members' }, (payload) => {
      onTableChange('committee_members', payload);
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'volunteer_applications' }, (payload) => {
      onTableChange('volunteer_applications', payload);
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'contact_messages' }, (payload) => {
      onTableChange('contact_messages', payload);
    })
    .subscribe();

  return () => {
    supabase?.removeChannel(channel);
  };
};
