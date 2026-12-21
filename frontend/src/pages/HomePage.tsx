import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  Calendar,
  ChevronRight,
  Clock,
  Droplets,
  Flame,
  HeartHandshake,
  Image as ImageIcon,
  MapPin,
  PhoneCall,
  Shield,
  Sparkles,
  TreePine,
  User,
  Users,
} from 'lucide-react';
import {
  ActivityItem,
  EventScheduleItem,
  GalleryImage,
  OrganizationSettings,
  PageRoute,
  TeamMember,
} from '../types';
import { ActivityCard } from '../components/ActivityCard';
import { EventDetailModal } from '../components/EventDetailModal';
import { SectionHeader } from '../components/SectionHeader';

interface HomePageProps {
  settings: OrganizationSettings;
  activities: ActivityItem[];
  eventsSchedule: EventScheduleItem[];
  galleryImages: GalleryImage[];
  teamMembers: TeamMember[];
  onNavigate: (page: PageRoute) => void;
  onOpenLightbox: (image: GalleryImage) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  settings,
  activities,
  eventsSchedule,
  galleryImages,
  teamMembers,
  onNavigate,
  onOpenLightbox,
}) => {
  const [selectedActivity, setSelectedActivity] = useState<ActivityItem | null>(null);

  const featuredActivities = activities.slice(0, 6);
  const upcomingEvents = eventsSchedule.filter((e) => e.status === 'upcoming').slice(0, 2);
  const previewGallery = galleryImages.slice(0, 6);
  const previewLeadership = teamMembers.slice(0, 4);

  const swarajyaPillars = [
    {
      icon: Droplets,
      title: 'रयतेचे कल्याण व जीवनदान',
      desc: 'महारक्तदान शिबिरे, रुग्ण साहाय्य आणि आपत्कालीन संकटात नागरिकांच्या सेवेसाठी तत्पर.',
      accent: 'border-t-saffron-600',
      iconBg: 'bg-saffron-50 text-saffron-600',
    },
    {
      icon: Flame,
      title: 'संस्कृती व धर्मरक्षण',
      desc: '१७ वर्षांचा भव्य रास गरबा महोत्सव, मानाची दहीहंडी आणि शिवजयंती उत्सवांची गौरवशाली परंपरा.',
      accent: 'border-t-gold-500',
      iconBg: 'bg-amber-50 text-amber-700',
    },
    {
      icon: TreePine,
      title: 'हरित स्वराज्य व पर्यावरण',
      desc: 'नागपूर परिसरात ५,०००+ देशी वृक्षांची लागवड करून त्यांच्या संगोपनाची जबाबदारी.',
      accent: 'border-t-emerald-600',
      iconBg: 'bg-emerald-50 text-emerald-700',
    },
    {
      icon: Users,
      title: 'सामाजिक ऐक्य व सामूहिक सोहळे',
      desc: 'सामूहिक विवाह सोहळे, गुणवंत विद्यार्थी सत्कार आणि निःस्वार्थ युवा संघटन.',
      accent: 'border-t-navy-900',
      iconBg: 'bg-navy-50 text-navy-900',
    },
  ];

  return (
    <div className="space-y-16 sm:space-y-24 pb-16">
      {/* 1. RADIANT BHAGWA & IVORY SWARAJYA HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#FFFDF8] via-[#FFF3DF] to-[#FFE4BD] text-navy-900 border-b border-amber-200/80">
        {/* Warm Saffron Sunrise Glow */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 76% 42%, rgba(249, 115, 22, 0.22) 0%, rgba(245, 184, 46, 0.14) 34%, transparent 70%)',
          }}
        />
        <div className="absolute inset-0 bg-heritage-grid opacity-45 pointer-events-none" />

        {/* Top Bhagwa-Gold Heritage Ribbon */}
        <div className="h-1.5 w-full bg-gradient-to-r from-saffron-600 via-gold-400 to-saffron-600" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-12 sm:pt-14 sm:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Editorial Content */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 bg-white/90 border border-saffron-300 text-saffron-800 px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold shadow-xs">
                <span className="w-2 h-2 rounded-full bg-saffron-600" />
                <span>॥ जय जिजाऊ ॥ जय शिवराय ॥ जय शंभूराजे ॥</span>
              </div>

              <div className="space-y-2">
                <p className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-saffron-700">
                  हिंदवी स्वराज्याच्या प्रेरणेतून समाजकार्य
                </p>
                <h1 className="text-3xl sm:text-4xl lg:text-[2.85rem] font-extrabold tracking-tight leading-[1.18] text-navy-900">
                  {settings.shortName}
                  <span className="block mt-1.5 text-transparent bg-clip-text bg-gradient-to-r from-saffron-700 via-saffron-600 to-amber-600">
                    समाजसेवी संघटना, नागपूर
                  </span>
                </h1>
              </div>

              <div className="border-l-4 border-saffron-600 bg-white/75 backdrop-blur-xs rounded-r-2xl px-4 py-3.5 shadow-xs">
                <p className="text-base sm:text-lg font-extrabold text-navy-900 leading-relaxed">
                  “{settings.tagline}”
                </p>
                <p className="text-xs sm:text-sm text-slate-700 mt-1 leading-relaxed">
                  {settings.heroSubtitle}
                </p>
              </div>

              <div className="pt-1 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('activities')}
                  className="bg-gradient-to-r from-saffron-600 to-amber-600 hover:from-saffron-700 hover:to-amber-700 text-white font-bold px-6 py-3 rounded-xl shadow-saffron text-sm inline-flex items-center gap-2 transition-all hover:-translate-y-0.5"
                >
                  <span>आमचे उपक्रम पहा</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="bg-navy-900 hover:bg-navy-800 text-white font-semibold px-5 py-3 rounded-xl text-sm shadow-sm transition-all"
                >
                  आमच्याबद्दल माहिती
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('join')}
                  className="bg-white hover:bg-saffron-50 text-saffron-700 border border-saffron-300 font-bold px-5 py-3 rounded-xl text-sm inline-flex items-center gap-2 shadow-xs transition-all"
                >
                  <HeartHandshake className="w-4 h-4 text-saffron-600" />
                  <span>सहभागी व्हा</span>
                </button>
              </div>
            </div>

            {/* Right Showcase: Framed Chhatrapati Shivaji Maharaj Visual + Crest */}
            <div className="lg:col-span-6">
              <div className="relative rounded-3xl p-1.5 bg-gradient-to-br from-gold-400 via-saffron-500 to-amber-600 shadow-saffron">
                <div className="relative rounded-[20px] overflow-hidden bg-amber-950 aspect-[16/10]">
                  <img
                    src="/images/hero_banner.jpg"
                    alt="छत्रपती शिवाजी महाराज — हिंदवी स्वराज्य प्रेरणास्थळ"
                    className="w-full h-full object-cover object-center"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#2a1205]/85 via-[#2a1205]/40 to-transparent" />

                  {/* Top Right Crest Seal */}
                  <div className="absolute top-3.5 right-3.5 flex items-center gap-2 bg-white/95 backdrop-blur-md border border-gold-400 rounded-full pr-3.5 pl-1.5 py-1 shadow-lg">
                    <img
                      src="/images/logo.jpg"
                      alt="संघटना राजमुद्रा"
                      className="w-8 h-8 rounded-full object-cover border border-saffron-500"
                    />
                    <span className="text-[11px] font-extrabold text-navy-900">
                      स्थापना २००७ • नागपूर
                    </span>
                  </div>

                  {/* Bottom Inscription */}
                  <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-3">
                    <div>
                      <div className="text-[11px] font-bold text-gold-300 tracking-wide">
                        ॥ श्रीमंत योगी छत्रपती शिवाजी महाराज ॥
                      </div>
                      <p className="text-xs sm:text-sm font-bold text-white mt-0.5 leading-snug">
                        “निश्चयाचा महामेरू । बहुत जनांसी आधारू ।”
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bhagwa Stats Strip */}
        <div className="relative z-10 bg-gradient-to-r from-saffron-700 via-saffron-600 to-amber-600 text-white border-t border-gold-300/40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <div className="text-center lg:border-r lg:border-white/25 last:border-none">
              <div className="text-2xl sm:text-3xl font-extrabold text-white">
                {settings.stats.garbaYears}
              </div>
              <div className="text-xs sm:text-sm text-amber-100 font-semibold mt-0.5">
                भव्य रास गरबा परंपरा
              </div>
            </div>
            <div className="text-center lg:border-r lg:border-white/25 last:border-none">
              <div className="text-2xl sm:text-3xl font-extrabold text-gold-200">
                {settings.stats.dahiHandiYears}
              </div>
              <div className="text-xs sm:text-sm text-amber-100 font-semibold mt-0.5">
                भव्य दहीहंडी उत्सव
              </div>
            </div>
            <div className="text-center lg:border-r lg:border-white/25 last:border-none">
              <div className="text-2xl sm:text-3xl font-extrabold text-white">
                {settings.stats.totalVolunteers}
              </div>
              <div className="text-xs sm:text-sm text-amber-100 font-semibold mt-0.5">
                निष्ठावंत मावळे (स्वयंसेवक)
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl sm:text-3xl font-extrabold text-gold-200">
                {settings.stats.totalBeneficiaries}
              </div>
              <div className="text-xs sm:text-sm text-amber-100 font-semibold mt-0.5">
                लाभार्थी नागरिक व कुटुंबे
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. RAJMUDRA & SWARAJYA PILLARS SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="bg-white rounded-3xl border border-amber-200/90 shadow-card overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Royal Saffron-Maroon Rajmudra Seal Panel */}
          <div className="lg:col-span-5 bg-gradient-to-br from-[#7c2d12] via-[#9a3412] to-[#c2410c] text-white p-8 sm:p-10 flex flex-col items-center justify-center text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-heritage-grid opacity-30 pointer-events-none" />
            <div className="relative z-10 flex flex-col items-center">
              <div className="p-1.5 rounded-full bg-gradient-to-tr from-gold-300 via-amber-400 to-gold-200 shadow-xl mb-5">
                <img
                  src="/images/logo.jpg"
                  alt="श्री छत्रपती शिवाजी ब्रिगेड राजमुद्रा"
                  className="w-28 h-28 sm:w-32 sm:h-32 rounded-full object-cover border-2 border-white"
                />
              </div>

              <span className="text-[11px] font-bold uppercase tracking-widest text-gold-200 mb-2">
                शिवरायांची लोककल्याणकारी राजमुद्रा
              </span>

              <blockquote className="text-base sm:text-lg font-extrabold text-white leading-relaxed max-w-sm">
                “प्रतिपच्चंद्रलेखेव वर्धिष्णुर्विश्ववंदिता । <br />
                शाहसुनोः शिवस्यैषा मुद्रा भद्राय राजते ॥”
              </blockquote>

              <p className="text-xs text-amber-100 mt-3 max-w-xs leading-relaxed">
                प्रतिपदेच्या चंद्रकोरीप्रमाणे वाढत जाणारी, विश्वाला वंदनीय अशी ही राजमुद्रा सदैव लोककल्याणासाठी शोभून दिसते.
              </p>
            </div>
          </div>

          {/* Right Swarajya Social Mission & 4 Pillars */}
          <div className="lg:col-span-7 p-6 sm:p-10 space-y-6 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-1.5 bg-saffron-50 text-saffron-700 border border-saffron-200 px-3 py-1 rounded-full text-xs font-bold">
                <Shield className="w-3.5 h-3.5" />
                <span>आमचा आदर्श — रयतेचे स्वराज्य</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900 leading-snug">
                {settings.about.historyHeading}
              </h2>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {settings.about.historyParagraph1}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {swarajyaPillars.map((pillar, idx) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={idx}
                    className={`bg-ivory-50 rounded-2xl p-4 border border-slate-200/80 border-t-4 ${pillar.accent}`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${pillar.iconBg}`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="font-bold text-sm text-navy-900">{pillar.title}</h3>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">{pillar.desc}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-1 flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="inline-flex items-center gap-2 bg-navy-900 hover:bg-saffron-600 text-white font-bold text-sm px-5 py-2.5 rounded-xl transition-colors"
              >
                <span>संस्थेचा संपूर्ण इतिहास वाचा</span>
                <ChevronRight className="w-4 h-4" />
              </button>

              <span className="text-xs font-semibold text-slate-500">
                मुख्यालय: {settings.officeAddress}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. OUR ACTIVITIES (6 Core Activities) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
        <SectionHeader
          badge="प्रमुख उपक्रम"
          badgeIcon={Sparkles}
          title="स्वराज्य विचारांतून साकारलेले जनसेवेचे उपक्रम"
          subtitle="रक्तदान शिबिर, वृक्षारोपण, दहीहंडी उत्सव, रास गरबा महोत्सव व सामूहिक विवाह सोहळे — नागपूरकरांच्या सेवेत अखंड कार्यरत"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
          {featuredActivities.map((act) => (
            <ActivityCard
              key={act.id}
              activity={act}
              onReadMore={(item) => setSelectedActivity(item)}
            />
          ))}
        </div>

        <div className="text-center">
          <button
            type="button"
            onClick={() => onNavigate('activities')}
            className="inline-flex items-center gap-2 bg-white hover:bg-saffron-50 text-saffron-700 font-bold text-sm px-6 py-3 rounded-xl border border-saffron-200 shadow-xs transition-colors"
          >
            <span>सर्व उपक्रमांची सविस्तर माहिती पहा</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* 4. UPCOMING EVENTS */}
      <section className="bg-ivory-100/90 border-y border-amber-200/60 py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <SectionHeader
              badge="आगामी नियोजन"
              badgeIcon={Calendar}
              title="आगामी उत्सव व सेवा कार्यक्रम"
              align="left"
            />
            <button
              type="button"
              onClick={() => onNavigate('events')}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-saffron-700 hover:text-saffron-800 shrink-0"
            >
              <span>सर्व कार्यक्रम पहा</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {upcomingEvents.map((ev) => (
              <div
                key={ev.id}
                className="bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-card hover:shadow-card-hover transition-all flex flex-col sm:flex-row"
              >
                <div className="sm:w-44 aspect-[16/10] sm:aspect-auto bg-amber-950 shrink-0 overflow-hidden">
                  <img
                    src={ev.imageUrl}
                    alt={ev.title}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <span className="bg-saffron-50 text-saffron-700 border border-saffron-200 text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                        {ev.badgeText}
                      </span>
                      <span className="text-xs text-slate-500 inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-saffron-500" />
                        <span>{ev.date}</span>
                      </span>
                    </div>
                    <h3 className="font-extrabold text-base sm:text-lg text-navy-900 leading-snug">
                      {ev.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1.5 line-clamp-2 leading-relaxed">
                      {ev.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-500 inline-flex items-center gap-1 truncate">
                      <MapPin className="w-3.5 h-3.5 text-saffron-500 shrink-0" />
                      <span className="truncate">{ev.venue}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigate('join')}
                      className="text-saffron-700 hover:text-saffron-800 font-bold shrink-0"
                    >
                      सहभागी व्हा →
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. GALLERY PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <SectionHeader
            badge="फोटो गॅलरी"
            badgeIcon={ImageIcon}
            title="उत्सव व सेवाकार्याची क्षणचित्रे"
            align="left"
          />
          <button
            type="button"
            onClick={() => onNavigate('gallery')}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-saffron-700 hover:text-saffron-800 shrink-0"
          >
            <span>संपूर्ण गॅलरी पहा ({galleryImages.length}+ फोटो)</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {previewGallery.map((img) => (
            <button
              key={img.id}
              type="button"
              onClick={() => onOpenLightbox(img)}
              className="group relative aspect-square rounded-2xl overflow-hidden bg-ivory-200 border border-slate-200 shadow-card hover:shadow-card-hover transition-all text-left"
            >
              <img
                src={img.imageUrl}
                alt={img.title}
                className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-900/90 via-navy-900/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
                <span className="text-[10px] font-bold text-gold-300">{img.categoryLabel}</span>
                <span className="text-xs font-semibold text-white line-clamp-1">{img.title}</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 6. TEAM PREVIEW (Warm Ivory & Royal Saffron Heritage Section) */}
      <section className="bg-gradient-to-b from-[#FFF9F0] to-[#FFF2DE] border-y border-amber-200/70 py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
          <SectionHeader
            badge="संघटना नेतृत्व"
            badgeIcon={Award}
            title="प्रमुख कार्यकारणी व शिलेदार"
            subtitle="निःस्वार्थ समाजसेवेसाठी सदैव कटिबद्ध असलेले श्री छत्रपती शिवाजी ब्रिगेडचे प्रमुख पदाधिकारी"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {previewLeadership.map((member) => (
              <div
                key={member.id}
                className="bg-white border border-amber-200/80 rounded-2xl p-6 text-center shadow-card hover:shadow-card-hover hover:border-saffron-400 transition-all"
              >
                <div className="w-20 h-20 mx-auto rounded-full bg-navy-900 border-2 border-gold-400 flex items-center justify-center mb-4 overflow-hidden shadow-md text-gold-300">
                  {member.photoUrl ? (
                    <img
                      src={member.photoUrl}
                      alt={member.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-9 h-9" />
                  )}
                </div>
                <h3 className="font-extrabold text-base text-navy-900">{member.name}</h3>
                <p className="inline-block mt-1.5 text-xs font-bold text-saffron-700 bg-saffron-50 border border-saffron-200 px-3 py-0.5 rounded-full">
                  {member.designation}
                </p>
                <p className="text-[11px] text-slate-500 mt-2.5">श्री छत्रपती शिवाजी ब्रिगेड, नागपूर</p>
              </div>
            ))}
          </div>

          <div className="text-center">
            <button
              type="button"
              onClick={() => onNavigate('team')}
              className="inline-flex items-center gap-2 bg-navy-900 hover:bg-saffron-600 text-white font-bold text-sm px-6 py-3 rounded-xl shadow-sm transition-colors"
            >
              <span>संपूर्ण कार्यकारणी मंडळ पहा ({teamMembers.length} सदस्य)</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 7. BHAGWA SWARAJYA CTA BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-saffron-600 via-amber-600 to-saffron-700 text-white p-8 sm:p-12 shadow-saffron border border-gold-300/40">
          <div className="max-w-2xl space-y-4">
            <span className="inline-block bg-white/20 backdrop-blur-xs text-white text-xs font-bold px-3.5 py-1 rounded-full border border-white/30">
              ॥ जय भवानी ॥ जय शिवाजी ॥
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold leading-snug">
              तुम्हीही व्हा शिवकार्याचे शिलेदार! <br />
              आजच शिवाजी ब्रिगेडमध्ये सामील व्हा.
            </h2>
            <p className="text-sm sm:text-base text-amber-50 leading-relaxed">
              राष्ट्रभक्ती, संस्कृती रक्षण आणि नागपूर शहरातील समाजोपयोगी कार्यात योगदान देऊ इच्छिणाऱ्या सर्व युवक-युवतींचे स्वागत आहे.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('join')}
                className="bg-navy-900 hover:bg-navy-800 text-white font-bold text-sm px-6 py-3 rounded-xl shadow-lg inline-flex items-center gap-2 transition-colors"
              >
                <HeartHandshake className="w-4 h-4 text-gold-300" />
                <span>स्वयंसेवक अर्ज भरा</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="bg-white/15 hover:bg-white/25 text-white border border-white/30 font-bold text-sm px-6 py-3 rounded-xl inline-flex items-center gap-2 transition-colors"
              >
                <PhoneCall className="w-4 h-4" />
                <span>संपर्क साधा</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <EventDetailModal
        activity={selectedActivity}
        onClose={() => setSelectedActivity(null)}
        onJoinClick={() => {
          setSelectedActivity(null);
          onNavigate('join');
        }}
      />
    </div>
  );
};
