-- =========================================================================
-- श्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटना, नागपूर
-- Supabase PostgreSQL Schema, Storage Setup & Security Policies (RLS)
-- =========================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =========================================================================
-- 2. ADMIN USERS & AUTHORIZATION
-- =========================================================================

CREATE TABLE IF NOT EXISTS public.admin_users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('super_admin', 'admin')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Helper function to check if current authenticated user is an authorized admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_users WHERE id = auth.uid()
  );
$$;

-- RLS for admin_users
DROP POLICY IF EXISTS "Admins can view admin_users list" ON public.admin_users;
DROP POLICY IF EXISTS "Users can view their own admin status" ON public.admin_users;
CREATE POLICY "Users can view their own admin status"
  ON public.admin_users FOR SELECT
  TO authenticated
  USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "Users can insert themselves if first admin" ON public.admin_users;
CREATE POLICY "Users can insert themselves if first admin"
  ON public.admin_users FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = id AND (
      NOT EXISTS (SELECT 1 FROM public.admin_users) OR
      email = 'admin@shivajibrigade.org'
    )
  );

-- Automatic trigger to grant super_admin to official organization admin on signup
CREATE OR REPLACE FUNCTION public.handle_new_admin_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.email = 'admin@shivajibrigade.org' THEN
    INSERT INTO public.admin_users (id, email, role)
    VALUES (NEW.id, NEW.email, 'super_admin')
    ON CONFLICT (id) DO UPDATE SET role = 'super_admin';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created_admin ON auth.users;

-- 2.2 Bootstrap default super_admin into auth.users (if not already present)
DO $$
DECLARE
  v_user_id UUID;
BEGIN
  -- Fix any null token columns that crash GoTrue
  UPDATE auth.users
  SET 
    confirmation_token = COALESCE(confirmation_token, ''),
    recovery_token = COALESCE(recovery_token, ''),
    email_change_token_new = COALESCE(email_change_token_new, ''),
    email_change = COALESCE(email_change, ''),
    email_change_token_current = COALESCE(email_change_token_current, ''),
    reauthentication_token = COALESCE(reauthentication_token, ''),
    aud = 'authenticated',
    role = 'authenticated'
  WHERE confirmation_token IS NULL 
     OR recovery_token IS NULL 
     OR email_change IS NULL;

  SELECT id INTO v_user_id FROM auth.users WHERE email = 'admin@shivajibrigade.org';
  
  IF v_user_id IS NULL THEN
    v_user_id := gen_random_uuid();
    INSERT INTO auth.users (
      instance_id,
      id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      recovery_sent_at,
      last_sign_in_at,
      raw_app_meta_data,
      raw_user_meta_data,
      created_at,
      updated_at,
      confirmation_token,
      email_change,
      email_change_token_new,
      email_change_token_current,
      recovery_token,
      reauthentication_token
    ) VALUES (
      '00000000-0000-0000-0000-000000000000',
      v_user_id,
      'authenticated',
      'authenticated',
      'admin@shivajibrigade.org',
      crypt('Shivaji@1674', gen_salt('bf')),
      NOW(),
      NOW(),
      NOW(),
      '{"provider":"email","providers":["email"]}',
      '{"full_name":"मुख्य प्रशासक"}',
      NOW(),
      NOW(),
      '',
      '',
      '',
      '',
      '',
      ''
    );
  ELSE
    UPDATE auth.users
    SET 
      encrypted_password = crypt('Shivaji@1674', gen_salt('bf')),
      email_confirmed_at = COALESCE(email_confirmed_at, NOW()),
      confirmation_token = '',
      recovery_token = '',
      email_change_token_new = '',
      email_change = '',
      email_change_token_current = '',
      reauthentication_token = '',
      aud = 'authenticated',
      role = 'authenticated'
    WHERE id = v_user_id;
  END IF;

  INSERT INTO public.admin_users (id, email, role)
  VALUES (v_user_id, 'admin@shivajibrigade.org', 'super_admin')
  ON CONFLICT (id) DO UPDATE SET role = 'super_admin';

  INSERT INTO public.admin_users (id, email, role)
  SELECT id, email, 'super_admin'
  FROM auth.users
  ON CONFLICT (id) DO UPDATE SET role = 'super_admin';
END;
$$;

-- =========================================================================
-- 3. CONTENT TABLES
-- =========================================================================

