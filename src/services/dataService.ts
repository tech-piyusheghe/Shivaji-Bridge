import {
  supabase,
  isConfigured,
  reinitSupabase,
  getSupabaseConfig,
  saveSupabaseRuntimeConfig,
  clearSupabaseRuntimeConfig,
  testSupabaseConnection
} from './supabase';
import {
  EventItem,
  PhotoAlbum,
  GalleryImage,
  Announcement,
  CommitteeMember,
  VolunteerApplication,
  ContactMessage,
  WebsiteSettings
} from '../types';

// Default Seed Data
const DEFAULT_SETTINGS: WebsiteSettings = {
  id: 'current',
  organization_name: 'श्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटना, नागपूर',
  tagline: 'समाजसेवा, संस्कृती, एकता आणि जनकल्याण!',
  footer_tagline: 'स्वराज्याच्या प्रेरणेतून, समाजसेवेच्या वाटेवर!',
  contact_phone: '+91 98765 43210',
  contact_phone_alt: '+91 91234 56789',
  contact_email: 'info@shivajibrigadenagpur.org',
  office_address: 'पारडी, नागपूर, महाराष्ट्र - ४४००३५',
  whatsapp_number: '919876543210',
  facebook_url: 'https://facebook.com',
  instagram_url: 'https://instagram.com',
  youtube_url: 'https://youtube.com',
  garba_years: '१७ वर्षांची परंपरा',
  dahi_handi_years: '३ वर्षांची परंपरा',
  total_volunteers: '५००+',
  total_beneficiaries: '१५,०००+',
  hero_title: 'श्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटना, नागपूर',
  hero_subtitle: 'समाजसेवा, संस्कृती, एकता आणि जनकल्याण!',
  // About Page Default Content
  about_title: 'आमच्याबद्दल माहिती',
  about_subtitle: 'श्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटना, नागपूर — १७ वर्षांची अविरत समाजसेवा आणि संस्कृती जतन',
  about_history_heading: 'छत्रपती शिवाजी महाराजांच्या लोककल्याणकारी विचारांची प्रेरणा',
  about_history_p1: "नागपूरच्या ऐतिहासिक भूमीत २००७ साली काही निष्ठावंत आणि समाजहितैषी तरुणांनी एकत्र येऊन 'श्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटना' ची स्थापना केली. या संघटनेचा मूळ उद्देश केवळ सण-उत्सव साजरे करणे नव्हे, तर उत्सवांच्या माध्यमातून समाजप्रबोधन, संस्कृती जतन आणि गरजूंची सेवा करणे हा राहिला आहे.",
  about_history_p2: 'गेल्या १७ वर्षांत संघटनेने नागपुरात भव्य गरबा महोत्सवाचे यशस्वी आयोजन करून एक सुरक्षित आणि कौटुंबिक वातावरण निर्माण केले आहे. त्याचप्रमाणे ३ वर्षांपासून आयोजित होणारा भव्य दहीहंडी उत्सव संपूर्ण विदर्भात नावाजला जात आहे.',
  about_vision: 'एक असा सुसंस्कृत, स्वावलंबी आणि जागरूक समाज घडवणे, जिथे प्रत्येक युवकामध्ये छत्रपती शिवाजी महाराजांचे शौर्य, नीतिमत्ता आणि लोककल्याणकारी विचार रुजलेले असतील.',
  about_mission: 'नागपूर व विदर्भातील उपेक्षित घटकांना शिक्षण, आरोग्य, आपत्कालीन मदत पुरवणे आणि पारंपारिक उत्सवांच्या माध्यमातून युवकांमध्ये राष्ट्रभक्ती व सामाजिक ऐक्य जागवणे.',
  about_values: 'पारदर्शकता, बंधुभाव, महिलांचा सन्मान, निस्वार्थ सेवा आणि निसर्गाचे संरक्षण हे संघटनेच्या प्रत्येक कार्याचे मूलभूत अधिष्ठान आहे.',
  about_tag1: 'बिगर राजकीय संघटना',
  about_tag2: 'सर्वधर्मीय सामाजिक ऐक्य',
  about_tag3: 'युवक सक्षमीकरण'
};

const DEFAULT_EVENTS: EventItem[] = [
  {
    id: 'evt-1',
    title: 'भव्य गरबा महोत्सव — १७ वर्षांची परंपरा',
    slug: 'garba-mahotsav',
    category: 'garba',
    category_label: 'उत्सव व संस्कृती',
    tradition_years: '१७ वर्षांची परंपरा',
    year: '२०२४',
    image_url: '/images/garba.jpg',
    short_desc: 'नागपूर शहरातील सर्वात भव्य, शिस्तबद्ध व सुरक्षित कौटुंबिक नवरात्री गरबा महोत्सव.',
    full_desc: 'श्री छत्रपती शिवाजी ब्रिगेड तर्फे सलग १७ वर्षांपासून भव्य गरबा महोत्सवाचे आयोजन केले जात आहे. हजारो भाविक आणि युवक-युवती पारंपरिक पोषाखात यामध्ये सहभाग घेतात. शिस्तबद्ध नियोजन आणि कौटुंबिक वातावरण हे या महोत्सवाचे प्रमुख वैशिष्ट्य आहे. दरवर्षी भव्य रोख पारितोषिके, सन्मानचिन्हे आणि सुप्रसिद्ध संगीतकारांच्या उपस्थितीत गरबा दांडिया रास उत्साहात साजरा होतो.',
    date_text: 'शारदीय नवरात्र (दरवर्षी ऑक्टोबर)',
    location: 'शिवाजी क्रीडा संकुल मैदान, रेशीमबाग, नागपूर',
    is_featured: true,
    published: true,
    created_at: new Date().toISOString()
  },
  {
    id: 'evt-2',
    title: 'भव्य दहीहंडी उत्सव — ३ वर्षांची परंपरा',
    slug: 'dahi-handi-utsav',
    category: 'dahi-handi',
    category_label: 'उत्सव व संस्कृती',
    tradition_years: '३ वर्षांची परंपरा',
    year: '२०२४',
    image_url: '/images/dahi_handi.jpg',
    short_desc: 'गोपाळकाल्याच्या दिवशी नागपुरातील मानाची दहीहंडी, भव्य रोख बक्षिसे व गोविंदा पथकांची थरारक सलामी.',
    full_desc: 'गोकुळाष्टमी निमित्त नागपुरातील मानाची दहीहंडी श्री छत्रपती शिवाजी ब्रिगेड द्वारे आयोजित करण्यात येते. सुरक्षिततेची सर्व आधुनिक साधने, गाद्या, सुरक्षा जाळी, रुग्णवाहिका आणि शिस्तप्रिय वातावरणात हे थरारक आयोजन पार पडते. विदर्भातील नामांकित गोविंदा पथके यामध्ये मानवी मनोरे रचून सहभाग घेतात.',
    date_text: 'गोकुळाष्टमी (दरवर्षी ऑगस्ट-सप्टेंबर)',
    location: 'महाल चौक मुख्य परिसर, नागपूर',
    is_featured: true,
    published: true,
    created_at: new Date().toISOString()
  },
  {
    id: 'evt-3',
    title: 'महारक्तदान शिबिर',
    slug: 'blood-donation-camp',
    category: 'blood-donation',
    category_label: 'आरोग्य सेवा',
    tradition_years: 'वार्षिक उपक्रम',
    year: '२०२४',
    image_url: '/images/raktdan/raktdan_main.jpg',
    gallery_images: [
      '/images/raktdan/raktdan_dr_hedgewar_banner.jpg',
      '/images/raktdan/raktdan_active_row.jpg',
      '/images/raktdan/raktdan_camp_setup.jpg',
      '/images/raktdan/raktdan_certificate_distribution.jpg',
      '/images/raktdan/raktdan_youth_donors.jpg',
      '/images/raktdan/raktdan_donor_felicitation.jpg',
      '/images/raktdan/raktdan_shivaji_hall_felicitation.jpg',
      '/images/raktdan/raktdan_organizers.jpg'
    ],
    short_desc: 'शिवजयंती व वर्धापन दिनानिमित्त ५००+ रक्त बाटल्यांचे विक्रमी संकलन.',
    full_desc: 'नागपुरातील गरजू रुग्णांना रक्ताचा तुटवडा भासू नये यासाठी शासकीय रक्तपेढ्यांच्या सहकार्याने महारक्तदान शिबिराचे आयोजन केले जाते. सर्व रक्तदात्यांना विशेष सन्मानपत्र व हेल्मेट/उपहार देऊन गौरवले जाते. शेकडो युवा स्वयंसेवक उत्साहाने रक्तदान करतात.',
    date_text: '१९ फेब्रुवारी (शिवजयंती) व १ मे',
    location: 'दत्त मंदिर सभागृह, नागपूर',
    is_featured: true,
    published: true,
    created_at: new Date().toISOString()
  },
  {
    id: 'evt-4',
    title: 'हरित नागपूर वृक्षारोपण मोहीम',
    slug: 'tree-plantation-drive',
    category: 'tree-plantation',
    category_label: 'पर्यावरण संवर्धन',
    tradition_years: 'पर्यावरण रक्षण',
    year: '२०२४',
    image_url: '/images/tree_plantation.jpg',
    gallery_images: [
      '/images/tree_plantation/tree_plantation_newspaper.jpeg',
      '/images/tree_plantation.jpg'
    ],
    short_desc: 'नागपूर शहर, भगवान वाठ सोसायटी व परिसरात ५,००० हून अधिक देशी झाडांची लागवड व संवर्धन मोहीम.',
    full_desc: 'पर्यावरणाचा समतोल राखण्यासाठी केवळ झाडे लावणेच नाही तर त्यांच्या संरक्षणाची संपूर्ण जबाबदारी ब्रिगेडचे स्वयंसेवक घेतात. पूनापूर पारडी भागातील भगवान वाठ सोसायटी व परिसरात वड, पिंपळ, कडूनिंब यांसारख्या देशी वृक्षांची लागवड केली जाते आणि त्यांचे जिओ-टॅगिंग करून पाणी देण्याची व्यवस्था केली जाते.',
    date_text: 'पावसाळा (जुलै - ऑगस्ट)',
    location: 'भगवान वाठ सोसायटी, पूनापूर पारडी, नागपूर',
    is_featured: true,
    published: true,
    created_at: new Date().toISOString()
  },
  {
    id: 'evt-5',
    title: 'सामूहिक विवाह सोहळा, विद्यार्थी सत्कार व जनकल्याण',
    slug: 'community-welfare-event',
    category: 'community',
    category_label: 'सामूहिक सोहळे',
    tradition_years: 'वार्षिक सोहळा',
    year: '२०२४',
    image_url: '/images/samuhik_sohla/samuhik_sohla_stage_team.jpeg',
    gallery_images: [
      '/images/samuhik_sohla/samuhik_sohla_stage_team.jpeg',
      '/images/samuhik_sohla/samuhik_sohla_newspaper.jpeg',
      '/images/community_service.jpg'
    ],
    short_desc: '१९ फेब्रुवारी शिवजयंती निमित्त १९ जोडप्यांचा भव्य सामूहिक विवाह सोहळा, गुणवंत विद्यार्थी सत्कार व शैक्षणिक साहित्य वाटप.',
    full_desc: 'श्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटनेतर्फे पारडी येथील वाटिका सेलिब्रेशन लॉन येथे शिवजयंती निमित्त १९ जोडप्यांचा भव्य सामूहिक विवाह सोहळा पार पडला. या सोहळ्याला महंत मौनी महाराज, श्रीमंत राजे मुधोजी भोसले, आमदार कृष्णा खोपडे यांच्यासह अनेक मान्यवरांची उपस्थिती लाभली. याशिवाय दरवर्षी शेकडो गरजू विद्यार्थ्यांना मोफत वह्या-पुस्तके वाटप, शिष्यवृत्ती व ज्येष्ठ समाजसेवकांचा छत्रपती शिवाजी महाराज जीवनगौरव पुरस्काराने सत्कार केला जातो.',
    date_text: '१९ फेब्रुवारी (शिवजयंती) व वर्षभर',
    location: 'वाटिका सेलिब्रेशन लॉन, पारडी, नागपूर',
    is_featured: true,
    published: true,
    created_at: new Date().toISOString()
  },
  {
    id: 'evt-6',
    title: 'इतर समाजोपयोगी जनकल्याण उपक्रम',
    slug: 'other-social-activities',
    category: 'other',
    category_label: 'जनकल्याण कार्य',
    tradition_years: 'निरंतर सेवा',
    year: '२०२४',
    image_url: '/images/hero_banner.jpg',
    short_desc: 'आपत्ती व्यवस्थापन मदत, मोफत आरोग्य तपासणी, अन्नदान आणि महिला सक्षमीकरण कार्यशाळा.',
    full_desc: 'पूर असो वा इतर नैसर्गिक आपत्ती, शिवाजी ब्रिगेडचे तरुण नेहमी मदतीला धावून जातात. गरजू नागरिकांना किराणा किट, आरोग्य सुविधा व कायदेविषयक मार्गदर्शन शिबिरे घेतली जातात.',
    date_text: 'वर्षभर गरजेनुसार',
    location: 'संपूर्ण नागपूर जिल्हा',
    is_featured: true,
    published: true,
    created_at: new Date().toISOString()
  },
  {
    id: 'evt-7',
    title: 'मान्यवर उपस्थिती व सत्कार सोहळे (VIP)',
    slug: 'vip-guests-and-felicitations',
    category: 'vip',
    category_label: 'मान्यवर व सत्कार',
    tradition_years: 'गौरवशाली उपस्थिती',
    year: '२०२४',
    image_url: '/images/vip/vip_nitin_gadkari_felicitation.jpeg',
    gallery_images: [
      '/images/vip/vip_nitin_gadkari_felicitation.jpeg',
      '/images/vip/vip_dignitary_stage_felicitation.jpeg',
      '/images/vip/vip_nitin_gadkari_youth_visit.jpeg'
    ],
    short_desc: 'केंद्रीय मंत्री मा. श्री. नितीन गडकरी जी यांच्यासह विदर्भातील अनेक नामवंत नेत्यांची व संतांची कार्यक्रमांना उपस्थिती.',
    full_desc: 'श्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटनेच्या विविध सामाजिक, सांस्कृतिक व जनकल्याणकारी उपक्रमांना केंद्रीय रस्ते वाहतूक व महामार्ग मंत्री मा. श्री. नितीन गडकरी जी, श्रीमंत राजे मुधोजी भोसले, आमदार, खासदार व विविध क्षेत्रांतील मान्यवरांनी उपस्थित राहून प्रोत्साहन दिले आहे. संघटनेच्या कार्यकर्त्यांचा सत्कार आणि मार्गदर्शन करून शिवरायांच्या विचारांचा गौरव मान्यवरांनी केला आहे.',
    date_text: 'वेळोवेळी आयोजित सोहळे',
    location: 'नागपूर',
    is_featured: true,
    published: true,
    created_at: new Date().toISOString()
  }
];

