import React from 'react';
import { Home, Calendar, Image as ImageIcon, HeartHandshake, PhoneCall } from 'lucide-react';

interface MobileBottomNavProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({ currentPage, onNavigate }) => {
  const tabs = [
    { id: 'home', label: 'मुख्य', icon: Home },
    { id: 'events', label: 'उपक्रम', icon: Calendar },
    { id: 'gallery', label: 'गॅलरी', icon: ImageIcon },
    { id: 'join', label: 'जोडा', icon: HeartHandshake, highlight: true },
    { id: 'contact', label: 'संपर्क', icon: PhoneCall },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-t border-amber-200/80 shadow-[0_-4px_12px_rgba(0,0,0,0.06)] px-2 py-1.5">
      <div className="flex items-center justify-around max-w-md mx-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentPage === tab.id;

          if (tab.highlight) {
            return (
              <button
                key={tab.id}
                onClick={() => {
                  onNavigate(tab.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex flex-col items-center justify-center -mt-5 focus:outline-none"
              >
                <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-saffron-600 to-amber-500 text-white flex items-center justify-center shadow-lg border-2 border-white transform transition-transform active:scale-95">
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold text-saffron-700 mt-0.5">
                  {tab.label}
                </span>
              </button>
            );
          }

          return (
            <button
              key={tab.id}
              onClick={() => {
                onNavigate(tab.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-lg transition-colors ${
                isActive ? 'text-saffron-600 font-bold' : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-2'}`} />
              <span className="text-[10px] mt-0.5">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
