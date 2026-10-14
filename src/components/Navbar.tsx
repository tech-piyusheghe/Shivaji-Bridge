import React, { useState } from 'react';
import { Menu, X, Phone, UserCircle, HeartHandshake, ChevronRight, MessageCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { WebsiteSettings } from '../types';

interface NavbarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  pendingInquiriesCount?: number;
  settings?: WebsiteSettings;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPage, onNavigate, pendingInquiriesCount, settings }) => {
  const [isOpen, setIsOpen] = useState(false);
  const { isAdmin } = useAuth();

  const navLinks = [
    { id: 'home', label: 'मुख्यपृष्ठ' },
    { id: 'about', label: 'आमच्याबद्दल' },
    { id: 'events', label: 'उत्सव व उपक्रम' },
    { id: 'social-work', label: 'समाजसेवा' },
    { id: 'gallery', label: 'फोटो गॅलरी' },
    { id: 'upcoming', label: 'आगामी कार्यक्रम' },
    { id: 'team', label: 'आमची टीम' },
    { id: 'journey', label: 'आमचा प्रवास' },
    { id: 'contact', label: 'संपर्क' },
  ];

  const handleNavClick = (pageId: string) => {
    onNavigate(pageId);
    setIsOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const displayPhone = settings?.contact_phone || '+91 98765 43210';
  const cleanPhone = displayPhone.replace(/\D/g, '');
  const displayWhatsApp = settings?.whatsapp_number || '919876543210';

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md shadow-sm border-b border-amber-100">
      {/* Top Saffron Header Strip */}
      <div className="bg-gradient-to-r from-maroon-900 via-saffron-600 to-maroon-900 text-white text-xs py-1.5 px-4 font-medium">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="bg-amber-400 text-maroon-950 px-1.5 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase">
              नागपूर
            </span>
            <span className="truncate hidden sm:inline">॥ जय भवानी जय शिवाजी ॥ {settings?.tagline || 'समाजसेवा, संस्कृती आणि जनकल्याण'}</span>
            <span className="truncate sm:hidden">॥ जय भवानी जय शिवाजी ॥</span>
          </div>

          <div className="flex items-center space-x-4">
            <a
              href={`tel:${cleanPhone}`}
              className="flex items-center space-x-1 hover:text-amber-200 transition-colors"
            >
              <Phone className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{displayPhone}</span>
            </a>
            <a
              href={`https://wa.me/${displayWhatsApp}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center space-x-1 text-emerald-300 hover:text-emerald-100 transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">व्हॉट्सॲप</span>
            </a>
            <button
              onClick={() => handleNavClick(isAdmin ? 'admin-dashboard' : 'admin-login')}
              className="text-amber-200 hover:text-white flex items-center space-x-1.5 font-semibold transition-colors"
            >
              <UserCircle className="w-3.5 h-3.5" />
              <span>{isAdmin ? 'प्रशासक पॅनेल' : 'लॉगिन'}</span>
              {isAdmin && pendingInquiriesCount && pendingInquiriesCount > 0 ? (
                <span className="bg-rose-500 text-white text-[9px] font-extrabold px-1.5 py-0.2 rounded-full animate-pulse shadow">
                  {pendingInquiriesCount} नवीन
                </span>
              ) : null}
            </button>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center justify-between">
        {/* Logo and Organization Name */}
        <div
          onClick={() => handleNavClick('home')}
          className="flex items-center space-x-3 cursor-pointer group"
        >
          <div className="relative">
            <img
              src="/images/logo.jpg"
              alt="Shivaji Brigade Nagpur Logo"
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover border-2 border-saffron-500 shadow-md group-hover:scale-105 transition-transform"
            />
            <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-saffron-500 border-2 border-white flex items-center justify-center text-[8px] text-white font-bold">
              🚩
            </div>
          </div>
          <div>
            <h1 className="text-sm sm:text-lg font-extrabold text-maroon-900 leading-tight group-hover:text-saffron-600 transition-colors">
              श्री छत्रपती शिवाजी ब्रिगेड
            </h1>
            <p className="text-[11px] sm:text-xs font-semibold text-saffron-700 leading-none mt-0.5">
              समाजसेवी संघटना, नागपूर
            </p>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center space-x-1 text-sm font-semibold">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => handleNavClick(link.id)}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                currentPage === link.id
                  ? 'bg-saffron-500 text-white shadow-sm'
                  : 'text-stone-700 hover:text-saffron-600 hover:bg-amber-50'
              }`}
            >
              {link.label}
            </button>
          ))}
          <button
            onClick={() => handleNavClick('join')}
            className="ml-2 bg-gradient-to-r from-saffron-600 to-amber-600 text-white px-4 py-2 rounded-xl font-bold shadow-saffron hover:shadow-saffron-lg hover:from-saffron-500 hover:to-amber-500 transition-all flex items-center space-x-1.5"
          >
            <HeartHandshake className="w-4 h-4" />
            <span>आमच्याशी जोडा</span>
          </button>
        </nav>

        {/* Mobile Hamburger Button */}
        <div className="flex items-center space-x-2 lg:hidden">
          <button
            onClick={() => handleNavClick('join')}
            className="bg-saffron-500 text-white text-xs font-bold px-3 py-1.5 rounded-lg shadow-sm flex items-center space-x-1"
          >
            <HeartHandshake className="w-3.5 h-3.5" />
            <span>जोडा</span>
          </button>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 rounded-lg text-stone-700 hover:text-saffron-600 hover:bg-amber-50 transition-colors focus:outline-none"
            aria-label="Toggle Navigation Menu"
          >
            {isOpen ? <X className="w-6 h-6 text-maroon-900" /> : <Menu className="w-6 h-6 text-maroon-900" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isOpen && (
        <div className="lg:hidden fixed inset-x-0 top-[96px] bottom-0 bg-black/40 backdrop-blur-sm z-50">
          <div className="bg-white max-w-sm ml-auto h-full shadow-2xl flex flex-col p-5 overflow-y-auto border-l border-amber-200">
            <div className="flex items-center justify-between pb-4 border-b border-amber-100">
              <div className="flex items-center space-x-2">
                <img src="/images/logo.jpg" alt="Logo" className="w-10 h-10 rounded-full border border-saffron-500" />
                <div>
                  <div className="font-bold text-sm text-maroon-900">शिवाजी ब्रिगेड, नागपूर</div>
                  <div className="text-[11px] text-saffron-600 font-medium">॥ जय शिवराय ॥</div>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="p-1 rounded-md text-stone-500 hover:text-stone-800">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 space-y-1 flex-1">
              {navLinks.map((link) => (
                <button
                  key={link.id}
                  onClick={() => handleNavClick(link.id)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl font-medium text-sm flex items-center justify-between transition-colors ${
                    currentPage === link.id
                      ? 'bg-saffron-500 text-white font-bold shadow-sm'
                      : 'text-stone-700 hover:bg-amber-50'
                  }`}
                >
                  <span>{link.label}</span>
                  <ChevronRight className="w-4 h-4 opacity-70" />
                </button>
              ))}
            </div>

            <div className="pt-4 border-t border-amber-100 space-y-2.5">
              <button
                onClick={() => handleNavClick('join')}
                className="w-full bg-gradient-to-r from-saffron-600 to-amber-600 text-white py-2.5 rounded-xl font-bold shadow-saffron flex items-center justify-center space-x-2 text-sm"
              >
                <HeartHandshake className="w-4 h-4" />
                <span>स्वयंसेवक म्हणून जोडा</span>
              </button>
              <button
                onClick={() => handleNavClick(isAdmin ? 'admin-dashboard' : 'admin-login')}
                className="w-full bg-amber-50 text-maroon-900 border border-amber-200 py-2 rounded-xl font-semibold flex items-center justify-center space-x-2 text-xs"
              >
                <UserCircle className="w-4 h-4 text-saffron-600" />
                <span>{isAdmin ? 'प्रशासक डॅशबोर्ड (Admin)' : 'प्रशासक लॉगिन'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