const DEFAULT_ALBUMS: PhotoAlbum[] = [
  {
    id: 'a0000000-0000-0000-0000-000000000001',
    title: 'भव्य गरबा महोत्सव २०२४ (१७ वे वर्ष)',
    event_name: 'भव्य गरबा महोत्सव',
    event_id: 'evt-1',
    date: 'ऑक्टोबर २०२४',
    description: 'शारदीय नवरात्रोत्सवातील १७ व्या वर्षाचा विहंगम गरबा दांडिया रास व महाआरतीचे क्षणचित्रे.',
    cover_image_url: '/images/garba.jpg',
    category: 'garba',
    year: '२०२४',
    created_at: new Date().toISOString()
  },
  {
    id: 'a0000000-0000-0000-0000-000000000002',
    title: 'भव्य दहीहंडी उत्सव २०२४ (३ रे वर्ष)',
    event_name: 'भव्य दहीहंडी उत्सव',
    event_id: 'evt-2',
    date: 'ऑगस्ट २०२४',
    description: 'गोकुळाष्टमी निमित्त महाल चौक नागपूर येथील मानाची दहीहंडी, मानवी मनोरे व आतषबाजी.',
    cover_image_url: '/images/dahihandi/dahihandi_manavi_manora.jpg',
    category: 'dahi-handi',
    year: '२०२४',
    created_at: new Date().toISOString()
  },
  {
    id: 'a0000000-0000-0000-0000-000000000003',
    title: 'महारक्तदान शिबिर २०२४',
    event_name: 'महारक्तदान शिबिर',
    event_id: 'evt-3',
    date: '१९ फेब्रुवारी २०२४',
    description: 'शिवजयंती विशेष रक्तदान मोहीम — ५००+ बाटल्या संकलन व रक्तदात्यांचा सत्कार.',
    cover_image_url: '/images/raktdan/raktdan_main.jpg',
    category: 'blood-donation',
    year: '२०२४',
    created_at: new Date().toISOString()
  },
  {
    id: 'a0000000-0000-0000-0000-000000000004',
    title: 'सामूहिक विवाह सोहळा व विद्यार्थी सत्कार',
    event_name: 'सामूहिक विवाह सोहळा',
    event_id: 'evt-5',
    date: 'फेब्रुवारी २०२४',
    description: '१९ जोडप्यांचा सामूहिक विवाह सोहळा व गुणवंत विद्यार्थ्यांचा सत्कार क्षणचित्रे.',
    cover_image_url: '/images/samuhik_sohla/samuhik_sohla_stage_team.jpeg',
    category: 'community',
    year: '२०२४',
    created_at: new Date().toISOString()
  },
  {
    id: 'a0000000-0000-0000-0000-000000000005',
    title: 'हरित नागपूर वृक्षारोपण मोहीम',
    event_name: 'हरित नागपूर वृक्षारोपण मोहीम',
    event_id: 'evt-4',
    date: 'जुलै २०२४',
    description: 'नागपूर परिसर व टेकड्यांवर ५,००० देशी वृक्षांची लागवड व संवर्धन.',
    cover_image_url: '/images/tree_plantation/tree_plantation_newspaper.jpeg',
    category: 'tree-plantation',
    year: '२०२४',
    created_at: new Date().toISOString()
  },
  {
    id: 'a0000000-0000-0000-0000-000000000006',
    title: 'मान्यवर व सत्कार सोहळे (VIP)',
    event_name: 'इतर समाजोपयोगी उपक्रम',
    event_id: 'evt-6',
    date: '२०२४',
    description: 'सामाजिक, राजकीय व सांस्कृतिक क्षेत्रातील मान्यवरांचे मार्गदर्शन व सत्कार.',
    cover_image_url: '/images/vip/vip_visit_banner.jpeg',
    category: 'vip',
    year: '२०२४',
    created_at: new Date().toISOString()
  }
];