-- 3.1 Website Settings Table
CREATE TABLE IF NOT EXISTS public.website_settings (
  id TEXT PRIMARY KEY DEFAULT 'current',
  organization_name TEXT NOT NULL DEFAULT 'श्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटना, नागपूर',
  tagline TEXT NOT NULL DEFAULT 'समाजसेवा, संस्कृती, एकता आणि जनकल्याण!',
  footer_tagline TEXT NOT NULL DEFAULT 'स्वराज्याच्या प्रेरणेतून, समाजसेवेच्या वाटेवर!',
  contact_phone TEXT NOT NULL DEFAULT '+91 98765 43210',
  contact_phone_alt TEXT DEFAULT '+91 91234 56789',
  contact_email TEXT NOT NULL DEFAULT 'info@shivajibrigadenagpur.org',
  office_address TEXT NOT NULL DEFAULT 'पारडी, नागपूर, महाराष्ट्र - ४४००३५',
  whatsapp_number TEXT NOT NULL DEFAULT '919876543210',
  facebook_url TEXT DEFAULT 'https://facebook.com',
  instagram_url TEXT DEFAULT 'https://instagram.com',
  youtube_url TEXT DEFAULT 'https://youtube.com',
  garba_years TEXT NOT NULL DEFAULT '१७ वर्षांची परंपरा',
  dahi_handi_years TEXT NOT NULL DEFAULT '३ वर्षांची परंपरा',
  total_volunteers TEXT NOT NULL DEFAULT '५००+',
  total_beneficiaries TEXT NOT NULL DEFAULT '१५,०००+',
  hero_title TEXT NOT NULL DEFAULT 'श्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटना, नागपूर',
  hero_subtitle TEXT NOT NULL DEFAULT 'समाजसेवा, संस्कृती, एकता आणि जनकल्याण!',
  -- About Page Content
  about_title TEXT DEFAULT 'आमच्याबद्दल माहिती',
  about_subtitle TEXT DEFAULT 'श्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटना, नागपूर — १७ वर्षांची अविरत समाजसेवा आणि संस्कृती जतन',
  about_history_heading TEXT DEFAULT 'छत्रपती शिवाजी महाराजांच्या लोककल्याणकारी विचारांची प्रेरणा',
  about_history_p1 TEXT DEFAULT 'नागपूरच्या ऐतिहासिक भूमीत २००७ साली काही निष्ठावंत आणि समाजहितैषी तरुणांनी एकत्र येऊन श्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटना ची स्थापना केली.',
  about_history_p2 TEXT DEFAULT 'गेल्या १७ वर्षांत संघटनेने नागपुरात भव्य गरबा महोत्सवाचे यशस्वी आयोजन करून एक सुरक्षित आणि कौटुंबिक वातावरण निर्माण केले आहे.',
  about_vision TEXT DEFAULT 'एक असा सुसंस्कृत, स्वावलंबी आणि जागरूक समाज घडवणे, जिथे प्रत्येक युवकामध्ये छत्रपती शिवाजी महाराजांचे शौर्य रुजलेले असेल.',
  about_mission TEXT DEFAULT 'नागपूर व विदर्भातील उपेक्षित घटकांना शिक्षण, आरोग्य, आपत्कालीन मदत पुरवणे.',
  about_values TEXT DEFAULT 'पारदर्शकता, बंधुभाव, महिलांचा सन्मान, निस्वार्थ सेवा आणि निसर्गाचे संरक्षण.',
  about_tag1 TEXT DEFAULT 'बिगर राजकीय संघटना',
  about_tag2 TEXT DEFAULT 'सर्वधर्मीय सामाजिक ऐक्य',
  about_tag3 TEXT DEFAULT 'युवक सक्षमीकरण',
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3.2 Events Table
CREATE TABLE IF NOT EXISTS public.events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('garba', 'dahi-handi', 'blood-donation', 'tree-plantation', 'community', 'vip', 'other')),
  category_label TEXT NOT NULL,
  tradition_years TEXT,
  year TEXT NOT NULL DEFAULT '२०२४',
  image_url TEXT NOT NULL,
  gallery_images TEXT[] DEFAULT '{}',
  short_desc TEXT NOT NULL,
  full_desc TEXT NOT NULL,
  date_text TEXT NOT NULL,
  location TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'draft', 'archived', 'upcoming')),
  is_featured BOOLEAN DEFAULT true,
  published BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3.3 Photo Albums Table
