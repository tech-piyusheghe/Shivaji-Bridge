import React from 'react';
import {
  Shield,
  Target,
  Eye,
  Heart,
  Award,
  Users,
  Sparkles,
  CheckCircle2,
  Milestone,
  HeartHandshake,
} from 'lucide-react';
import { OrganizationSettings, PageRoute } from '../types';
import { JOURNEY_MILESTONES } from '../data/organizationData';
import { SectionHeader } from '../components/SectionHeader';

interface AboutPageProps {
  settings: OrganizationSettings;
  onNavigate: (page: PageRoute) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ settings, onNavigate }) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-16">
      {/* Header */}
      <SectionHeader
        badge="संस्था परिचय व इतिहास"
        badgeIcon={Shield}
        title={settings.about.title}
        subtitle={settings.about.subtitle}
      />

      {/* Introduction & Crest */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-card p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <div className="lg:col-span-7 space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-saffron-600">
            स्थापना व पार्श्वभूमी (२००७)
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900 leading-snug">
            {settings.about.historyHeading}
          </h2>
          <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
            {settings.about.historyParagraph1}
          </p>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            {settings.about.historyParagraph2}
          </p>

          <div className="pt-2 flex flex-wrap gap-2.5">
            {settings.about.pillars.map((pillar, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1.5 bg-saffron-50 text-saffron-800 border border-saffron-200 px-3.5 py-1.5 rounded-full text-xs font-bold"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-saffron-600" />
                <span>{pillar}</span>
              </span>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 flex justify-center">
          <div className="relative bg-navy-900 rounded-3xl p-8 text-center border border-gold-400/30 shadow-navy w-full max-w-sm">
            <img
              src="/images/logo.jpg"
              alt="श्री छत्रपती शिवाजी ब्रिगेड लोगो"
              className="w-44 h-44 mx-auto rounded-full border-4 border-gold-400 shadow-2xl object-cover"
            />
            <div className="mt-5 text-gold-300 font-bold text-sm">
              ॥ स्वराज्याच्या प्रेरणेतून समाजसेवा ॥
            </div>
            <div className="mt-1 text-xs text-slate-300">{settings.officeAddress}</div>
          </div>
        </div>
      </div>

      {/* Vision, Mission, Core Values */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-7 rounded-2xl border border-slate-200/80 shadow-card">
          <div className="w-12 h-12 rounded-xl bg-saffron-100 text-saffron-600 flex items-center justify-center mb-4">
            <Eye className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-extrabold text-navy-900 mb-2">दृष्टीकोन (Vision)</h3>
          <p className="text-slate-600 text-sm leading-relaxed">{settings.about.vision}</p>
        </div>

        <div className="bg-white p-7 rounded-2xl border border-slate-200/80 shadow-card">
          <div className="w-12 h-12 rounded-xl bg-navy-100 text-navy-900 flex items-center justify-center mb-4">
            <Target className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-extrabold text-navy-900 mb-2">ध्येय (Mission)</h3>
          <p className="text-slate-600 text-sm leading-relaxed">{settings.about.mission}</p>
        </div>

        <div className="bg-white p-7 rounded-2xl border border-slate-200/80 shadow-card">
          <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-4">
            <Heart className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-extrabold text-navy-900 mb-2">मूल्ये (Core Values)</h3>
          <p className="text-slate-600 text-sm leading-relaxed">{settings.about.values}</p>
        </div>
      </div>

      {/* Highlights Strip */}
      <div className="bg-navy-900 text-white rounded-3xl p-8 sm:p-10 shadow-navy">
        <h3 className="text-xl sm:text-2xl font-extrabold text-gold-300 text-center mb-8">
          संस्थेची प्रमुख वैशिष्ट्ये आणि कार्यप्रणाली
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-navy-800/80 border border-navy-700 p-5 rounded-2xl text-center">
            <Award className="w-8 h-8 text-saffron-400 mx-auto mb-3" />
            <h4 className="font-bold text-sm sm:text-base">
              {settings.stats.garbaYears} अविरत सेवा
            </h4>
            <p className="text-xs text-slate-300 mt-1">२००७ पासून सातत्याने नागपुरात कार्यरत</p>
          </div>
          <div className="bg-navy-800/80 border border-navy-700 p-5 rounded-2xl text-center">
            <Users className="w-8 h-8 text-gold-300 mx-auto mb-3" />
            <h4 className="font-bold text-sm sm:text-base">
              {settings.stats.totalVolunteers} निष्ठावंत शिलेदार
            </h4>
            <p className="text-xs text-slate-300 mt-1">प्रत्येक उपक्रमात सक्रिय स्वयंसेवक योगदान</p>
          </div>
          <div className="bg-navy-800/80 border border-navy-700 p-5 rounded-2xl text-center">
            <Sparkles className="w-8 h-8 text-saffron-400 mx-auto mb-3" />
            <h4 className="font-bold text-sm sm:text-base">कौटुंबिक व सुरक्षित वातावरण</h4>
            <p className="text-xs text-slate-300 mt-1">महिला व बालकांसाठी १००% सुरक्षित आयोजन</p>
          </div>
          <div className="bg-navy-800/80 border border-navy-700 p-5 rounded-2xl text-center">
            <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-3" />
            <h4 className="font-bold text-sm sm:text-base">पारदर्शक कार्यप्रणाली</h4>
            <p className="text-xs text-slate-300 mt-1">नागरिकांच्या विश्वासावर आधारलेली संस्था</p>
          </div>
        </div>
      </div>

      {/* Organization History Timeline (2007 - 2024+) */}
      <div className="space-y-10">
        <SectionHeader
          badge="गौरवशाली प्रवास"
          badgeIcon={Milestone}
          title="१७ वर्षांची सेवागाथा (२००७ – २०२४+)"
          subtitle="छोट्याशा संकल्पापासून नागपूरच्या अग्रगण्य समाजसेवी संघटनेपर्यंतचा प्रेरणादायी प्रवास"
        />

        <div className="max-w-4xl mx-auto relative">
          <div
            className="hidden md:block absolute left-1/2 -translate-x-1/2 top-4 bottom-4 w-0.5 bg-slate-200"
            aria-hidden="true"
          />

          <div className="space-y-6">
            {JOURNEY_MILESTONES.map((item, index) => {
              const isRight = index % 2 === 1;
              return (
                <div
                  key={item.year}
                  className={`flex flex-col md:flex-row items-center gap-6 ${
                    isRight ? 'md:flex-row-reverse' : ''
                  }`}
                >
                  <div className="w-full md:w-1/2">
                    <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-card hover:border-saffron-300 transition-colors">
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-lg font-extrabold text-saffron-600">{item.year}</span>
                        <span className="bg-navy-900 text-gold-300 text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                          {item.badge}
                        </span>
                      </div>
                      <h4 className="font-bold text-base text-navy-900">{item.title}</h4>
                      <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>

                  <div className="hidden md:flex z-10 w-8 h-8 rounded-full bg-saffron-600 border-4 border-ivory-50 shadow-sm items-center justify-center shrink-0">
                    <span className="w-2 h-2 rounded-full bg-white" />
                  </div>

                  <div className="hidden md:block md:w-1/2" />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="text-center pt-2">
        <button
          type="button"
          onClick={() => onNavigate('join')}
          className="inline-flex items-center gap-2 bg-saffron-600 hover:bg-saffron-700 text-white font-bold px-7 py-3.5 rounded-xl shadow-saffron text-sm transition-all"
        >
          <HeartHandshake className="w-4 h-4" />
          <span>या सेवाकार्यात आमचे सोबती व्हा</span>
        </button>
      </div>
    </div>
  );
};