const DEFAULT_GALLERY: GalleryImage[] = [
  {
    id: 'dh-1',
    title: 'दहीहंडी उत्सव — भव्य मानवी मनोरा व थरारक सलामी',
    category: 'dahi-handi',
    category_label: 'दहीहंडी उत्सव',
    year: '२०२४',
    image_url: '/images/dahihandi/dahihandi_manavi_manora.jpg',
    description: 'श्री छत्रपती शिवाजी ब्रिगेड आयोजित दहीहंडी उत्सव वर्ष ३ रे — क्रेनवर रोषणाईसह टांगलेली दहीहंडी फोडण्यासाठी हजारो नागरिकांच्या उपस्थितीत गोविंदा पथकाचा भव्य मानवी मनोरा व सलामी.',
    is_featured: true,
    order_index: 1,
    created_at: new Date().toISOString()
  },
  {
    id: 'dh-2',
    title: 'हंडी फोडण्याचा ऐतिहासिक क्षण व भव्य आतषबाजी',
    category: 'dahi-handi',
    category_label: 'दहीहंडी उत्सव',
    year: '२०२४',
    image_url: '/images/dahihandi/dahihandi_aatashbaji_moment.jpg',
    description: 'विद्युत रोषणाई, फटाक्यांची नेत्रदीपक आतषबाजी आणि पाण्याच्या फवाऱ्यांमध्ये शिखरावर पोहोचलेला बाल गोविंदा.',
    is_featured: true,
    order_index: 2,
    created_at: new Date().toISOString()
  },
  {
    id: 'dh-3',
    title: 'भव्य बक्षीस वितरण सोहळा — विजयी गोविंदा पथकाचा सन्मान',
    category: 'dahi-handi',
    category_label: 'दहीहंडी उत्सव',
    year: '२०२४',
    image_url: '/images/dahihandi/dahihandi_prize_distribution.jpg',
    description: 'दहीहंडी यशस्वीरीत्या फोडणाऱ्या विजयी गोविंदा पथकाला मंचावर भव्य रोख पुरस्काराचा धनादेश प्रदान करताना शिवाजी ब्रिगेडचे सर्व पदाधिकारी.',
    is_featured: true,
    order_index: 3,
    created_at: new Date().toISOString()
  },
  {
    id: 'dh-4',
    title: 'मानाची दहीहंडी व सुगंधी पुष्पहार सजावट',
    category: 'dahi-handi',
    category_label: 'दहीहंडी उत्सव',
    year: '२०२४',
    image_url: '/images/dahihandi/dahihandi_manachi_handi.jpg',
    description: 'श्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटना दहीहंडी उत्सव वर्ष ३ रे — पिवळ्या व नारंगी झेंडूच्या फुलांनी सजवलेली मानाची दहीहंडी.',
    is_featured: true,
    order_index: 4,
    created_at: new Date().toISOString()
  },
  {
    id: 'dh-5',
    title: 'छत्रपती शिवाजी महाराज मूर्ती पूजन व दर्शन',
    category: 'dahi-handi',
    category_label: 'दहीहंडी उत्सव',
    year: '२०२४',
    image_url: '/images/dahihandi/dahihandi_shivaji_murti.jpg',
    description: 'उत्सवाच्या मुख्य मंचावर छत्रपती शिवाजी महाराजांच्या मूर्तीचे विधिवत पूजन, पुष्पहार व राधे-राधे उपरणे अर्पण.',
    is_featured: true,
    order_index: 5,
    created_at: new Date().toISOString()
  },
  {
    id: 'dh-6',
    title: 'जय शितला माता गोविंदा पथक — युवा ऊर्जा',
    category: 'dahi-handi',
    category_label: 'दहीहंडी उत्सव',
    year: '२०२४',
    image_url: '/images/dahihandi/dahihandi_govinda_pathak.jpg',
    description: 'सफेद आणि भगव्या गणवेशातील उत्साही गोविंदा पथकाचे तरुण थरारक मनोरा रचण्यासाठी मैदानात सज्ज.',
    is_featured: false,
    order_index: 6,
    created_at: new Date().toISOString()
  },
  {
    id: 'dh-7',
    title: 'मान्यवरांचे मार्गदर्शन व गोविंदांना शुभेच्छा',
    category: 'dahi-handi',
    category_label: 'दहीहंडी उत्सव',
    year: '२०२४',
    image_url: '/images/dahihandi/dahihandi_guest_speech.jpg',
    description: 'मंचावरून मान्यवर पाहुण्यांनी गोविंदा पथकांना मार्गदर्शन व शुभेच्छा दिल्या आणि शिवरायांच्या शिस्तीचा गौरव केला.',
    is_featured: false,
    order_index: 7,
    created_at: new Date().toISOString()
  },
  {
    id: 'dh-8',
    title: 'चोख पोलीस बंदोबस्त व कडक सुरक्षा नियोजन',
    category: 'dahi-handi',
    category_label: 'दहीहंडी उत्सव',
    year: '२०२४',
    image_url: '/images/dahihandi/dahihandi_police_bandobast.jpg',
    description: 'नागरिकांच्या व गोविंदांच्या सुरक्षिततेसाठी नागपूर पोलीस दल आणि शिवाजी ब्रिगेडचे सुरक्षा स्वयंसेवक मैदानावर तत्पर.',
    is_featured: false,
    order_index: 8,
    created_at: new Date().toISOString()
  },
  {
    id: 'gal-1',
    title: 'भव्य गरबा दांडिया रास - महाआरती व नृत्य',
    category: 'garba',
    category_label: 'गरबा महोत्सव',
    year: '२०२४',
    image_url: '/images/garba.jpg',
    description: '१७ व्या वर्षातील भव्य गरबा महोत्सवाचे विहंगम दृश्य आणि पारंपरिक दांडिया रास.',
    is_featured: true,
    order_index: 9,
    created_at: new Date().toISOString()
  },
  {
    id: 'rd-1',
    title: 'महारक्तदान शिबिर — युवा स्वयंसेवकांचे प्रत्यक्ष रक्तदान',
    category: 'blood-donation',
    category_label: 'रक्तदान शिबिर',
    year: '२०२४',
    image_url: '/images/raktdan/raktdan_main.jpg',
    description: 'श्री छत्रपती शिवाजी ब्रिगेड आयोजित महारक्तदान शिबिरात रक्तदान करताना स्वयंसेवक व मंचावर उपस्थित सर्व सहकारी व मार्गदर्शक.',
    is_featured: true,
    order_index: 9,
    created_at: new Date().toISOString()
  },
  {
    id: 'rd-2',
    title: 'रक्तदान शिबिर — भव्य मंडप व आरोग्य पथक व्यवस्था',
    category: 'blood-donation',
    category_label: 'रक्तदान शिबिर',
    year: '२०२४',
    image_url: '/images/raktdan/raktdan_camp_setup.jpg',
    description: 'एकाच वेळी अनेक रक्तदात्यांसाठी सुसज्ज रेक्लायनर बेड्स, वैद्यकीय अधिकारी, परिचारिका आणि स्वयंसेवकांची तत्पर आरोग्य सेवा.',
    is_featured: true,
    order_index: 10,
    created_at: new Date().toISOString()
  },
  {
    id: 'rd-3',
    title: 'रक्तदात्यांना सन्मानपत्र व विशेष भेटवस्तू प्रदान',
    category: 'blood-donation',
    category_label: 'रक्तदान शिबिर',
    year: '२०२४',
    image_url: '/images/raktdan/raktdan_certificate_distribution.jpg',
    description: 'रक्तदान करणाऱ्या प्रत्येक दात्यास कृतज्ञतापूर्वक अधिकृत प्रमाणपत्र व सन्मान भेट देताना मान्यवर व ब्रिगेडचे पदाधिकारी.',
    is_featured: false,
    order_index: 11,
    created_at: new Date().toISOString()
  },
  {
    id: 'rd-4',
    title: 'उत्साही युवा रक्तदाते — सन्मानपत्रासह गौरव क्षण',
    category: 'blood-donation',
    category_label: 'रक्तदान शिबिर',
    year: '२०२४',
    image_url: '/images/raktdan/raktdan_youth_donors.jpg',
    description: 'जीवनदानाचा संकल्प पूर्ण करून अधिकृत प्रमाणपत्र व भेट पिशवीसह उपस्थित तरुण रक्तदाते व कार्यकर्ते.',
    is_featured: true,
    order_index: 12,
    created_at: new Date().toISOString()
  },
  {
    id: 'rd-5',
    title: 'सक्रिय रक्तदात्याचा विशेष सन्मान व सत्कार सोहळा',
    category: 'blood-donation',
    category_label: 'रक्तदान शिबिर',
    year: '२०२४',
    image_url: '/images/raktdan/raktdan_donor_felicitation.jpg',
    description: 'नियमित व आपत्कालीन रक्तदानात मोलाचे योगदान देणाऱ्या कार्यकर्त्याचा विशेष सत्कार करताना शिवाजी ब्रिगेड टीम.',
    is_featured: false,
    order_index: 13,
    created_at: new Date().toISOString()
  },
  {
    id: 'rd-6',
    title: 'डॉक्टर, आरोग्य अधिकारी व आयोजकांची नियोजन चर्चा',
    category: 'blood-donation',
    category_label: 'रक्तदान शिबिर',
    year: '२०२४',
    image_url: '/images/raktdan/raktdan_organizers.jpg',
    description: 'रक्त संकलनाच्या काटेकोर नियमावलीसाठी शासकीय रक्तपेढीचे डॉक्टर आणि शिवाजी ब्रिगेडचे मुख्य मार्गदर्शक यांची चर्चा.',
    is_featured: false,
    order_index: 14,
    created_at: new Date().toISOString()
  },
  {
    id: 'rd-7',
    title: 'डॉ. हेडगेवार रक्तकेंद्र व शिवाजी ब्रिगेड संपूर्ण टीम',
    category: 'blood-donation',
    category_label: 'रक्तदान शिबिर',
    year: '२०२४',
    image_url: '/images/raktdan/raktdan_dr_hedgewar_banner.jpg',
    description: 'शासकीय मान्यताप्राप्त डॉ. हेडगेवार रक्तकेंद्राच्या मुख्य बॅनरखाली पदाधिकारी, वैद्यकीय चमू व रक्तदान करणारे स्वयंसेवक.',
    is_featured: true,
    order_index: 9,
    created_at: new Date().toISOString()
  },
  {
    id: 'rd-8',
    title: 'रक्तदान शिबिर — रक्तदात्यांची अखंड रांग व आरोग्य तपासणी',
    category: 'blood-donation',
    category_label: 'रक्तदान शिबिर',
    year: '२०२४',
    image_url: '/images/raktdan/raktdan_active_row.jpg',
    description: 'प्रशिक्षीत परिचारिकांच्या देखरेखीखाली एकाच वेळी अनेक रक्तदाते बेडवर रक्तदान करतानाचे विहंगम दृश्य.',
    is_featured: false,
    order_index: 15,
    created_at: new Date().toISOString()
  },
  {
    id: 'rd-9',
    title: 'छत्रपती शिवाजी महाराज मूर्ती साक्षीने सन्मान सोहळा',
    category: 'blood-donation',
    category_label: 'रक्तदान शिबिर',
    year: '२०२४',
    image_url: '/images/raktdan/raktdan_shivaji_hall_felicitation.jpg',
    description: 'भव्य सभागृहात छत्रपती शिवाजी महाराजांच्या मूर्तीसमोर रक्तदात्यांना विशेष सन्मान बॅग व अधिकृत प्रमाणपत्र प्रदान सोहळा.',
    is_featured: true,
    order_index: 16,
    created_at: new Date().toISOString()
  },
  {
    id: 'gal-4',
    title: 'हरित नागपूर - सामूहिक वृक्षारोपण मोहीम',
    category: 'tree-plantation',
    category_label: 'वृक्षारोपण',
    year: '२०२४',
    image_url: '/images/tree_plantation.jpg',
    description: 'युवा स्वयंसेवकांसह शेकडो रोपांची लागवड आणि संवर्धनाची प्रतिज्ञा.',
    is_featured: true,
    order_index: 17,
    created_at: new Date().toISOString()
  },
  {
    id: 'gal-5',
    title: 'गुणवंत विद्यार्थी व ज्येष्ठ नागरिक सन्मान सोहळा',
    category: 'community',
    category_label: 'सामूहिक सोहळे',
    year: '२०२४',
    image_url: '/images/community_service.jpg',
    description: 'गरजू विद्यार्थ्यांना मोफत शैक्षणिक साहित्य वाटप व ज्येष्ठ नागरिकांचा गौरव.',
    is_featured: true,
    order_index: 18,
    created_at: new Date().toISOString()
  },
  {
    id: 'ssh-1',
    title: 'पारडीत भव्य सामूहिक विवाह सोहळा — पदाधिकारी व सर्व आयोजक मंच',
    category: 'community',
    category_label: 'सामूहिक सोहळे',
    year: '२०२४',
    image_url: '/images/samuhik_sohla/samuhik_sohla_stage_team.jpeg',
    description: 'श्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटनेतर्फे पारडी येथे आयोजित सामूहिक विवाह सोहळा — मंचावर अध्यक्ष संजय तुरकर, सर्व मुख्य पदाधिकारी व मार्गदर्शक पारंपरिक भगवा फेटा परिधान करून उपस्थित.',
    is_featured: true,
    order_index: 19,
    created_at: new Date().toISOString()
  },
  {
    id: 'ssh-2',
    title: 'वृत्तपत्र वार्ता: पारडीत १९ जोडप्यांचा ऐतिहासिक सामूहिक विवाह सोहळा',
    category: 'community',
    category_label: 'सामूहिक सोहळे',
    year: '२०२४',
    image_url: '/images/samuhik_sohla/samuhik_sohla_newspaper.jpeg',
    description: '१९ फेब्रुवारी शिवजयंती निमित्त वाटिका सेलिब्रेशन लॉन, पारडी येथे १९ जोडप्यांचा शाही विवाह सोहळा संपन्न. महंत मौनी महाराज, श्रीमंत राजे मुधोजी भोसले, आमदार कृष्णा खोपडे यांच्या उपस्थितीत पार पडला.',
    is_featured: true,
    order_index: 20,
    created_at: new Date().toISOString()
  },
  {
    id: 'tree-1',
    title: 'वृत्तपत्र वार्ता: पूनापूर पारडी भगवान वाठ सोसायटीत भव्य वृक्षारोपण',
    category: 'tree-plantation',
    category_label: 'वृक्षारोपण',
    year: '२०२४',
    image_url: '/images/tree_plantation/tree_plantation_newspaper.jpeg',
    description: 'पर्यावरण संवर्धनाचा संदेश देत श्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटनेतर्फे पूनापूर पारडी भागातील भगवान वाठ सोसायटी येथे वृक्षारोपणाचा उपक्रम राबवून संवर्धनाचा संकल्प करण्यात आला.',
    is_featured: true,
    order_index: 21,
    created_at: new Date().toISOString()
  },
  {
    id: 'vip-1',
    title: 'केंद्रीय मंत्री मा. श्री. नितीन गडकरी जी यांचा भव्य मंचावर जाहीर सत्कार',
    category: 'vip',
    category_label: 'मान्यवर व सत्कार (VIP)',
    year: '२०२४',
    image_url: '/images/vip/vip_nitin_gadkari_felicitation.jpeg',
    description: 'केंद्रीय रस्ते वाहतूक व महामार्ग मंत्री मा. श्री. नितीन गडकरी जी यांना छत्रपती शिवाजी महाराजांची भव्य प्रतिमा देऊन जाहीर मंचावर सन्मानित करताना अध्यक्ष संजय तुरकर व पदाधिकारी.',
    is_featured: true,
    order_index: 22,
    created_at: new Date().toISOString()
  },
  {
    id: 'vip-2',
    title: 'सामूहिक विवाह सोहळा मंचावर ज्येष्ठ मान्यवरांचा विशेष सत्कार',
    category: 'vip',
    category_label: 'मान्यवर व सत्कार (VIP)',
    year: '२०२४',
    image_url: '/images/vip/vip_dignitary_stage_felicitation.jpeg',
    description: 'सामूहिक विवाह सोहळ्याच्या मुख्य मंचावर मान्यवरांना छत्रपती शिवाजी महाराजांचे प्रकाशमय छायाचित्र व उपरणे देऊन सन्मान करताना अध्यक्ष व पदाधिकारी.',
    is_featured: true,
    order_index: 23,
    created_at: new Date().toISOString()
  },
  {
    id: 'vip-3',
    title: 'केंद्रीय मंत्री मा. श्री. नितीन गडकरी जी यांची युवा ब्रिगेड चमूने घेतलेली सदिच्छा भेट',
    category: 'vip',
    category_label: 'मान्यवर व सत्कार (VIP)',
    year: '२०२४',
    image_url: '/images/vip/vip_nitin_gadkari_youth_visit.jpeg',
    description: 'श्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटनेच्या युवा कार्यकर्त्यांनी पिवळ्या अधिकृत संघटनेच्या गणवेशात मा. श्री. नितीन गडकरी जी यांची सदिच्छा भेट घेऊन सन्मानचिन्ह प्रदान केले.',
    is_featured: true,
    order_index: 24,
    created_at: new Date().toISOString()
  }
];