CREATE TABLE IF NOT EXISTS public.photo_albums (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  event_name TEXT,
  event_id UUID REFERENCES public.events(id) ON DELETE SET NULL,
  date TEXT,
  description TEXT,
  cover_image_url TEXT,
  category TEXT DEFAULT 'other',
  year TEXT DEFAULT '२०२४',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3.4 Gallery Images Table
CREATE TABLE IF NOT EXISTS public.gallery_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  album_id UUID REFERENCES public.photo_albums(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  caption TEXT,
  category TEXT NOT NULL CHECK (category IN ('garba', 'dahi-handi', 'blood-donation', 'tree-plantation', 'community', 'vip', 'other')),
  category_label TEXT NOT NULL,
  year TEXT NOT NULL DEFAULT '२०२४',
  image_url TEXT NOT NULL,
  description TEXT,
  event_id UUID REFERENCES public.events(id) ON DELETE SET NULL,
  is_featured BOOLEAN DEFAULT false,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3.5 Announcements Table
CREATE TABLE IF NOT EXISTS public.announcements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  badge TEXT DEFAULT 'महत्त्वाची सूचना',
  publish_date TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3.6 Committee Members Table
CREATE TABLE IF NOT EXISTS public.committee_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  designation TEXT NOT NULL,
  role_category TEXT NOT NULL CHECK (role_category IN ('core', 'director', 'youth', 'women', 'advisory')),
  phone TEXT,
  photo_url TEXT NOT NULL,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3.7 Volunteer Applications Table
CREATE TABLE IF NOT EXISTS public.volunteer_applications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name TEXT NOT NULL,
  mobile TEXT NOT NULL,
  email TEXT,
  age TEXT NOT NULL,
  address TEXT NOT NULL,
  blood_group TEXT,
  occupation TEXT,
  interest_areas TEXT[] NOT NULL DEFAULT '{}',
  message TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'contacted', 'approved')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3.8 Contact Messages Table
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name TEXT NOT NULL,
  mobile TEXT NOT NULL,
  email TEXT,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =========================================================================
-- 4. ROW LEVEL SECURITY (RLS) POLICIES
-- =========================================================================

ALTER TABLE public.website_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.photo_albums ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.committee_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.volunteer_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- Website Settings Policies
CREATE POLICY "Public can view website settings"
  ON public.website_settings FOR SELECT
  USING (true);

CREATE POLICY "Admin can update website settings"
  ON public.website_settings FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin can insert website settings"
  ON public.website_settings FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

-- Events Policies
CREATE POLICY "Public can view published events"
  ON public.events FOR SELECT
  USING (published = true OR public.is_admin());

CREATE POLICY "Admin can insert events"
  ON public.events FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin can update events"
  ON public.events FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin can delete events"
  ON public.events FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- Photo Albums Policies
CREATE POLICY "Public can view photo albums"
  ON public.photo_albums FOR SELECT
  USING (true);

CREATE POLICY "Admin can insert photo albums"
  ON public.photo_albums FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin can update photo albums"
  ON public.photo_albums FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin can delete photo albums"
  ON public.photo_albums FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- Gallery Images Policies
CREATE POLICY "Public can view gallery images"
  ON public.gallery_images FOR SELECT
  USING (true);

CREATE POLICY "Admin can insert gallery images"
  ON public.gallery_images FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin can update gallery images"
  ON public.gallery_images FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin can delete gallery images"
  ON public.gallery_images FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- Announcements Policies
CREATE POLICY "Public can view announcements"
  ON public.announcements FOR SELECT
  USING (is_active = true OR public.is_admin());

CREATE POLICY "Admin can insert announcements"
  ON public.announcements FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin can update announcements"
  ON public.announcements FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin can delete announcements"
  ON public.announcements FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- Committee Members Policies
CREATE POLICY "Public can view committee members"
  ON public.committee_members FOR SELECT
  USING (true);

CREATE POLICY "Admin can insert committee members"
  ON public.committee_members FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin can update committee members"
  ON public.committee_members FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin can delete committee members"
  ON public.committee_members FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- Volunteer Applications Policies (Public can register, Admin can manage)
CREATE POLICY "Public can submit volunteer application"
  ON public.volunteer_applications FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Admin can view volunteer applications"
  ON public.volunteer_applications FOR SELECT
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Admin can update volunteer applications"
  ON public.volunteer_applications FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin can delete volunteer applications"
  ON public.volunteer_applications FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- Contact Messages Policies (Public can send message, Admin can view & manage)
CREATE POLICY "Public can submit contact message"
  ON public.contact_messages FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Admin can view contact messages"
  ON public.contact_messages FOR SELECT
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Admin can update contact messages"
  ON public.contact_messages FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin can delete contact messages"
  ON public.contact_messages FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- =========================================================================
-- 5. SUPABASE STORAGE BUCKET & POLICIES ('event-photos')
-- =========================================================================

-- Create 'event-photos' public storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('event-photos', 'event-photos', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Storage Policies
CREATE POLICY "Public can view event-photos"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'event-photos');

CREATE POLICY "Admins can upload event-photos"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'event-photos' AND public.is_admin());

