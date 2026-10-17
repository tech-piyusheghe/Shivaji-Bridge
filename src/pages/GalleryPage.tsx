import React, { useState, useMemo } from 'react';
import { Search, Filter, Image as ImageIcon, PlusCircle, Calendar, Tag, Folder, ArrowLeft, Layers } from 'lucide-react';
import { GalleryImage, PhotoAlbum } from '../types';

interface GalleryPageProps {
  images: GalleryImage[];
  albums?: PhotoAlbum[];
  onOpenLightbox: (image: GalleryImage) => void;
  onNavigate: (page: string) => void;
}

export const GalleryPage: React.FC<GalleryPageProps> = ({
  images,
  albums = [],
  onOpenLightbox,
  onNavigate,
}) => {
  const [viewMode, setViewMode] = useState<'photos' | 'albums'>('photos');
  const [selectedAlbumId, setSelectedAlbumId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const categories = [
    { id: 'all', label: 'सर्व फोटो' },
    { id: 'garba', label: 'गरबा महोत्सव' },
    { id: 'dahi-handi', label: 'दहीहंडी उत्सव' },
    { id: 'blood-donation', label: 'रक्तदान शिबिर' },
    { id: 'tree-plantation', label: 'वृक्षारोपण' },
    { id: 'community', label: 'सामूहिक सोहळे' },
    { id: 'vip', label: 'मान्यवर व सत्कार (VIP)' },
    { id: 'other', label: 'इतर उपक्रम' },
  ];

  // Extract unique years
  const availableYears = useMemo(() => {
    const years = Array.from(new Set(images.map((img) => img.year))).filter(Boolean);
    return ['all', ...years.sort().reverse()];
  }, [images]);

  // Selected Album Object
  const currentSelectedAlbum = useMemo(() => {
    if (!selectedAlbumId) return null;
    return albums.find((a) => a.id === selectedAlbumId) || null;
  }, [albums, selectedAlbumId]);

  // Filtered list of images
  const filteredImages = useMemo(() => {
    return images.filter((img) => {
      // If an album is selected, filter by album or category/event
      if (selectedAlbumId) {
        if (img.album_id) {
          if (img.album_id !== selectedAlbumId) return false;
        } else if (currentSelectedAlbum) {
          // Fallback matching if old image without explicit album_id
          if (currentSelectedAlbum.category && img.category !== currentSelectedAlbum.category) {
            return false;
          }
        }
      }

      const matchCategory = selectedCategory === 'all' || img.category === selectedCategory;
      const matchYear = selectedYear === 'all' || img.year === selectedYear;
      const matchSearch =
        searchQuery.trim() === '' ||
        img.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (img.caption && img.caption.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (img.description && img.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
        img.category_label.toLowerCase().includes(searchQuery.toLowerCase());

      return matchCategory && matchYear && matchSearch;
    });
  }, [images, selectedCategory, selectedYear, searchQuery, selectedAlbumId, currentSelectedAlbum]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:py-12 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 text-saffron-600 font-bold text-xs bg-amber-100/70 px-3 py-1 rounded-full mb-2">
            <ImageIcon className="w-3.5 h-3.5" />
            <span>छायाचित्रे व क्षणचित्रे</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-maroon-900 font-devanagari">
            फोटो गॅलरी व अल्बम्स
          </h1>
          <p className="text-stone-600 text-xs sm:text-sm mt-1">
            १७ वर्षांच्या प्रवासातील अविस्मरणीय क्षण, सण-उत्सव आणि समाजसेवेचे क्षणचित्रे
          </p>
        </div>

        {/* View Mode Switcher & Admin CTA */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-stone-100 p-1 rounded-xl flex items-center border border-stone-200">
            <button
              onClick={() => {
                setViewMode('photos');
                setSelectedAlbumId(null);
              }}
              className={`flex items-center space-x-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                viewMode === 'photos' && !selectedAlbumId
                  ? 'bg-white text-maroon-900 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>सर्व फोटो ({images.length})</span>
            </button>
            <button
              onClick={() => {
                setViewMode('albums');
                setSelectedAlbumId(null);
              }}
              className={`flex items-center space-x-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                viewMode === 'albums' || selectedAlbumId
                  ? 'bg-white text-maroon-900 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Folder className="w-3.5 h-3.5 text-amber-600" />
              <span>फोटो अल्बम्स ({albums.length})</span>
            </button>
          </div>

          <button
            onClick={() => onNavigate('admin-dashboard')}
            className="bg-amber-100 hover:bg-amber-200 text-maroon-900 text-xs font-bold px-4 py-2 rounded-xl border border-amber-300 flex items-center space-x-2 transition-colors self-start md:self-auto"
          >
            <PlusCircle className="w-4 h-4 text-saffron-600" />
            <span>फोटो अपलोड करा (प्रशासक)</span>
          </button>
        </div>
      </div>

      {/* Selected Album Breadcrumb Banner */}
      {selectedAlbumId && currentSelectedAlbum && (
        <div className="bg-gradient-to-r from-amber-500/10 to-saffron-500/10 border border-amber-300 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setSelectedAlbumId(null)}
              className="p-2 bg-white rounded-xl border border-amber-200 text-stone-700 hover:text-maroon-900 hover:bg-amber-50 transition-colors shrink-0"
              title="सर्व अल्बम्सवर परत जा"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <div className="flex items-center space-x-2 text-[11px] font-semibold text-saffron-700">
                <span>अल्बम</span>
                <span>•</span>
                <span>{currentSelectedAlbum.date || currentSelectedAlbum.year}</span>
                {currentSelectedAlbum.event_name && (
                  <>
                    <span>•</span>
                    <span>{currentSelectedAlbum.event_name}</span>
                  </>
                )}
              </div>
              <h2 className="text-base sm:text-lg font-bold text-maroon-900 font-devanagari">
                {currentSelectedAlbum.title}
              </h2>
              {currentSelectedAlbum.description && (
                <p className="text-xs text-stone-600 mt-0.5 line-clamp-1">{currentSelectedAlbum.description}</p>
              )}
            </div>
          </div>
          <button
            onClick={() => setSelectedAlbumId(null)}
            className="text-xs text-saffron-700 hover:text-saffron-800 font-bold underline shrink-0"
          >
            सर्व अल्बम्स पहा
          </button>
        </div>
      )}

      {/* ALBUMS VIEW (When 'albums' is active and no album is drilled down) */}
      {viewMode === 'albums' && !selectedAlbumId && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-maroon-900 font-devanagari flex items-center space-x-2">
              <Folder className="w-5 h-5 text-saffron-600" />
              <span>अधिकृत कार्यक्रम अल्बम्स (Event Photo Albums)</span>
            </h2>
            <span className="text-xs text-stone-500 font-medium">एकूण {albums.length} अल्बम्स</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {albums.map((album) => {
              // Count images in this album
              const albumPhotosCount = images.filter((img) =>
                img.album_id ? img.album_id === album.id : album.category && img.category === album.category
              ).length;

              return (
                <div
                  key={album.id}
                  onClick={() => {
                    setSelectedAlbumId(album.id);
                    setViewMode('photos');
                  }}
                  className="bg-white rounded-2xl overflow-hidden border border-amber-200/90 shadow-xs hover:shadow-saffron hover:border-saffron-400 transition-all duration-300 cursor-pointer group flex flex-col"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-stone-900">
                    <img
                      src={album.cover_image_url || '/images/hero_banner.jpg'}
                      alt={album.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="absolute top-2.5 right-2.5 bg-black/60 backdrop-blur-sm text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full flex items-center space-x-1">
                      <Layers className="w-3 h-3 text-amber-400" />
                      <span>{albumPhotosCount} फोटो</span>
                    </div>
                    <div className="absolute bottom-2.5 left-3 right-3 text-white">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                        {album.date || album.year || '२०२४'}
                      </span>
                      <h3 className="font-bold text-sm sm:text-base text-white line-clamp-1 font-devanagari">
                        {album.title}
                      </h3>
                    </div>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      {album.event_name && (
                        <div className="text-[11px] font-bold text-saffron-600 mb-1 flex items-center space-x-1">
                          <Tag className="w-3 h-3" />
                          <span>{album.event_name}</span>
                        </div>
                      )}
                      <p className="text-stone-600 text-xs line-clamp-2 leading-relaxed">
                        {album.description || 'या अल्बममधील सर्व छायाचित्रे पाहण्यासाठी क्लिक करा.'}
                      </p>
                    </div>

                    <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between text-xs font-bold text-saffron-600 group-hover:text-saffron-700">
                      <span>अल्बममधील सर्व फोटो उघडा</span>
                      <span>→</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* PHOTOS VIEW (or drilled down album) */}
      {(viewMode === 'photos' || selectedAlbumId) && (
        <div className="space-y-6">
          {/* Search and Year Bar */}
          <div className="bg-white p-4 rounded-2xl border border-amber-200/80 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
            {/* Search Input */}
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                placeholder="फोटो किंवा शीर्षक शोधा..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-saffron-500 font-devanagari"
              />
            </div>

            {/* Year Filter Buttons */}
            <div className="flex items-center space-x-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
              <span className="text-xs text-stone-500 font-semibold flex items-center shrink-0">
                <Calendar className="w-3.5 h-3.5 mr-1 text-saffron-500" />
                वर्ष:
              </span>
              {availableYears.map((yr) => (
                <button
                  key={yr}
                  onClick={() => setSelectedYear(yr)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all shrink-0 ${
                    selectedYear === yr
                      ? 'bg-maroon-900 text-white shadow-xs'
                      : 'bg-stone-100 text-stone-700 hover:bg-amber-50'
                  }`}
                >
                  {yr === 'all' ? 'सर्व वर्षे' : yr}
                </button>
              ))}
            </div>
          </div>

          {/* Category Pills Filter (only if no specific album is selected) */}
          {!selectedAlbumId && (
            <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none">
              <Filter className="w-4 h-4 text-saffron-600 shrink-0 mr-1" />
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
                    selectedCategory === cat.id
                      ? 'bg-saffron-600 text-white shadow-saffron'
                      : 'bg-white text-stone-700 hover:bg-amber-50 border border-amber-200/70'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          )}

          {/* Images Grid */}
          {filteredImages.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-amber-200/80 max-w-md mx-auto">
              <ImageIcon className="w-12 h-12 text-stone-300 mx-auto mb-3" />
              <h3 className="font-bold text-stone-800 text-base">कोणतेही फोटो सापडले नाहीत</h3>
              <p className="text-stone-500 text-xs mt-1">
                निवडलेल्या श्रेणीत किंवा वर्षात फोटो उपलब्ध नाहीत. कृपया दुसरा पर्याय निवडा.
              </p>
              <button
                onClick={() => {
                  setSelectedCategory('all');
                  setSelectedYear('all');
                  setSearchQuery('');
                  setSelectedAlbumId(null);
                }}
                className="mt-4 bg-saffron-500 text-white text-xs font-bold px-4 py-2 rounded-xl"
              >
                सर्व फोटो पुन्हा पहा
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {filteredImages.map((img) => (
                <div
                  key={img.id}
                  onClick={() => onOpenLightbox(img)}
                  className="bg-white rounded-2xl overflow-hidden border border-amber-200/80 shadow-xs hover:shadow-saffron transition-all duration-300 cursor-pointer group flex flex-col"
                >
                  {/* Photo Box */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-900">
                    <img
                      src={img.image_url}
                      alt={img.title}
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="bg-saffron-600 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
                        मोठा फोटो पहा
                      </span>
                    </div>

                    <div className="absolute top-2.5 right-2.5 bg-black/60 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-0.5 rounded">
                      {img.year}
                    </div>
                  </div>

                  {/* Caption */}
                  <div className="p-3.5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center space-x-1 text-[11px] text-saffron-600 font-bold mb-1">
                        <Tag className="w-3 h-3" />
                        <span>{img.category_label || img.category}</span>
                      </div>
                      <h3 className="font-bold text-stone-900 text-sm line-clamp-1 group-hover:text-saffron-600 transition-colors font-devanagari">
                        {img.title}
                      </h3>
                      {img.caption && (
                        <p className="text-amber-800 text-[11px] font-semibold mt-0.5 line-clamp-1">
                          {img.caption}
                        </p>
                      )}
                      {img.description && (
                        <p className="text-stone-500 text-xs mt-1 line-clamp-2 leading-relaxed">
                          {img.description}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
