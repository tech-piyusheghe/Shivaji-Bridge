export type AdminPageId =
  | 'dashboard'
  | 'events'
  | 'gallery'
  | 'activities'
  | 'team'
  | 'announcements'
  | 'about'
  | 'messages'
  | 'settings';

export type ActivityCategory =
  | 'blood-donation'
  | 'tree-plantation'
  | 'dahi-handi'
  | 'garba'
  | 'community'
  | 'vip'
  | 'other';

export interface AdminProfile {
  id: string;
  email: string;
  fullName: string;
  role: 'super_admin' | 'admin';
  isActive: boolean;
}

export interface OverviewStats {
  totalEvents: number;
  upcomingEvents: number;
  completedEvents: number;
  totalGallery: number;
  publishedGallery: number;
  totalActivities: number;
  publishedActivities: number;
  totalTeam: number;
  publishedTeam: number;
  totalAnnouncements: number;
  publishedAnnouncements: number;
  totalContacts: number;
  unreadContacts: number;
  totalVolunteers: number;
  pendingVolunteers: number;
}

export interface OverviewResponse {
  stats: OverviewStats;
  recentEvents: {
    id: string;
    title: string;
    status: string;
    date_text: string;
    is_published: boolean;
    created_at: string;
  }[];
  recentMessages: {
    id: string;
    full_name: string;
    subject: string;
    is_read: boolean;
    created_at: string;
  }[];
}

export interface EventRecord {
  id: string;
  title: string;
  category: string;
  status: 'upcoming' | 'previous';
  badge_text: string;
  date_text: string;
  time_text?: string | null;
  venue: string;
  description: string;
  image_url: string;
  storage_path?: string | null;
  highlights: string[];
  is_published: boolean;
  sort_order: number;
  created_at?: string;
}

export interface AlbumRecord {
  id: string;
  title: string;
  event_name: string;
  date_text: string;
  description: string;
  cover_image_url: string;
  storage_path?: string | null;
  category: ActivityCategory;
  year: string;
  is_published: boolean;
  sort_order: number;
}

export interface GalleryRecord {
  id: string;
  album_id?: string | null;
  event_id?: string | null;
  title: string;
  category: ActivityCategory;
  category_label: string;
  year: string;
  image_url: string;
  storage_path?: string | null;
  description?: string | null;
  is_featured: boolean;
  is_published: boolean;
  sort_order: number;
}

export interface ActivityRecord {
  id: string;
  title: string;
  slug: string;
  category: ActivityCategory;
  category_label: string;
  tradition_years?: string | null;
  year: string;
  image_url: string;
  storage_path?: string | null;
  gallery_images: string[];
  short_desc: string;
  full_desc: string;
  date_text: string;
  location: string;
  highlights: string[];
  status: 'upcoming' | 'completed' | 'ongoing';
  is_featured: boolean;
  is_published: boolean;
  sort_order: number;
}

export interface TeamRecord {
  id: string;
  name: string;
  designation: string;
  role_category: 'core' | 'director';
  phone?: string | null;
  photo_url?: string | null;
  storage_path?: string | null;
  bio?: string | null;
  social_links?: Record<string, string>;
  order_index: number;
  is_published: boolean;
}

export interface AnnouncementRecord {
  id: string;
  title: string;
  content: string;
  badge: string;
  publish_date: string;
  priority: 'normal' | 'high' | 'urgent';
  is_published: boolean;
  sort_order: number;
}

export interface OrganizationSettingsRecord {
  id: string;
  organization_name: string;
  short_name: string;
  tagline: string;
  footer_tagline: string;
  hero_subtitle: string;
  contact_phone: string;
  contact_phone_alt?: string | null;
  contact_email: string;
  office_address: string;
  whatsapp_number: string;
  facebook_url: string;
  instagram_url: string;
  youtube_url: string;
  garba_years: string;
  dahi_handi_years: string;
  total_volunteers: string;
  total_beneficiaries: string;
  about_title: string;
  about_subtitle: string;
  about_history_heading: string;
  about_history_p1: string;
  about_history_p2: string;
  about_vision: string;
  about_mission: string;
  about_values: string;
  about_pillars: string[];
  logo_url?: string;
  logo_storage_path?: string | null;
  hero_image_url?: string;
}

export interface ContactMessageRecord {
  id: string;
  full_name: string;
  mobile: string;
  email?: string | null;
  subject: string;
  message: string;
  is_read: boolean;
  status: 'new' | 'in_progress' | 'resolved';
  created_at: string;
}

export interface VolunteerRecord {
  id: string;
  full_name: string;
  mobile: string;
  email?: string | null;
  age: string;
  address: string;
  blood_group: string;
  occupation?: string | null;
  interest_areas: string[];
  message?: string | null;
  status: 'pending' | 'contacted' | 'approved';
  created_at: string;
}