CREATE POLICY "Admins can update event-photos"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'event-photos' AND public.is_admin())
  WITH CHECK (bucket_id = 'event-photos' AND public.is_admin());

CREATE POLICY "Admins can delete event-photos"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'event-photos' AND public.is_admin());

-- =========================================================================
-- 6. ENABLE REALTIME ON CORE TABLES
-- =========================================================================

DO $$
BEGIN
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.events;
  EXCEPTION WHEN others THEN NULL;
  END;
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.photo_albums;
  EXCEPTION WHEN others THEN NULL;
  END;
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.gallery_images;
  EXCEPTION WHEN others THEN NULL;
  END;
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.announcements;
  EXCEPTION WHEN others THEN NULL;
  END;
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.website_settings;
  EXCEPTION WHEN others THEN NULL;
  END;
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.committee_members;
  EXCEPTION WHEN others THEN NULL;
  END;
END $$;

-- =========================================================================
-- 7. INITIAL SEED DATA (Authentic Marathi Content)
-- =========================================================================

-- 7.1 Website Settings
INSERT INTO public.website_settings (id, organization_name, tagline, footer_tagline, contact_phone, contact_email, office_address, whatsapp_number, garba_years, dahi_handi_years)
VALUES (
  'current',
  'श्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटना, नागपूर',
  'समाजसेवा, संस्कृती, एकता आणि जनकल्याण!',
  'स्वराज्याच्या प्रेरणेतून, समाजसेवेच्या वाटेवर!',
  '+91 98765 43210',
  'info@shivajibrigadenagpur.org',
  'पारडी, नागपूर, महाराष्ट्र - ४४००३५',
  '919876543210',
  '१७ वर्षांची परंपरा',
  '३ वर्षांची परंपरा'
) ON CONFLICT (id) DO NOTHING;

