import React from 'react';
import { Bell, ChevronRight } from 'lucide-react';
import { Announcement } from '../types';

interface AnnouncementBarProps {
  announcements: Announcement[];
  onViewAll: () => void;
}

export const AnnouncementBar: React.FC<AnnouncementBarProps> = ({ announcements, onViewAll }) => {
  if (!announcements || announcements.length === 0) return null;

  const latest = announcements[0];

  return (
    <div className="bg-gradient-to-r from-amber-500 via-saffron-500 to-amber-600 text-white py-2 px-4 shadow-sm border-b border-amber-400/40">
      <div className="max-w-7xl mx-auto flex items-center justify-between text-xs sm:text-sm">
        <div className="flex items-center space-x-2 truncate">
          <span className="bg-white text-saffron-700 font-extrabold text-[10px] px-2 py-0.5 rounded-full flex items-center shadow-xs shrink-0">
            <Bell className="w-3 h-3 mr-1 animate-pulse" />
            {latest.badge || 'सूचना'}
          </span>
          <span className="font-semibold truncate tracking-wide">
            {latest.title}
          </span>
        </div>

        <button
          onClick={onViewAll}
          className="shrink-0 ml-3 text-[11px] font-bold underline flex items-center hover:text-amber-100 transition-colors"
        >
          <span>सर्व वाचा</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
