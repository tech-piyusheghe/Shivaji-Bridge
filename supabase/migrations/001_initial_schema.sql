-- ============================================================================
-- Migration 001: Initial Schema for Shree Chhatrapati Shivaji Brigade, Nagpur
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE SCHEMA IF NOT EXISTS private;

REVOKE ALL ON SCHEMA private FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO authenticated;

-- Shared updated_at trigger function with locked search_path
CREATE OR REPLACE FUNCTION private.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- 1. Admin Profiles (linked to Supabase Auth users)
CREATE TABLE IF NOT EXISTS public.admin_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL DEFAULT 'Administrator',
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('super_admin', 'admin')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Organization Settings & About Content (single active record 'current')
CREATE TABLE IF NOT EXISTS public.organization_settings (
  id TEXT PRIMARY KEY DEFAULT 'current',
  organization_name TEXT NOT NULL,
  short_name TEXT NOT NULL,
  tagline TEXT NOT NULL,
  footer_tagline TEXT NOT NULL,
  hero_subtitle TEXT NOT NULL,
  contact_phone TEXT NOT NULL,
  contact_phone_alt TEXT,
  contact_email TEXT NOT NULL,
  office_address TEXT NOT NULL,
  whatsapp_number TEXT NOT NULL,
  facebook_url TEXT NOT NULL DEFAULT '',
  instagram_url TEXT NOT NULL DEFAULT '',
  youtube_url TEXT NOT NULL DEFAULT '',
  garba_years TEXT NOT NULL DEFAULT '१७+ वर्षे',
  dahi_handi_years TEXT NOT NULL DEFAULT '३+ वर्षे',
  total_volunteers TEXT NOT NULL DEFAULT '५००+',
  total_beneficiaries TEXT NOT NULL DEFAULT '१५,०००+',
  about_title TEXT NOT NULL,
  about_subtitle TEXT NOT NULL,
  about_history_heading TEXT NOT NULL,
  about_history_p1 TEXT NOT NULL,
  about_history_p2 TEXT NOT NULL,
  about_vision TEXT NOT NULL,
  about_mission TEXT NOT NULL,
  about_values TEXT NOT NULL,
  about_pillars TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  logo_url TEXT NOT NULL DEFAULT '/images/logo.jpg',
  logo_storage_path TEXT,
  hero_image_url TEXT NOT NULL DEFAULT '/images/hero_banner.jpg',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Activities (Our Activities / प्रमुख उपक्रम)
CREATE TABLE IF NOT EXISTS public.activities (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  category TEXT NOT NULL CHECK (
    category IN ('blood-donation', 'tree-plantation', 'dahi-handi', 'garba', 'community', 'vip', 'other')
  ),
  category_label TEXT NOT NULL,
  tradition_years TEXT,
  year TEXT NOT NULL DEFAULT '२०२४',
  image_url TEXT NOT NULL,
  storage_path TEXT,
  gallery_images TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  short_desc TEXT NOT NULL,
  full_desc TEXT NOT NULL,
  date_text TEXT NOT NULL,
  location TEXT NOT NULL,
  highlights TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  status TEXT NOT NULL DEFAULT 'ongoing' CHECK (status IN ('upcoming', 'completed', 'ongoing')),
  is_featured BOOLEAN NOT NULL DEFAULT true,
  is_published BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Events (Upcoming & Previous Scheduled Events)
CREATE TABLE IF NOT EXISTS public.events (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'previous')),
  badge_text TEXT NOT NULL,
  date_text TEXT NOT NULL,
  time_text TEXT,
  venue TEXT NOT NULL,
  description TEXT NOT NULL,
  image_url TEXT NOT NULL,
  storage_path TEXT,
  highlights TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  is_published BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Photo Albums (Event-wise Gallery Albums)
CREATE TABLE IF NOT EXISTS public.photo_albums (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  event_name TEXT NOT NULL,
  date_text TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  cover_image_url TEXT NOT NULL,
  storage_path TEXT,
  category TEXT NOT NULL CHECK (
    category IN ('blood-donation', 'tree-plantation', 'dahi-handi', 'garba', 'community', 'vip', 'other')
  ),
  year TEXT NOT NULL DEFAULT '२०२४',
  is_published BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Gallery Images
CREATE TABLE IF NOT EXISTS public.gallery (
  id TEXT PRIMARY KEY,
  album_id TEXT REFERENCES public.photo_albums(id) ON DELETE SET NULL,
  event_id TEXT REFERENCES public.events(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (
    category IN ('blood-donation', 'tree-plantation', 'dahi-handi', 'garba', 'community', 'vip', 'other')
  ),
  category_label TEXT NOT NULL,
  year TEXT NOT NULL DEFAULT '२०२४',
  image_url TEXT NOT NULL,
  storage_path TEXT,
  description TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_published BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Team Members
CREATE TABLE IF NOT EXISTS public.team_members (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  designation TEXT NOT NULL,
  role_category TEXT NOT NULL DEFAULT 'core' CHECK (role_category IN ('core', 'director')),
  phone TEXT,
  photo_url TEXT,
  storage_path TEXT,
  bio TEXT,
  social_links JSONB NOT NULL DEFAULT '{}'::JSONB,
  order_index INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Announcements
CREATE TABLE IF NOT EXISTS public.announcements (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  badge TEXT NOT NULL DEFAULT 'सूचना',
  publish_date TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('normal', 'high', 'urgent')),
  is_published BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Contact Messages (submitted from ContactPage)
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  mobile TEXT NOT NULL,
  email TEXT,
  subject TEXT NOT NULL DEFAULT 'सामान्य संपर्क',
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_progress', 'resolved')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Volunteer Applications (submitted from JoinUsPage)
CREATE TABLE IF NOT EXISTS public.volunteer_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  mobile TEXT NOT NULL,
  email TEXT,
  age TEXT NOT NULL,
  address TEXT NOT NULL,
  blood_group TEXT NOT NULL DEFAULT 'O+',
  occupation TEXT,
  interest_areas TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  message TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'contacted', 'approved')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Updated_at triggers
DROP TRIGGER IF EXISTS trg_admin_profiles_updated ON public.admin_profiles;
CREATE TRIGGER trg_admin_profiles_updated BEFORE UPDATE ON public.admin_profiles FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

DROP TRIGGER IF EXISTS trg_org_settings_updated ON public.organization_settings;
CREATE TRIGGER trg_org_settings_updated BEFORE UPDATE ON public.organization_settings FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

DROP TRIGGER IF EXISTS trg_activities_updated ON public.activities;
CREATE TRIGGER trg_activities_updated BEFORE UPDATE ON public.activities FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

DROP TRIGGER IF EXISTS trg_events_updated ON public.events;
CREATE TRIGGER trg_events_updated BEFORE UPDATE ON public.events FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

DROP TRIGGER IF EXISTS trg_photo_albums_updated ON public.photo_albums;
CREATE TRIGGER trg_photo_albums_updated BEFORE UPDATE ON public.photo_albums FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

DROP TRIGGER IF EXISTS trg_gallery_updated ON public.gallery;
CREATE TRIGGER trg_gallery_updated BEFORE UPDATE ON public.gallery FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

DROP TRIGGER IF EXISTS trg_team_members_updated ON public.team_members;
CREATE TRIGGER trg_team_members_updated BEFORE UPDATE ON public.team_members FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

DROP TRIGGER IF EXISTS trg_announcements_updated ON public.announcements;
CREATE TRIGGER trg_announcements_updated BEFORE UPDATE ON public.announcements FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

DROP TRIGGER IF EXISTS trg_contact_messages_updated ON public.contact_messages;
CREATE TRIGGER trg_contact_messages_updated BEFORE UPDATE ON public.contact_messages FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

DROP TRIGGER IF EXISTS trg_volunteer_apps_updated ON public.volunteer_applications;
CREATE TRIGGER trg_volunteer_apps_updated BEFORE UPDATE ON public.volunteer_applications FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- Indexes (including FK indexes on gallery)
CREATE INDEX IF NOT EXISTS idx_activities_published_order ON public.activities (is_published, sort_order);
CREATE INDEX IF NOT EXISTS idx_events_published_status ON public.events (is_published, status, sort_order);
CREATE INDEX IF NOT EXISTS idx_gallery_published_cat ON public.gallery (is_published, category, sort_order);
CREATE INDEX IF NOT EXISTS idx_gallery_album_id ON public.gallery (album_id);
CREATE INDEX IF NOT EXISTS idx_gallery_event_id ON public.gallery (event_id);
CREATE INDEX IF NOT EXISTS idx_team_published_order ON public.team_members (is_published, order_index);
CREATE INDEX IF NOT EXISTS idx_announcements_published ON public.announcements (is_published, sort_order);
CREATE INDEX IF NOT EXISTS idx_contacts_created ON public.contact_messages (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_volunteers_created ON public.volunteer_applications (created_at DESC);