-- 7.2 Events Seed
INSERT INTO public.events (id, title, slug, category, category_label, tradition_years, year, image_url, short_desc, full_desc, date_text, location, status, is_featured, published)
VALUES
(
  'e0000000-0000-0000-0000-000000000001',
  'भव्य गरबा महोत्सव — १७ वर्षांची परंपरा',
  'garba-mahotsav',
  'garba',
  'उत्सव व संस्कृती',
  '१७ वर्षांची परंपरा',
  '२०२४',
  '/images/garba.jpg',
  'नागपूर शहरातील सर्वात प्रतिष्ठित आणि सुरक्षित कौटुंबिक नवरात्री गरबा दांडिया महोत्सव.',
  'श्री छत्रपती शिवाजी ब्रिगेड तर्फे सलग १७ वर्षांपासून भव्य गरबा महोत्सवाचे आयोजन केले जात आहे. हजारो भाविक आणि युवक-युवती पारंपरिक पोषाखात यामध्ये सहभाग घेतात. शिस्तबद्ध नियोजन आणि कौटुंबिक वातावरण हे या महोत्सवाचे प्रमुख वैशिष्ट्य आहे.',
  'नवरात्र उत्सव (दरवर्षी ऑक्टोबर)',
  'शिवाजी क्रीडा संकुल मैदान, रेशीमबाग, नागपूर',
  'published',
  true,
  true
),
(
  'e0000000-0000-0000-0000-000000000002',
  'भव्य दहीहंडी उत्सव — ३ वर्षांची परंपरा',
  'dahi-handi-utsav',
  'dahi-handi',
  'उत्सव व संस्कृती',
  '३ वर्षांची परंपरा',
  '२०२४',
  '/images/dahihandi/dahihandi_manavi_manora.jpg',
  'गोपाळकाल्याच्या दिवशी भव्य रोख बक्षिसांसह हजारो गोविंदा पथकांची उपस्थिती.',
  'गोकुळाष्टमी निमित्त नागपुरातील मानाची दहीहंडी श्री छत्रपती शिवाजी ब्रिगेड द्वारे आयोजित करण्यात येते. सुरक्षिततेची सर्व आधुनिक साधने, रुग्णवाहिका आणि शिस्तप्रिय वातावरणात हे थरारक आयोजन पार पडते.',
  'गोकुळाष्टमी (दरवर्षी ऑगस्ट-सप्टेंबर)',
  'महाल चौक मुख्य परिसर, नागपूर',
  'published',
  true,
  true
),
(
  'e0000000-0000-0000-0000-000000000003',
  'महारक्तदान शिबिर',
  'blood-donation-camp',
  'blood-donation',
  'आरोग्य सेवा',
  'वार्षिक उपक्रम',
  '२०२४',
  '/images/raktdan/raktdan_main.jpg',
  'शिवजयंती व वर्धापन दिनानिमित्त ५००+ रक्त बाटल्यांचे विक्रमी संकलन.',
  'नागपुरातील गरजू रुग्णांना रक्ताचा तुटवडा भासू नये यासाठी शासकीय रक्तपेढ्यांच्या सहकार्याने महारक्तदान शिबिराचे आयोजन केले जाते. सर्व रक्तदात्यांना विशेष सन्मानपत्र व हेल्मेट/उपहार देऊन गौरवले जाते.',
  '१९ फेब्रुवारी (शिवजयंती) व १ मे',
  'दत्त मंदिर सभागृह, नागपूर',
  'published',
  true,
  true
),
(
  'e0000000-0000-0000-0000-000000000004',
  'हरित नागपूर वृक्षारोपण मोहीम',
  'tree-plantation-drive',
  'tree-plantation',
  'पर्यावरण संवर्धन',
  'पर्यावरण रक्षण',
  '२०२४',
  '/images/tree_plantation/tree_plantation_newspaper.jpeg',
  'नागपूर शहर व परिसरात ५,००० हून अधिक देशी झाडांची लागवड व संवर्धन.',
  'पर्यावरणाचा समतोल राखण्यासाठी केवळ झाडे लावणेच नाही तर त्यांच्या संरक्षणाची संपूर्ण जबाबदारी ब्रिगेडचे स्वयंसेवक घेतात. वड, पिंपळ, कडूनिंब यांसारख्या देशी वृक्षांची लागवड केली जाते.',
  'पावसाळा (जुलै - ऑगस्ट)',
  'नागपूर परिसर, टेकड्या व शाळा परिसर',
  'published',
  true,
  true
),
(
  'e0000000-0000-0000-0000-000000000005',
  'सामूहिक विवाह सोहळा, विद्यार्थी सत्कार व जनकल्याण',
  'community-welfare-event',
  'community',
  'सामाजिक सोहळे',
  'सतत उपक्रम',
  '२०२४',
  '/images/samuhik_sohla/samuhik_sohla_stage_team.jpeg',
  '१९ फेब्रुवारी शिवजयंती निमित्त १९ जोडप्यांचा भव्य सामूहिक विवाह सोहळा, गुणवंत विद्यार्थी सत्कार व वह्या वाटप.',
  'श्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटनेतर्फे पारडी येथील वाटिका सेलिब्रेशन लॉन येथे शिवजयंती निमित्त १९ जोडप्यांचा भव्य सामूहिक विवाह सोहळा पार पडला. या सोहळ्याला महंत मौनी महाराज, श्रीमंत राजे मुधोजी भोसले, आमदार कृष्णा खोपडे यांच्यासह अनेक मान्यवरांची उपस्थिती लाभली.',
  'वर्षभर वेळोवेळी',
  'वाटिका सेलिब्रेशन लॉन, पारडी, नागपूर',
  'published',
  true,
  true
),
(
  'e0000000-0000-0000-0000-000000000006',
  'इतर समाजोपयोगी जनकल्याण उपक्रम',
  'other-social-activities',
  'other',
  'जनकल्याण',
  'निरंतर सेवा',
  '२०२४',
  '/images/hero_banner.jpg',
  'आपत्ती व्यवस्थापन मदत, मोफत आरोग्य तपासणी, अन्नदान आणि महिला सक्षमीकरण कार्यशाळा.',
  'पूर असो वा इतर नैसर्गिक आपत्ती, शिवाजी ब्रिगेडचे तरुण नेहमी मदतीला धावून जातात. गरजू नागरिकांना किराणा किट, आरोग्य सुविधा व कायदेविषयक मार्गदर्शन शिबिरे घेतली जातात.',
  'वर्षभर गरजेनुसार',
  'संपूर्ण नागपूर जिल्हा',
  'published',
  true,
  true
)
ON CONFLICT (slug) DO UPDATE SET title = EXCLUDED.title, image_url = EXCLUDED.image_url;

