import {
  ActivityCategory,
  ActivityItem,
  AnnouncementItem,
  ContactInquiryPayload,
  EventScheduleItem,
  GalleryImage,
  OrganizationSettings,
  PhotoAlbum,
  TeamMember,
  VolunteerPayload,
} from '../types';
import {
  INITIAL_ACTIVITIES,
  INITIAL_ALBUMS,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_EVENTS_SCHEDULE,
  INITIAL_GALLERY,
  INITIAL_TEAM,
  ORGANIZATION_SETTINGS,
} from '../data/organizationData';
import { supabase } from './supabaseClient';

const RAW_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000').replace(/\/+$/, '');
const API_BASE_URL = RAW_BASE.endsWith('/api') ? RAW_BASE : `${RAW_BASE}/api`;

export interface ApiSubmissionResult {
  accepted: boolean;
  referenceId?: string;
  message: string;
}

export interface PublicBootstrapData {
  settings: OrganizationSettings;
  activities: ActivityItem[];
  events: EventScheduleItem[];
  albums: PhotoAlbum[];
  gallery: GalleryImage[];
  team: TeamMember[];
  announcements: AnnouncementItem[];
  source: 'backend' | 'supabase' | 'fallback';
}

function mapSettingsRow(row: Record<string, unknown> | null): OrganizationSettings {
  if (!row) return ORGANIZATION_SETTINGS;
  return {
    organizationName: String(row.organization_name ?? ORGANIZATION_SETTINGS.organizationName),
    shortName: String(row.short_name ?? ORGANIZATION_SETTINGS.shortName),
    tagline: String(row.tagline ?? ORGANIZATION_SETTINGS.tagline),
    footerTagline: String(row.footer_tagline ?? ORGANIZATION_SETTINGS.footerTagline),
    heroSubtitle: String(row.hero_subtitle ?? ORGANIZATION_SETTINGS.heroSubtitle),
    contactPhone: String(row.contact_phone ?? ORGANIZATION_SETTINGS.contactPhone),
    contactPhoneAlt: row.contact_phone_alt ? String(row.contact_phone_alt) : '',
    contactEmail: String(row.contact_email ?? ORGANIZATION_SETTINGS.contactEmail),
    officeAddress: String(row.office_address ?? ORGANIZATION_SETTINGS.officeAddress),
    whatsappNumber: String(row.whatsapp_number ?? ORGANIZATION_SETTINGS.whatsappNumber),
    facebookUrl: String(row.facebook_url ?? ORGANIZATION_SETTINGS.facebookUrl),
    instagramUrl: String(row.instagram_url ?? ORGANIZATION_SETTINGS.instagramUrl),
    youtubeUrl: String(row.youtube_url ?? ORGANIZATION_SETTINGS.youtubeUrl),
    stats: {
      garbaYears: String(row.garba_years ?? ORGANIZATION_SETTINGS.stats.garbaYears),
      dahiHandiYears: String(row.dahi_handi_years ?? ORGANIZATION_SETTINGS.stats.dahiHandiYears),
      totalVolunteers: String(row.total_volunteers ?? ORGANIZATION_SETTINGS.stats.totalVolunteers),
      totalBeneficiaries: String(
        row.total_beneficiaries ?? ORGANIZATION_SETTINGS.stats.totalBeneficiaries
      ),
    },
    about: {
      title: String(row.about_title ?? ORGANIZATION_SETTINGS.about.title),
      subtitle: String(row.about_subtitle ?? ORGANIZATION_SETTINGS.about.subtitle),
      historyHeading: String(row.about_history_heading ?? ORGANIZATION_SETTINGS.about.historyHeading),
      historyParagraph1: String(row.about_history_p1 ?? ORGANIZATION_SETTINGS.about.historyParagraph1),
      historyParagraph2: String(row.about_history_p2 ?? ORGANIZATION_SETTINGS.about.historyParagraph2),
      vision: String(row.about_vision ?? ORGANIZATION_SETTINGS.about.vision),
      mission: String(row.about_mission ?? ORGANIZATION_SETTINGS.about.mission),
      values: String(row.about_values ?? ORGANIZATION_SETTINGS.about.values),
      pillars: Array.isArray(row.about_pillars)
        ? (row.about_pillars as string[])
        : ORGANIZATION_SETTINGS.about.pillars,
    },
  };
}

