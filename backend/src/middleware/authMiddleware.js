import { createScopedSupabase, publicSupabase, serviceSupabase } from '../config/supabase.js';
import { HttpError, asyncHandler } from '../utils/httpError.js';

/**
 * Verifies the Bearer JWT with Supabase Auth and confirms the user is an active row in admin_profiles.
 */
export const requireAdmin = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    throw new HttpError(401, 'Authentication required. Missing Bearer token.');
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    throw new HttpError(401, 'Authentication required. Empty token.');
  }

  const { data: userData, error: userError } = await publicSupabase.auth.getUser(token);
  if (userError || !userData?.user) {
    throw new HttpError(401, 'Invalid or expired session token.');
  }

  const profileClient = serviceSupabase || createScopedSupabase(token);
  const { data: adminProfile, error: profileError } = await profileClient
    .from('admin_profiles')
    .select('id, email, full_name, role, is_active')
    .eq('id', userData.user.id)
    .maybeSingle();

  if (profileError) {
    throw new HttpError(403, `Admin role verification failed: ${profileError.message}`);
  }

  if (
    !adminProfile ||
    !adminProfile.is_active ||
    !['super_admin', 'admin'].includes(adminProfile.role)
  ) {
    throw new HttpError(403, 'Access denied. Account is not registered as an active administrator.');
  }

  req.user = userData.user;
  req.adminProfile = adminProfile;
  req.accessToken = token;
  next();
});
