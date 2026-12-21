import { createClient, SupabaseClient } from '@supabase/supabase-js';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const rawKey = (
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  ''
).trim();

function isPlaceholder(value: string): boolean {
  if (!value) return true;
  const upper = value.toUpperCase();
  return (
    upper.includes('YOUR_') ||
    upper.includes('PLACEHOLDER') ||
    upper.includes('EXAMPLE')
  );
}

function extractProjectRef(url: string): string {
  try {
    return new URL(url).hostname.split('.')[0] || url;
  } catch {
    return '';
  }
}

export const isSupabaseUrlValid = (() => {
  if (!rawUrl || isPlaceholder(rawUrl)) return false;
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
})();

export const isSupabaseKeyPresent = Boolean(rawKey) && !isPlaceholder(rawKey);
export const isSupabaseConfigured = isSupabaseUrlValid && isSupabaseKeyPresent;
export const supabaseProjectRef = extractProjectRef(rawUrl);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(rawUrl, rawKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export type SupabaseConnectionStatus =
  | 'connected'
  | 'missing_url'
  | 'missing_key'
  | 'invalid_api_key'
  | 'network_error';

export interface SupabaseDiagnosticResult {
  ok: boolean;
  status: SupabaseConnectionStatus;
  projectRef: string;
  message: string;
}

/**
 * Verifies Supabase project reachability and Publishable Key validity without exposing secrets.
 */
export async function checkSupabaseConnection(): Promise<SupabaseDiagnosticResult> {
  if (!isSupabaseUrlValid) {
    return {
      ok: false,
      status: 'missing_url',
      projectRef: '',
      message: 'Missing or invalid VITE_SUPABASE_URL in admin/.env.',
    };
  }

  if (!isSupabaseKeyPresent) {
    return {
      ok: false,
      status: 'missing_key',
      projectRef: supabaseProjectRef,
      message:
        'Missing or placeholder VITE_SUPABASE_PUBLISHABLE_KEY in admin/.env. Set your valid Supabase Publishable Key and restart the admin app.',
    };
  }

  try {
    const res = await fetch(`${rawUrl}/auth/v1/settings`, {
      headers: {
        apikey: rawKey,
      },
    });

    if (res.ok) {
      return {
        ok: true,
        status: 'connected',
        projectRef: supabaseProjectRef,
        message: `Connected to Supabase project (${supabaseProjectRef})`,
      };
    }

    const body = (await res.json().catch(() => ({}))) as { message?: string; msg?: string };
    const detail = body.message || body.msg || `HTTP ${res.status}`;

    if (res.status === 401 || detail.toLowerCase().includes('api key')) {
      return {
        ok: false,
        status: 'invalid_api_key',
        projectRef: supabaseProjectRef,
        message: `Invalid API Key: Supabase project (${supabaseProjectRef}) rejected VITE_SUPABASE_PUBLISHABLE_KEY in admin/.env (${detail}). Copy the full active Publishable / anon key from Supabase Dashboard → Project Settings → API Keys.`,
      };
    }

    return {
      ok: false,
      status: 'network_error',
      projectRef: supabaseProjectRef,
      message: `Supabase auth check returned ${res.status}: ${detail}`,
    };
  } catch (err) {
    return {
      ok: false,
      status: 'network_error',
      projectRef: supabaseProjectRef,
      message:
        err instanceof Error
          ? `Unable to reach Supabase (${supabaseProjectRef}): ${err.message}`
          : 'Unable to reach Supabase.',
    };
  }
}
