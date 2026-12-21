import React, { useEffect, useCallback } from 'react';
import { X, ChevronLeft, ChevronRight, Calendar, Tag, Download } from 'lucide-react';
import { GalleryImage } from '../types';

interface LightboxModalProps {
  image: GalleryImage | null;
  images: GalleryImage[];
  onClose: () => void;
  onSelectImage: (img: GalleryImage) => void;
}

export const LightboxModal: React.FC<LightboxModalProps> = ({
  image,
  images,
  onClose,
  onSelectImage,
}) => {
  const currentIndex = image ? images.findIndex((img) => img.id === image.id) : -1;

  const handleNext = useCallback(() => {
    if (images.length === 0) return;
    if (currentIndex < images.length - 1) {
      onSelectImage(images[currentIndex + 1]);
    } else {
      onSelectImage(images[0]);
    }
  }, [currentIndex, images, onSelectImage]);

  const handlePrev = useCallback(() => {
    if (images.length === 0) return;
    if (currentIndex > 0) {
      onSelectImage(images[currentIndex - 1]);
    } else {
      onSelectImage(images[images.length - 1]);
    }
  }, [currentIndex, images, onSelectImage]);

  useEffect(() => {
    if (!image) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [image, onClose, handleNext, handlePrev]);

  if (!image) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={image.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-navy-950/95 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6 animate-fadeIn"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between text-white pb-3 border-b border-navy-800">
        <div className="flex items-center gap-2.5">
          <span className="bg-saffron-600 text-white text-xs px-3 py-1 rounded-full font-bold">
            {image.categoryLabel}
          </span>
          <span className="text-slate-300 text-xs inline-flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-gold-400" />
            <span>{image.year}</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-slate-400 text-xs hidden sm:inline mr-2">
            {currentIndex + 1} / {images.length}
          </span>
          <a
            href={image.imageUrl}
            download={`shivaji-brigade-${image.id}.jpg`}
            className="p-2 text-slate-300 hover:text-white rounded-lg hover:bg-navy-800 transition-colors"
            title="फोटो डाउनलोड करा"
          >
            <Download className="w-5 h-5" />
          </a>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-300 hover:text-white rounded-lg hover:bg-navy-800 transition-colors"
            aria-label="बंद करा"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Main Image */}
      <div className="relative flex-1 flex items-center justify-center my-4 min-h-0">
        {images.length > 1 && (
          <button
            type="button"
            onClick={handlePrev}
            className="absolute left-1 sm:left-4 z-10 p-3 rounded-full bg-navy-900/80 text-white hover:bg-saffron-600 border border-white/10 transition-colors shadow-lg"
            aria-label="मागील फोटो"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}

        <img
          src={image.imageUrl}
          alt={image.title}
          className="max-h-[72vh] max-w-[92vw] md:max-w-4xl object-contain rounded-xl shadow-2xl select-none"
        />

        {images.length > 1 && (
          <button
            type="button"
            onClick={handleNext}
            className="absolute right-1 sm:right-4 z-10 p-3 rounded-full bg-navy-900/80 text-white hover:bg-saffron-600 border border-white/10 transition-colors shadow-lg"
            aria-label="पुढील फोटो"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        )}
      </div>

      {/* Caption Bar */}
      <div className="bg-navy-900/90 text-white p-4 rounded-xl max-w-3xl mx-auto w-full border border-navy-800">
        <h3 className="font-bold text-base sm:text-lg text-gold-300">{image.title}</h3>
        {image.description && (
          <p className="text-slate-300 text-xs sm:text-sm mt-1 leading-relaxed">
            {image.description}
          </p>
        )}
        <div className="mt-2 pt-2 border-t border-navy-800 flex items-center justify-between text-[11px] text-slate-400">
          <span>श्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटना, नागपूर</span>
          <span className="inline-flex items-center gap-1 text-saffron-400">
            <Tag className="w-3 h-3" />
            <span>{image.year} संकलन</span>
          </span>
        </div>
      </div>
    </div>
  );
};
