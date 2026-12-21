import React from 'react';
import { Home, Calendar, Image as ImageIcon, HeartHandshake, PhoneCall } from 'lucide-react';
import { PageRoute } from '../types';

interface MobileBottomNavProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({ currentPage, onNavigate }) => {
  const tabs: { id: PageRoute; label: string; icon: typeof Home; highlight?: boolean }[] = [
    { id: 'home', label: 'मुख्य', icon: Home },
    { id: 'activities', label: 'उपक्रम', icon: Calendar },
    { id: 'gallery', label: 'गॅलरी', icon: ImageIcon },
    { id: 'join', label: 'जोडा', icon: HeartHandshake, highlight: true },
    { id: 'contact', label: 'संपर्क', icon: PhoneCall },
  ];

  const handleTap = (id: PageRoute) => {
    onNavigate(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <nav
      aria-label="मोबाईल तळ नेव्हिगेशन"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-t border-slate-200 shadow-[0_-6px_20px_rgba(11,23,42,0.08)] px-2 py-1.5"
    >
      <div className="flex items-center justify-around max-w-md mx-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentPage === tab.id;

          if (tab.highlight) {
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTap(tab.id)}
                className="flex flex-col items-center justify-center -mt-5 focus:outline-none"
              >
                <div className="w-11 h-11 rounded-full bg-saffron-600 text-white flex items-center justify-center shadow-saffron border-2 border-white active:scale-95 transition-transform">
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold text-saffron-700 mt-0.5">{tab.label}</span>
              </button>
            );
          }

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTap(tab.id)}
              className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-lg transition-colors ${
                isActive ? 'text-navy-900 font-bold' : 'text-slate-500 hover:text-navy-900'
              }`}
            >
              <Icon
                className={`w-5 h-5 ${isActive ? 'text-saffron-600 stroke-[2.5]' : 'stroke-2'}`}
              />
              <span className="text-[10px] mt-0.5">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
