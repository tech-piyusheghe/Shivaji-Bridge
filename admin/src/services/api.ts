import {
  ActivityRecord,
  AdminProfile,
  AlbumRecord,
  AnnouncementRecord,
  ContactMessageRecord,
  EventRecord,
  GalleryRecord,
  OrganizationSettingsRecord,
  OverviewResponse,
  TeamRecord,
  VolunteerRecord,
} from '../types';
import { isSupabaseConfigured, supabase } from './supabase';

export class AdminAuthError extends Error {
  kind: 'config' | 'credentials' | 'permission' | 'network';

  constructor(kind: AdminAuthError['kind'], message: string) {
    super(message);
    this.kind = kind;
  }
}

export function classifySupabaseAuthError(err: { message?: string; status?: number } | null): AdminAuthError {
  const msg = (err?.message || '').trim();
  const lower = msg.toLowerCase();

  if (
    lower.includes('invalid api key') ||
    lower.includes('no api key') ||
    lower.includes('apikey')
  ) {
    return new AdminAuthError(
      'config',
      'Supabase API Key Error: VITE_SUPABASE_PUBLISHABLE_KEY in admin/.env was rejected by Supabase ("Invalid API key"). Update VITE_SUPABASE_PUBLISHABLE_KEY in admin/.env with the active key from Supabase Dashboard → Project Settings → API Keys and restart the dev server.'
    );
  }

  if (lower.includes('email not confirmed')) {
    return new AdminAuthError(
      'credentials',
      'Email not confirmed: Please confirm this administrator user in Supabase Dashboard → Authentication → Users.'
    );
  }

  if (lower.includes('invalid login credentials') || lower.includes('invalid_grant') || err?.status === 400) {
    return new AdminAuthError(
      'credentials',
      'Invalid administrator email or password. Please verify your credentials and try again.'
    );
  }

  if (lower.includes('failed to fetch') || lower.includes('network')) {
    return new AdminAuthError(
      'network',
      'Network error while connecting to Supabase Auth. Check your internet connection and VITE_SUPABASE_URL.'
    );
  }

  return new AdminAuthError('credentials', msg || 'Authentication failed.');
}

const RAW_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000').replace(/\/+$/, '');
const API_BASE = RAW_BASE.endsWith('/api') ? RAW_BASE : `${RAW_BASE}/api`;

async function getAccessToken(): Promise<string> {
  if (!supabase) {
    throw new Error('Supabase client is not configured in admin/.env.');
  }
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) {
    throw new Error('Active administrator session not found. Please sign in again.');
  }
  return token;
}

async function request<T>(path: string, options: RequestInit = {}, requireAuth = true): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (requireAuth) {
    const token = await getAccessToken();
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((payload as { error?: string }).error || `API request failed (${res.status})`);
  }
  return payload as T;
}

// ---------------------------------------------------------------------------
// Auth & Overview
// ---------------------------------------------------------------------------

export async function loginAdmin(email: string, password: string): Promise<AdminProfile> {
  if (!isSupabaseConfigured || !supabase) {
    throw new AdminAuthError(
      'config',
      'Supabase configuration missing: Set valid VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in admin/.env.'
    );
  }

  let data: { session: unknown; user: unknown } | null = null;
  let error: { message?: string; status?: number } | null = null;

  try {
    const res = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    data = res.data;
    error = res.error;
  } catch (err) {
    throw classifySupabaseAuthError({
      message: err instanceof Error ? err.message : 'Network error',
    });
  }

  if (error || !data?.session || !data?.user) {
    throw classifySupabaseAuthError(error);
  }

  // Verify admin role through backend API (authoritative server-side check)
  try {
    const me = await request<{ admin: Record<string, unknown> }>('/auth/me');
    return {
      id: String(me.admin.id),
      email: String(me.admin.email),
      fullName: String(me.admin.full_name || 'Administrator'),
      role: me.admin.role === 'super_admin' ? 'super_admin' : 'admin',
      isActive: Boolean(me.admin.is_active),
    };
  } catch (err) {
    await supabase.auth.signOut().catch(() => {});
    const message = err instanceof Error ? err.message : 'Admin verification failed.';
    if (message.toLowerCase().includes('failed to fetch')) {
      throw new AdminAuthError(
        'network',
        `Supabase login succeeded, but Backend API (${API_BASE}) is unreachable. Start backend with "cd backend && npm start".`
      );
    }
    if (message.toLowerCase().includes('api key')) {
      throw new AdminAuthError(
        'config',
        'Backend API reported a Supabase API key error. Verify SUPABASE_PUBLISHABLE_KEY / SUPABASE_SECRET_KEY in backend/.env.'
      );
    }
    throw new AdminAuthError('permission', message);
  }
}

