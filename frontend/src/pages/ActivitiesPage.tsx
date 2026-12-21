import React, { useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  MapPin,
  Calendar,
  HeartHandshake,
} from 'lucide-react';
import { ActivityCategory, ActivityItem, PageRoute } from '../types';
import { ActivityCard } from '../components/ActivityCard';
import { EventDetailModal } from '../components/EventDetailModal';
import { SectionHeader } from '../components/SectionHeader';

interface ActivitiesPageProps {
  activities: ActivityItem[];
  onNavigate: (page: PageRoute) => void;
}

const FILTER_TABS: { id: 'all' | ActivityCategory; label: string }[] = [
  { id: 'all', label: 'सर्व उपक्रम' },
  { id: 'blood-donation', label: 'रक्तदान शिबिर' },
  { id: 'tree-plantation', label: 'वृक्षारोपण' },
  { id: 'dahi-handi', label: 'दहीहंडी उत्सव' },
  { id: 'garba', label: 'रास गरबा महोत्सव' },
  { id: 'community', label: 'सामूहिक सोहळे' },
  { id: 'vip', label: 'जनकल्याण व मान्यवर' },
];

export const ActivitiesPage: React.FC<ActivitiesPageProps> = ({ activities, onNavigate }) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | ActivityCategory>('all');
  const [selectedActivity, setSelectedActivity] = useState<ActivityItem | null>(null);

  const filteredActivities =
    selectedCategory === 'all'
      ? activities
      : activities.filter((item) => item.category === selectedCategory);

  const raktdanActivity = activities.find((a) => a.category === 'blood-donation');
  const samuhikActivity = activities.find((a) => a.category === 'community');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-14">
      <SectionHeader
        badge="आमचे उपक्रम"
        badgeIcon={Sparkles}
        title="समाजसेवा, संस्कृती आणि जनकल्याण उपक्रम"
        subtitle="रक्तदान शिबिर, वृक्षारोपण, दहीहंडी उत्सव, रास गरबा महोत्सव, सामूहिक विवाह सोहळे व इतर समाजोपयोगी उपक्रमांची माहिती"
      />

      {/* Filter Pills */}
      <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-2 no-scrollbar">
        {FILTER_TABS.map((tab) => {
          const isActive = selectedCategory === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSelectedCategory(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-navy-900 text-white shadow-sm'
                  : 'bg-white text-slate-700 hover:bg-saffron-50 hover:text-saffron-700 border border-slate-200'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Activity Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
        {filteredActivities.map((act) => (
          <ActivityCard
            key={act.id}
            activity={act}
            onReadMore={(item) => setSelectedActivity(item)}
          />
        ))}
      </div>

      {/* Spotlight Feature 1: Blood Donation & Community Showcase */}
      {raktdanActivity && (
        <div className="bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-card grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-6 relative bg-navy-950 aspect-[16/10] lg:aspect-auto">
            <img
              src={raktdanActivity.imageUrl}
              alt={raktdanActivity.title}
              className="w-full h-full object-cover object-top"
              loading="lazy"
            />
            <div className="absolute bottom-4 left-4 bg-saffron-600 text-white text-xs font-bold px-3.5 py-1.5 rounded-full shadow-md">
              ५००+ रक्त बाटल्या संकलन
            </div>
          </div>

          <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-saffron-600">
                विशेष आरोग्य उपक्रम
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold text-navy-900">
                महारक्तदान शिबिर — जीवनदानाचा महायज्ञ
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">{raktdanActivity.fullDesc}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 text-xs sm:text-sm text-slate-700">
                {(raktdanActivity.highlights || []).map((hl, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{hl}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Calendar className="w-4 h-4 text-saffron-500" />
                <span>{raktdanActivity.dateText}</span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedActivity(raktdanActivity)}
                className="bg-navy-900 hover:bg-saffron-600 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-colors"
              >
                शिबिराचे सर्व फोटो पहा
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Spotlight Feature 2: Samuhik Vivah Sohala */}
      {samuhikActivity && (
        <div className="bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-card grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between space-y-5 order-2 lg:order-1">
            <div className="space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-saffron-600">
                सामूहिक विवाह व समाजकार्य
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold text-navy-900">
                पारडीत १९ जोडप्यांचा ऐतिहासिक सामूहिक विवाह सोहळा
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">{samuhikActivity.fullDesc}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 text-xs sm:text-sm text-slate-700">
                {(samuhikActivity.highlights || []).map((hl, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{hl}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <MapPin className="w-4 h-4 text-saffron-500" />
                <span>{samuhikActivity.location}</span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedActivity(samuhikActivity)}
                className="bg-navy-900 hover:bg-saffron-600 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-colors"
              >
                सोहळ्याचे फोटो व तपशील पहा
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 relative bg-navy-950 aspect-[16/10] lg:aspect-auto order-1 lg:order-2">
            <img
              src={samuhikActivity.imageUrl}
              alt={samuhikActivity.title}
              className="w-full h-full object-cover object-top"
              loading="lazy"
            />
            <div className="absolute bottom-4 right-4 bg-navy-900/90 text-gold-300 border border-gold-400/30 text-xs font-bold px-3.5 py-1.5 rounded-full shadow-md">
              १९ जोडप्यांचा सामूहिक विवाह
            </div>
          </div>
        </div>
      )}

      {/* Volunteer CTA */}
      <div className="bg-ivory-100 border border-slate-200 rounded-3xl p-8 text-center space-y-4">
        <h3 className="text-xl sm:text-2xl font-extrabold text-navy-900">
          या उपक्रमांमध्ये स्वयंसेवक म्हणून योगदान देऊ इच्छिता?
        </h3>
        <p className="text-sm text-slate-600 max-w-xl mx-auto">
          रक्तदान मोहीम, वृक्षारोपण किंवा सांस्कृतिक उत्सवांच्या नियोजनात सहभागी होण्यासाठी आजच नोंदणी करा.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('join')}
          className="inline-flex items-center gap-2 bg-saffron-600 hover:bg-saffron-700 text-white font-bold text-sm px-6 py-3 rounded-xl shadow-saffron transition-colors"
        >
          <HeartHandshake className="w-4 h-4" />
          <span>स्वयंसेवक नोंदणी करा</span>
        </button>
      </div>

      <EventDetailModal
        activity={selectedActivity}
        onClose={() => setSelectedActivity(null)}
        onJoinClick={() => {
          setSelectedActivity(null);
          onNavigate('join');
        }}
      />
    </div>
  );
};
