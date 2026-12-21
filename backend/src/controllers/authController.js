import { env } from '../config/env.js';
import { createScopedSupabase, publicSupabase, serviceSupabase } from '../config/supabase.js';
import { HttpError, asyncHandler } from '../utils/httpError.js';
import { requireFields } from '../utils/validators.js';

export const login = asyncHandler(async (req, res) => {
  requireFields(req.body, ['email', 'password']);

  const email = String(req.body.email).trim().toLowerCase();
  const password = String(req.body.password);

  const { data, error } = await publicSupabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data?.session || !data?.user) {
    const msg = error?.message || 'Invalid email or password.';
    if (msg.toLowerCase().includes('api key')) {
      throw new HttpError(
        502,
        'Supabase rejected SUPABASE_PUBLISHABLE_KEY in backend/.env (Invalid API key). Update backend/.env with the active key from Supabase Dashboard.'
      );
    }
    throw new HttpError(401, msg);
  }

  const profileClient = serviceSupabase || createScopedSupabase(data.session.access_token);
  const { data: adminProfile, error: profileError } = await profileClient
    .from('admin_profiles')
    .select('id, email, full_name, role, is_active')
    .eq('id', data.user.id)
    .maybeSingle();

  if (profileError) {
    throw new HttpError(403, `Admin profile check failed: ${profileError.message}`);
  }

  if (
    !adminProfile ||
    !adminProfile.is_active ||
    !['super_admin', 'admin'].includes(adminProfile.role)
  ) {
    throw new HttpError(403, 'Access denied. This account does not have active admin privileges.');
  }

  res.json({
    session: {
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
      expires_at: data.session.expires_at,
    },
    admin: adminProfile,
  });
});

export const logout = asyncHandler(async (req, res) => {
  if (req.accessToken) {
    const client = createScopedSupabase(req.accessToken);
    await client.auth.signOut().catch(() => {});
  }
  res.json({ success: true });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  requireFields(req.body, ['email']);
  const email = String(req.body.email).trim().toLowerCase();

  const { error } = await publicSupabase.auth.resetPasswordForEmail(email, {
    redirectTo: env.adminResetRedirectUrl,
  });

  if (error) {
    throw new HttpError(400, error.message);
  }

  res.json({
    success: true,
    message: 'Password reset instructions have been sent if this email is registered.',
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.json({
    user: {
      id: req.user.id,
      email: req.user.email,
    },
    admin: req.adminProfile,
  });
});