-- 7.3 Photo Albums Seed
INSERT INTO public.photo_albums (id, title, event_name, event_id, date, description, cover_image_url, category, year)
VALUES
(
  'a0000000-0000-0000-0000-000000000001',
  'भव्य गरबा महोत्सव २०२४ (१७ वे वर्ष)',
  'भव्य गरबा महोत्सव',
  'e0000000-0000-0000-0000-000000000001',
  'ऑक्टोबर २०२४',
  'शारदीय नवरात्रोत्सवातील १७ व्या वर्षाचा विहंगम गरबा दांडिया रास व महाआरतीचे क्षणचित्रे.',
  '/images/garba.jpg',
  'garba',
  '२०२४'
),
(
  'a0000000-0000-0000-0000-000000000002',
  'भव्य दहीहंडी उत्सव २०२४ (३ रे वर्ष)',
  'भव्य दहीहंडी उत्सव',
  'e0000000-0000-0000-0000-000000000002',
  'ऑगस्ट २०२४',
  'गोकुळाष्टमी निमित्त महाल चौक नागपूर येथील मानाची दहीहंडी, मानवी मनोरे व आतषबाजी.',
  '/images/dahihandi/dahihandi_manavi_manora.jpg',
  'dahi-handi',
  '२०२४'
),
(
  'a0000000-0000-0000-0000-000000000003',
  'महारक्तदान शिबिर २०२४',
  'महारक्तदान शिबिर',
  'e0000000-0000-0000-0000-000000000003',
  '१९ फेब्रुवारी २०२४',
  'शिवजयंती विशेष रक्तदान मोहीम — ५००+ बाटल्या संकलन व रक्तदात्यांचा सत्कार.',
  '/images/raktdan/raktdan_main.jpg',
  'blood-donation',
  '२०२४'
),
(
  'a0000000-0000-0000-0000-000000000004',
  'सामूहिक विवाह सोहळा व विद्यार्थी सत्कार',
  'सामूहिक विवाह सोहळा',
  'e0000000-0000-0000-0000-000000000005',
  'फेब्रुवारी २०२४',
  '१९ जोडप्यांचा सामूहिक विवाह सोहळा व गुणवंत विद्यार्थ्यांचा सत्कार क्षणचित्रे.',
  '/images/samuhik_sohla/samuhik_sohla_stage_team.jpeg',
  'community',
  '२०२४'
),
(
  'a0000000-0000-0000-0000-000000000005',
  'हरित नागपूर वृक्षारोपण मोहीम',
  'हरित नागपूर वृक्षारोपण मोहीम',
  'e0000000-0000-0000-0000-000000000004',
  'जुलै २०२४',
  'नागपूर परिसर व टेकड्यांवर ५,००० देशी वृक्षांची लागवड व संवर्धन.',
  '/images/tree_plantation/tree_plantation_newspaper.jpeg',
  'tree-plantation',
  '२०२४'
),
(
  'a0000000-0000-0000-0000-000000000006',
  'मान्यवर व सत्कार सोहळे (VIP)',
  'इतर समाजोपयोगी उपक्रम',
  'e0000000-0000-0000-0000-000000000006',
  '२०२४',
  'सामाजिक, राजकीय व सांस्कृतिक क्षेत्रातील मान्यवरांचे मार्गदर्शन व सत्कार.',
  '/images/vip/vip_visit_banner.jpeg',
  'vip',
  '२०२४'
)
ON CONFLICT (id) DO NOTHING;

