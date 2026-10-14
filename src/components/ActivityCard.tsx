import React from 'react';
import { Calendar, ArrowRight, Award } from 'lucide-react';
import { EventItem } from '../types';

interface ActivityCardProps {
  event: EventItem;
  onReadMore: (event: EventItem) => void;
}

export const ActivityCard: React.FC<ActivityCardProps> = ({ event, onReadMore }) => {
  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-saffron transition-all duration-300 border border-amber-100 flex flex-col group">
      {/* Image Thumbnail with Overlay Badges */}
      <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-stone-100">
        <img
          src={event.image_url}
          alt={event.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-80 group-hover:opacity-60 transition-opacity"></div>

        {/* Tradition Badge (e.g. १७ वर्षांची परंपरा) */}
        {event.tradition_years && (
          <div className="absolute top-3 left-3 bg-gradient-to-r from-saffron-600 to-amber-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-md flex items-center space-x-1">
            <Award className="w-3 h-3" />
            <span>{event.tradition_years}</span>
          </div>
        )}

        {/* Category Label */}
        <div className="absolute bottom-2.5 left-3">
          <span className="bg-white/90 backdrop-blur-sm text-maroon-900 text-[10px] font-bold px-2 py-0.5 rounded shadow-sm">
            {event.category_label}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="font-extrabold text-stone-900 text-base sm:text-lg leading-snug group-hover:text-saffron-600 transition-colors">
            {event.title}
          </h3>

          <p className="text-stone-600 text-xs sm:text-sm mt-2 line-clamp-2 leading-relaxed">
            {event.short_desc}
          </p>
        </div>

        {/* Footer with Date & Read More */}
        <div className="mt-4 pt-3 border-t border-amber-50 flex items-center justify-between">
          <div className="flex items-center text-[11px] text-stone-500 font-medium">
            <Calendar className="w-3.5 h-3.5 mr-1 text-saffron-500" />
            <span className="truncate max-w-[130px] sm:max-w-[160px]">{event.date_text}</span>
          </div>

          <button
            onClick={() => onReadMore(event)}
            className="inline-flex items-center space-x-1 text-xs font-bold text-saffron-600 hover:text-saffron-700 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 rounded-lg transition-colors"
          >
            <span>अधिक वाचा</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
};
