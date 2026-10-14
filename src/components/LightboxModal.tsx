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
    if (currentIndex < images.length - 1) {
      onSelectImage(images[currentIndex + 1]);
    } else {
      onSelectImage(images[0]); // loop back
    }
  }, [currentIndex, images, onSelectImage]);

  const handlePrev = useCallback(() => {
    if (currentIndex > 0) {
      onSelectImage(images[currentIndex - 1]);
    } else {
      onSelectImage(images[images.length - 1]); // loop to end
    }
  }, [currentIndex, images, onSelectImage]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!image) return;
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [image, onClose, handleNext, handlePrev]);

  if (!image) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col justify-between p-3 sm:p-6 animate-fadeIn">
      {/* Top Bar */}
      <div className="flex items-center justify-between text-white pb-3 border-b border-stone-800">
        <div className="flex items-center space-x-2">
          <span className="bg-saffron-600 text-white text-xs px-2.5 py-1 rounded-full font-bold">
            {image.category_label || image.category}
          </span>
          <span className="text-stone-400 text-xs flex items-center">
            <Calendar className="w-3.5 h-3.5 mr-1 text-saffron-400" />
            {image.year}
          </span>
        </div>

        <div className="flex items-center space-x-3">
          <span className="text-stone-400 text-xs hidden sm:inline">
            {currentIndex + 1} / {images.length}
          </span>
          <a
            href={image.image_url}
            download={`shivaji-brigade-${image.title}.jpg`}
            target="_blank"
            rel="noreferrer"
            className="p-2 text-stone-300 hover:text-white rounded-lg hover:bg-stone-800 transition-colors"
            title="फोटो डाउनलोड करा"
          >
            <Download className="w-5 h-5" />
          </a>
          <button
            onClick={onClose}
            className="p-2 text-stone-300 hover:text-white rounded-lg hover:bg-stone-800 transition-colors"
            aria-label="बंद करा"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Center Image Container */}
      <div className="relative flex-1 flex items-center justify-center my-3 max-h-[78vh]">
        {/* Previous Button */}
        {images.length > 1 && (
          <button
            onClick={handlePrev}
            className="absolute left-2 sm:left-4 z-10 p-2.5 rounded-full bg-stone-900/80 text-white hover:bg-saffron-600 transition-all shadow-lg focus:outline-none"
            aria-label="मागील फोटो"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}

        {/* Display Image */}
        <div className="relative max-w-full max-h-full flex items-center justify-center">
          <img
            src={image.image_url}
            alt={image.title}
            className="max-h-[75vh] max-w-[95vw] md:max-w-4xl object-contain rounded-lg shadow-2xl transition-all select-none"
          />
        </div>

        {/* Next Button */}
        {images.length > 1 && (
          <button
            onClick={handleNext}
            className="absolute right-2 sm:right-4 z-10 p-2.5 rounded-full bg-stone-900/80 text-white hover:bg-saffron-600 transition-all shadow-lg focus:outline-none"
            aria-label="पुढील फोटो"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        )}
      </div>

      {/* Bottom Caption & Details */}
      <div className="bg-stone-900/90 text-white p-4 rounded-xl max-w-3xl mx-auto w-full border border-stone-800">
        <h3 className="font-bold text-base sm:text-lg text-amber-300 font-devanagari">
          {image.title}
        </h3>
        {image.description && (
          <p className="text-stone-300 text-xs sm:text-sm mt-1 leading-relaxed">
            {image.description}
          </p>
        )}
        <div className="mt-2 pt-2 border-t border-stone-800 flex items-center justify-between text-[11px] text-stone-400">
          <span>श्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटना, नागपूर</span>
          <span className="flex items-center text-saffron-400">
            <Tag className="w-3 h-3 mr-1" />
            {image.year} उत्सव संकलन
          </span>
        </div>
      </div>
    </div>
  );
};
