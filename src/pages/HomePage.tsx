import React, { useState } from 'react';
import {
  Calendar,
  Image as ImageIcon,
  ArrowRight,
  ShieldCheck,
  Award,
  Users,
  TreePine,
  Droplets,
  Sparkles,
  PhoneCall,
  HeartHandshake,
  ChevronRight,
  MapPin,
  Clock
} from 'lucide-react';
import { EventItem, GalleryImage, Announcement, CommitteeMember, WebsiteSettings } from '../types';
import { ActivityCard } from '../components/ActivityCard';
import { EventDetailModal } from '../components/EventDetailModal';

interface HomePageProps {
  events: EventItem[];
  galleryImages: GalleryImage[];
  announcements: Announcement[];
  committee: CommitteeMember[];
  onNavigate: (page: string) => void;
  onOpenLightbox: (image: GalleryImage) => void;
  settings?: WebsiteSettings;
}

export const HomePage: React.FC<HomePageProps> = ({
  events,
  galleryImages,
  announcements,
  committee,
  onNavigate,
  onOpenLightbox,
  settings,
}) => {
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);

  // Core 6 activities
  const featuredEvents = events.slice(0, 6);
  // Recent gallery images
  const recentGallery = galleryImages.slice(0, 6);

  return (
    <div className="space-y-12 sm:space-y-16 pb-12">
      {/* 1. Hero Banner Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-maroon-950 via-maroon-900 to-stone-900 text-white">
        {/* Background fort & Shivaji Maharaj image with atmospheric gradient */}
        <div className="absolute inset-0 z-0">
          <img
            src="/images/hero_banner.jpg"
            alt="Chhatrapati Shivaji Maharaj Raigad Fort"
            className="w-full h-full object-cover object-top opacity-35 filter brightness-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-maroon-950 via-maroon-950/60 to-transparent"></div>
          <div className="absolute inset-0 bg-radial-gradient from-transparent to-maroon-950/80"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 pt-10 pb-12 sm:pt-16 sm:pb-20">
          <div className="max-w-3xl">
            {/* Saffron Pill Badge */}
            <div className="inline-flex items-center space-x-2 bg-saffron-600/90 backdrop-blur-sm text-white px-3.5 py-1.5 rounded-full text-xs font-bold shadow-lg border border-saffron-400/40 mb-4 animate-fadeIn">
              <span className="text-amber-300">🚩</span>
              <span>॥ जय जिजाऊ ॥ जय शिवराय ॥ जय शंभूराजे ॥</span>
            </div>

            {/* Main Heading */}
            <h1 className="text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-tight sm:leading-snug text-white font-devanagari drop-shadow-md">
              {settings?.hero_title ? (
                <span>{settings.hero_title}</span>
              ) : (
                <>
                  श्री छत्रपती शिवाजी ब्रिगेड <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-saffron-400 to-amber-200">
                    {settings?.organization_name ? settings.organization_name.replace('श्री छत्रपती शिवाजी ब्रिगेड', '').trim() || 'समाजसेवी संघटना, नागपूर' : 'समाजसेवी संघटना, नागपूर'}
                  </span>
                </>
              )}
            </h1>

            {/* Tagline */}
            <p className="mt-4 text-base sm:text-xl font-semibold text-amber-100 max-w-2xl leading-relaxed">
              {settings?.tagline ? `“${settings.tagline.replace(/^["“]|["”]$/g, '')}”` : '“समाजसेवा, संस्कृती, एकता आणि जनकल्याण!”'}
            </p>

            <p className="mt-2 text-xs sm:text-sm text-stone-300 max-w-xl leading-relaxed">
              {settings?.hero_subtitle ||
                'छत्रपती शिवाजी महाराजांच्या स्वराज्याच्या आणि लोककल्याणकारी विचारांतून प्रेरित होऊन सलग १७ वर्षांपासून नागपुरात भव्य सांस्कृतिक व समाजोपयोगी उपक्रम.'}
            </p>

            {/* 3 Action Buttons */}
            <div className="mt-6 sm:mt-8 flex flex-wrap gap-3">
              <button
                onClick={() => onNavigate('about')}
                className="bg-gradient-to-r from-saffron-600 to-amber-600 hover:from-saffron-500 hover:to-amber-500 text-white font-bold px-5 py-2.5 rounded-xl shadow-saffron text-xs sm:text-sm transition-all transform hover:-translate-y-0.5"
              >
                आमच्याबद्दल
              </button>

              <button
                onClick={() => onNavigate('events')}
                className="bg-white/10 hover:bg-white/20 backdrop-blur-md text-white border border-white/20 font-bold px-5 py-2.5 rounded-xl text-xs sm:text-sm transition-all"
              >
                आमचे उपक्रम
              </button>

              <button
                onClick={() => onNavigate('gallery')}
                className="bg-amber-400/20 hover:bg-amber-400/30 text-amber-200 border border-amber-300/40 font-bold px-5 py-2.5 rounded-xl text-xs sm:text-sm transition-all flex items-center space-x-1.5"
              >
                <ImageIcon className="w-4 h-4" />
                <span>फोटो गॅलरी</span>
              </button>
            </div>
          </div>
        </div>

        {/* Stats Strip under Hero */}
        <div className="relative z-10 bg-black/40 backdrop-blur-md border-t border-white/10 py-4">
          <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="p-2">
              <div className="text-xl sm:text-2xl font-extrabold text-amber-300 font-devanagari">
                {settings?.garba_years || '१७+ वर्षे'}
              </div>
              <div className="text-[11px] sm:text-xs text-stone-300 font-medium">भव्य गरबा परंपरा</div>
            </div>
            <div className="p-2">
              <div className="text-xl sm:text-2xl font-extrabold text-amber-300 font-devanagari">
                {settings?.dahi_handi_years || '३+ वर्षे'}
              </div>
              <div className="text-[11px] sm:text-xs text-stone-300 font-medium">भव्य दहीहंडी उत्सव</div>
            </div>
            <div className="p-2">
              <div className="text-xl sm:text-2xl font-extrabold text-amber-300 font-devanagari">
                {settings?.total_volunteers || '५००+'}
              </div>
              <div className="text-[11px] sm:text-xs text-stone-300 font-medium">सक्रिय निष्ठावंत स्वयंसेवक</div>
            </div>
            <div className="p-2">
              <div className="text-xl sm:text-2xl font-extrabold text-amber-300 font-devanagari">
                {settings?.total_beneficiaries || '१५,०००+'}
              </div>
              <div className="text-[11px] sm:text-xs text-stone-300 font-medium">लाभार्थी नागरिक व समाज</div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Main Activity Cards Section (6 Core Activities) */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
          <div className="inline-flex items-center space-x-1.5 text-saffron-600 font-bold text-xs bg-amber-100/70 px-3 py-1 rounded-full uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>प्रमुख उपक्रम व वार्षिक परंपरा</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-maroon-900 font-devanagari">
            संघटना संचालित प्रमुख उपक्रम
          </h2>
          <p className="text-stone-600 text-xs sm:text-sm mt-2">
            नागपूर शहरातील नागरिकांच्या सहकार्याने आयोजित होणारे भव्य उत्सव व जनसेवेचे प्रकल्प
          </p>
        </div>

        {/* 6 Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredEvents.map((event) => (
            <ActivityCard
              key={event.id}
              event={event}
              onReadMore={(evt) => setSelectedEvent(evt)}
            />
          ))}
        </div>

        <div className="mt-8 text-center">
          <button
            onClick={() => onNavigate('events')}
            className="inline-flex items-center space-x-2 bg-saffron-50 hover:bg-saffron-100 text-saffron-700 font-bold text-sm px-6 py-3 rounded-xl border border-saffron-200 transition-colors shadow-xs"
          >
            <span>सर्व उत्सव व उपक्रमांची संपूर्ण माहिती पहा</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* 3. Organization Overview (संघटनेची माहिती) */}
      <section className="bg-gradient-to-b from-amber-50/60 to-white py-12 border-y border-amber-100">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center space-x-1.5 text-saffron-600 font-bold text-xs bg-amber-100/70 px-3 py-1 rounded-full">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>संस्कृती, संस्कार व समाजकल्याण</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-maroon-900 leading-snug">
                {settings?.about_history_heading || 'श्री छत्रपती शिवाजी ब्रिगेड — नागपूरचे सामाजिक ऊर्जास्थान'}
              </h2>

              <p className="text-stone-700 text-sm leading-relaxed font-devanagari whitespace-pre-line">
                {settings?.about_history_p1 ||
                  'छत्रपती शिवाजी महाराज हे केवळ एका कालखंडाचे राजे नव्हते, तर ते लोककल्याणकारी स्वराज्याचे विचारवंत होते. त्यांच्या याच प्रेरणेतून नागपुरात युवक आणि नागरिकांना एकत्र आणून समाजहिताची कामे करण्यासाठी श्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटना स्थापन झाली.'}
              </p>

              <p className="text-stone-700 text-sm leading-relaxed font-devanagari whitespace-pre-line">
                {settings?.about_history_p2 ||
                  'संघटना गेल्या १७ वर्षांपासून भव्य गरबा महोत्सव, दहीहंडी, रक्तदान शिबिरे, वृक्षारोपण आणि गरजू विद्यार्थ्यांसाठी शैक्षणिक मदत यांसारखे अनेक उपक्रम कोणताही राजकीय स्वार्थ न ठेवता सातत्याने राबवत आहे.'}
              </p>

              {/* 3 Key Pillars */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="bg-white p-3.5 rounded-xl border border-amber-200/80 shadow-xs">
                  <div className="w-8 h-8 rounded-lg bg-saffron-100 text-saffron-600 flex items-center justify-center font-bold mb-2">
                    <Droplets className="w-4 h-4" />
                  </div>
                  <h3 className="font-bold text-xs text-stone-900">
                    {settings?.about_tag1 || 'समाजसेवा'}
                  </h3>
                  <p className="text-[11px] text-stone-500 mt-0.5">रक्तदान, वैद्यकीय मदत आणि अन्नदान</p>
                </div>

                <div className="bg-white p-3.5 rounded-xl border border-amber-200/80 shadow-xs">
                  <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center font-bold mb-2">
                    <Award className="w-4 h-4" />
                  </div>
                  <h3 className="font-bold text-xs text-stone-900">
                    {settings?.about_tag2 || 'सांस्कृतिक जतन'}
                  </h3>
                  <p className="text-[11px] text-stone-500 mt-0.5">गरबा, दहीहंडी, शिवजयंती व उत्सव</p>
                </div>

                <div className="bg-white p-3.5 rounded-xl border border-amber-200/80 shadow-xs">
                  <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold mb-2">
                    <TreePine className="w-4 h-4" />
                  </div>
                  <h3 className="font-bold text-xs text-stone-900">
                    {settings?.about_tag3 || 'पर्यावरण रक्षण'}
                  </h3>
                  <p className="text-[11px] text-stone-500 mt-0.5">वृक्षारोपण व जलसंधारण मोहीम</p>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => onNavigate('about')}
                  className="bg-maroon-900 hover:bg-maroon-950 text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl shadow-md transition-colors"
                >
                  संस्थेचा संपूर्ण इतिहास वाचा
                </button>
              </div>
            </div>

            {/* Right Visual Badge / Card */}
            <div className="lg:col-span-5">
              <div className="relative rounded-2xl overflow-hidden shadow-xl border-4 border-white bg-gradient-to-tr from-maroon-900 to-saffron-700 p-6 text-white text-center">
                <img
                  src="/images/logo.jpg"
                  alt="Shivaji Brigade Seal"
                  className="w-28 h-28 sm:w-32 sm:h-32 mx-auto rounded-full border-4 border-amber-300 shadow-2xl mb-4"
                />
                <h3 className="text-xl font-extrabold text-amber-200">
                  ॥ प्रतिपच्चंद्रलेखेव वर्धिष्णुर्विश्ववंदिता ॥
                </h3>
                <p className="text-xs text-stone-200 mt-2 font-devanagari max-w-sm mx-auto leading-relaxed">
                  शहाजीराजांचे पुत्र छत्रपती शिवाजी महाराजांची ही राजमुद्रा विश्वाला वंदनीय ठरली. त्याच न्यायाने नागपुरात सर्वसामान्यांच्या सेवेसाठी तत्पर.
                </p>
                <div className="mt-5 pt-4 border-t border-white/20 flex items-center justify-around text-xs">
                  <div>
                    <div className="font-bold text-amber-300">मुख्यालय</div>
                    <div className="text-[11px] text-stone-200">
                      {settings?.office_address ? settings.office_address.split(',')[0] + ', नागपूर' : 'पारडी, नागपूर'}
                    </div>
                  </div>
                  <div className="h-6 w-px bg-white/20"></div>
                  <div>
                    <div className="font-bold text-amber-300">कार्यक्षेत्र</div>
                    <div className="text-[11px] text-stone-200">नागपूर व विदर्भ</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Upcoming Events (आगामी कार्यक्रम) */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6">
          <div>
            <div className="inline-flex items-center space-x-1.5 text-saffron-600 font-bold text-xs bg-amber-100/70 px-3 py-1 rounded-full mb-1">
              <Calendar className="w-3.5 h-3.5" />
              <span>कॅलेंडर व नियोजन</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-maroon-900 font-devanagari">
              आगामी नियोजित कार्यक्रम
            </h2>
          </div>
          <button
            onClick={() => onNavigate('upcoming')}
            className="text-xs sm:text-sm font-bold text-saffron-600 hover:text-saffron-700 flex items-center space-x-1 mt-2 sm:mt-0"
          >
            <span>सर्व कार्यक्रम पहा</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Card 1 */}
          <div className="bg-white p-5 rounded-2xl border border-amber-200/80 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="bg-saffron-500 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                  आगामी भव्य उत्सव
                </span>
                <span className="text-xs text-stone-500 font-medium flex items-center">
                  <Clock className="w-3.5 h-3.5 mr-1 text-saffron-500" />
                  ऑक्टोबर २०२४
                </span>
              </div>
              <h3 className="text-lg font-bold text-stone-900">
                १७ वा भव्य गरबा महोत्सव — रेशीमबाग मैदान
              </h3>
              <p className="text-stone-600 text-xs sm:text-sm mt-1.5 leading-relaxed">
                नागपूर शहरातील सर्वात सुरक्षित कौटुंबिक गरबा उत्सव. पारंपरिक वेशभूषा, महाआरती आणि आकर्षक बक्षिसे.
              </p>
              <div className="mt-3 flex items-center text-xs text-stone-500">
                <MapPin className="w-4 h-4 mr-1 text-saffron-500 shrink-0" />
                <span>शिवाजी क्रीडा संकुल, रेशीमबाग, नागपूर</span>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between">
              <span className="text-xs font-semibold text-emerald-600">प्रवेश विनामूल्य (पास आवश्यक)</span>
              <button
                onClick={() => onNavigate('join')}
                className="text-xs bg-saffron-600 hover:bg-saffron-700 text-white font-bold px-3 py-1.5 rounded-lg transition-colors"
              >
                स्वयंसेवक म्हणून नाव नोंदवा
              </button>
            </div>
          </div>

          {/* Card 2 */}
          <div className="bg-white p-5 rounded-2xl border border-amber-200/80 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="bg-rose-500 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                  जीवनरक्षक शिबिर
                </span>
                <span className="text-xs text-stone-500 font-medium flex items-center">
                  <Clock className="w-3.5 h-3.5 mr-1 text-rose-500" />
                  आगामी रविवार
                </span>
              </div>
              <h3 className="text-lg font-bold text-stone-900">
                महारक्तदान शिबिर — 'एक थेंब, एक जीवन'
              </h3>
              <p className="text-stone-600 text-xs sm:text-sm mt-1.5 leading-relaxed">
                शासकीय वैद्यकीय रुग्णालयातील गरजू रुग्णांसाठी ५०० बाटल्या संकलनाचे उद्दिष्ट. प्रत्येक दात्याला सन्मानपत्र.
              </p>
              <div className="mt-3 flex items-center text-xs text-stone-500">
                <MapPin className="w-4 h-4 mr-1 text-rose-500 shrink-0" />
                <span>दत्त मंदिर सभागृह, महाल चौक, नागपूर</span>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between">
              <span className="text-xs font-semibold text-emerald-600">सकाळी ८:०० ते दुपारी ३:००</span>
              <button
                onClick={() => onNavigate('contact')}
                className="text-xs bg-rose-600 hover:bg-rose-700 text-white font-bold px-3 py-1.5 rounded-lg transition-colors"
              >
                रक्तदाता नोंदणी करा
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Recent Photo Gallery Preview (अलीकडील फोटो गॅलरी) */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6">
          <div>
            <div className="inline-flex items-center space-x-1.5 text-saffron-600 font-bold text-xs bg-amber-100/70 px-3 py-1 rounded-full mb-1">
              <ImageIcon className="w-3.5 h-3.5" />
              <span>स्मृती व क्षणचित्रे</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-maroon-900 font-devanagari">
              अलीकडील फोटो गॅलरी
            </h2>
          </div>
          <button
            onClick={() => onNavigate('gallery')}
            className="text-xs sm:text-sm font-bold text-saffron-600 hover:text-saffron-700 flex items-center space-x-1 mt-2 sm:mt-0"
          >
            <span>संपूर्ण फोटो गॅलरी पहा ({galleryImages.length}+ फोटो)</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {recentGallery.map((img) => (
            <div
              key={img.id}
              onClick={() => onOpenLightbox(img)}
              className="group relative aspect-square rounded-xl overflow-hidden cursor-pointer shadow-xs hover:shadow-lg transition-all border border-amber-100"
            >
              <img
                src={img.image_url}
                alt={img.title}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-2.5">
                <span className="text-[10px] text-amber-300 font-bold">{img.category_label}</span>
                <span className="text-xs text-white font-semibold line-clamp-1 leading-tight">{img.title}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Key Leadership Preview (आमची टीम) */}
      <section className="bg-amber-50/40 py-10 border-y border-amber-100">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center max-w-xl mx-auto mb-8">
            <div className="inline-flex items-center space-x-1.5 text-saffron-600 font-bold text-xs bg-amber-100/70 px-3 py-1 rounded-full mb-1">
              <Users className="w-3.5 h-3.5" />
              <span>संघटना नेतृत्व</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-maroon-900 font-devanagari">
              मार्गदर्शक व प्रमुख पदाधिकारी
            </h2>
            <p className="text-stone-600 text-xs sm:text-sm mt-1">
              निःस्वार्थ समाजसेवेसाठी सदैव अग्रेसर असणारे ब्रिगेडचे शिलेदार
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {committee.slice(0, 4).map((member) => (
              <div
                key={member.id}
                className="bg-white p-4 rounded-2xl border border-amber-200/70 text-center shadow-xs hover:shadow-md transition-shadow"
              >
                <img
                  src={member.photo_url}
                  alt={member.name}
                  className="w-20 h-20 mx-auto rounded-full object-cover border-2 border-saffron-400 shadow-sm mb-3"
                />
                <h3 className="font-extrabold text-sm text-stone-900">{member.name}</h3>
                <p className="text-xs text-saffron-700 font-semibold mt-0.5">{member.designation}</p>
                <div className="mt-2 text-[11px] text-stone-500">शिवाजी ब्रिगेड, नागपूर</div>
              </div>
            ))}
          </div>

          <div className="mt-6 text-center">
            <button
              onClick={() => onNavigate('team')}
              className="text-xs sm:text-sm font-bold text-saffron-600 hover:text-saffron-700 underline"
            >
              संपूर्ण कार्यकारणी मंडळ व पदाधिकाऱ्यांची यादी पहा
            </button>
          </div>
        </div>
      </section>

      {/* 7. Call To Action: Join Us & Volunteer (आमच्याशी जोडा) */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-saffron-600 via-amber-600 to-saffron-700 text-white p-8 sm:p-12 shadow-saffron-lg">
          <div className="max-w-2xl relative z-10">
            <span className="bg-white/20 backdrop-blur-md text-white text-xs font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
              युवकांसाठी आवाहन
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold mt-3 font-devanagari leading-snug">
              तुम्हीही व्हा शिवकार्याचे पाईक! <br />
              शिवाजी ब्रिगेडमध्ये सामील व्हा.
            </h2>
            <p className="text-amber-100 text-xs sm:text-sm mt-3 leading-relaxed">
              समाजसेवेची आवड, संस्कृतीचे प्रेम आणि नागपूर शहराच्या विकासासाठी योगदान देऊ इच्छिणाऱ्या सर्व युवक-युवतींचे स्वागत आहे.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={() => onNavigate('join')}
                className="bg-white text-maroon-900 hover:bg-amber-100 font-extrabold text-xs sm:text-sm px-6 py-3 rounded-xl shadow-lg transition-all flex items-center space-x-2"
              >
                <HeartHandshake className="w-4 h-4 text-saffron-600" />
                <span>स्वयंसेवक अर्ज भरा (विनामूल्य)</span>
              </button>
              <button
                onClick={() => onNavigate('contact')}
                className="bg-maroon-950/60 hover:bg-maroon-950/80 text-white font-bold text-xs sm:text-sm px-5 py-3 rounded-xl border border-white/30 transition-all flex items-center space-x-2"
              >
                <PhoneCall className="w-4 h-4" />
                <span>कार्यालयाशी संपर्क साधा</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Event Details Lightbox / Modal */}
      <EventDetailModal
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
        onJoinClick={() => {
          setSelectedEvent(null);
          onNavigate('join');
        }}
      />
    </div>
  );
};
