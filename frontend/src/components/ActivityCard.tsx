import React from 'react';
import { Calendar, ArrowRight, Award } from 'lucide-react';
import { ActivityItem } from '../types';

interface ActivityCardProps {
  activity: ActivityItem;
  onReadMore: (activity: ActivityItem) => void;
}

export const ActivityCard: React.FC<ActivityCardProps> = ({ activity, onReadMore }) => {
  return (
    <article className="bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-card hover:shadow-card-hover hover:border-saffron-300 transition-all duration-300 flex flex-col group">
      {/* Consistent 16:10 Image Container */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-navy-900">
        <img
          src={activity.imageUrl}
          alt={activity.title}
          className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/75 via-navy-950/15 to-transparent" />

        {activity.traditionYears && (
          <div className="absolute top-3 left-3 bg-navy-900/90 backdrop-blur-xs text-gold-300 border border-gold-400/30 text-[11px] font-bold px-3 py-1 rounded-full shadow-sm inline-flex items-center gap-1">
            <Award className="w-3 h-3 text-saffron-400" />
            <span>{activity.traditionYears}</span>
          </div>
        )}

        <div className="absolute bottom-3 left-3">
          <span className="bg-saffron-600 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-md shadow-xs">
            {activity.categoryLabel}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
        <div>
          <h3 className="font-extrabold text-navy-900 text-lg leading-snug group-hover:text-saffron-600 transition-colors">
            {activity.title}
          </h3>
          <p className="text-slate-600 text-sm mt-2 line-clamp-3 leading-relaxed">
            {activity.shortDesc}
          </p>
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <div className="flex items-center text-xs text-slate-500 font-medium min-w-0">
            <Calendar className="w-3.5 h-3.5 mr-1.5 text-saffron-500 shrink-0" />
            <span className="truncate">{activity.dateText}</span>
          </div>

          <button
            type="button"
            onClick={() => onReadMore(activity)}
            className="inline-flex items-center gap-1 text-xs font-bold text-saffron-700 hover:text-white bg-saffron-50 hover:bg-saffron-600 px-3 py-1.5 rounded-lg transition-colors shrink-0"
          >
            <span>सविस्तर पहा</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>
    </article>
  );
};