function mapActivityRow(row: Record<string, unknown>): ActivityItem {
  return {
    id: String(row.id),
    title: String(row.title),
    slug: String(row.slug || row.id),
    category: (row.category as ActivityCategory) || 'other',
    categoryLabel: String(row.category_label || ''),
    traditionYears: row.tradition_years ? String(row.tradition_years) : undefined,
    year: String(row.year || '२०२४'),
    imageUrl: String(row.image_url || '/images/hero_banner.jpg'),
    galleryImages: Array.isArray(row.gallery_images) ? (row.gallery_images as string[]) : [],
    shortDesc: String(row.short_desc || ''),
    fullDesc: String(row.full_desc || ''),
    dateText: String(row.date_text || ''),
    location: String(row.location || ''),
    highlights: Array.isArray(row.highlights) ? (row.highlights as string[]) : [],
    status: (row.status as ActivityItem['status']) || 'ongoing',
    isFeatured: row.is_featured !== false,
  };
}

function mapEventRow(row: Record<string, unknown>): EventScheduleItem {
  return {
    id: String(row.id),
    title: String(row.title),
    category: String(row.category || ''),
    status: row.status === 'previous' ? 'previous' : 'upcoming',
    badgeText: String(row.badge_text || ''),
    date: String(row.date_text || ''),
    time: row.time_text ? String(row.time_text) : undefined,
    venue: String(row.venue || ''),
    description: String(row.description || ''),
    imageUrl: String(row.image_url || '/images/hero_banner.jpg'),
    highlights: Array.isArray(row.highlights) ? (row.highlights as string[]) : [],
  };
}

function mapAlbumRow(row: Record<string, unknown>): PhotoAlbum {
  return {
    id: String(row.id),
    title: String(row.title),
    eventName: String(row.event_name || ''),
    date: String(row.date_text || ''),
    description: String(row.description || ''),
    coverImageUrl: String(row.cover_image_url || '/images/hero_banner.jpg'),
    category: (row.category as ActivityCategory) || 'other',
    year: String(row.year || '२०२४'),
  };
}

function mapGalleryRow(row: Record<string, unknown>): GalleryImage {
  return {
    id: String(row.id),
    albumId: row.album_id ? String(row.album_id) : undefined,
    title: String(row.title),
    category: (row.category as ActivityCategory) || 'other',
    categoryLabel: String(row.category_label || ''),
    year: String(row.year || '२०२४'),
    imageUrl: String(row.image_url || ''),
    description: row.description ? String(row.description) : undefined,
    isFeatured: Boolean(row.is_featured),
  };
}

function mapTeamRow(row: Record<string, unknown>): TeamMember {
  return {
    id: String(row.id),
    name: String(row.name),
    designation: String(row.designation),
    roleCategory: row.role_category === 'director' ? 'director' : 'core',
    phone: row.phone ? String(row.phone) : undefined,
    photoUrl: row.photo_url ? String(row.photo_url) : undefined,
    bio: row.bio ? String(row.bio) : undefined,
    orderIndex: Number(row.order_index ?? 0),
  };
}

function mapAnnouncementRow(row: Record<string, unknown>): AnnouncementItem {
  return {
    id: String(row.id),
    title: String(row.title),
    content: String(row.content || ''),
    badge: String(row.badge || 'सूचना'),
    publishDate: String(row.publish_date || ''),
  };
}

