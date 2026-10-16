import React, { useState, useMemo } from 'react';
import { Search, Filter, Image as ImageIcon, PlusCircle, Calendar, Tag } from 'lucide-react';
import { GalleryImage } from '../types';

interface GalleryPageProps {
  images: GalleryImage[];
  onOpenLightbox: (image: GalleryImage) => void;
  onNavigate: (page: string) => void;
}

export const GalleryPage: React.FC<GalleryPageProps> = ({
  images,
  onOpenLightbox,
  onNavigate,
}) => {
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

  // Filtered list
  const filteredImages = useMemo(() => {
    return images.filter((img) => {
      const matchCategory = selectedCategory === 'all' || img.category === selectedCategory;
      const matchYear = selectedYear === 'all' || img.year === selectedYear;
      const matchSearch =
        searchQuery.trim() === '' ||
        img.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (img.description && img.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
        img.category_label.toLowerCase().includes(searchQuery.toLowerCase());

      return matchCategory && matchYear && matchSearch;
    });
  }, [images, selectedCategory, selectedYear, searchQuery]);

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
            फोटो गॅलरी
          </h1>
          <p className="text-stone-600 text-xs sm:text-sm mt-1">
            १७ वर्षांच्या प्रवासातील अविस्मरणीय क्षण, सण-उत्सव आणि समाजसेवेचे क्षणचित्रे
          </p>
        </div>

        {/* Quick Admin Add Photos CTA */}
        <button
          onClick={() => onNavigate('admin-dashboard')}
          className="bg-amber-100 hover:bg-amber-200 text-maroon-900 text-xs font-bold px-4 py-2.5 rounded-xl border border-amber-300 flex items-center space-x-2 transition-colors self-start md:self-auto"
        >
          <PlusCircle className="w-4 h-4 text-saffron-600" />
          <span>फोटो अपलोड करा (प्रशासक)</span>
        </button>
      </div>

      {/* Search and Year Bar */}
      <div className="bg-white p-4 rounded-2xl border border-amber-200/80 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            placeholder="फोटो किंवा प्रसंग शोधा..."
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

      {/* Category Pills Filter */}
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
  );
};