const DEFAULT_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ann-1',
    title: 'भव्य गरबा महोत्सव २०२४ प्रवेशिका नोंदणी सुरू!',
    content: 'यावर्षीच्या १७ व्या भव्य गरबा महोत्सवासाठी मोफत पासेस आणि नोंदणी कार्यालयात सुरू झाली आहे. कृपया वेळेवर पास प्राप्त करावेत.',
    badge: 'ताजी बातमी',
    publish_date: '१० ऑक्टोबर २०२४',
    is_active: true,
    created_at: new Date().toISOString()
  },
  {
    id: 'ann-2',
    title: 'शिवजयंती निमित्त भव्य रक्तदान शिबिर व व्याख्यान',
    content: 'येत्या शिवजयंतीला महाल चौकात भव्य रक्तदान शिबिर व शिवचरित्र व्याख्यानाचे आयोजन करण्यात आले आहे. सर्व नागरिकांनी उपस्थित राहावे.',
    badge: 'महत्त्वाचे',
    publish_date: '०५ ऑक्टोबर २०२४',
    is_active: true,
    created_at: new Date().toISOString()
  }
];

const DEFAULT_COMMITTEE: CommitteeMember[] = [
  // मुख्य पदाधिकारी
  {
    id: 'com-1',
    name: 'श्री. संजय भाऊलालजी तूरकर',
    designation: 'अध्यक्ष',
    role_category: 'core',
    photo_url: '/images/logo.jpg',
    order_index: 1,
    created_at: new Date().toISOString()
  },
  {
    id: 'com-2',
    name: 'श्री. शिशुपाल मारोतरामजी कोंगे',
    designation: 'उपाध्यक्ष',
    role_category: 'core',
    photo_url: '/images/logo.jpg',
    order_index: 2,
    created_at: new Date().toISOString()
  },
  {
    id: 'com-3',
    name: 'श्री. सचिन हरिश्चंदरजी रारोकर',
    designation: 'सचिव',
    role_category: 'core',
    photo_url: '/images/logo.jpg',
    order_index: 3,
    created_at: new Date().toISOString()
  },
  {
    id: 'com-4',
    name: 'श्री. सुनील मधुकरजी माकोडे',
    designation: 'सहसचिव',
    role_category: 'core',
    photo_url: '/images/logo.jpg',
    order_index: 4,
    created_at: new Date().toISOString()
  },
  {
    id: 'com-5',
    name: 'श्री. गणेश दशरथजी विंचूळकर',
    designation: 'सहसचिव',
    role_category: 'core',
    photo_url: '/images/logo.jpg',
    order_index: 5,
    created_at: new Date().toISOString()
  },
  {
    id: 'com-6',
    name: 'श्री. सचिन पांडुरंगजी डोबले',
    designation: 'कोषाध्यक्ष',
    role_category: 'core',
    photo_url: '/images/logo.jpg',
    order_index: 6,
    created_at: new Date().toISOString()
  },
  // संचालक मंडळ
  {
    id: 'com-7',
    name: 'श्री. रोशन कैकाडे',
    designation: 'संचालक',
    role_category: 'director',
    photo_url: '/images/logo.jpg',
    order_index: 7,
    created_at: new Date().toISOString()
  },
  {
    id: 'com-8',
    name: 'श्री. लक्ष्मण धकाते',
    designation: 'संचालक',
    role_category: 'director',
    photo_url: '/images/logo.jpg',
    order_index: 8,
    created_at: new Date().toISOString()
  },
  {
    id: 'com-9',
    name: 'श्री. प्रकाश शाह',
    designation: 'संचालक',
    role_category: 'director',
    photo_url: '/images/logo.jpg',
    order_index: 9,
    created_at: new Date().toISOString()
  },
  {
    id: 'com-10',
    name: 'श्री. ज्ञानेश्वर परिहार',
    designation: 'संचालक',
    role_category: 'director',
    photo_url: '/images/logo.jpg',
    order_index: 10,
    created_at: new Date().toISOString()
  },
  {
    id: 'com-11',
    name: 'श्री. आशिष शाहू',
    designation: 'संचालक',
    role_category: 'director',
    photo_url: '/images/logo.jpg',
    order_index: 11,
    created_at: new Date().toISOString()
  },
  {
    id: 'com-12',
    name: 'श्री. सोनल डाफ',
    designation: 'संचालक',
    role_category: 'director',
    photo_url: '/images/logo.jpg',
    order_index: 12,
    created_at: new Date().toISOString()
  },
  {
    id: 'com-13',
    name: 'श्री. शशिकांत पारधी',
    designation: 'संचालक',
    role_category: 'director',
    photo_url: '/images/logo.jpg',
    order_index: 13,
    created_at: new Date().toISOString()
  },
  {
    id: 'com-14',
    name: 'श्री. निलेश मानकर',
    designation: 'संचालक',
    role_category: 'director',
    photo_url: '/images/logo.jpg',
    order_index: 14,
    created_at: new Date().toISOString()
  },
  {
    id: 'com-15',
    name: 'श्री. मयूर पिल्लारे',
    designation: 'संचालक',
    role_category: 'director',
    photo_url: '/images/logo.jpg',
    order_index: 15,
    created_at: new Date().toISOString()
  },
  {
    id: 'com-16',
    name: 'श्री. विपुल भोसले',
    designation: 'संचालक',
    role_category: 'director',
    photo_url: '/images/logo.jpg',
    order_index: 16,
    created_at: new Date().toISOString()
  }
];

