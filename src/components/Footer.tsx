import React from 'react';
import { Phone, Mail, MapPin, Heart, MessageCircle, ChevronRight, Lock } from 'lucide-react';
import { WebsiteSettings } from '../types';

interface FooterProps {
  onNavigate: (page: string) => void;
  settings?: WebsiteSettings;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, settings }) => {
  const handleNav = (page: string) => {
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const displayTagline = settings?.footer_tagline || settings?.tagline || '“स्वराज्याच्या प्रेरणेतून, समाजसेवेच्या वाटेवर!”';
  const displayOrgName = settings?.organization_name || 'श्री छत्रपती शिवाजी ब्रिगेड';
  const displayPhone = settings?.contact_phone || '+91 98765 43210';
  const cleanPhone = displayPhone.replace(/\D/g, '');
  const displayEmail = settings?.contact_email || 'info@shivajibrigadenagpur.org';
  const displayAddress = settings?.office_address || 'पारडी, नागपूर, महाराष्ट्र - ४४००३५';
  const displayWhatsApp = settings?.whatsapp_number || '919876543210';

  return (
    <footer className="bg-gradient-to-b from-maroon-900 to-maroon-950 text-amber-50 pt-12 pb-24 md:pb-12 border-t-4 border-saffron-500">
      <div className="max-w-7xl mx-auto px-4">
        {/* Main Tagline Banner */}
        <div className="bg-gradient-to-r from-saffron-600 via-amber-500 to-saffron-600 p-6 rounded-2xl shadow-xl text-center mb-10 text-white border border-amber-300/30">
          <div className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-wide drop-shadow-sm font-devanagari">
            {displayTagline}
          </div>
          <p className="text-amber-100 text-xs sm:text-sm mt-1.5 font-medium">
            छत्रपती शिवाजी महाराजांच्या लोककल्याणकारी विचारांचे पाईक होऊन नागपूरच्या सेवेत अविरत कार्यरत.
          </p>
        </div>

        {/* 4 Column Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-10 text-sm">
          {/* Col 1: About Organization */}
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <img
                src="/images/logo.jpg"
                alt="Logo"
                className="w-12 h-12 rounded-full border-2 border-amber-400 shadow-md"
              />
              <div>
                <h3 className="font-extrabold text-base text-white">{displayOrgName}</h3>
                <p className="text-xs text-saffron-300 font-medium">समाजसेवी संघटना, नागपूर</p>
              </div>
            </div>
            <p className="text-stone-300 text-xs leading-relaxed mb-4">
              संस्कृती जतन, युवक सक्षमीकरण, जनकल्याण आणि समाजोपयोगी उपक्रमांसाठी कटिबद्ध असलेली नागपूरची अग्रगण्य सामाजिक संस्था.
            </p>
            <div className="flex items-center space-x-2">
              <span className="text-xs bg-saffron-500/20 text-saffron-300 border border-saffron-500/30 px-2 py-1 rounded">
                नोंदणीकृत सामाजिक संस्था
              </span>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div>
            <h4 className="text-white font-bold text-base mb-4 flex items-center space-x-2 border-b border-maroon-800 pb-2">
              <span className="w-2 h-2 rounded-full bg-saffron-500 inline-block"></span>
              <span>महत्त्वाच्या लिंक्स</span>
            </h4>
            <ul className="space-y-2 text-stone-300 text-xs">
              <li>
                <button onClick={() => handleNav('about')} className="hover:text-amber-300 flex items-center space-x-1 transition-colors">
                  <ChevronRight className="w-3.5 h-3.5 text-saffron-400" />
                  <span>आमच्याबद्दल माहिती</span>
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('events')} className="hover:text-amber-300 flex items-center space-x-1 transition-colors">
                  <ChevronRight className="w-3.5 h-3.5 text-saffron-400" />
                  <span>उत्सव व उपक्रम</span>
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('social-work')} className="hover:text-amber-300 flex items-center space-x-1 transition-colors">
                  <ChevronRight className="w-3.5 h-3.5 text-saffron-400" />
                  <span>समाजसेवेची कार्ये</span>
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('gallery')} className="hover:text-amber-300 flex items-center space-x-1 transition-colors">
                  <ChevronRight className="w-3.5 h-3.5 text-saffron-400" />
                  <span>फोटो व व्हिडिओ गॅलरी</span>
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('upcoming')} className="hover:text-amber-300 flex items-center space-x-1 transition-colors">
                  <ChevronRight className="w-3.5 h-3.5 text-saffron-400" />
                  <span>आगामी कार्यक्रम सूची</span>
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('team')} className="hover:text-amber-300 flex items-center space-x-1 transition-colors">
                  <ChevronRight className="w-3.5 h-3.5 text-saffron-400" />
                  <span>कार्यकारणी मंडळ</span>
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('journey')} className="hover:text-amber-300 flex items-center space-x-1 transition-colors">
                  <ChevronRight className="w-3.5 h-3.5 text-saffron-400" />
                  <span>आमचा गौरवशाली प्रवास</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Main Activities */}
          <div>
            <h4 className="text-white font-bold text-base mb-4 flex items-center space-x-2 border-b border-maroon-800 pb-2">
              <span className="w-2 h-2 rounded-full bg-saffron-500 inline-block"></span>
              <span>प्रमुख वार्षिक उत्सव</span>
            </h4>
            <ul className="space-y-2 text-stone-300 text-xs">
              <li className="flex items-center space-x-1.5">
                <span className="text-saffron-400">🚩</span>
                <span>भव्य गरबा महोत्सव ({settings?.garba_years || '१७ वर्षे'})</span>
              </li>
              <li className="flex items-center space-x-1.5">
                <span className="text-saffron-400">🚩</span>
                <span>भव्य दहीहंडी उत्सव ({settings?.dahi_handi_years || '३ वर्षे'})</span>
              </li>
              <li className="flex items-center space-x-1.5">
                <span className="text-saffron-400">🚩</span>
                <span>वार्षिक महारक्तदान शिबिर</span>
              </li>
              <li className="flex items-center space-x-1.5">
                <span className="text-saffron-400">🚩</span>
                <span>हरित नागपूर वृक्षारोपण मोहीम</span>
              </li>
              <li className="flex items-center space-x-1.5">
                <span className="text-saffron-400">🚩</span>
                <span>गुणवंत विद्यार्थी शैक्षणिक मदत</span>
              </li>
              <li className="flex items-center space-x-1.5">
                <span className="text-saffron-400">🚩</span>
                <span>शिवजयंती भव्य मिरवणूक सोहळा</span>
              </li>
            </ul>
          </div>

          {/* Col 4: Contact & Social */}
          <div>
            <h4 className="text-white font-bold text-base mb-4 flex items-center space-x-2 border-b border-maroon-800 pb-2">
              <span className="w-2 h-2 rounded-full bg-saffron-500 inline-block"></span>
              <span>संपर्क व पत्ता</span>
            </h4>
            <div className="space-y-3 text-stone-300 text-xs">
              <div className="flex items-start space-x-2">
                <MapPin className="w-4 h-4 text-saffron-400 shrink-0 mt-0.5" />
                <span>मुख्यालय: {displayAddress}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Phone className="w-4 h-4 text-saffron-400 shrink-0" />
                <div className="space-x-1">
                  <a href={`tel:${cleanPhone}`} className="hover:text-amber-300 font-medium">
                    {displayPhone}
                  </a>
                  {settings?.contact_phone_alt && (
                    <>
                      <span>/</span>
                      <a href={`tel:${settings.contact_phone_alt.replace(/\D/g, '')}`} className="hover:text-amber-300 font-medium">
                        {settings.contact_phone_alt}
                      </a>
                    </>
                  )}
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Mail className="w-4 h-4 text-saffron-400 shrink-0" />
                <a href={`mailto:${displayEmail}`} className="hover:text-amber-300">{displayEmail}</a>
              </div>

              {/* Social Media Icons */}
              <div className="pt-2">
                <div className="text-[11px] text-amber-200/80 mb-1.5 font-semibold">सोशल मीडियावर जोडा:</div>
                <div className="flex items-center space-x-2.5">
                  <a
                    href={settings?.facebook_url || "https://facebook.com"}
                    target="_blank"
                    rel="noreferrer"
                    className="w-8 h-8 rounded-full bg-maroon-800 hover:bg-blue-600 flex items-center justify-center text-white transition-colors"
                    aria-label="Facebook"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                    </svg>
                  </a>
                  <a
                    href={settings?.instagram_url || "https://instagram.com"}
                    target="_blank"
                    rel="noreferrer"
                    className="w-8 h-8 rounded-full bg-maroon-800 hover:bg-pink-600 flex items-center justify-center text-white transition-colors"
                    aria-label="Instagram"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                    </svg>
                  </a>
                  <a
                    href={settings?.youtube_url || "https://youtube.com"}
                    target="_blank"
                    rel="noreferrer"
                    className="w-8 h-8 rounded-full bg-maroon-800 hover:bg-red-600 flex items-center justify-center text-white transition-colors"
                    aria-label="YouTube"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                    </svg>
                  </a>
                  <a
                    href={`https://wa.me/${displayWhatsApp}`}
                    target="_blank"
                    rel="noreferrer"
                    className="w-8 h-8 rounded-full bg-maroon-800 hover:bg-emerald-600 flex items-center justify-center text-white transition-colors"
                    aria-label="WhatsApp"
                  >
                    <MessageCircle className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-maroon-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-stone-400 gap-3">
          <div>
            © {new Date().getFullYear()} श्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटना, नागपूर. सर्व हक्क राखीव.
          </div>
          <div className="flex items-center space-x-4">
            <button
              onClick={() => handleNav('admin-login')}
              className="flex items-center space-x-1 text-stone-400 hover:text-amber-300 transition-colors"
            >
              <Lock className="w-3 h-3 text-saffron-400" />
              <span>प्रशासक लॉगिन (Admin)</span>
            </button>
            <span className="text-stone-600">|</span>
            <span className="flex items-center space-x-1">
              <span>राष्ट्र प्रथम</span>
              <Heart className="w-3 h-3 text-red-500 fill-red-500 inline" />
              <span>समाजसेवा</span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
