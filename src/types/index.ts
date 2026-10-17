export interface EventItem {
  id: string;
  title: string;
  slug: string;
  category: 'garba' | 'dahi-handi' | 'blood-donation' | 'tree-plantation' | 'community' | 'vip' | 'other';
  category_label: string;
  tradition_years?: string;
  year: string;
  image_url: string; // cover image
  gallery_images?: string[];
  short_desc: string;
  full_desc: string;
  date_text: string;
  location: string;
  status?: 'published' | 'draft' | 'archived' | 'upcoming';
  is_featured: boolean;
  published: boolean;
  created_at: string;
  updated_at?: string;
}

export interface PhotoAlbum {
  id: string;
  title: string;
  event_name?: string;
  event_id?: string;
  date?: string;
  description?: string;
  cover_image_url?: string;
  category?: 'garba' | 'dahi-handi' | 'blood-donation' | 'tree-plantation' | 'community' | 'vip' | 'other';
  year?: string;
  created_at: string;
  updated_at?: string;
}

export interface GalleryImage {
  id: string;
  album_id?: string;
  title: string;
  caption?: string;
  category: 'garba' | 'dahi-handi' | 'blood-donation' | 'tree-plantation' | 'community' | 'vip' | 'other';
  category_label: string;
  year: string;
  image_url: string;
  description?: string;
  event_id?: string;
  is_featured?: boolean;
  order_index?: number;
  created_at: string;
}

export interface AdminUser {
  id: string;
  email: string;
  role: 'super_admin' | 'admin';
  created_at: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  badge?: string;
  publish_date: string;
  is_active: boolean;
  created_at: string;
}

export interface CommitteeMember {
  id: string;
  name: string;
  designation: string;
  role_category: 'core' | 'director' | 'youth' | 'women' | 'advisory';
  phone?: string;
  photo_url: string;
  order_index: number;
  created_at: string;
}

export interface VolunteerApplication {
  id: string;
  full_name: string;
  mobile: string;
  email?: string;
  age: string;
  address: string;
  blood_group?: string;
  occupation?: string;
  interest_areas: string[];
  message?: string;
  status: 'pending' | 'contacted' | 'approved';
  created_at: string;
}

export interface ContactMessage {
  id: string;
  full_name: string;
  mobile: string;
  email?: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface WebsiteSettings {
  id: string;
  organization_name: string;
  tagline: string;
  footer_tagline: string;
  contact_phone: string;
  contact_phone_alt?: string;
  contact_email: string;
  office_address: string;
  whatsapp_number: string;
  facebook_url?: string;
  instagram_url?: string;
  youtube_url?: string;
  garba_years: string;
  dahi_handi_years: string;
  total_volunteers: string;
  total_beneficiaries: string;
  hero_title: string;
  hero_subtitle: string;
  // About Page Customizable Content
  about_title?: string;
  about_subtitle?: string;
  about_history_heading?: string;
  about_history_p1?: string;
  about_history_p2?: string;
  about_vision?: string;
  about_mission?: string;
  about_values?: string;
  about_tag1?: string;
  about_tag2?: string;
  about_tag3?: string;
}
