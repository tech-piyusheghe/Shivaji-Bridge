import React, { useState, useMemo } from 'react';
import {
  Search,
  Image as ImageIcon,
  Folder,
  ArrowLeft,
  Layers,
  Tag,
  Calendar,
  ZoomIn,
} from 'lucide-react';
import { ActivityCategory, GalleryImage, PhotoAlbum } from '../types';
import { SectionHeader } from '../components/SectionHeader';

interface GalleryPageProps {
  images: GalleryImage[];
  albums: PhotoAlbum[];
  onOpenLightbox: (image: GalleryImage) => void;
}

const GALLERY_CATEGORIES: { id: 'all' | ActivityCategory; label: string }[] = [
  { id: 'all', label: 'सर्व फोटो' },
  { id: 'garba', label: 'रास गरबा' },
  { id: 'dahi-handi', label: 'दहीहंडी उत्सव' },
  { id: 'blood-donation', label: 'रक्तदान शिबिर' },
  { id: 'tree-plantation', label: 'वृक्षारोपण' },
  { id: 'community', label: 'सामूहिक सोहळे' },
  { id: 'vip', label: 'मान्यवर व सत्कार' },
];

export const GalleryPage: React.FC<GalleryPageProps> = ({
  images,
  albums,
  onOpenLightbox,
}) => {
  const [viewMode, setViewMode] = useState<'photos' | 'albums'>('photos');
  const [selectedAlbumId, setSelectedAlbumId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<'all' | ActivityCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const activeAlbum = useMemo(() => {
    if (!selectedAlbumId) return null;
    return albums.find((a) => a.id === selectedAlbumId) || null;
  }, [albums, selectedAlbumId]);

  const filteredImages = useMemo(() => {
    return images.filter((img) => {
      if (selectedAlbumId) {
        if (img.albumId && img.albumId !== selectedAlbumId) return false;
        if (!img.albumId && activeAlbum && img.category !== activeAlbum.category) return false;
      }

      const matchCategory = selectedCategory === 'all' || img.category === selectedCategory;
      const query = searchQuery.trim().toLowerCase();
      const matchSearch =
        query === '' ||
        img.title.toLowerCase().includes(query) ||
        img.categoryLabel.toLowerCase().includes(query) ||
        (img.description && img.description.toLowerCase().includes(query));

      return matchCategory && matchSearch;
    });
  }, [images, selectedAlbumId, activeAlbum, selectedCategory, searchQuery]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-10">
      {/* Header & Mode Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <SectionHeader
          badge="फोटो गॅलरी"
          badgeIcon={ImageIcon}
          title="स्मृती व कार्यक्रम छायाचित्रे"
          subtitle="उत्सव, रक्तदान शिबिरे, वृक्षारोपण, सामूहिक विवाह सोहळे आणि मान्यवर भेटींची अविस्मरणीय क्षणचित्रे"
          align="left"
        />

        <div className="inline-flex bg-slate-100 p-1 rounded-xl border border-slate-200 self-start">
          <button
            type="button"
            onClick={() => {
              setViewMode('photos');
              setSelectedAlbumId(null);
            }}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all ${
              viewMode === 'photos' && !selectedAlbumId
                ? 'bg-navy-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-navy-900'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            <span>सर्व फोटो ({images.length})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setViewMode('albums');
              setSelectedAlbumId(null);
            }}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all ${
              viewMode === 'albums' || selectedAlbumId
                ? 'bg-navy-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-navy-900'
            }`}
          >
            <Folder className="w-4 h-4 text-gold-400" />
            <span>इव्हेंट अल्बम्स ({albums.length})</span>
          </button>
        </div>
      </div>

      {/* Selected Album Header */}
      {selectedAlbumId && activeAlbum && (
        <div className="bg-ivory-100 border border-saffron-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={() => setSelectedAlbumId(null)}
              className="p-2.5 bg-white rounded-xl border border-slate-200 text-navy-900 hover:bg-saffron-50 transition-colors shrink-0"
              aria-label="सर्व अल्बम्सवर परत जा"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-saffron-700">
                <span>{activeAlbum.eventName}</span>
                <span>•</span>
                <span>{activeAlbum.date}</span>
              </div>
              <h3 className="text-base sm:text-lg font-extrabold text-navy-900">
                {activeAlbum.title}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setSelectedAlbumId(null);
              setViewMode('albums');
            }}
            className="text-xs font-bold text-navy-900 hover:text-saffron-600 underline self-start sm:self-center"
          >
            सर्व अल्बम्स पहा
          </button>
        </div>
      )}

      {/* ALBUMS GRID VIEW */}
      {viewMode === 'albums' && !selectedAlbumId ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {albums.map((album) => {
            const count = images.filter((img) =>
              img.albumId ? img.albumId === album.id : img.category === album.category
            ).length;

            return (
              <button
                key={album.id}
                type="button"
                onClick={() => {
                  setSelectedAlbumId(album.id);
                  setViewMode('photos');
                }}
                className="bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-card hover:shadow-card-hover hover:border-saffron-300 transition-all text-left group flex flex-col"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-navy-900">
                  <img
                    src={album.coverImageUrl}
                    alt={album.title}
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950/85 via-navy-950/20 to-transparent" />
                  <div className="absolute top-3 right-3 bg-navy-900/85 backdrop-blur-xs text-white text-xs font-bold px-2.5 py-1 rounded-full inline-flex items-center gap-1 border border-white/15">
                    <Layers className="w-3.5 h-3.5 text-gold-300" />
                    <span>{count} फोटो</span>
                  </div>
                  <div className="absolute bottom-3 left-4 right-4 text-white">
                    <span className="text-[11px] font-bold text-gold-300 inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {album.date}
                    </span>
                    <h3 className="font-bold text-base leading-snug line-clamp-1 mt-0.5">
                      {album.title}
                    </h3>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                  <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed">
                    {album.description}
                  </p>
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-saffron-600">
                    <span>अल्बम उघडा</span>
                    <span>→</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        /* PHOTOS GRID VIEW */
        <div className="space-y-6">
          {/* Search & Category Controls */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {!selectedAlbumId && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                {GALLERY_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
                      selectedCategory === cat.id
                        ? 'bg-saffron-600 text-white shadow-saffron'
                        : 'bg-white text-slate-700 hover:bg-saffron-50 border border-slate-200'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            )}

            <div className="relative w-full lg:w-72 shrink-0">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="फोटो किंवा कार्यक्रम शोधा..."
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-saffron-500"
              />
            </div>
          </div>

          {/* Grid */}
          {filteredImages.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 max-w-md mx-auto">
              <ImageIcon className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="font-bold text-navy-900 text-base">कोणतेही फोटो सापडले नाहीत</h3>
              <p className="text-slate-500 text-xs sm:text-sm mt-1">
                कृपया दुसरा विभाग निवडा किंवा शोध शब्द बदला.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setSearchQuery('');
                  setSelectedAlbumId(null);
                }}
                className="mt-4 bg-saffron-600 text-white text-xs font-bold px-4 py-2 rounded-xl"
              >
                सर्व फोटो पुन्हा पहा
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {filteredImages.map((img) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => onOpenLightbox(img)}
                  className="bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-card hover:shadow-card-hover hover:border-saffron-300 transition-all group flex flex-col text-left"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-navy-950">
                    <img
                      src={img.imageUrl}
                      alt={img.title}
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-navy-950/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="bg-saffron-600 text-white text-xs font-bold px-3.5 py-1.5 rounded-full shadow-lg inline-flex items-center gap-1.5">
                        <ZoomIn className="w-3.5 h-3.5" />
                        <span>मोठा फोटो पहा</span>
                      </span>
                    </div>
                    <span className="absolute top-2.5 right-2.5 bg-navy-900/80 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded">
                      {img.year}
                    </span>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                    <div>
                      <div className="inline-flex items-center gap-1 text-[11px] font-bold text-saffron-600 mb-1">
                        <Tag className="w-3 h-3" />
                        <span>{img.categoryLabel}</span>
                      </div>
                      <h3 className="font-bold text-sm text-navy-900 line-clamp-2 leading-snug group-hover:text-saffron-600 transition-colors">
                        {img.title}
                      </h3>
                    </div>
                    {img.description && (
                      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                        {img.description}
                      </p>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
