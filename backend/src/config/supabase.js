import { createClient } from '@supabase/supabase-js';
import { env } from './env.js';

const clientOptions = {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
};

/**
 * Public Supabase client using the Publishable Key (enforces RLS for public reads/inserts).
 */
export const publicSupabase = createClient(
  env.supabaseUrl,
  env.supabasePublishableKey,
  clientOptions
);

/**
 * Admin Supabase client using the Secret / Service Role Key when configured privately in backend/.env.
 */
export const serviceSupabase = env.supabaseSecretKey
  ? createClient(env.supabaseUrl, env.supabaseSecretKey, clientOptions)
  : null;

/**
 * Creates a request-scoped Supabase client authenticated as the signed-in admin JWT.
 * Ensures RLS policies execute with the verified admin identity even without a service role key.
 */
export function createScopedSupabase(accessToken) {
  return createClient(env.supabaseUrl, env.supabasePublishableKey, {
    ...clientOptions,
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  });
}

/**
 * Returns the authenticated client for admin database & storage mutations.
 */
export function getAdminClient(req) {
  if (serviceSupabase) return serviceSupabase;
  if (req?.accessToken) return createScopedSupabase(req.accessToken);
  return publicSupabase;
}