export async function verifySession(): Promise<AdminProfile | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  if (!data.session) return null;

  try {
    const me = await request<{ admin: Record<string, unknown> }>('/auth/me');
    return {
      id: String(me.admin.id),
      email: String(me.admin.email),
      fullName: String(me.admin.full_name || 'Administrator'),
      role: me.admin.role === 'super_admin' ? 'super_admin' : 'admin',
      isActive: Boolean(me.admin.is_active),
    };
  } catch {
    return null;
  }
}

export async function logoutAdmin(): Promise<void> {
  try {
    await request('/auth/logout', { method: 'POST' });
  } catch {
    // Always sign out locally
  }
  if (supabase) {
    await supabase.auth.signOut();
  }
}

export async function requestPasswordReset(email: string): Promise<void> {
  try {
    await request(
      '/auth/forgot-password',
      {
        method: 'POST',
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      },
      false
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Could not send password reset email.';
    if (msg.toLowerCase().includes('api key')) {
      throw new AdminAuthError(
        'config',
        'Supabase API Key Error: Check SUPABASE_PUBLISHABLE_KEY in backend/.env and VITE_SUPABASE_PUBLISHABLE_KEY in admin/.env.'
      );
    }
    throw err;
  }
}

export async function fetchOverview(): Promise<OverviewResponse> {
  return request<OverviewResponse>('/admin/overview');
}

// ---------------------------------------------------------------------------
// Storage Uploads (events, gallery, activities, team, organization buckets)
// ---------------------------------------------------------------------------

export type StorageBucket = 'events' | 'gallery' | 'activities' | 'team' | 'organization';

export async function uploadSingleImage(
  file: File,
  bucket: StorageBucket,
  replacePath = ''
): Promise<{ bucket: string; storagePath: string; publicUrl: string }> {
  const form = new FormData();
  form.append('image', file);
  form.append('bucket', bucket);
  if (replacePath) form.append('replace_path', replacePath);

  return request('/storage/upload', { method: 'POST', body: form });
}

export async function uploadMultipleImages(
  files: File[],
  bucket: StorageBucket
): Promise<{ uploaded: { bucket: string; storagePath: string; publicUrl: string }[] }> {
  const form = new FormData();
  for (const file of files) {
    form.append('images', file);
  }
  form.append('bucket', bucket);

  return request('/storage/upload-multiple', { method: 'POST', body: form });
}

export async function deleteStorageObject(storagePath: string, bucket: StorageBucket): Promise<void> {
  await request('/storage/object', {
    method: 'DELETE',
    body: JSON.stringify({ storage_path: storagePath, bucket }),
  });
}

// ---------------------------------------------------------------------------
// Generic CRUD Helpers
// ---------------------------------------------------------------------------

export const adminApi = {
  // Events
  listEvents: () => request<EventRecord[]>('/events/admin/all'),
  createEvent: (body: Partial<EventRecord>) =>
    request<EventRecord>('/events', { method: 'POST', body: JSON.stringify(body) }),
  updateEvent: (id: string, body: Partial<EventRecord>) =>
    request<EventRecord>(`/events/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  toggleEventPublish: (id: string, is_published: boolean) =>
    request<EventRecord>(`/events/${id}/publish`, {
      method: 'PATCH',
      body: JSON.stringify({ is_published }),
    }),
  deleteEvent: (id: string) => request(`/events/${id}`, { method: 'DELETE' }),

  // Gallery & Albums
  listGallery: () => request<GalleryRecord[]>('/gallery/admin/all'),
  createGallery: (body: Partial<GalleryRecord>) =>
    request<GalleryRecord>('/gallery', { method: 'POST', body: JSON.stringify(body) }),
  updateGallery: (id: string, body: Partial<GalleryRecord>) =>
    request<GalleryRecord>(`/gallery/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  toggleGalleryPublish: (id: string, is_published: boolean) =>
    request<GalleryRecord>(`/gallery/${id}/publish`, {
      method: 'PATCH',
      body: JSON.stringify({ is_published }),
    }),
  deleteGallery: (id: string) => request(`/gallery/${id}`, { method: 'DELETE' }),

  listAlbums: () => request<AlbumRecord[]>('/albums/admin/all'),
  createAlbum: (body: Partial<AlbumRecord>) =>
    request<AlbumRecord>('/albums', { method: 'POST', body: JSON.stringify(body) }),
  updateAlbum: (id: string, body: Partial<AlbumRecord>) =>
    request<AlbumRecord>(`/albums/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  toggleAlbumPublish: (id: string, is_published: boolean) =>
    request<AlbumRecord>(`/albums/${id}/publish`, {
      method: 'PATCH',
      body: JSON.stringify({ is_published }),
    }),
  deleteAlbum: (id: string) => request(`/albums/${id}`, { method: 'DELETE' }),

  // Activities
  listActivities: () => request<ActivityRecord[]>('/activities/admin/all'),
  createActivity: (body: Partial<ActivityRecord>) =>
    request<ActivityRecord>('/activities', { method: 'POST', body: JSON.stringify(body) }),
  updateActivity: (id: string, body: Partial<ActivityRecord>) =>
    request<ActivityRecord>(`/activities/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  toggleActivityPublish: (id: string, is_published: boolean) =>
    request<ActivityRecord>(`/activities/${id}/publish`, {
      method: 'PATCH',
      body: JSON.stringify({ is_published }),
    }),
  deleteActivity: (id: string) => request(`/activities/${id}`, { method: 'DELETE' }),

  // Team
  listTeam: () => request<TeamRecord[]>('/team/admin/all'),
  createTeam: (body: Partial<TeamRecord>) =>
    request<TeamRecord>('/team', { method: 'POST', body: JSON.stringify(body) }),
  updateTeam: (id: string, body: Partial<TeamRecord>) =>
    request<TeamRecord>(`/team/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  toggleTeamPublish: (id: string, is_published: boolean) =>
    request<TeamRecord>(`/team/${id}/publish`, {
      method: 'PATCH',
      body: JSON.stringify({ is_published }),
    }),
  deleteTeam: (id: string) => request(`/team/${id}`, { method: 'DELETE' }),

  // Announcements
  listAnnouncements: () => request<AnnouncementRecord[]>('/announcements/admin/all'),
  createAnnouncement: (body: Partial<AnnouncementRecord>) =>
    request<AnnouncementRecord>('/announcements', { method: 'POST', body: JSON.stringify(body) }),
  updateAnnouncement: (id: string, body: Partial<AnnouncementRecord>) =>
    request<AnnouncementRecord>(`/announcements/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),
  toggleAnnouncementPublish: (id: string, is_published: boolean) =>
    request<AnnouncementRecord>(`/announcements/${id}/publish`, {
      method: 'PATCH',
      body: JSON.stringify({ is_published }),
    }),
  deleteAnnouncement: (id: string) => request(`/announcements/${id}`, { method: 'DELETE' }),

  // Settings & About
  getSettings: () => request<OrganizationSettingsRecord>('/settings', {}, false),
  updateSettings: (body: Partial<OrganizationSettingsRecord>) =>
    request<OrganizationSettingsRecord>('/settings', { method: 'PUT', body: JSON.stringify(body) }),

  // Contact Messages & Volunteers
  listContacts: () => request<ContactMessageRecord[]>('/contact/admin/all'),
  updateContact: (id: string, body: { is_read?: boolean; status?: string }) =>
    request<ContactMessageRecord>(`/contact/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteContact: (id: string) => request(`/contact/${id}`, { method: 'DELETE' }),

  listVolunteers: () => request<VolunteerRecord[]>('/volunteers/admin/all'),
  updateVolunteer: (id: string, status: string) =>
    request<VolunteerRecord>(`/volunteers/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  deleteVolunteer: (id: string) => request(`/volunteers/${id}`, { method: 'DELETE' }),
};
