-- ============================================================================
-- Migration 002: Row Level Security (RLS), Grants, Realtime & Storage Policies
-- ============================================================================

-- Admin verification helper inside private (non-exposed) schema
CREATE OR REPLACE FUNCTION private.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT (SELECT auth.uid()) IS NOT NULL
    AND EXISTS (
      SELECT 1
      FROM public.admin_profiles
      WHERE id = (SELECT auth.uid())
        AND is_active = true
        AND role IN ('super_admin', 'admin')
    );
$$;

REVOKE ALL ON FUNCTION private.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.is_admin() TO anon, authenticated;

-- Explicit Data API schema & table privileges (RLS enforces row-level rules)
GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT SELECT ON
  public.organization_settings,
  public.activities,
  public.events,
  public.photo_albums,
  public.gallery,
  public.team_members,
  public.announcements
TO anon, authenticated;

GRANT INSERT ON
  public.contact_messages,
  public.volunteer_applications
TO anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON
  public.organization_settings,
  public.activities,
  public.events,
  public.photo_albums,
  public.gallery,
  public.team_members,
  public.announcements,
  public.contact_messages,
  public.volunteer_applications
TO authenticated;

GRANT SELECT ON public.admin_profiles TO authenticated;

-- Enable RLS on all tables
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organization_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.photo_albums ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.volunteer_applications ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- admin_profiles policies (No public listing or registration)
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admins can read own profile" ON public.admin_profiles;
CREATE POLICY "Admins can read own profile"
  ON public.admin_profiles FOR SELECT
  TO authenticated
  USING (id = (SELECT auth.uid()));

-- ----------------------------------------------------------------------------
-- organization_settings policies (non-overlapping SELECT / INSERT / UPDATE / DELETE)
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can read organization settings" ON public.organization_settings;
CREATE POLICY "Public can read organization settings"
  ON public.organization_settings FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admins can insert organization settings" ON public.organization_settings;
CREATE POLICY "Admins can insert organization settings"
  ON public.organization_settings FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "Admins can update organization settings" ON public.organization_settings;
CREATE POLICY "Admins can update organization settings"
  ON public.organization_settings FOR UPDATE
  TO authenticated
  USING ((SELECT private.is_admin()))
  WITH CHECK ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "Admins can delete organization settings" ON public.organization_settings;
CREATE POLICY "Admins can delete organization settings"
  ON public.organization_settings FOR DELETE
  TO authenticated
  USING ((SELECT private.is_admin()));

-- ----------------------------------------------------------------------------
-- Activities
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public read published activities" ON public.activities;
CREATE POLICY "Public read published activities"
  ON public.activities FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR (SELECT private.is_admin()));

DROP POLICY IF EXISTS "Admins insert activities" ON public.activities;
CREATE POLICY "Admins insert activities"
  ON public.activities FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "Admins update activities" ON public.activities;
CREATE POLICY "Admins update activities"
  ON public.activities FOR UPDATE
  TO authenticated
  USING ((SELECT private.is_admin()))
  WITH CHECK ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "Admins delete activities" ON public.activities;
CREATE POLICY "Admins delete activities"
  ON public.activities FOR DELETE
  TO authenticated
  USING ((SELECT private.is_admin()));

-- ----------------------------------------------------------------------------
-- Events
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public read published events" ON public.events;
CREATE POLICY "Public read published events"
  ON public.events FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR (SELECT private.is_admin()));

DROP POLICY IF EXISTS "Admins insert events" ON public.events;
CREATE POLICY "Admins insert events"
  ON public.events FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "Admins update events" ON public.events;
CREATE POLICY "Admins update events"
  ON public.events FOR UPDATE
  TO authenticated
  USING ((SELECT private.is_admin()))
  WITH CHECK ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "Admins delete events" ON public.events;
CREATE POLICY "Admins delete events"
  ON public.events FOR DELETE
  TO authenticated
  USING ((SELECT private.is_admin()));

-- ----------------------------------------------------------------------------
-- Photo Albums
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public read published albums" ON public.photo_albums;
CREATE POLICY "Public read published albums"
  ON public.photo_albums FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR (SELECT private.is_admin()));

DROP POLICY IF EXISTS "Admins insert albums" ON public.photo_albums;
CREATE POLICY "Admins insert albums"
  ON public.photo_albums FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "Admins update albums" ON public.photo_albums;
CREATE POLICY "Admins update albums"
  ON public.photo_albums FOR UPDATE
  TO authenticated
  USING ((SELECT private.is_admin()))
  WITH CHECK ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "Admins delete albums" ON public.photo_albums;
CREATE POLICY "Admins delete albums"
  ON public.photo_albums FOR DELETE
  TO authenticated
  USING ((SELECT private.is_admin()));

-- ----------------------------------------------------------------------------
-- Gallery
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public read published gallery" ON public.gallery;
CREATE POLICY "Public read published gallery"
  ON public.gallery FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR (SELECT private.is_admin()));

DROP POLICY IF EXISTS "Admins insert gallery" ON public.gallery;
CREATE POLICY "Admins insert gallery"
  ON public.gallery FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "Admins update gallery" ON public.gallery;
CREATE POLICY "Admins update gallery"
  ON public.gallery FOR UPDATE
  TO authenticated
  USING ((SELECT private.is_admin()))
  WITH CHECK ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "Admins delete gallery" ON public.gallery;
