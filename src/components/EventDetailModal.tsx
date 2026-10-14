import React from 'react';
import { X, Calendar, MapPin, Share2, Award, HeartHandshake, CheckCircle } from 'lucide-react';
import { EventItem } from '../types';

interface EventDetailModalProps {
  event: EventItem | null;
  onClose: () => void;
  onJoinClick: () => void;
}

export const EventDetailModal: React.FC<EventDetailModalProps> = ({
  event,
  onClose,
  onJoinClick,
}) => {
  if (!event) return null;

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: event.title,
        text: event.short_desc,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('लिंक कॉपी झाली आहे!');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl border border-amber-200 my-8 animate-scaleUp">
        {/* Modal Banner Image */}
        <div className="relative h-60 sm:h-72 w-full bg-stone-900">
          <img
            src={event.image_url}
            alt={event.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
          
          <button
            onClick={onClose}
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/90 transition-colors"
            aria-label="बंद करा"
          >
            <X className="w-5 h-5" />
          </button>

          {event.tradition_years && (
            <div className="absolute top-3 left-3 bg-gradient-to-r from-saffron-600 to-amber-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md flex items-center space-x-1">
              <Award className="w-3.5 h-3.5" />
              <span>{event.tradition_years}</span>
            </div>
          )}

          <div className="absolute bottom-4 left-4 right-4 text-white">
            <span className="bg-amber-400 text-maroon-950 text-[11px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">
              {event.category_label}
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold mt-1 text-white leading-snug drop-shadow-md">
              {event.title}
            </h2>
          </div>
        </div>

        {/* Modal Content */}
        <div className="p-5 sm:p-6 space-y-4">
          {/* Key Info Pills */}
          <div className="flex flex-wrap gap-2 text-xs text-stone-700 bg-amber-50/70 p-3 rounded-xl border border-amber-200/60">
            <div className="flex items-center space-x-1.5 mr-3">
              <Calendar className="w-4 h-4 text-saffron-600 shrink-0" />
              <span className="font-semibold">{event.date_text}</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <MapPin className="w-4 h-4 text-saffron-600 shrink-0" />
              <span>{event.location}</span>
            </div>
          </div>

          {/* Full Marathi Description */}
          <div>
            <h3 className="text-sm font-bold text-maroon-900 mb-1">उपक्रमाबद्दल सविस्तर माहिती:</h3>
            <p className="text-stone-700 text-sm leading-relaxed whitespace-pre-line font-devanagari">
              {event.full_desc || event.short_desc}
            </p>
          </div>

          {/* Highlights */}
          <div className="bg-stone-50 p-4 rounded-xl border border-stone-200">
            <h4 className="text-xs font-bold text-stone-900 mb-2">प्रमुख वैशिष्ट्ये:</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-stone-600">
              <div className="flex items-center space-x-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>शिस्तबद्ध व सुरक्षित आयोजन</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>नागपूर शहरातील भव्य सहभाग</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>पारंपरिक संस्कृतीचे जतन</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>निःशुल्क प्रवेश व सेवा</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
            <button
              onClick={() => {
                onClose();
                onJoinClick();
              }}
              className="w-full sm:flex-1 bg-gradient-to-r from-saffron-600 to-amber-600 text-white font-bold py-2.5 px-4 rounded-xl shadow-saffron hover:shadow-saffron-lg flex items-center justify-center space-x-2 text-sm transition-all"
            >
              <HeartHandshake className="w-4 h-4" />
              <span>या उपक्रमात सहभागी व्हा</span>
            </button>

            <button
              onClick={handleShare}
              className="w-full sm:w-auto bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold py-2.5 px-4 rounded-xl border border-stone-200 flex items-center justify-center space-x-2 text-sm transition-colors"
            >
              <Share2 className="w-4 h-4 text-stone-600" />
              <span>शेअर करा</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
