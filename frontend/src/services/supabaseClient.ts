import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const supabaseKey = (
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  ''
).trim();

function isPlaceholder(value: string): boolean {
  if (!value) return true;
  const upper = value.toUpperCase();
  return upper.includes('YOUR_') || upper.includes('PLACEHOLDER') || upper.includes('EXAMPLE');
}

export const isSupabaseConfigured =
  Boolean(supabaseUrl) &&
  !isPlaceholder(supabaseUrl) &&
  Boolean(supabaseKey) &&
  !isPlaceholder(supabaseKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })
  : null;

const REALTIME_TABLES = [
  'organization_settings',
  'activities',
  'events',
  'photo_albums',
  'gallery',
  'team_members',
  'announcements',
] as const;

/**
 * Subscribes to Supabase Realtime postgres_changes on all public content tables.
 */
export function subscribeToPublicContentChanges(onChange: (table: string) => void): () => void {
  if (!supabase) return () => {};

  const channel = supabase.channel('public-website-realtime');

  for (const table of REALTIME_TABLES) {
    channel.on('postgres_changes', { event: '*', schema: 'public', table }, () =>
      onChange(table)
    );
  }

  channel.subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