// Seed Inquiries / Contact Messages
const DEFAULT_CONTACTS: ContactMessage[] = [
  {
    id: 'msg-seed-1',
    full_name: 'अमित गजानन देशमुख',
    mobile: '9823145678',
    email: 'amit.deshmukh@gmail.com',
    subject: 'गरबा महोत्सव २०२४ पासेस व नियम विचारणा',
    message: 'जय शिवराय! यंदाच्या १७ व्या भव्य गरबा महोत्सवाचे कौटुंबिक पासेस कधीपासून व कुठे उपलब्ध होणार आहेत? आम्ही रेशीमबागचे रहिवासी असून संपूर्ण कुटुंब सहभागी होऊ इच्छितो.',
    is_read: false,
    created_at: new Date(Date.now() - 3600 * 1000 * 3).toISOString()
  },
  {
    id: 'msg-seed-2',
    full_name: 'प्रज्ञा विलास जोशी',
    mobile: '9422891234',
    email: 'pragya.joshi@yahoo.com',
    subject: 'रक्तदान शिबिर व आरोग्य तपासणी सहभाग',
    message: 'नमस्कार, आपल्या संस्थेमार्फत होणाऱ्या पुढील रक्तदान शिबिरात आमच्या कॉलेजचे २० विद्यार्थी रक्तदान करू इच्छितात. कृपया तारीख व वेळ कळवावी.',
    is_read: false,
    created_at: new Date(Date.now() - 3600 * 1000 * 14).toISOString()
  },
  {
    id: 'msg-seed-3',
    full_name: 'राजेश मनोहर बोंद्रे',
    mobile: '9881723456',
    email: 'rajesh.bondre@gmail.com',
    subject: 'दहीहंडी उत्सव गोविंदा पथक नावनोंदणी',
    message: 'आमचे नागपूर पूर्व गोविंदा पथक यंदाच्या दहीहंडी उत्सवामध्ये सहभागी होऊ इच्छिते. नावनोंदणीची शेवटची तारीख व अटी-शर्ती काय आहेत?',
    is_read: true,
    created_at: new Date(Date.now() - 3600 * 1000 * 40).toISOString()
  }
];

// Seed Volunteer Registrations
const DEFAULT_VOLUNTEERS: VolunteerApplication[] = [
  {
    id: 'vol-seed-1',
    full_name: 'रोहित सुधाकर काळे',
    mobile: '9765432101',
    email: 'rohit.kale@outlook.com',
    age: '२४',
    address: 'पारडी, नागपूर',
    blood_group: 'O+',
    occupation: 'इंजिनिअरिंग विद्यार्थी',
    interest_areas: ['उत्सव आयोजन व शिस्त व्यवस्थापन', 'रक्तदान शिबिर मदत कार्य', 'सोशल मीडिया व प्रसिद्धी'],
    message: 'छत्रपती शिवाजी महाराजांच्या विचारांनी प्रेरित होऊन नागपूर शहरात समाजकार्य करण्याची तीव्र इच्छा आहे. सर्व उपक्रमांमध्ये सक्रिय राहीन.',
    status: 'pending',
    created_at: new Date(Date.now() - 3600 * 1000 * 6).toISOString()
  },
  {
    id: 'vol-seed-2',
    full_name: 'वैष्णवी नितीन कुलकर्णी',
    mobile: '9545123789',
    email: 'vaishnavi.k@gmail.com',
    age: '२२',
    address: 'नंदनवन, नागपूर',
    blood_group: 'B+',
    occupation: 'शिक्षिका',
    interest_areas: ['वृक्षारोपण मोहीम', 'महिला व बाल आरोग्य शिबिर', 'शिक्षण व विद्यार्थी मदत'],
    message: 'गरजू विद्यार्थ्यांना शालेय साहित्य वाटप आणि वृक्षारोपण मोहिमेत सक्रिय सहकार्य करू इच्छिते.',
    status: 'contacted',
    created_at: new Date(Date.now() - 3600 * 1000 * 28).toISOString()
  }
];

// Local Storage Keys
const STORAGE_KEYS = {
  SETTINGS: 'sb_settings',
  EVENTS: 'sb_events',
  ALBUMS: 'sb_albums',
  GALLERY: 'sb_gallery',
  ANNOUNCEMENTS: 'sb_announcements',
  COMMITTEE: 'sb_committee',
  VOLUNTEERS: 'sb_volunteers',
  CONTACTS: 'sb_contacts'
};

// Local storage helpers
function getLocal<T>(key: string, defaultVal: T): T {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultVal;
  } catch {
    return defaultVal;
  }
}

function setLocal<T>(key: string, val: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(val));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('sb_data_updated', { detail: { key } }));
    }
  } catch (e) {
    console.error('LocalStorage error:', e);
  }
}

// Ensure default data exists
export function initializeStorage() {
  if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
    setLocal(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
  }
  if (!localStorage.getItem(STORAGE_KEYS.ALBUMS)) {
    setLocal(STORAGE_KEYS.ALBUMS, DEFAULT_ALBUMS);
  }
  if (!localStorage.getItem(STORAGE_KEYS.EVENTS)) {
    setLocal(STORAGE_KEYS.EVENTS, DEFAULT_EVENTS);
  } else {
    const currentEvents = getLocal<EventItem[]>(STORAGE_KEYS.EVENTS, DEFAULT_EVENTS);
    let eventsUpdated = false;
    const dahiEvent = currentEvents.find(e => e.category === 'dahi-handi');
    if (dahiEvent && dahiEvent.image_url !== '/images/dahihandi/dahihandi_manavi_manora.jpg') {
      dahiEvent.image_url = '/images/dahihandi/dahihandi_manavi_manora.jpg';
      eventsUpdated = true;
    }
    const bloodEvent = currentEvents.find(e => e.category === 'blood-donation');
    if (bloodEvent && (bloodEvent.image_url !== '/images/raktdan/raktdan_main.jpg' || !bloodEvent.gallery_images || bloodEvent.gallery_images.length < 8)) {
      bloodEvent.image_url = '/images/raktdan/raktdan_main.jpg';
      bloodEvent.gallery_images = [
        '/images/raktdan/raktdan_dr_hedgewar_banner.jpg',
        '/images/raktdan/raktdan_active_row.jpg',
        '/images/raktdan/raktdan_camp_setup.jpg',
        '/images/raktdan/raktdan_certificate_distribution.jpg',
        '/images/raktdan/raktdan_youth_donors.jpg',
        '/images/raktdan/raktdan_donor_felicitation.jpg',
        '/images/raktdan/raktdan_shivaji_hall_felicitation.jpg',
        '/images/raktdan/raktdan_organizers.jpg'
      ];
      eventsUpdated = true;
    }

    // Ensure Samuhik Sohla event has real stage photos and newspaper
    const communityEvent = currentEvents.find(e => e.category === 'community');
    if (communityEvent && (!communityEvent.gallery_images || communityEvent.gallery_images.length < 2 || !communityEvent.image_url.includes('samuhik_sohla'))) {
      communityEvent.title = 'सामूहिक विवाह सोहळा, विद्यार्थी सत्कार व जनकल्याण';
      communityEvent.image_url = '/images/samuhik_sohla/samuhik_sohla_stage_team.jpeg';
      communityEvent.gallery_images = [
        '/images/samuhik_sohla/samuhik_sohla_stage_team.jpeg',
        '/images/samuhik_sohla/samuhik_sohla_newspaper.jpeg',
        '/images/community_service.jpg'
      ];
      communityEvent.short_desc = '१९ फेब्रुवारी शिवजयंती निमित्त १९ जोडप्यांचा भव्य सामूहिक विवाह सोहळा, गुणवंत विद्यार्थी सत्कार व शैक्षणिक साहित्य वाटप.';
      communityEvent.full_desc = 'श्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटनेतर्फे पारडी येथील वाटिका सेलिब्रेशन लॉन येथे शिवजयंती निमित्त १९ जोडप्यांचा भव्य सामूहिक विवाह सोहळा पार पडला. या सोहळ्याला महंत मौनी महाराज, श्रीमंत राजे मुधोजी भोसले, आमदार कृष्णा खोपडे यांच्यासह अनेक मान्यवरांची उपस्थिती लाभली. याशिवाय दरवर्षी शेकडो गरजू विद्यार्थ्यांना मोफत वह्या-पुस्तके वाटप, शिष्यवृत्ती व ज्येष्ठ समाजसेवकांचा छत्रपती शिवाजी महाराज जीवनगौरव पुरस्काराने सत्कार केला जातो.';
      communityEvent.location = 'वाटिका सेलिब्रेशन लॉन, पारडी, नागपूर';
      eventsUpdated = true;
    }

    // Ensure Tree plantation event has newspaper gallery
    const treeEvent = currentEvents.find(e => e.category === 'tree-plantation');
    if (treeEvent && (!treeEvent.gallery_images || treeEvent.gallery_images.length === 0)) {
      treeEvent.gallery_images = [
        '/images/tree_plantation/tree_plantation_newspaper.jpeg',
        '/images/tree_plantation.jpg'
      ];
      eventsUpdated = true;
    }

    // Ensure VIP event exists
    const hasVipEvent = currentEvents.some(e => e.category === 'vip');
    if (!hasVipEvent) {
      const vipEvent = DEFAULT_EVENTS.find(e => e.category === 'vip');
      if (vipEvent) {
        currentEvents.push(vipEvent);
        eventsUpdated = true;
      }
    }

    if (eventsUpdated) {
      setLocal(STORAGE_KEYS.EVENTS, currentEvents);
    }
  }

  const currentGallery = getLocal<GalleryImage[]>(STORAGE_KEYS.GALLERY, []);
  const hasDahiHandiReal = currentGallery.some((g) => g.id === 'dh-1');
  const hasRaktdan9 = currentGallery.some((g) => g.id === 'rd-7');
  if (!hasDahiHandiReal || !hasRaktdan9) {
    // Clean old dummy gal-3 and inject real raktdan photos
    const filteredGallery = currentGallery.filter((g) => g.id !== 'gal-3' && !g.image_url.includes('blood_donation.jpg') && !g.id.startsWith('rd-'));
    const realRaktdan = DEFAULT_GALLERY.filter((g) => g.category === 'blood-donation');
    // If empty or missing dahi handi, reset to full default
    if (!hasDahiHandiReal) {
      setLocal(STORAGE_KEYS.GALLERY, DEFAULT_GALLERY);
    } else {
      setLocal(STORAGE_KEYS.GALLERY, [...filteredGallery, ...realRaktdan]);
    }
  }

  // Ensure Samuhik Sohla, Tree Plantation, and VIP photos exist in gallery
  const updatedGallery = getLocal<GalleryImage[]>(STORAGE_KEYS.GALLERY, []);
  const hasSamuhikSohla = updatedGallery.some((g) => g.id === 'ssh-1');
  const hasTreeNewspaper = updatedGallery.some((g) => g.id === 'tree-1');
  const hasVipPhotos = updatedGallery.some((g) => g.id === 'vip-1');
  if (!hasSamuhikSohla || !hasTreeNewspaper || !hasVipPhotos) {
    const newItems = DEFAULT_GALLERY.filter((g) =>
      g.id.startsWith('ssh-') || g.id.startsWith('tree-') || g.id.startsWith('vip-')
    );
    const existingIds = new Set(updatedGallery.map((g) => g.id));
    const toAdd = newItems.filter((item) => !existingIds.has(item.id));
    if (toAdd.length > 0) {
      setLocal(STORAGE_KEYS.GALLERY, [...updatedGallery, ...toAdd]);
    }
  }

  const currentCommittee = getLocal<CommitteeMember[]>(STORAGE_KEYS.COMMITTEE, []);
  const hasTurkar = currentCommittee.some((m) => m.name.includes('तूरकर'));
  if (!hasTurkar) {
    setLocal(STORAGE_KEYS.COMMITTEE, DEFAULT_COMMITTEE);
  }

  const currentSettings = getLocal<WebsiteSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
  let settingsNeedUpdate = false;
  if (!currentSettings.office_address || !currentSettings.office_address.includes('पारडी')) {
    currentSettings.office_address = 'पारडी, नागपूर, महाराष्ट्र - ४४००३५';
    settingsNeedUpdate = true;
  }
  if (!currentSettings.about_title) {
    Object.assign(currentSettings, {
      about_title: DEFAULT_SETTINGS.about_title,
      about_subtitle: DEFAULT_SETTINGS.about_subtitle,
      about_history_heading: DEFAULT_SETTINGS.about_history_heading,
      about_history_p1: DEFAULT_SETTINGS.about_history_p1,
      about_history_p2: DEFAULT_SETTINGS.about_history_p2,
      about_vision: DEFAULT_SETTINGS.about_vision,
      about_mission: DEFAULT_SETTINGS.about_mission,
      about_values: DEFAULT_SETTINGS.about_values,
      about_tag1: DEFAULT_SETTINGS.about_tag1,
      about_tag2: DEFAULT_SETTINGS.about_tag2,
      about_tag3: DEFAULT_SETTINGS.about_tag3,
    });
    settingsNeedUpdate = true;
  }
  if (settingsNeedUpdate) {
    setLocal(STORAGE_KEYS.SETTINGS, currentSettings);
  }

  if (!localStorage.getItem(STORAGE_KEYS.ANNOUNCEMENTS)) {
    setLocal(STORAGE_KEYS.ANNOUNCEMENTS, DEFAULT_ANNOUNCEMENTS);
  }

  const currentVolunteers = getLocal<VolunteerApplication[]>(STORAGE_KEYS.VOLUNTEERS, []);
  if (!localStorage.getItem(STORAGE_KEYS.VOLUNTEERS) || currentVolunteers.length === 0) {
    setLocal(STORAGE_KEYS.VOLUNTEERS, DEFAULT_VOLUNTEERS);
  }

  const currentContacts = getLocal<ContactMessage[]>(STORAGE_KEYS.CONTACTS, []);
  if (!localStorage.getItem(STORAGE_KEYS.CONTACTS) || currentContacts.length === 0) {
    setLocal(STORAGE_KEYS.CONTACTS, DEFAULT_CONTACTS);
  }
}

