import React, { useState } from 'react';
import { Calendar, Clock, MapPin, CheckCircle2, HeartHandshake, PhoneCall } from 'lucide-react';
import { EventScheduleItem, PageRoute } from '../types';
import { SectionHeader } from '../components/SectionHeader';

interface EventsPageProps {
  eventsSchedule: EventScheduleItem[];
  onNavigate: (page: PageRoute) => void;
}

export const EventsPage: React.FC<EventsPageProps> = ({ eventsSchedule, onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'all' | 'upcoming' | 'previous'>('all');

  const upcomingEvents = eventsSchedule.filter((e) => e.status === 'upcoming');
  const previousEvents = eventsSchedule.filter((e) => e.status === 'previous');

  const showUpcoming = activeTab === 'all' || activeTab === 'upcoming';
  const showPrevious = activeTab === 'all' || activeTab === 'previous';

  const renderEventCard = (item: EventScheduleItem) => {
    const isUpcoming = item.status === 'upcoming';

    return (
      <article
        key={item.id}
        className="bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-card hover:shadow-card-hover transition-all grid grid-cols-1 lg:grid-cols-12"
      >
        <div className="lg:col-span-4 relative aspect-[16/10] lg:aspect-auto bg-navy-950 overflow-hidden">
          <img
            src={item.imageUrl}
            alt={item.title}
            className="w-full h-full object-cover object-top"
            loading="lazy"
          />
          <span
            className={`absolute top-4 left-4 text-xs font-bold px-3 py-1 rounded-full shadow-md ${
              isUpcoming
                ? 'bg-saffron-600 text-white'
                : 'bg-navy-900/90 text-gold-300 border border-gold-400/30'
            }`}
          >
            {item.badgeText}
          </span>
        </div>

        <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="bg-ivory-100 text-navy-900 border border-slate-200 font-bold px-3 py-1 rounded-full">
                {item.category}
              </span>
              <span className="text-slate-500 font-semibold inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-saffron-500" />
                {item.date}
              </span>
              {item.time && (
                <span className="text-slate-500 inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-saffron-500" />
                  {item.time}
                </span>
              )}
            </div>

            <h3 className="text-xl sm:text-2xl font-extrabold text-navy-900 leading-snug">
              {item.title}
            </h3>

            <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>

            <div className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 bg-ivory-50 px-3.5 py-2.5 rounded-xl border border-slate-200/80">
              <MapPin className="w-4 h-4 text-saffron-600 shrink-0 mt-0.5" />
              <span className="font-medium">{item.venue}</span>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {item.highlights.map((hl, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 text-xs bg-slate-50 border border-slate-200 text-slate-700 px-3 py-1 rounded-lg"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{hl}</span>
                </span>
              ))}
            </div>
          </div>

          {isUpcoming && (
            <div className="pt-4 border-t border-slate-100 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('join')}
                className="bg-saffron-600 hover:bg-saffron-700 text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl shadow-saffron inline-flex items-center gap-2 transition-colors"
              >
                <HeartHandshake className="w-4 h-4" />
                <span>स्वयंसेवक म्हणून जोडा</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="bg-white hover:bg-slate-50 text-navy-900 border border-slate-200 font-semibold text-xs sm:text-sm px-5 py-2.5 rounded-xl inline-flex items-center gap-2 transition-colors"
              >
                <PhoneCall className="w-4 h-4 text-saffron-600" />
                <span>संपर्क साधा</span>
              </button>
            </div>
          )}
        </div>
      </article>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-12">
      <SectionHeader
        badge="कार्यक्रम व नियोजन"
        badgeIcon={Calendar}
        title="आगामी आणि मागील कार्यक्रम"
        subtitle="संघटना आयोजित नजीकच्या काळातील भव्य उत्सव, सेवा शिबिरे आणि यशस्वीरीत्या पार पडलेले उपक्रम"
      />

      {/* Filter Tabs */}
      <div className="flex items-center justify-center gap-2 flex-wrap">
        <button
          type="button"
          onClick={() => setActiveTab('all')}
          className={`px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'all'
              ? 'bg-navy-900 text-white shadow-sm'
              : 'bg-white text-slate-700 hover:bg-saffron-50 border border-slate-200'
          }`}
        >
          सर्व कार्यक्रम ({eventsSchedule.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('upcoming')}
          className={`px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'upcoming'
              ? 'bg-saffron-600 text-white shadow-saffron'
              : 'bg-white text-slate-700 hover:bg-saffron-50 border border-slate-200'
          }`}
        >
          आगामी कार्यक्रम ({upcomingEvents.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('previous')}
          className={`px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'previous'
              ? 'bg-navy-900 text-white shadow-sm'
              : 'bg-white text-slate-700 hover:bg-saffron-50 border border-slate-200'
          }`}
        >
          मागील यशस्वी सोहळे ({previousEvents.length})
        </button>
      </div>

      {showUpcoming && (
        <section className="space-y-6">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-saffron-600" />
            <h2 className="text-xl sm:text-2xl font-extrabold text-navy-900">
              आगामी नियोजित कार्यक्रम
            </h2>
          </div>
          <div className="space-y-6">{upcomingEvents.map(renderEventCard)}</div>
        </section>
      )}

      {showPrevious && (
        <section className="space-y-6">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-navy-900" />
            <h2 className="text-xl sm:text-2xl font-extrabold text-navy-900">
              मागील यशस्वी कार्यक्रम व सोहळे
            </h2>
          </div>
          <div className="space-y-6">{previousEvents.map(renderEventCard)}</div>
        </section>
      )}
    </div>
  );
};
