import React, { useState, useEffect } from 'react';
import {
  Menu,
  X,
  Phone,
  HeartHandshake,
  ChevronRight,
  MessageCircle,
  MapPin,
} from 'lucide-react';
import { OrganizationSettings, PageRoute } from '../types';

interface NavbarProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  settings: OrganizationSettings;
}

const NAV_ITEMS: { id: PageRoute; label: string }[] = [
  { id: 'home', label: 'मुख्यपृष्ठ' },
  { id: 'about', label: 'आमच्याबद्दल' },
  { id: 'activities', label: 'आमचे उपक्रम' },
  { id: 'gallery', label: 'गॅलरी' },
  { id: 'events', label: 'कार्यक्रम' },
  { id: 'team', label: 'आमची टीम' },
  { id: 'contact', label: 'संपर्क' },
];

export const Navbar: React.FC<NavbarProps> = ({ currentPage, onNavigate, settings }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) setMobileOpen(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleNavClick = (page: PageRoute) => {
    onNavigate(page);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cleanPhone = settings.contactPhone.replace(/\D/g, '');

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      {/* Top Institutional Strip */}
      <div className="bg-navy-900 text-slate-200 text-xs py-1.5 px-4 border-b border-navy-800">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1 bg-saffron-600/20 text-gold-300 border border-saffron-500/30 px-2 py-0.5 rounded text-[11px] font-bold shrink-0">
              <MapPin className="w-3 h-3 text-saffron-400" />
              नागपूर
            </span>
            <span className="truncate text-slate-300 font-medium hidden sm:inline">
              ॥ जय जिजाऊ ॥ जय शिवराय ॥ — {settings.tagline}
            </span>
            <span className="truncate text-slate-300 font-medium sm:hidden">
              ॥ जय भवानी जय शिवाजी ॥
            </span>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <a
              href={`tel:${cleanPhone}`}
              className="hidden sm:inline-flex items-center gap-1.5 hover:text-gold-300 transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-saffron-400" />
              <span>{settings.contactPhone}</span>
            </a>

            <a
              href={`https://wa.me/${settings.whatsappNumber}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-emerald-300 hover:text-emerald-200 transition-colors font-medium"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>व्हॉट्सॲप संवाद</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-[72px] flex items-center justify-between gap-4">
        {/* Brand Lockup */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-3 text-left group focus:outline-none min-w-0"
        >
          <div className="relative shrink-0">
            <img
              src="/images/logo.jpg"
              alt="श्री छत्रपती शिवाजी ब्रिगेड लोगो"
              className="w-11 h-11 sm:w-12 sm:h-12 rounded-full object-cover border-2 border-saffron-500 shadow-sm group-hover:scale-105 transition-transform"
            />
            <span
              className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-saffron-500 border-2 border-white"
              aria-hidden="true"
            />
          </div>
          <div className="min-w-0">
            <div className="text-sm sm:text-base lg:text-lg font-extrabold text-navy-900 leading-tight truncate group-hover:text-saffron-600 transition-colors">
              {settings.shortName}
            </div>
            <div className="text-[11px] sm:text-xs font-semibold text-saffron-600 leading-tight mt-0.5 truncate">
              समाजसेवी संघटना, नागपूर
            </div>
          </div>
        </button>

        {/* Desktop Links */}
        <nav aria-label="मुख्य नेव्हिगेशन" className="hidden lg:flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`px-3 py-2 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-navy-900 text-white shadow-xs'
                    : 'text-slate-700 hover:text-saffron-600 hover:bg-saffron-50'
                }`}
              >
                {item.label}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => handleNavClick('join')}
            className="ml-2 inline-flex items-center gap-1.5 bg-saffron-600 hover:bg-saffron-700 text-white text-sm font-bold px-4 py-2 rounded-xl shadow-saffron transition-all hover:-translate-y-0.5 whitespace-nowrap"
          >
            <HeartHandshake className="w-4 h-4" />
            <span>सहभागी व्हा</span>
          </button>
        </nav>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 lg:hidden shrink-0">
          <button
            type="button"
            onClick={() => handleNavClick('join')}
            className="inline-flex items-center gap-1 bg-saffron-600 hover:bg-saffron-700 text-white text-xs font-bold px-3 py-2 rounded-lg shadow-xs"
          >
            <HeartHandshake className="w-3.5 h-3.5" />
            <span>सहभागी व्हा</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 rounded-lg text-navy-900 hover:bg-slate-100 transition-colors"
            aria-label={mobileOpen ? 'मेनू बंद करा' : 'मेनू उघडा'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 top-[97px] z-50 bg-navy-950/50 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white w-full max-w-sm ml-auto h-full shadow-2xl flex flex-col border-l border-slate-200 overflow-y-auto">
            <div className="p-5 flex-1 space-y-1.5">
              {NAV_ITEMS.map((item) => {
                const isActive = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                      isActive
                        ? 'bg-navy-900 text-white'
                        : 'text-slate-700 hover:bg-saffron-50 hover:text-saffron-700'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronRight className="w-4 h-4 opacity-70" />
                  </button>
                );
              })}
            </div>

            <div className="p-5 border-t border-slate-100 bg-ivory-50">
              <button
                type="button"
                onClick={() => handleNavClick('join')}
                className="w-full bg-saffron-600 hover:bg-saffron-700 text-white font-bold py-3 rounded-xl shadow-saffron flex items-center justify-center gap-2 text-sm"
              >
                <HeartHandshake className="w-4 h-4" />
                <span>स्वयंसेवक म्हणून जोडा</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
