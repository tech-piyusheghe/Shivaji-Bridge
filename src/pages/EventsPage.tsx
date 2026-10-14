import React, { useState } from 'react';
import { Sparkles, Calendar, MapPin, Award, CheckCircle, ArrowRight } from 'lucide-react';
import { EventItem } from '../types';
import { EventDetailModal } from '../components/EventDetailModal';

interface EventsPageProps {
  events: EventItem[];
  onNavigate: (page: string) => void;
}

export const EventsPage: React.FC<EventsPageProps> = ({ events, onNavigate }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeModalEvent, setActiveModalEvent] = useState<EventItem | null>(null);

  const categories = [
    { id: 'all', label: 'सर्व उत्सव' },
    { id: 'garba', label: 'भव्य गरबा महोत्सव' },
    { id: 'dahi-handi', label: 'भव्य दहीहंडी' },
    { id: 'community', label: 'सामूहिक सोहळे' },
  ];

  const filteredEvents = selectedCategory === 'all'
    ? events.filter(e => e.category === 'garba' || e.category === 'dahi-handi' || e.category === 'community')
    : events.filter(e => e.category === selectedCategory);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:py-12 space-y-10">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center space-x-1.5 text-saffron-600 font-bold text-xs bg-amber-100/70 px-3 py-1 rounded-full mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          <span>सांस्कृतिक परंपरा व उत्सव</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-maroon-900 font-devanagari">
          उत्सव आणि भव्य कार्यक्रम
        </h1>
        <p className="text-stone-600 text-xs sm:text-sm mt-2">
          नागपूर शहराचा अभिमान असलेले भव्य गरबा, दहीहंडी व शिवजयंती सोहळे
        </p>
      </div>

      {/* Category Pills */}
      <div className="flex items-center justify-center flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              selectedCategory === cat.id
                ? 'bg-saffron-600 text-white shadow-saffron'
                : 'bg-white text-stone-700 hover:bg-amber-50 border border-amber-200/80'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Featured Big Card 1: 17 Years of Garba Mahotsav */}
      <div className="bg-white rounded-3xl overflow-hidden border border-amber-200/90 shadow-md">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-6 relative min-h-[260px] sm:min-h-[340px] bg-stone-900">
            <img
              src="/images/garba.jpg"
              alt="Garba Mahotsav Nagpur"
              className="w-full h-full object-cover"
            />
            <div className="absolute top-4 left-4 bg-gradient-to-r from-saffron-600 to-amber-500 text-white font-extrabold text-xs px-3.5 py-1.5 rounded-full shadow-lg flex items-center space-x-1.5">
              <Award className="w-4 h-4" />
              <span>१७ वर्षांची अविरत परंपरा</span>
            </div>
          </div>

          <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between">
            <div className="space-y-3">
              <span className="text-xs font-bold text-saffron-600 uppercase tracking-wide">
                नागपूरचा मानाचा गरबा
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-maroon-900 leading-snug">
                भव्य गरबा महोत्सव — १७ वर्षांची अखंड परंपरा
              </h2>
              <p className="text-stone-600 text-xs sm:text-sm leading-relaxed">
                शारदीय नवरात्रोत्सवाच्या निमित्ताने श्री छत्रपती शिवाजी ब्रिगेड तर्फे आयोजित केला जाणारा गरबा महोत्सव हा नागपूरच्या सांस्कृतिक ओळखीचा अविभाज्य भाग झाला आहे. पारंपारिक पोषाख, भक्तिभाव, सुश्राव्य संगीत आणि महिला व कुटुंबांसाठी पूर्णतः सुरक्षित व शिस्तबद्ध वातावरण ही या महोत्सवाची वैशिष्ट्ये आहेत.
              </p>

              <div className="grid grid-cols-2 gap-2 pt-2 text-xs text-stone-700">
                <div className="flex items-center space-x-1.5">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span>मोफत प्रवेश व पासेस</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span>सीसीटीव्ही व सुरक्षा रक्षक</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span>उत्कृष्ट नर्तकांना रोख पारितोषिके</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span>भव्य लाईव्ह संगीत व ऑर्केस्ट्रा</span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-amber-100 flex items-center justify-between">
              <div className="text-xs text-stone-500 flex items-center">
                <MapPin className="w-4 h-4 text-saffron-500 mr-1" />
                <span>रेशीमबाग मैदान, नागपूर</span>
              </div>
              <button
                onClick={() => {
                  const garba = events.find((e) => e.category === 'garba');
                  if (garba) setActiveModalEvent(garba);
                }}
                className="bg-saffron-600 hover:bg-saffron-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition-colors"
              >
                अधिक तपशील वाचा
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Featured Big Card 2: 3 Years of Dahi Handi */}
      <div className="bg-white rounded-3xl overflow-hidden border border-amber-200/90 shadow-md">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between order-2 lg:order-1">
            <div className="space-y-3">
              <span className="text-xs font-bold text-saffron-600 uppercase tracking-wide">
                थरारक गोकुळाष्टमी
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-maroon-900 leading-snug">
                भव्य दहीहंडी उत्सव — ३ वर्षांची परंपरा
              </h2>
              <p className="text-stone-600 text-xs sm:text-sm leading-relaxed">
                श्री छत्रपती शिवाजी ब्रिगेड आयोजित दहीहंडी उत्सव हा नागपूर आणि विदर्भातील गोविंदा पथकांचा सर्वात आवडता उत्सव ठरला आहे. आधुनिक सुरक्षा साधने, तज्ज्ञ वैद्यकीय पथक आणि ५ लाखांहून अधिक रुपयांची रोख बक्षिसे यामुळे शेकडो पथके मानवी मनोरे रचून थरारक सलामी देतात.
              </p>

              <div className="grid grid-cols-2 gap-2 pt-2 text-xs text-stone-700">
                <div className="flex items-center space-x-1.5">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span>भव्य रोख बक्षिसे व चषक</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span>सुरक्षा जाळी व सेफ्टी बेल्ट्स</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span>तातडीची रुग्णवाहिका सुविधा</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span>गोविंदा पथकांचा विमा संरक्षण</span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-amber-100 flex items-center justify-between">
              <div className="text-xs text-stone-500 flex items-center">
                <MapPin className="w-4 h-4 text-saffron-500 mr-1" />
                <span>महाल चौक, नागपूर</span>
              </div>
              <button
                onClick={() => {
                  const dahi = events.find((e) => e.category === 'dahi-handi');
                  if (dahi) setActiveModalEvent(dahi);
                }}
                className="bg-saffron-600 hover:bg-saffron-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition-colors"
              >
                अधिक तपशील वाचा
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 relative min-h-[260px] sm:min-h-[340px] bg-stone-900 order-1 lg:order-2">
            <img
              src="/images/dahi_handi.jpg"
              alt="Dahi Handi Utsav Nagpur"
              className="w-full h-full object-cover"
            />
            <div className="absolute top-4 right-4 bg-gradient-to-r from-amber-500 to-saffron-600 text-white font-extrabold text-xs px-3.5 py-1.5 rounded-full shadow-lg flex items-center space-x-1.5">
              <Award className="w-4 h-4" />
              <span>३ वर्षांची परंपरा</span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid of Other Event Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredEvents.map((evt) => (
          <div
            key={evt.id}
            className="bg-white rounded-2xl overflow-hidden border border-amber-200/80 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
          >
            <div>
              <div className="h-48 w-full bg-stone-100 overflow-hidden relative">
                <img
                  src={evt.image_url}
                  alt={evt.title}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute bottom-2 left-2 bg-black/60 text-white text-[11px] font-bold px-2 py-0.5 rounded">
                  {evt.year}
                </div>
              </div>
              <div className="p-5">
                <h3 className="font-bold text-base text-stone-900 leading-snug">{evt.title}</h3>
                <p className="text-stone-600 text-xs mt-2 line-clamp-3 leading-relaxed">
                  {evt.short_desc}
                </p>
              </div>
            </div>

            <div className="p-5 pt-0">
              <button
                onClick={() => setActiveModalEvent(evt)}
                className="w-full bg-amber-50 hover:bg-amber-100 text-saffron-700 font-bold text-xs py-2 rounded-xl transition-colors flex items-center justify-center space-x-1"
              >
                <span>अधिक माहिती वाचा</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      <EventDetailModal
        event={activeModalEvent}
        onClose={() => setActiveModalEvent(null)}
        onJoinClick={() => {
          setActiveModalEvent(null);
          onNavigate('join');
        }}
      />
    </div>
  );
};
