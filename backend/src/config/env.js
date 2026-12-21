import dotenv from 'dotenv';

dotenv.config();

function cleanEnvValue(value) {
  const trimmed = String(value || '').trim();
  const upper = trimmed.toUpperCase();
  if (!trimmed || upper.includes('YOUR_') || upper.includes('PLACEHOLDER')) {
    return '';
  }
  return trimmed;
}

const rawOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:5173',
  process.env.ADMIN_URL || 'http://localhost:5174',
  ...(process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : []),
]
  .map((origin) => origin.trim())
  .filter(Boolean);

export const env = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigins: Array.from(new Set(rawOrigins)),
  supabaseUrl: cleanEnvValue(process.env.SUPABASE_URL),
  supabasePublishableKey: cleanEnvValue(
    process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY
  ),
  supabaseSecretKey: cleanEnvValue(
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
  ),
  storageBucket: cleanEnvValue(process.env.SUPABASE_STORAGE_BUCKET) || 'brigade-media',
  adminResetRedirectUrl: process.env.ADMIN_RESET_REDIRECT_URL || 'http://localhost:5174',
};

export function validateEnv() {
  if (!env.supabaseUrl || !env.supabasePublishableKey) {
    throw new Error(
      'Missing valid SUPABASE_URL or SUPABASE_PUBLISHABLE_KEY in backend/.env'
    );
  }
}
