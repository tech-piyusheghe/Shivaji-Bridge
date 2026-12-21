export type ActivityCategory =
  | 'blood-donation'
  | 'tree-plantation'
  | 'dahi-handi'
  | 'garba'
  | 'community'
  | 'vip'
  | 'other';

export type PageRoute =
  | 'home'
  | 'about'
  | 'activities'
  | 'gallery'
  | 'events'
  | 'team'
  | 'contact'
  | 'join';

export interface ActivityItem {
  id: string;
  title: string;
  slug: string;
  category: ActivityCategory;
  categoryLabel: string;
  traditionYears?: string;
  year: string;
  imageUrl: string;
  storagePath?: string;
  galleryImages?: string[];
  shortDesc: string;
  fullDesc: string;
  dateText: string;
  location: string;
  highlights?: string[];
  status: 'upcoming' | 'completed' | 'ongoing';
  isFeatured: boolean;
  isPublished?: boolean;
  sortOrder?: number;
}

export interface EventScheduleItem {
  id: string;
  title: string;
  category: string;
  status: 'upcoming' | 'previous';
  badgeText: string;
  date: string;
  time?: string;
  venue: string;
  description: string;
  imageUrl: string;
  storagePath?: string;
  highlights: string[];
  isPublished?: boolean;
  sortOrder?: number;
}

export interface PhotoAlbum {
  id: string;
  title: string;
  eventName: string;
  date: string;
  description: string;
  coverImageUrl: string;
  storagePath?: string;
  category: ActivityCategory;
  year: string;
  isPublished?: boolean;
  sortOrder?: number;
}

export interface GalleryImage {
  id: string;
  albumId?: string;
  title: string;
  category: ActivityCategory;
  categoryLabel: string;
  year: string;
  imageUrl: string;
  storagePath?: string;
  description?: string;
  isFeatured?: boolean;
  isPublished?: boolean;
  sortOrder?: number;
}

export interface TeamMember {
  id: string;
  name: string;
  designation: string;
  roleCategory: 'core' | 'director';
  phone?: string;
  photoUrl?: string;
  storagePath?: string;
  bio?: string;
  orderIndex: number;
  isPublished?: boolean;
}

export interface AnnouncementItem {
  id: string;
  title: string;
  content: string;
  badge: string;
  publishDate: string;
  isPublished?: boolean;
  sortOrder?: number;
}

export interface ContactInquiryPayload {
  fullName: string;
  mobile: string;
  email?: string;
  subject: string;
  message: string;
}

export interface ContactMessageRecord extends ContactInquiryPayload {
  id: string;
  isRead: boolean;
  status: 'new' | 'in_progress' | 'resolved';
  createdAt: string;
}

export interface VolunteerPayload {
  fullName: string;
  mobile: string;
  email?: string;
  age: string;
  address: string;
  bloodGroup: string;
  occupation?: string;
  interestAreas: string[];
  message?: string;
}

export interface VolunteerApplicationRecord extends VolunteerPayload {
  id: string;
  status: 'pending' | 'contacted' | 'approved';
  createdAt: string;
}

export interface AdminProfile {
  id: string;
  email: string;
  fullName: string;
  role: 'super_admin' | 'admin';
  isActive: boolean;
}

export interface OrganizationSettings {
  organizationName: string;
  shortName: string;
  tagline: string;
  footerTagline: string;
  heroSubtitle: string;
  contactPhone: string;
  contactPhoneAlt?: string;
  contactEmail: string;
  officeAddress: string;
  whatsappNumber: string;
  facebookUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
  stats: {
    garbaYears: string;
    dahiHandiYears: string;
    totalVolunteers: string;
    totalBeneficiaries: string;
  };
  about: {
    title: string;
    subtitle: string;
    historyHeading: string;
    historyParagraph1: string;
    historyParagraph2: string;
    vision: string;
    mission: string;
    values: string;
    pillars: string[];
  };
}
