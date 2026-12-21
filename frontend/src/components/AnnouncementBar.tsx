import React from 'react';
import { Bell, ChevronRight } from 'lucide-react';
import { AnnouncementItem } from '../types';

interface AnnouncementBarProps {
  announcements: AnnouncementItem[];
  onViewAll: () => void;
}

export const AnnouncementBar: React.FC<AnnouncementBarProps> = ({ announcements, onViewAll }) => {
  if (!announcements || announcements.length === 0) return null;

  const latest = announcements[0];

  return (
    <div className="bg-ivory-100 border-b border-saffron-200/70 py-2 px-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 text-xs sm:text-sm">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="bg-saffron-600 text-white font-bold text-[11px] px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 shrink-0">
            <Bell className="w-3 h-3" />
            <span>{latest.badge}</span>
          </span>
          <span className="font-semibold text-navy-900 truncate">{latest.title}</span>
        </div>

        <button
          type="button"
          onClick={onViewAll}
          className="shrink-0 text-xs font-bold text-saffron-700 hover:text-saffron-800 inline-flex items-center gap-0.5 transition-colors"
        >
          <span>कार्यक्रम पहा</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