CREATE POLICY "Admins delete gallery"
  ON public.gallery FOR DELETE
  TO authenticated
  USING ((SELECT private.is_admin()));

-- ----------------------------------------------------------------------------
-- Team Members
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public read published team" ON public.team_members;
CREATE POLICY "Public read published team"
  ON public.team_members FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR (SELECT private.is_admin()));

DROP POLICY IF EXISTS "Admins insert team" ON public.team_members;
CREATE POLICY "Admins insert team"
  ON public.team_members FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "Admins update team" ON public.team_members;
CREATE POLICY "Admins update team"
  ON public.team_members FOR UPDATE
  TO authenticated
  USING ((SELECT private.is_admin()))
  WITH CHECK ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "Admins delete team" ON public.team_members;
CREATE POLICY "Admins delete team"
  ON public.team_members FOR DELETE
  TO authenticated
  USING ((SELECT private.is_admin()));

-- ----------------------------------------------------------------------------
-- Announcements
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public read published announcements" ON public.announcements;
CREATE POLICY "Public read published announcements"
  ON public.announcements FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR (SELECT private.is_admin()));

DROP POLICY IF EXISTS "Admins insert announcements" ON public.announcements;
CREATE POLICY "Admins insert announcements"
  ON public.announcements FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "Admins update announcements" ON public.announcements;
CREATE POLICY "Admins update announcements"
  ON public.announcements FOR UPDATE
  TO authenticated
  USING ((SELECT private.is_admin()))
  WITH CHECK ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "Admins delete announcements" ON public.announcements;
CREATE POLICY "Admins delete announcements"
  ON public.announcements FOR DELETE
  TO authenticated
  USING ((SELECT private.is_admin()));

-- ----------------------------------------------------------------------------
-- Contact Messages (Private: Public insert only with validation; Admin read/update/delete)
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public submit contact messages" ON public.contact_messages;
CREATE POLICY "Public submit contact messages"
  ON public.contact_messages FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    length(trim(full_name)) > 0
    AND length(regexp_replace(mobile, '\D', '', 'g')) >= 10
    AND length(trim(message)) > 0
  );

DROP POLICY IF EXISTS "Admins read contact messages" ON public.contact_messages;
CREATE POLICY "Admins read contact messages"
  ON public.contact_messages FOR SELECT
  TO authenticated
  USING ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "Admins update contact messages" ON public.contact_messages;
CREATE POLICY "Admins update contact messages"
  ON public.contact_messages FOR UPDATE
  TO authenticated
  USING ((SELECT private.is_admin()))
  WITH CHECK ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "Admins delete contact messages" ON public.contact_messages;
CREATE POLICY "Admins delete contact messages"
  ON public.contact_messages FOR DELETE
  TO authenticated
  USING ((SELECT private.is_admin()));

-- ----------------------------------------------------------------------------
-- Volunteer Applications (Private: Public insert only with validation; Admin read/update/delete)
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public submit volunteer applications" ON public.volunteer_applications;
CREATE POLICY "Public submit volunteer applications"
  ON public.volunteer_applications FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    length(trim(full_name)) > 0
    AND length(regexp_replace(mobile, '\D', '', 'g')) >= 10
    AND coalesce(array_length(interest_areas, 1), 0) >= 1
  );

DROP POLICY IF EXISTS "Admins read volunteer applications" ON public.volunteer_applications;
CREATE POLICY "Admins read volunteer applications"
  ON public.volunteer_applications FOR SELECT
  TO authenticated
  USING ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "Admins update volunteer applications" ON public.volunteer_applications;
CREATE POLICY "Admins update volunteer applications"
  ON public.volunteer_applications FOR UPDATE
  TO authenticated
  USING ((SELECT private.is_admin()))
  WITH CHECK ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "Admins delete volunteer applications" ON public.volunteer_applications;
CREATE POLICY "Admins delete volunteer applications"
  ON public.volunteer_applications FOR DELETE
  TO authenticated
  USING ((SELECT private.is_admin()));

-- ----------------------------------------------------------------------------
-- Supabase Storage Bucket: brigade-media
-- Organized by folders: events/, gallery/, activities/, team/, organization/
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'brigade-media',
  'brigade-media',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read organization media" ON storage.objects;
CREATE POLICY "Public read organization media"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'brigade-media');

DROP POLICY IF EXISTS "Admins upload organization media" ON storage.objects;
CREATE POLICY "Admins upload organization media"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'brigade-media' AND (SELECT private.is_admin()));

DROP POLICY IF EXISTS "Admins update organization media" ON storage.objects;
CREATE POLICY "Admins update organization media"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'brigade-media' AND (SELECT private.is_admin()))
  WITH CHECK (bucket_id = 'brigade-media' AND (SELECT private.is_admin()));

DROP POLICY IF EXISTS "Admins delete organization media" ON storage.objects;
CREATE POLICY "Admins delete organization media"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'brigade-media' AND (SELECT private.is_admin()));

-- ----------------------------------------------------------------------------
-- Enable Supabase Realtime for live public website synchronization
-- ----------------------------------------------------------------------------
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'organization_settings',
    'activities',
    'events',
    'photo_albums',
    'gallery',
    'team_members',
    'announcements'
  ]
  LOOP
    IF NOT EXISTS (
      SELECT 1
      FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime'
        AND schemaname = 'public'
        AND tablename = tbl
    ) THEN
      EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', tbl);
    END IF;
  END LOOP;
END $$;