async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${response.status})`);
  }
  return data as T;
}

export async function fetchPublicBootstrap(): Promise<PublicBootstrapData> {
  try {
    const res = await fetch(`${API_BASE_URL}/public/bootstrap`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const raw = (await res.json()) as {
      settings: Record<string, unknown> | null;
      activities: Record<string, unknown>[];
      events: Record<string, unknown>[];
      albums: Record<string, unknown>[];
      gallery: Record<string, unknown>[];
      team: Record<string, unknown>[];
      announcements: Record<string, unknown>[];
    };

    return {
      settings: mapSettingsRow(raw.settings),
      activities: (raw.activities || []).map(mapActivityRow),
      events: (raw.events || []).map(mapEventRow),
      albums: (raw.albums || []).map(mapAlbumRow),
      gallery: (raw.gallery || []).map(mapGalleryRow),
      team: (raw.team || []).map(mapTeamRow),
      announcements: (raw.announcements || []).map(mapAnnouncementRow),
      source: 'backend',
    };
  } catch {
    if (supabase) {
      const [settingsRes, actRes, evRes, albRes, galRes, teamRes, annRes] = await Promise.all([
        supabase.from('organization_settings').select('*').eq('id', 'current').maybeSingle(),
        supabase.from('activities').select('*').eq('is_published', true).order('sort_order'),
        supabase.from('events').select('*').eq('is_published', true).order('sort_order'),
        supabase.from('photo_albums').select('*').eq('is_published', true).order('sort_order'),
        supabase.from('gallery').select('*').eq('is_published', true).order('sort_order'),
        supabase.from('team_members').select('*').eq('is_published', true).order('order_index'),
        supabase.from('announcements').select('*').eq('is_published', true).order('sort_order'),
      ]);

      if (!settingsRes.error && !actRes.error && !evRes.error) {
        return {
          settings: mapSettingsRow(settingsRes.data as Record<string, unknown> | null),
          activities: ((actRes.data || []) as Record<string, unknown>[]).map(mapActivityRow),
          events: ((evRes.data || []) as Record<string, unknown>[]).map(mapEventRow),
          albums: ((albRes.data || []) as Record<string, unknown>[]).map(mapAlbumRow),
          gallery: ((galRes.data || []) as Record<string, unknown>[]).map(mapGalleryRow),
          team: ((teamRes.data || []) as Record<string, unknown>[]).map(mapTeamRow),
          announcements: ((annRes.data || []) as Record<string, unknown>[]).map(mapAnnouncementRow),
          source: 'supabase',
        };
      }
    }

    return {
      settings: ORGANIZATION_SETTINGS,
      activities: INITIAL_ACTIVITIES,
      events: INITIAL_EVENTS_SCHEDULE,
      albums: INITIAL_ALBUMS,
      gallery: INITIAL_GALLERY,
      team: INITIAL_TEAM,
      announcements: INITIAL_ANNOUNCEMENTS,
      source: 'fallback',
    };
  }
}

export async function submitContactInquiry(
  payload: ContactInquiryPayload
): Promise<ApiSubmissionResult> {
  const body = {
    full_name: payload.fullName,
    mobile: payload.mobile,
    email: payload.email || null,
    subject: payload.subject,
    message: payload.message,
  };

  try {
    const res = await apiPost<{ id: string; message: string }>('/contact', body);
    return { accepted: true, referenceId: res.id, message: res.message };
  } catch (apiError) {
    if (supabase) {
      const { error } = await supabase
        .from('contact_messages')
        .insert(body);
      if (!error) {
        return {
          accepted: true,
          message: 'आपला संदेश यशस्वीरीत्या प्राप्त झाला आहे. आमचे प्रतिनिधी लवकरच संपर्क साधतील.',
        };
      }
    }
    throw apiError instanceof Error ? apiError : new Error('संदेश पाठवताना त्रुटी आली.');
  }
}

export async function submitVolunteerRegistration(
  payload: VolunteerPayload
): Promise<ApiSubmissionResult> {
  const body = {
    full_name: payload.fullName,
    mobile: payload.mobile,
    email: payload.email || null,
    age: payload.age,
    address: payload.address,
    blood_group: payload.bloodGroup,
    occupation: payload.occupation || null,
    interest_areas: payload.interestAreas,
    message: payload.message || null,
  };

  try {
    const res = await apiPost<{ id: string; message: string }>('/volunteers', body);
    return { accepted: true, referenceId: res.id, message: res.message };
  } catch (apiError) {
    if (supabase) {
      const { error } = await supabase
        .from('volunteer_applications')
        .insert(body);
      if (!error) {
        return {
          accepted: true,
          message: 'आपला स्वयंसेवक नोंदणी अर्ज यशस्वीरीत्या सादर झाला आहे!',
        };
      }
    }
    throw apiError instanceof Error ? apiError : new Error('नोंदणी करताना त्रुटी आली.');
  }
}
