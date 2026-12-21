import React, { useState, useEffect } from 'react';
import {
  X,
  Calendar,
  MapPin,
  Share2,
  Award,
  HeartHandshake,
  CheckCircle2,
  Image as ImageIcon,
  ArrowLeft,
} from 'lucide-react';
import { ActivityItem } from '../types';

interface EventDetailModalProps {
  activity: ActivityItem | null;
  onClose: () => void;
  onJoinClick: () => void;
}

export const EventDetailModal: React.FC<EventDetailModalProps> = ({
  activity,
  onClose,
  onJoinClick,
}) => {
  const [selectedImage, setSelectedImage] = useState<{
    activityId: string;
    url: string;
  } | null>(null);

  useEffect(() => {
    if (!activity) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activity, onClose]);

  if (!activity) return null;

  const displayImage =
    selectedImage && selectedImage.activityId === activity.id
      ? selectedImage.url
      : activity.imageUrl;

  const handleShare = () => {
    if (navigator.share) {
      navigator
        .share({
          title: activity.title,
          text: activity.shortDesc,
          url: window.location.href,
        })
        .catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={activity.title}
      className="fixed inset-0 z-50 bg-navy-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto animate-fadeIn"
    >
      <div className="relative bg-white rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl border border-slate-200 my-auto max-h-[92vh] flex flex-col">
        {/* Top Controls */}
        <div className="absolute top-3 left-3 right-3 z-30 flex items-center justify-between pointer-events-none">
          <div className="flex items-center gap-2 pointer-events-auto">
            <button
              type="button"
              onClick={onClose}
              className="bg-navy-900/85 hover:bg-navy-900 text-white text-xs font-bold px-3 py-1.5 rounded-full backdrop-blur-md inline-flex items-center gap-1.5 border border-white/15 shadow-md"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-gold-300" />
              <span>मागे जा</span>
            </button>
            {activity.traditionYears && (
              <span className="bg-saffron-600 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-md inline-flex items-center gap-1">
                <Award className="w-3.5 h-3.5" />
                <span>{activity.traditionYears}</span>
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="बंद करा"
            className="pointer-events-auto w-9 h-9 rounded-full bg-navy-900/85 hover:bg-navy-900 text-white flex items-center justify-center border border-white/15 shadow-md"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto">
          {/* Aspect-ratio safe media banner */}
          <div className="relative h-64 sm:h-80 w-full bg-navy-950 flex items-center justify-center overflow-hidden">
            <img
              src={displayImage}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover blur-xl opacity-35 scale-110 pointer-events-none"
            />
            <img
              src={displayImage}
              alt={activity.title}
              className="relative z-10 max-h-full max-w-full object-contain"
            />
            <div className="absolute inset-0 z-10 bg-gradient-to-t from-navy-950/90 via-navy-950/15 to-transparent pointer-events-none" />
            <div className="absolute bottom-4 left-5 right-5 z-20 text-white">
              <span className="inline-block bg-gold-400 text-navy-950 text-[11px] font-bold px-2.5 py-0.5 rounded">
                {activity.categoryLabel}
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold mt-1.5 leading-snug">
                {activity.title}
              </h2>
            </div>
          </div>

          {/* Content */}
          <div className="p-5 sm:p-7 space-y-5">
            <div className="flex flex-wrap gap-4 text-xs sm:text-sm text-slate-700 bg-ivory-100 p-3.5 rounded-xl border border-slate-200/80">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-saffron-600 shrink-0" />
                <span className="font-semibold">{activity.dateText}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-saffron-600 shrink-0" />
                <span>{activity.location}</span>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-navy-900 mb-1.5">उपक्रमाविषयी सविस्तर माहिती</h3>
              <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-line">
                {activity.fullDesc}
              </p>
            </div>

            {activity.galleryImages && activity.galleryImages.length > 0 && (
              <div className="bg-ivory-50 p-4 rounded-xl border border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-navy-900">
                    <ImageIcon className="w-4 h-4 text-saffron-600" />
                    <span>संबंधित छायाचित्रे ({activity.galleryImages.length + 1})</span>
                  </div>
                  <span className="text-[11px] text-slate-500">फोटो पाहण्यासाठी क्लिक करा</span>
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedImage({ activityId: activity.id, url: activity.imageUrl })
                    }
                    className={`aspect-[4/3] rounded-lg overflow-hidden border-2 transition-all ${
                      displayImage === activity.imageUrl
                        ? 'border-saffron-600 ring-2 ring-saffron-300'
                        : 'border-slate-200 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={activity.imageUrl}
                      alt="मुख्य छायाचित्र"
                      className="w-full h-full object-cover"
                    />
                  </button>

                  {activity.galleryImages.map((url, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedImage({ activityId: activity.id, url })}
                      className={`aspect-[4/3] rounded-lg overflow-hidden border-2 transition-all ${
                        displayImage === url
                          ? 'border-saffron-600 ring-2 ring-saffron-300'
                          : 'border-slate-200 opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={url}
                        alt={`छायाचित्र ${idx + 2}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activity.highlights && activity.highlights.length > 0 && (
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <h4 className="text-xs font-bold text-navy-900 uppercase tracking-wider mb-2.5">
                  प्रमुख वैशिष्ट्ये
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm text-slate-700">
                  {activity.highlights.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onJoinClick();
                }}
                className="w-full sm:flex-1 bg-saffron-600 hover:bg-saffron-700 text-white font-bold py-3 px-5 rounded-xl shadow-saffron inline-flex items-center justify-center gap-2 text-sm transition-colors"
              >
                <HeartHandshake className="w-4 h-4" />
                <span>या उपक्रमात सहभागी व्हा</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="w-full sm:w-auto bg-slate-100 hover:bg-slate-200 text-navy-900 font-semibold py-3 px-5 rounded-xl inline-flex items-center justify-center gap-2 text-sm transition-colors"
              >
                <Share2 className="w-4 h-4" />
                <span>शेअर करा</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