-- 7.4 Gallery Images Seed (with album references & captions)
INSERT INTO public.gallery_images (id, album_id, title, caption, category, category_label, year, image_url, description, is_featured, order_index)
VALUES
('b0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000002', 'दहीहंडी उत्सव — भव्य मानवी मनोरा व थरारक सलामी', 'हजारो नागरिकांच्या उपस्थितीत गोविंदा पथकाचा मानवी मनोरा', 'dahi-handi', 'दहीहंडी उत्सव', '२०२४', '/images/dahihandi/dahihandi_manavi_manora.jpg', 'श्री छत्रपती शिवाजी ब्रिगेड आयोजित दहीहंडी उत्सव वर्ष ३ रे — क्रेनवर रोषणाईसह टांगलेली दहीहंडी फोडण्यासाठी हजारो नागरिकांच्या उपस्थितीत गोविंदा पथकाचा भव्य मानवी मनोरा व सलामी.', true, 1),
('b0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000002', 'हंडी फोडण्याचा ऐतिहासिक क्षण व भव्य आतषबाजी', 'बाल गोविंदाने हंडी फोडताच जल्लोष', 'dahi-handi', 'दहीहंडी उत्सव', '२०२४', '/images/dahihandi/dahihandi_aatashbaji_moment.jpg', 'विद्युत रोषणाई, फटाक्यांची नेत्रदीपक आतषबाजी आणि पाण्याच्या फवाऱ्यांमध्ये शिखरावर पोहोचलेला बाल गोविंदा.', true, 2),
('b0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000002', 'भव्य बक्षीस वितरण सोहळा — विजयी गोविंदा पथकाचा सन्मान', 'विजयी पथकाला रोख पुरस्काराचा धनादेश', 'dahi-handi', 'दहीहंडी उत्सव', '२०२४', '/images/dahihandi/dahihandi_prize_distribution.jpg', 'दहीहंडी यशस्वीरीत्या फोडणाऱ्या विजयी गोविंदा पथकाला मंचावर भव्य रोख पुरस्काराचा धनादेश प्रदान करताना शिवाजी ब्रिगेडचे सर्व पदाधिकारी.', true, 3),
('b0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000002', 'मानाची दहीहंडी व सुगंधी पुष्पहार सजावट', 'झेंडूच्या फुलांनी सजवलेली मानाची दहीहंडी', 'dahi-handi', 'दहीहंडी उत्सव', '२०२४', '/images/dahihandi/dahihandi_manachi_handi.jpg', 'श्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटना दहीहंडी उत्सव वर्ष ३ रे — पिवळ्या व नारंगी झेंडूच्या फुलांनी सजवलेली मानाची दहीहंडी.', true, 4),
('b0000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000002', 'छत्रपती शिवाजी महाराज मूर्ती पूजन व दर्शन', 'मंचावर छत्रपती शिवाजी महाराजांचे पूजन', 'dahi-handi', 'दहीहंडी उत्सव', '२०२४', '/images/dahihandi/dahihandi_shivaji_murti.jpg', 'उत्सवाच्या मुख्य मंचावर छत्रपती शिवाजी महाराजांच्या मूर्तीचे विधिवत पूजन, पुष्पहार व राधे-राधे उपरणे अर्पण.', true, 5),
('b0000000-0000-0000-0000-000000000006', 'a0000000-0000-0000-0000-000000000001', 'भव्य गरबा दांडिया रास - महाआरती', '१७ व्या वर्षातील भव्य गरबा महोत्सवाचे विहंगम दृश्य', 'garba', 'गरबा महोत्सव', '२०२४', '/images/garba.jpg', '१७ व्या वर्षातील भव्य गरबा महोत्सवाचे विहंगम दृश्य', true, 6),
('b0000000-0000-0000-0000-000000000007', 'a0000000-0000-0000-0000-000000000003', 'महारक्तदान शिबिर — युवा स्वयंसेवकांचे प्रत्यक्ष रक्तदान', 'शिवाजी ब्रिगेड महारक्तदान शिबिर', 'blood-donation', 'रक्तदान शिबिर', '२०२४', '/images/raktdan/raktdan_main.jpg', 'श्री छत्रपती शिवाजी ब्रिगेड आयोजित महारक्तदान शिबिरात रक्तदान करताना स्वयंसेवक व मंचावर उपस्थित सर्व सहकारी.', true, 7),
('b0000000-0000-0000-0000-000000000008', 'a0000000-0000-0000-0000-000000000003', 'रक्तदात्यांना सन्मानपत्र व विशेष भेटवस्तू प्रदान', 'अधिकृत प्रमाणपत्र व सन्मान भेट', 'blood-donation', 'रक्तदान शिबिर', '२०२४', '/images/raktdan/raktdan_certificate_distribution.jpg', 'रक्तदान करणाऱ्या प्रत्येक दात्यास कृतज्ञतापूर्वक अधिकृत प्रमाणपत्र व सन्मान भेट देताना मान्यवर व ब्रिगेडचे पदाधिकारी.', false, 8),
('b0000000-0000-0000-0000-000000000009', 'a0000000-0000-0000-0000-000000000004', 'सामूहिक विवाह सोहळा — मान्यवर उपस्थिती व आशीर्वाद', '१९ जोडप्यांचा सामूहिक विवाह सोहळा', 'community', 'सामूहिक सोहळे', '२०२४', '/images/samuhik_sohla/samuhik_sohla_stage_team.jpeg', 'महंत मौनी महाराज, श्रीमंत राजे मुधोजी भोसले यांच्या शुभहस्ते विवाह सोहळा व सत्कार.', true, 9),
('b0000000-0000-0000-0000-000000000010', 'a0000000-0000-0000-0000-000000000005', 'हरित नागपूर — वृत्तपत्रातील प्रसिद्धी व वृक्षमित्र', 'वृक्षारोपण मोहीम बातमी', 'tree-plantation', 'वृक्षारोपण', '२०२४', '/images/tree_plantation/tree_plantation_newspaper.jpeg', 'दैनिक भास्कर वृत्तपत्रात प्रसिद्ध झालेली वृक्षारोपण बातमी — पर्यावरण संवर्धनाचा संदेश.', true, 10),
('b0000000-0000-0000-0000-000000000011', 'a0000000-0000-0000-0000-000000000006', 'मान्यवर भेट — छत्रपती शिवाजी महाराज स्मृतीचिन्ह प्रदान', 'मान्यवरांना सन्मानचिन्ह प्रदान', 'vip', 'मान्यवर भेट', '२०२४', '/images/vip/vip_visit_banner.jpeg', 'संघटना कार्यालयात मान्यवर पाहुण्यांचे स्वागत व शिवरायांचे सन्मानचिन्ह देऊन गौरव.', true, 11)
ON CONFLICT (id) DO NOTHING;

