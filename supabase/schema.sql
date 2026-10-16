-- =========================================================================
-- श्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटना, नागपूर
-- Supabase PostgreSQL Schema & Security Policies (RLS)
-- =========================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Website Settings Table
CREATE TABLE IF NOT EXISTS website_settings (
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
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Events Table
CREATE TABLE IF NOT EXISTS events (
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
  is_featured BOOLEAN DEFAULT true,
  published BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Gallery Images Table
CREATE TABLE IF NOT EXISTS gallery_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('garba', 'dahi-handi', 'blood-donation', 'tree-plantation', 'community', 'vip', 'other')),
  category_label TEXT NOT NULL,
  year TEXT NOT NULL DEFAULT '२०२४',
  image_url TEXT NOT NULL,
  description TEXT,
  event_id UUID REFERENCES events(id) ON DELETE SET NULL,
  is_featured BOOLEAN DEFAULT false,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Announcements Table
CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  badge TEXT DEFAULT 'महत्त्वाची सूचना',
  publish_date TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Committee Members Table
CREATE TABLE IF NOT EXISTS committee_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  designation TEXT NOT NULL,
  role_category TEXT NOT NULL CHECK (role_category IN ('core', 'director', 'youth', 'women', 'advisory')),
  phone TEXT,
  photo_url TEXT NOT NULL,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. Volunteer Applications Table
CREATE TABLE IF NOT EXISTS volunteer_applications (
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

-- 7. Contact Messages Table
CREATE TABLE IF NOT EXISTS contact_messages (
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
-- Row Level Security (RLS) Setup
-- =========================================================================
ALTER TABLE website_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE gallery_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE committee_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE volunteer_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;

-- 1. Public Read Policies
CREATE POLICY "Public can view website settings" ON website_settings FOR SELECT USING (true);
CREATE POLICY "Public can view published events" ON events FOR SELECT USING (published = true);
CREATE POLICY "Public can view gallery images" ON gallery_images FOR SELECT USING (true);
CREATE POLICY "Public can view active announcements" ON announcements FOR SELECT USING (is_active = true);
CREATE POLICY "Public can view committee members" ON committee_members FOR SELECT USING (true);

-- 2. Public Insert Policies (Volunteers & Contact Forms)
CREATE POLICY "Public can submit volunteer application" ON volunteer_applications FOR INSERT WITH CHECK (true);
CREATE POLICY "Public can submit contact message" ON contact_messages FOR INSERT WITH CHECK (true);

-- 3. Authenticated Admin Full Access Policies
CREATE POLICY "Admin full access settings" ON website_settings FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin full access events" ON events FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin full access gallery" ON gallery_images FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin full access announcements" ON announcements FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin full access committee" ON committee_members FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin full access volunteers" ON volunteer_applications FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin full access contact_messages" ON contact_messages FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- =========================================================================
-- Initial Seed Data (Marathi)
-- =========================================================================
INSERT INTO website_settings (id, organization_name, tagline, footer_tagline, contact_phone, contact_email, office_address, whatsapp_number, garba_years, dahi_handi_years)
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

-- Initial Events Seed
INSERT INTO events (title, slug, category, category_label, tradition_years, year, image_url, short_desc, full_desc, date_text, location, is_featured, published)
VALUES
(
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
  true,
  true
),
(
  'भव्य दहीहंडी उत्सव — ३ वर्षांची परंपरा',
  'dahi-handi-utsav',
  'dahi-handi',
  'उत्सव व संस्कृती',
  '३ वर्षांची परंपरा',
  '२०२४',
  '/images/dahi_handi.jpg',
  'गोपाळकाल्याच्या दिवशी भव्य रोख बक्षिसांसह हजारो गोविंदा पथकांची उपस्थिती.',
  'गोकुळाष्टमी निमित्त नागपुरातील मानाची दहीहंडी श्री छत्रपती शिवाजी ब्रिगेड द्वारे आयोजित करण्यात येते. सुरक्षिततेची सर्व आधुनिक साधने, रुग्णवाहिका आणि शिस्तप्रिय वातावरणात हे थरारक आयोजन पार पडते.',
  'गोकुळाष्टमी (दरवर्षी ऑगस्ट-सप्टेंबर)',
  'महाल चौक मुख्य परिसर, नागपूर',
  true,
  true
),
(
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
  true,
  true
),
(
  'हरित नागपूर वृक्षारोपण मोहीम',
  'tree-plantation-drive',
  'tree-plantation',
  'पर्यावरण संवर्धन',
  'पर्यावरण रक्षण',
  '२०२४',
  '/images/tree_plantation.jpg',
  'नागपूर शहर व परिसरात ५,००० हून अधिक देशी झाडांची लागवड व संवर्धन.',
  'पर्यावरणाचा समतोल राखण्यासाठी केवळ झाडे लावणेच नाही तर त्यांच्या संरक्षणाची संपूर्ण जबाबदारी ब्रिगेडचे स्वयंसेवक घेतात. वड, पिंपळ, कडूनिंब यांसारख्या देशी वृक्षांची लागवड केली जाते.',
  'पावसाळा (जुलै - ऑगस्ट)',
  'नागपूर परिसर, टेकड्या व शाळा परिसर',
  true,
  true
),
(
  'सामूहिक सोहळे व विद्यार्थी सत्कार',
  'community-welfare-event',
  'community',
  'सामाजिक सोहळे',
  'सतत उपक्रम',
  '२०२४',
  '/images/community_service.jpg',
  'गुणवंत विद्यार्थ्यांचा सत्कार, मोफत वह्या-पुस्तके वाटप व ज्येष्ठ नागरिकांचा सन्मान.',
  'समाजातील आर्थिक दुर्बल घटकातील विद्यार्थ्यांना शिक्षणासाठी सर्वतोपरी मदत केली जाते. गुणवंत विद्यार्थ्यांना शिष्यवृत्ती व ज्येष्ठ समाजसेवकांचा छत्रपती शिवाजी महाराज जीवनगौरव पुरस्काराने सत्कार केला जातो.',
  'वर्षभर वेळोवेळी',
  'समाज भवन सभागृह, नागपूर',
  true,
  true
),
(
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
  true,
  true
);

-- Gallery Images Initial Seed (Authentic Real Event Photos)
INSERT INTO gallery_images (title, category, category_label, year, image_url, description, is_featured, order_index)
VALUES
('दहीहंडी उत्सव — भव्य मानवी मनोरा व थरारक सलामी', 'dahi-handi', 'दहीहंडी उत्सव', '२०२४', '/images/dahihandi/dahihandi_manavi_manora.jpg', 'श्री छत्रपती शिवाजी ब्रिगेड आयोजित दहीहंडी उत्सव वर्ष ३ रे — क्रेनवर रोषणाईसह टांगलेली दहीहंडी फोडण्यासाठी हजारो नागरिकांच्या उपस्थितीत गोविंदा पथकाचा भव्य मानवी मनोरा व सलामी.', true, 1),
('हंडी फोडण्याचा ऐतिहासिक क्षण व भव्य आतषबाजी', 'dahi-handi', 'दहीहंडी उत्सव', '२०२४', '/images/dahihandi/dahihandi_aatashbaji_moment.jpg', 'विद्युत रोषणाई, फटाक्यांची नेत्रदीपक आतषबाजी आणि पाण्याच्या फवाऱ्यांमध्ये शिखरावर पोहोचलेला बाल गोविंदा.', true, 2),
('भव्य बक्षीस वितरण सोहळा — विजयी गोविंदा पथकाचा सन्मान', 'dahi-handi', 'दहीहंडी उत्सव', '२०२४', '/images/dahihandi/dahihandi_prize_distribution.jpg', 'दहीहंडी यशस्वीरीत्या फोडणाऱ्या विजयी गोविंदा पथकाला मंचावर भव्य रोख पुरस्काराचा धनादेश प्रदान करताना शिवाजी ब्रिगेडचे सर्व पदाधिकारी.', true, 3),
('मानाची दहीहंडी व सुगंधी पुष्पहार सजावट', 'dahi-handi', 'दहीहंडी उत्सव', '२०२४', '/images/dahihandi/dahihandi_manachi_handi.jpg', 'श्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटना दहीहंडी उत्सव वर्ष ३ रे — पिवळ्या व नारंगी झेंडूच्या फुलांनी सजवलेली मानाची दहीहंडी.', true, 4),
('छत्रपती शिवाजी महाराज मूर्ती पूजन व दर्शन', 'dahi-handi', 'दहीहंडी उत्सव', '२०२४', '/images/dahihandi/dahihandi_shivaji_murti.jpg', 'उत्सवाच्या मुख्य मंचावर छत्रपती शिवाजी महाराजांच्या मूर्तीचे विधिवत पूजन, पुष्पहार व राधे-राधे उपरणे अर्पण.', true, 5),
('जय शितला माता गोविंदा पथक — युवा ऊर्जा', 'dahi-handi', 'दहीहंडी उत्सव', '२०२४', '/images/dahihandi/dahihandi_govinda_pathak.jpg', 'सफेद आणि भगव्या गणवेशातील उत्साही गोविंदा पथकाचे तरुण थरारक मनोरा रचण्यासाठी मैदानात सज्ज.', false, 6),
('मान्यवरांचे मार्गदर्शन व गोविंदांना शुभेच्छा', 'dahi-handi', 'दहीहंडी उत्सव', '२०२४', '/images/dahihandi/dahihandi_guest_speech.jpg', 'मंचावरून मान्यवर पाहुण्यांनी गोविंदा पथकांना मार्गदर्शन व शुभेच्छा दिल्या आणि शिवरायांच्या शिस्तीचा गौरव केला.', false, 7),
('चोख पोलीस बंदोबस्त व कडक सुरक्षा नियोजन', 'dahi-handi', 'दहीहंडी उत्सव', '२०२४', '/images/dahihandi/dahihandi_police_bandobast.jpg', 'नागरिकांच्या व गोविंदांच्या सुरक्षिततेसाठी नागपूर पोलीस दल आणि शिवाजी ब्रिगेडचे सुरक्षा स्वयंसेवक मैदानावर तत्पर.', false, 8),
('भव्य गरबा दांडिया रास - महाआरती', 'garba', 'गरबा महोत्सव', '२०२४', '/images/garba.jpg', '१७ व्या वर्षातील भव्य गरबा महोत्सवाचे विहंगम दृश्य', true, 9),
('महारक्तदान शिबिर — युवा स्वयंसेवकांचे प्रत्यक्ष रक्तदान', 'blood-donation', 'रक्तदान शिबिर', '२०२४', '/images/raktdan/raktdan_main.jpg', 'श्री छत्रपती शिवाजी ब्रिगेड आयोजित महारक्तदान शिबिरात रक्तदान करताना स्वयंसेवक व मंचावर उपस्थित सर्व सहकारी व मार्गदर्शक.', true, 9),
('रक्तदान शिबिर — भव्य मंडप व आरोग्य पथक व्यवस्था', 'blood-donation', 'रक्तदान शिबिर', '२०२४', '/images/raktdan/raktdan_camp_setup.jpg', 'एकाच वेळी अनेक रक्तदात्यांसाठी सुसज्ज रेक्लायनर बेड्स, वैद्यकीय अधिकारी, परिचारिका आणि स्वयंसेवकांची तत्पर आरोग्य सेवा.', true, 10),
('रक्तदात्यांना सन्मानपत्र व विशेष भेटवस्तू प्रदान', 'blood-donation', 'रक्तदान शिबिर', '२०२४', '/images/raktdan/raktdan_certificate_distribution.jpg', 'रक्तदान करणाऱ्या प्रत्येक दात्यास कृतज्ञतापूर्वक अधिकृत प्रमाणपत्र व सन्मान भेट देताना मान्यवर व ब्रिगेडचे पदाधिकारी.', false, 11),
('उत्साही युवा रक्तदाते — सन्मानपत्रासह गौरव क्षण', 'blood-donation', 'रक्तदान शिबिर', '२०२४', '/images/raktdan/raktdan_youth_donors.jpg', 'जीवनदानाचा संकल्प पूर्ण करून अधिकृत प्रमाणपत्र व भेट पिशवीसह उपस्थित तरुण रक्तदाते व कार्यकर्ते.', true, 12),
('सक्रिय रक्तदात्याचा विशेष सन्मान व सत्कार सोहळा', 'blood-donation', 'रक्तदान शिबिर', '२०२४', '/images/raktdan/raktdan_donor_felicitation.jpg', 'नियमित व आपत्कालीन रक्तदानात मोलाचे योगदान देणाऱ्या कार्यकर्त्याचा विशेष सत्कार करताना शिवाजी ब्रिगेड टीम.', false, 13),
('डॉक्टर, आरोग्य अधिकारी व आयोजकांची नियोजन चर्चा', 'blood-donation', 'रक्तदान शिबिर', '२०२४', '/images/raktdan/raktdan_organizers.jpg', 'रक्त संकलनाच्या काटेकोर नियमावलीसाठी शासकीय रक्तपेढीचे डॉक्टर आणि शिवाजी ब्रिगेडचे मुख्य मार्गदर्शक यांची चर्चा.', false, 14),
('डॉ. हेडगेवार रक्तकेंद्र व शिवाजी ब्रिगेड संपूर्ण टीम', 'blood-donation', 'रक्तदान शिबिर', '२०२४', '/images/raktdan/raktdan_dr_hedgewar_banner.jpg', 'शासकीय मान्यताप्राप्त डॉ. हेडगेवार रक्तकेंद्राच्या मुख्य बॅनरखाली पदाधिकारी, वैद्यकीय चमू व रक्तदान करणारे स्वयंसेवक.', true, 15),
('रक्तदान शिबिर — रक्तदात्यांची अखंड रांग व आरोग्य तपासणी', 'blood-donation', 'रक्तदान शिबिर', '२०२४', '/images/raktdan/raktdan_active_row.jpg', 'प्रशिक्षीत परिचारिकांच्या देखरेखीखाली एकाच वेळी अनेक रक्तदाते बेडवर रक्तदान करतानाचे विहंगम दृश्य.', false, 16),
('छत्रपती शिवाजी महाराज मूर्ती साक्षीने सन्मान सोहळा', 'blood-donation', 'रक्तदान शिबिर', '२०२४', '/images/raktdan/raktdan_shivaji_hall_felicitation.jpg', 'भव्य सभागृहात छत्रपती शिवाजी महाराजांच्या मूर्तीसमोर रक्तदात्यांना विशेष सन्मान बॅग व अधिकृत प्रमाणपत्र प्रदान सोहळा.', true, 17),
('हरित नागपूर - वृक्ष संवर्धन', 'tree-plantation', 'वृक्षारोपण', '२०२४', '/images/tree_plantation.jpg', 'महाविद्यालयातील विद्यार्थ्यांसह वृक्षारोपण', true, 18),
('गुणवंत विद्यार्थी शैक्षणिक साहित्य वाटप', 'community', 'सामूहिक सोहळे', '२०२४', '/images/community_service.jpg', 'गरजू विद्यार्थ्यांना मोफत शैक्षणिक साहित्य वाटप', true, 12);

-- Announcements Seed
INSERT INTO announcements (title, content, badge, publish_date, is_active)
VALUES
('भव्य गरबा महोत्सव २०२४ प्रवेशिका नोंदणी सुरू!', 'यावर्षीच्या १७ व्या भव्य गरबा महोत्सवासाठी मोफत पासेस आणि नोंदणी कार्यालयात सुरू झाली आहे.', 'ताजी बातमी', '१० ऑक्टोबर २०२४', true),
('शिवजयंती निमित्त भव्य रक्तदान शिबिर व व्याख्यान', 'येत्या १९ फेब्रुवारीला पारडी परिसरात भव्य रक्तदान शिबिर व शिवचरित्र व्याख्यानाचे आयोजन.', 'महत्त्वाचे', '०५ ऑक्टोबर २०२४', true);

-- Committee Members Seed (Official Executive Committee & Board of Directors)
INSERT INTO committee_members (name, designation, role_category, photo_url, order_index)
VALUES
('श्री. संजय भाऊलालजी तूरकर', 'अध्यक्ष', 'core', '/images/logo.jpg', 1),
('श्री. शिशुपाल मारोतरामजी कोंगे', 'उपाध्यक्ष', 'core', '/images/logo.jpg', 2),
('श्री. सचिन हरिश्चंदरजी रारोकर', 'सचिव', 'core', '/images/logo.jpg', 3),
('श्री. सुनील मधुकरजी माकोडे', 'सहसचिव', 'core', '/images/logo.jpg', 4),
('श्री. गणेश दशरथजी विंचूळकर', 'सहसचिव', 'core', '/images/logo.jpg', 5),
('श्री. सचिन पांडुरंगजी डोबले', 'कोषाध्यक्ष', 'core', '/images/logo.jpg', 6),
('श्री. रोशन कैकाडे', 'संचालक', 'director', '/images/logo.jpg', 7),
('श्री. लक्ष्मण धकाते', 'संचालक', 'director', '/images/logo.jpg', 8),
('श्री. प्रकाश शाह', 'संचालक', 'director', '/images/logo.jpg', 9),
('श्री. ज्ञानेश्वर परिहार', 'संचालक', 'director', '/images/logo.jpg', 10),
('श्री. आशिष शाहू', 'संचालक', 'director', '/images/logo.jpg', 11),
('श्री. सोनल डाफ', 'संचालक', 'director', '/images/logo.jpg', 12),
('श्री. शशिकांत पारधी', 'संचालक', 'director', '/images/logo.jpg', 13),
('श्री. निलेश मानकर', 'संचालक', 'director', '/images/logo.jpg', 14),
('श्री. मयूर पिल्लारे', 'संचालक', 'director', '/images/logo.jpg', 15),
('श्री. विपुल भोसले', 'संचालक', 'director', '/images/logo.jpg', 16);