// Initialize immediately
initializeStorage();

// Reset data helper
export function resetToDefaultData() {
  setLocal(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
  setLocal(STORAGE_KEYS.EVENTS, DEFAULT_EVENTS);
  setLocal(STORAGE_KEYS.GALLERY, DEFAULT_GALLERY);
  setLocal(STORAGE_KEYS.ANNOUNCEMENTS, DEFAULT_ANNOUNCEMENTS);
  setLocal(STORAGE_KEYS.COMMITTEE, DEFAULT_COMMITTEE);
  return true;
}

// =========================================================================
// DATA ACCESS API (Graceful Supabase + Resilient Local Fallback)
// =========================================================================

export const DataService = {
  // Website Settings
  async getSettings(): Promise<WebsiteSettings> {
    if (isConfigured && supabase) {
      try {
        const { data, error } = await supabase.from('website_settings').select('*').single();
        if (!error && data) return { ...DEFAULT_SETTINGS, ...data } as WebsiteSettings;
      } catch (err) {
        console.warn('Supabase getSettings failed, using local fallback', err);
      }
    }
    const stored = getLocal<WebsiteSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
    return { ...DEFAULT_SETTINGS, ...stored };
  },

  async updateSettings(updates: Partial<WebsiteSettings>): Promise<WebsiteSettings> {
    const current = await this.getSettings();
    const updated = { ...current, ...updates };
    setLocal(STORAGE_KEYS.SETTINGS, updated);

    if (isConfigured && supabase) {
      try {
        await supabase.from('website_settings').upsert(updated);
      } catch (err) {
        console.warn('Supabase updateSettings failed', err);
      }
    }
    return updated;
  },

  // Events
  async getEvents(): Promise<EventItem[]> {
    if (isConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('events')
          .select('*')
          .order('created_at', { ascending: false });
        if (!error && data && data.length > 0) return data as EventItem[];
      } catch (err) {
        console.warn('Supabase getEvents failed, using local fallback', err);
      }
    }
    return getLocal<EventItem[]>(STORAGE_KEYS.EVENTS, DEFAULT_EVENTS);
  },

  async getEventBySlug(slug: string): Promise<EventItem | undefined> {
    const events = await this.getEvents();
    return events.find((e) => e.slug === slug || e.id === slug);
  },

  async addEvent(event: Omit<EventItem, 'id' | 'created_at'>): Promise<EventItem> {
    const newEvent: EventItem = {
      ...event,
      id: 'evt-' + Date.now(),
      created_at: new Date().toISOString()
    };
    const current = getLocal<EventItem[]>(STORAGE_KEYS.EVENTS, DEFAULT_EVENTS);
    const updated = [newEvent, ...current];
    setLocal(STORAGE_KEYS.EVENTS, updated);

    if (isConfigured && supabase) {
      try {
        const { data, error } = await supabase.from('events').insert([event]).select().single();
        if (!error && data) return data as EventItem;
      } catch (err) {
        console.warn('Supabase addEvent failed', err);
      }
    }
    return newEvent;
  },

  async updateEvent(id: string, updates: Partial<EventItem>): Promise<EventItem> {
    const current = getLocal<EventItem[]>(STORAGE_KEYS.EVENTS, DEFAULT_EVENTS);
    const index = current.findIndex((e) => e.id === id);
    if (index === -1) throw new Error('Event not found');

    const updatedItem = { ...current[index], ...updates };
    current[index] = updatedItem;
    setLocal(STORAGE_KEYS.EVENTS, [...current]);

    if (isConfigured && supabase) {
      try {
        await supabase.from('events').update(updates).eq('id', id);
      } catch (err) {
        console.warn('Supabase updateEvent failed', err);
      }
    }
    return updatedItem;
  },

  async deleteEvent(id: string): Promise<boolean> {
    const current = getLocal<EventItem[]>(STORAGE_KEYS.EVENTS, DEFAULT_EVENTS);
    const updated = current.filter((e) => e.id !== id);
    setLocal(STORAGE_KEYS.EVENTS, updated);

    if (isConfigured && supabase) {
      try {
        await supabase.from('events').delete().eq('id', id);
      } catch (err) {
        console.warn('Supabase deleteEvent failed', err);
      }
    }
    return true;
  },

  // Photo Albums
  async getPhotoAlbums(): Promise<PhotoAlbum[]> {
    if (isConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('photo_albums')
          .select('*')
          .order('created_at', { ascending: false });
        if (!error && data && data.length > 0) {
          setLocal(STORAGE_KEYS.ALBUMS, data);
          return data as PhotoAlbum[];
        }
      } catch (err) {
        console.warn('Supabase getPhotoAlbums failed, using local fallback', err);
      }
    }
    return getLocal<PhotoAlbum[]>(STORAGE_KEYS.ALBUMS, DEFAULT_ALBUMS);
  },

  async getPhotoAlbumById(id: string): Promise<PhotoAlbum | undefined> {
    const albums = await this.getPhotoAlbums();
    return albums.find((a) => a.id === id);
  },

  async addPhotoAlbum(album: Omit<PhotoAlbum, 'id' | 'created_at'>): Promise<PhotoAlbum> {
    let createdAlbum: PhotoAlbum = {
      ...album,
      id: 'alb-' + Date.now(),
      created_at: new Date().toISOString()
    };

    if (isConfigured && supabase) {
      try {
        const { data, error } = await supabase.from('photo_albums').insert([album]).select().single();
        if (!error && data) {
          createdAlbum = data as PhotoAlbum;
        }
      } catch (err) {
        console.warn('Supabase addPhotoAlbum failed', err);
      }
    }

    const current = getLocal<PhotoAlbum[]>(STORAGE_KEYS.ALBUMS, DEFAULT_ALBUMS);
    setLocal(STORAGE_KEYS.ALBUMS, [createdAlbum, ...current]);
    return createdAlbum;
  },

  async updatePhotoAlbum(id: string, updates: Partial<PhotoAlbum>): Promise<PhotoAlbum> {
    const current = getLocal<PhotoAlbum[]>(STORAGE_KEYS.ALBUMS, DEFAULT_ALBUMS);
    const index = current.findIndex((a) => a.id === id);
    if (index === -1) throw new Error('Photo album not found');

    const updatedAlbum = { ...current[index], ...updates, updated_at: new Date().toISOString() };
    current[index] = updatedAlbum;
    setLocal(STORAGE_KEYS.ALBUMS, [...current]);

    if (isConfigured && supabase) {
      try {
        await supabase.from('photo_albums').update(updates).eq('id', id);
      } catch (err) {
        console.warn('Supabase updatePhotoAlbum failed', err);
      }
    }
    return updatedAlbum;
  },

  async deletePhotoAlbum(id: string): Promise<boolean> {
    const current = getLocal<PhotoAlbum[]>(STORAGE_KEYS.ALBUMS, DEFAULT_ALBUMS);
    const updated = current.filter((a) => a.id !== id);
    setLocal(STORAGE_KEYS.ALBUMS, updated);

    if (isConfigured && supabase) {
      try {
        await supabase.from('photo_albums').delete().eq('id', id);
      } catch (err) {
        console.warn('Supabase deletePhotoAlbum failed', err);
      }
    }
    return true;
  },

  // Gallery
  async getGalleryImages(): Promise<GalleryImage[]> {
    if (isConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('gallery_images')
          .select('*')
          .order('order_index', { ascending: true })
          .order('created_at', { ascending: false });
        if (!error && data && data.length > 0) return data as GalleryImage[];
      } catch (err) {
        console.warn('Supabase getGalleryImages failed, using local fallback', err);
      }
    }
    return getLocal<GalleryImage[]>(STORAGE_KEYS.GALLERY, DEFAULT_GALLERY);
  },

  async addGalleryImage(img: Omit<GalleryImage, 'id' | 'created_at'>): Promise<GalleryImage> {
    const newImage: GalleryImage = {
      ...img,
      id: 'gal-' + Date.now(),
      created_at: new Date().toISOString()
    };
    const current = getLocal<GalleryImage[]>(STORAGE_KEYS.GALLERY, DEFAULT_GALLERY);
    const updated = [newImage, ...current];
    setLocal(STORAGE_KEYS.GALLERY, updated);

    if (isConfigured && supabase) {
      try {
        const { data, error } = await supabase.from('gallery_images').insert([img]).select().single();
        if (!error && data) return data as GalleryImage;
      } catch (err) {
        console.warn('Supabase addGalleryImage failed', err);
      }
    }
    return newImage;
  },

  async deleteGalleryImage(id: string): Promise<boolean> {
    const current = getLocal<GalleryImage[]>(STORAGE_KEYS.GALLERY, DEFAULT_GALLERY);
    const updated = current.filter((g) => g.id !== id);
    setLocal(STORAGE_KEYS.GALLERY, updated);

    if (isConfigured && supabase) {
      try {
        await supabase.from('gallery_images').delete().eq('id', id);
      } catch (err) {
        console.warn('Supabase deleteGalleryImage failed', err);
      }
    }
    return true;
  },

  async updateGalleryImage(id: string, updates: Partial<GalleryImage>): Promise<GalleryImage> {
    const current = getLocal<GalleryImage[]>(STORAGE_KEYS.GALLERY, DEFAULT_GALLERY);
    const idx = current.findIndex((g) => g.id === id);
    if (idx === -1) throw new Error('Image not found');
    const updatedItem = { ...current[idx], ...updates };
    current[idx] = updatedItem;
    setLocal(STORAGE_KEYS.GALLERY, [...current]);

    if (isConfigured && supabase) {
      try {
        await supabase.from('gallery_images').update(updates).eq('id', id);
      } catch (err) {
        console.warn('Supabase updateGalleryImage failed', err);
      }
    }
    return updatedItem;
  },

  // Announcements
  async getAnnouncements(): Promise<Announcement[]> {
    if (isConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('announcements')
          .select('*')
          .eq('is_active', true)
          .order('created_at', { ascending: false });
        if (!error && data && data.length > 0) return data as Announcement[];
      } catch (err) {
        console.warn('Supabase getAnnouncements failed, using local fallback', err);
      }
    }
    return getLocal<Announcement[]>(STORAGE_KEYS.ANNOUNCEMENTS, DEFAULT_ANNOUNCEMENTS);
  },

  async addAnnouncement(ann: Omit<Announcement, 'id' | 'created_at'>): Promise<Announcement> {
    const newAnn: Announcement = {
      ...ann,
      id: 'ann-' + Date.now(),
      created_at: new Date().toISOString()
    };
    const current = getLocal<Announcement[]>(STORAGE_KEYS.ANNOUNCEMENTS, DEFAULT_ANNOUNCEMENTS);
    const updated = [newAnn, ...current];
    setLocal(STORAGE_KEYS.ANNOUNCEMENTS, updated);

    if (isConfigured && supabase) {
      try {
        const { data, error } = await supabase.from('announcements').insert([ann]).select().single();
        if (!error && data) return data as Announcement;
      } catch (err) {
        console.warn('Supabase addAnnouncement failed', err);
      }
    }
    return newAnn;
  },

  async updateAnnouncement(id: string, updates: Partial<Announcement>): Promise<Announcement> {
    const current = getLocal<Announcement[]>(STORAGE_KEYS.ANNOUNCEMENTS, DEFAULT_ANNOUNCEMENTS);
    const idx = current.findIndex((a) => a.id === id);
    if (idx === -1) throw new Error('Announcement not found');
    const updatedAnn = { ...current[idx], ...updates };
    current[idx] = updatedAnn;
    setLocal(STORAGE_KEYS.ANNOUNCEMENTS, [...current]);

    if (isConfigured && supabase) {
      try {
        await supabase.from('announcements').update(updates).eq('id', id);
      } catch (err) {
        console.warn('Supabase updateAnnouncement failed', err);
      }
    }
    return updatedAnn;
  },

  async deleteAnnouncement(id: string): Promise<boolean> {
    const current = getLocal<Announcement[]>(STORAGE_KEYS.ANNOUNCEMENTS, DEFAULT_ANNOUNCEMENTS);
    const updated = current.filter((a) => a.id !== id);
    setLocal(STORAGE_KEYS.ANNOUNCEMENTS, updated);

    if (isConfigured && supabase) {
      try {
        await supabase.from('announcements').delete().eq('id', id);
      } catch (err) {
        console.warn('Supabase deleteAnnouncement failed', err);
      }
    }
    return true;
  },

  // Committee Members
  async getCommitteeMembers(): Promise<CommitteeMember[]> {
    if (isConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('committee_members')
          .select('*')
          .order('order_index', { ascending: true });
        if (!error && data && data.length > 0) return data as CommitteeMember[];
      } catch (err) {
        console.warn('Supabase getCommitteeMembers failed, using local fallback', err);
      }
    }
    return getLocal<CommitteeMember[]>(STORAGE_KEYS.COMMITTEE, DEFAULT_COMMITTEE);
  },

  async addCommitteeMember(member: Omit<CommitteeMember, 'id' | 'created_at'>): Promise<CommitteeMember> {
    const newMember: CommitteeMember = {
      ...member,
      id: 'com-' + Date.now(),
      created_at: new Date().toISOString()
    };
    const current = getLocal<CommitteeMember[]>(STORAGE_KEYS.COMMITTEE, DEFAULT_COMMITTEE);
    const updated = [...current, newMember];
    setLocal(STORAGE_KEYS.COMMITTEE, updated);

    if (isConfigured && supabase) {
      try {
        const { data, error } = await supabase.from('committee_members').insert([member]).select().single();
        if (!error && data) return data as CommitteeMember;
      } catch (err) {
        console.warn('Supabase addCommitteeMember failed', err);
      }
    }
    return newMember;
  },

  async updateCommitteeMember(id: string, updates: Partial<CommitteeMember>): Promise<CommitteeMember> {
    const current = getLocal<CommitteeMember[]>(STORAGE_KEYS.COMMITTEE, DEFAULT_COMMITTEE);
    const idx = current.findIndex((m) => m.id === id);
    if (idx === -1) throw new Error('Member not found');
    const updatedMember = { ...current[idx], ...updates };
    current[idx] = updatedMember;
    setLocal(STORAGE_KEYS.COMMITTEE, [...current]);

    if (isConfigured && supabase) {
      try {
        await supabase.from('committee_members').update(updates).eq('id', id);
      } catch (err) {
        console.warn('Supabase updateCommitteeMember failed', err);
      }
    }
    return updatedMember;
  },

  async deleteCommitteeMember(id: string): Promise<boolean> {
    const current = getLocal<CommitteeMember[]>(STORAGE_KEYS.COMMITTEE, DEFAULT_COMMITTEE);
    const updated = current.filter((m) => m.id !== id);
    setLocal(STORAGE_KEYS.COMMITTEE, updated);

    if (isConfigured && supabase) {
      try {
        await supabase.from('committee_members').delete().eq('id', id);
      } catch (err) {
        console.warn('Supabase deleteCommitteeMember failed', err);
      }
    }
    return true;
  },

  // Volunteer Applications
  async getVolunteerApplications(): Promise<VolunteerApplication[]> {
    if (isConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('volunteer_applications')
          .select('*')
          .order('created_at', { ascending: false });
        if (!error && data) return data as VolunteerApplication[];
      } catch (err) {
        console.warn('Supabase getVolunteerApplications failed, using local fallback', err);
      }
    }
    return getLocal<VolunteerApplication[]>(STORAGE_KEYS.VOLUNTEERS, []);
  },

  async submitVolunteerApplication(app: Omit<VolunteerApplication, 'id' | 'created_at' | 'status'>): Promise<VolunteerApplication> {
    const newApp: VolunteerApplication = {
      ...app,
      id: 'vol-' + Date.now(),
      status: 'pending',
      created_at: new Date().toISOString()
    };
    const current = getLocal<VolunteerApplication[]>(STORAGE_KEYS.VOLUNTEERS, []);
    setLocal(STORAGE_KEYS.VOLUNTEERS, [newApp, ...current]);

    if (isConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('volunteer_applications')
          .insert([{ ...app, status: 'pending' }])
          .select()
          .single();
        if (!error && data) return data as VolunteerApplication;
      } catch (err) {
        console.warn('Supabase submitVolunteerApplication failed', err);
      }
    }
    return newApp;
  },

  async updateVolunteerStatus(id: string, status: 'pending' | 'contacted' | 'approved'): Promise<boolean> {
    const current = getLocal<VolunteerApplication[]>(STORAGE_KEYS.VOLUNTEERS, []);
    const idx = current.findIndex((v) => v.id === id);
    if (idx !== -1) {
      current[idx].status = status;
      setLocal(STORAGE_KEYS.VOLUNTEERS, [...current]);
    }

    if (isConfigured && supabase) {
      try {
        await supabase.from('volunteer_applications').update({ status }).eq('id', id);
      } catch (err) {
        console.warn('Supabase updateVolunteerStatus failed', err);
      }
    }
    return true;
  },

  async deleteVolunteerApplication(id: string): Promise<boolean> {
    const current = getLocal<VolunteerApplication[]>(STORAGE_KEYS.VOLUNTEERS, []);
    const updated = current.filter((v) => v.id !== id);
    setLocal(STORAGE_KEYS.VOLUNTEERS, updated);

    if (isConfigured && supabase) {
      try {
        await supabase.from('volunteer_applications').delete().eq('id', id);
      } catch (err) {
        console.warn('Supabase deleteVolunteerApplication failed', err);
      }
    }
    return true;
  },

  // Contact Messages
  async getContactMessages(): Promise<ContactMessage[]> {
    if (isConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('contact_messages')
          .select('*')
          .order('created_at', { ascending: false });
        if (!error && data) return data as ContactMessage[];
      } catch (err) {
        console.warn('Supabase getContactMessages failed, using local fallback', err);
      }
    }
    return getLocal<ContactMessage[]>(STORAGE_KEYS.CONTACTS, []);
  },

  async submitContactMessage(msg: Omit<ContactMessage, 'id' | 'created_at' | 'is_read'>): Promise<ContactMessage> {
    const newMsg: ContactMessage = {
      ...msg,
      id: 'msg-' + Date.now(),
      is_read: false,
      created_at: new Date().toISOString()
    };
    const current = getLocal<ContactMessage[]>(STORAGE_KEYS.CONTACTS, []);
    setLocal(STORAGE_KEYS.CONTACTS, [newMsg, ...current]);

    if (isConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('contact_messages')
          .insert([{ ...msg, is_read: false }])
          .select()
          .single();
        if (!error && data) return data as ContactMessage;
      } catch (err) {
        console.warn('Supabase submitContactMessage failed', err);
      }
    }
    return newMsg;
  },

  async markContactMessageRead(id: string, is_read: boolean): Promise<boolean> {
    const current = getLocal<ContactMessage[]>(STORAGE_KEYS.CONTACTS, []);
    const idx = current.findIndex((m) => m.id === id);
    if (idx !== -1) {
      current[idx].is_read = is_read;
      setLocal(STORAGE_KEYS.CONTACTS, [...current]);
    }

    if (isConfigured && supabase) {
      try {
        await supabase.from('contact_messages').update({ is_read }).eq('id', id);
      } catch (err) {
        console.warn('Supabase markContactMessageRead failed', err);
      }
    }
    return true;
  },

  async deleteContactMessage(id: string): Promise<boolean> {
    const current = getLocal<ContactMessage[]>(STORAGE_KEYS.CONTACTS, []);
    const updated = current.filter((m) => m.id !== id);
    setLocal(STORAGE_KEYS.CONTACTS, updated);

    if (isConfigured && supabase) {
      try {
        await supabase.from('contact_messages').delete().eq('id', id);
      } catch (err) {
        console.warn('Supabase deleteContactMessage failed', err);
      }
    }
    return true;
  },

  // =========================================================================
  // MULTI-DEVICE CLOUD SYNC & DATA MIGRATION HELPERS
  // =========================================================================

  getCloudConfig(): { isConfigured: boolean; url: string; anonKey: string } {
    return getSupabaseConfig();
  },

  saveCloudConfig(url: string, key: string): { success: boolean; error?: string } {
    const res = saveSupabaseRuntimeConfig(url, key);
    if (res.success && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('sb_data_updated', { detail: { key: 'cloud_config' } }));
    }
    return res;
  },

  clearCloudConfig(): boolean {
    const res = clearSupabaseRuntimeConfig();
    if (res && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('sb_data_updated', { detail: { key: 'cloud_config' } }));
    }
    return res;
  },

  async testCloudConnection(): Promise<{ success: boolean; message: string }> {
    return testSupabaseConnection();
  },

  // Sync all local browser data to Supabase database so all devices see the changes
  async syncAllLocalDataToSupabase(): Promise<{ success: boolean; message: string; counts?: Record<string, number> }> {
    reinitSupabase();
    const config = getSupabaseConfig();
    if (!config.isConfigured || !supabase) {
      return {
        success: false,
        message: 'Supabase क्लाउड डेटाबेस जोडलेला नाही! कृपया आधी प्रोजेक्ट URL आणि Anon Key प्रविष्ट करा.',
      };
    }

    try {
      const counts: Record<string, number> = {};

      // 1. Settings
      const settings = getLocal<WebsiteSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
      const { error: setErr } = await supabase.from('website_settings').upsert(settings);
      if (setErr) throw new Error(`सेटिंग्ज सिंक करताना त्रुटी: ${setErr.message}`);
      counts.settings = 1;

      // 2. Events
      const events = getLocal<EventItem[]>(STORAGE_KEYS.EVENTS, DEFAULT_EVENTS);
      for (const evt of events) {
        const { error: evtErr } = await supabase.from('events').upsert(evt, { onConflict: 'slug' });
        if (evtErr) console.warn('Event sync warning:', evtErr.message);
      }
      counts.events = events.length;

      // 3. Photo Albums
      const albums = getLocal<PhotoAlbum[]>(STORAGE_KEYS.ALBUMS, DEFAULT_ALBUMS);
      for (const alb of albums) {
        const { error: albErr } = await supabase.from('photo_albums').upsert(alb);
        if (albErr) console.warn('Photo album sync warning:', albErr.message);
      }
      counts.photo_albums = albums.length;

      // 4. Gallery
      const gallery = getLocal<GalleryImage[]>(STORAGE_KEYS.GALLERY, DEFAULT_GALLERY);
      for (const img of gallery) {
        const { error: galErr } = await supabase.from('gallery_images').upsert(img);
        if (galErr) console.warn('Gallery sync warning:', galErr.message);
      }
      counts.gallery = gallery.length;

      // 5. Announcements
      const announcements = getLocal<Announcement[]>(STORAGE_KEYS.ANNOUNCEMENTS, DEFAULT_ANNOUNCEMENTS);
      for (const ann of announcements) {
        const { error: annErr } = await supabase.from('announcements').upsert(ann);
        if (annErr) console.warn('Announcement sync warning:', annErr.message);
      }
      counts.announcements = announcements.length;

      // 6. Committee
      const committee = getLocal<CommitteeMember[]>(STORAGE_KEYS.COMMITTEE, DEFAULT_COMMITTEE);
      for (const mem of committee) {
        const { error: comErr } = await supabase.from('committee_members').upsert(mem);
        if (comErr) console.warn('Committee sync warning:', comErr.message);
      }
      counts.committee = committee.length;

      return {
        success: true,
        message: 'अभिनंदन! स्थानिक मोबाईलचा सर्व डेटा थेट Supabase वर यशस्वीरीत्या सिंक झाला आहे. आता हा डेटा सर्व उपकरणांवर लाईव्ह दिसेल.',
        counts,
      };
    } catch (err: unknown) {
      return {
        success: false,
        message: err instanceof Error ? err.message : 'डेटा सिंक करताना त्रुटी आली.',
      };
    }
  },

  exportAllDataAsJson(): string {
    const backup = {
      version: '1.0',
      exported_at: new Date().toISOString(),
      organization: 'श्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटना, नागपूर',
      settings: getLocal(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS),
      events: getLocal(STORAGE_KEYS.EVENTS, DEFAULT_EVENTS),
      albums: getLocal(STORAGE_KEYS.ALBUMS, DEFAULT_ALBUMS),
      gallery: getLocal(STORAGE_KEYS.GALLERY, DEFAULT_GALLERY),
      announcements: getLocal(STORAGE_KEYS.ANNOUNCEMENTS, DEFAULT_ANNOUNCEMENTS),
      committee: getLocal(STORAGE_KEYS.COMMITTEE, DEFAULT_COMMITTEE),
    };
    return JSON.stringify(backup, null, 2);
  },

  importAllDataFromJson(jsonStr: string): { success: boolean; message: string } {
    try {
      const data = JSON.parse(jsonStr);
      if (!data || (!data.settings && !data.events && !data.gallery)) {
        return { success: false, message: 'अवैध बॅकअप फाईल स्वरूप.' };
      }
      if (data.settings) setLocal(STORAGE_KEYS.SETTINGS, data.settings);
      if (data.events && Array.isArray(data.events)) setLocal(STORAGE_KEYS.EVENTS, data.events);
      if (data.albums && Array.isArray(data.albums)) setLocal(STORAGE_KEYS.ALBUMS, data.albums);
      if (data.gallery && Array.isArray(data.gallery)) setLocal(STORAGE_KEYS.GALLERY, data.gallery);
      if (data.announcements && Array.isArray(data.announcements)) setLocal(STORAGE_KEYS.ANNOUNCEMENTS, data.announcements);
      if (data.committee && Array.isArray(data.committee)) setLocal(STORAGE_KEYS.COMMITTEE, data.committee);

      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('sb_data_updated', { detail: { key: 'all' } }));
      }
      return { success: true, message: 'सर्व डेटा यशस्वीरित्या इम्पोर्ट करण्यात आला!' };
    } catch (err: unknown) {
      return { success: false, message: err instanceof Error ? err.message : 'इम्पोर्ट अयशस्वी.' };
    }
  }
};
