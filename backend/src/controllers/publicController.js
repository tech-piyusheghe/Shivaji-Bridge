import { getAdminClient, publicSupabase, serviceSupabase } from '../config/supabase.js';
import { createResourceService } from '../services/crudService.js';
import { asyncHandler, HttpError } from '../utils/httpError.js';

const activitiesService = createResourceService('activities');
const eventsService = createResourceService('events');
const albumsService = createResourceService('photo_albums');
const galleryService = createResourceService('gallery');
const teamService = createResourceService('team_members', { orderBy: 'order_index' });
const announcementsService = createResourceService('announcements');

export const healthCheck = asyncHandler(async (_req, res) => {
  let dbReachable = false;
  let dbStatus = 'unchecked';
  let keyValid = false;

  try {
    const { error } = await publicSupabase
      .from('organization_settings')
      .select('id')
      .limit(1);
    dbReachable = !error;
    keyValid = !error || !String(error.message).toLowerCase().includes('api key');
    dbStatus = error ? error.message : 'connected';
  } catch (err) {
    dbStatus = err instanceof Error ? err.message : 'unreachable';
  }

  let projectHost = '';
  try {
    projectHost = new URL(process.env.SUPABASE_URL || '').hostname;
  } catch {
    projectHost = '';
  }

  res.json({
    status: 'ok',
    service: 'shivaji-brigade-backend',
    supabase: {
      configured: true,
      projectHost,
      mode: serviceSupabase ? 'service_role' : 'publishable_rls',
      keyValid,
      reachable: dbReachable,
      detail: dbStatus,
    },
    timestamp: new Date().toISOString(),
  });
});

export const getPublicBootstrap = asyncHandler(async (_req, res) => {
  const [
    settingsRes,
    activities,
    events,
    albums,
    gallery,
    team,
    announcements,
  ] = await Promise.all([
    publicSupabase.from('organization_settings').select('*').eq('id', 'current').maybeSingle(),
    activitiesService.listPublic(),
    eventsService.listPublic(),
    albumsService.listPublic(),
    galleryService.listPublic(),
    teamService.listPublic(),
    announcementsService.listPublic(),
  ]);

  if (settingsRes.error) {
    throw new HttpError(500, `Failed to load organization settings: ${settingsRes.error.message}`);
  }

  res.json({
    settings: settingsRes.data || null,
    activities,
    events,
    albums,
    gallery,
    team,
    announcements,
  });
});

export const getAdminOverview = asyncHandler(async (req, res) => {
  const client = getAdminClient(req);

  const [
    eventsRes,
    galleryRes,
    activitiesRes,
    teamRes,
    announcementsRes,
    contactsRes,
    volunteersRes,
  ] = await Promise.all([
    client.from('events').select('id, title, status, date_text, is_published, created_at').order('created_at', { ascending: false }),
    client.from('gallery').select('id, is_published'),
    client.from('activities').select('id, is_published'),
    client.from('team_members').select('id, is_published'),
    client.from('announcements').select('id, is_published'),
    client.from('contact_messages').select('id, full_name, subject, is_read, created_at').order('created_at', { ascending: false }),
    client.from('volunteer_applications').select('id, status'),
  ]);

  const events = eventsRes.data || [];
  const gallery = galleryRes.data || [];
  const activities = activitiesRes.data || [];
  const team = teamRes.data || [];
  const announcements = announcementsRes.data || [];
  const contacts = contactsRes.data || [];
  const volunteers = volunteersRes.data || [];

  res.json({
    stats: {
      totalEvents: events.length,
      upcomingEvents: events.filter((e) => e.status === 'upcoming').length,
      completedEvents: events.filter((e) => e.status === 'previous').length,
      totalGallery: gallery.length,
      publishedGallery: gallery.filter((g) => g.is_published).length,
      totalActivities: activities.length,
      publishedActivities: activities.filter((a) => a.is_published).length,
      totalTeam: team.length,
      publishedTeam: team.filter((t) => t.is_published).length,
      totalAnnouncements: announcements.length,
      publishedAnnouncements: announcements.filter((n) => n.is_published).length,
      totalContacts: contacts.length,
      unreadContacts: contacts.filter((c) => !c.is_read).length,
      totalVolunteers: volunteers.length,
      pendingVolunteers: volunteers.filter((v) => v.status === 'pending').length,
    },
    recentEvents: events.slice(0, 5),
    recentMessages: contacts.slice(0, 5),
  });
});