-- 7.5 Announcements Seed
INSERT INTO public.announcements (id, title, content, badge, publish_date, is_active)
VALUES
('c0000000-0000-0000-0000-000000000001', 'भव्य गरबा महोत्सव २०२४ प्रवेशिका नोंदणी सुरू!', 'यावर्षीच्या १७ व्या भव्य गरबा महोत्सवासाठी मोफत पासेस आणि नोंदणी कार्यालयात सुरू झाली आहे.', 'ताजी बातमी', '१० ऑक्टोबर २०२४', true),
('c0000000-0000-0000-0000-000000000002', 'शिवजयंती निमित्त भव्य रक्तदान शिबिर व व्याख्यान', 'येत्या १९ फेब्रुवारीला पारडी परिसरात भव्य रक्तदान शिबिर व शिवचरित्र व्याख्यानाचे आयोजन.', 'महत्त्वाचे', '०५ ऑक्टोबर २०२४', true)
ON CONFLICT (id) DO NOTHING;

-- 7.6 Committee Members Seed
INSERT INTO public.committee_members (id, name, designation, role_category, photo_url, order_index)
VALUES
('d0000000-0000-0000-0000-000000000001', 'श्री. संजय भाऊलालजी तूरकर', 'अध्यक्ष', 'core', '/images/logo.jpg', 1),
('d0000000-0000-0000-0000-000000000002', 'श्री. शिशुपाल मारोतरामजी कोंगे', 'उपाध्यक्ष', 'core', '/images/logo.jpg', 2),
('d0000000-0000-0000-0000-000000000003', 'श्री. सचिन हरिश्चंदरजी रारोकर', 'सचिव', 'core', '/images/logo.jpg', 3),
('d0000000-0000-0000-0000-000000000004', 'श्री. सुनील मधुकरजी माकोडे', 'सहसचिव', 'core', '/images/logo.jpg', 4),
('d0000000-0000-0000-0000-000000000005', 'श्री. गणेश दशरथजी विंचूळकर', 'सहसचिव', 'core', '/images/logo.jpg', 5),
('d0000000-0000-0000-0000-000000000006', 'श्री. सचिन पांडुरंगजी डोबले', 'कोषाध्यक्ष', 'core', '/images/logo.jpg', 6),
('d0000000-0000-0000-0000-000000000007', 'श्री. रोशन कैकाडे', 'संचालक', 'director', '/images/logo.jpg', 7),
('d0000000-0000-0000-0000-000000000008', 'श्री. लक्ष्मण धकाते', 'संचालक', 'director', '/images/logo.jpg', 8),
('d0000000-0000-0000-0000-000000000009', 'श्री. प्रकाश शाह', 'संचालक', 'director', '/images/logo.jpg', 9),
('d0000000-0000-0000-0000-000000000010', 'श्री. ज्ञानेश्वर परिहार', 'संचालक', 'director', '/images/logo.jpg', 10),
('d0000000-0000-0000-0000-000000000011', 'श्री. आशिष शाहू', 'संचालक', 'director', '/images/logo.jpg', 11),
('d0000000-0000-0000-0000-000000000012', 'श्री. सोनल डाफ', 'संचालक', 'director', '/images/logo.jpg', 12),
('d0000000-0000-0000-0000-000000000013', 'श्री. शशिकांत पारधी', 'संचालक', 'director', '/images/logo.jpg', 13),
('d0000000-0000-0000-0000-000000000014', 'श्री. निलेश मानकर', 'संचालक', 'director', '/images/logo.jpg', 14),
('d0000000-0000-0000-0000-000000000015', 'श्री. मयूर पिल्लारे', 'संचालक', 'director', '/images/logo.jpg', 15),
('d0000000-0000-0000-0000-000000000016', 'श्री. विपुल भोसले', 'संचालक', 'director', '/images/logo.jpg', 16)
ON CONFLICT (id) DO NOTHING;
