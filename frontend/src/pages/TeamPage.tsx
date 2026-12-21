import React, { useState } from 'react';
import { Users, Phone, ShieldCheck, HeartHandshake, User } from 'lucide-react';
import { PageRoute, TeamMember } from '../types';
import { SectionHeader } from '../components/SectionHeader';

interface TeamPageProps {
  teamMembers: TeamMember[];
  onNavigate: (page: PageRoute) => void;
}

export const TeamPage: React.FC<TeamPageProps> = ({ teamMembers, onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'all' | 'core' | 'director'>('all');

  const filteredMembers =
    activeTab === 'all'
      ? teamMembers
      : teamMembers.filter((m) => m.roleCategory === activeTab);

  const coreCount = teamMembers.filter((m) => m.roleCategory === 'core').length;
  const directorCount = teamMembers.filter((m) => m.roleCategory === 'director').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-12">
      <SectionHeader
        badge="संघटना नेतृत्व व कार्यकारणी"
        badgeIcon={Users}
        title="आमची टीम — शिव ब्रिगेडचे शिलेदार"
        subtitle="मुख्यालय: पारडी, नागपूर • छत्रपती शिवाजी महाराजांच्या विचारांवर निष्ठा ठेवून कार्यरत मुख्य कार्यकारणी व संचालक मंडळ"
      />

      {/* Category Filter Tabs */}
      <div className="flex items-center justify-center gap-2 flex-wrap">
        <button
          type="button"
          onClick={() => setActiveTab('all')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'all'
              ? 'bg-navy-900 text-white shadow-sm'
              : 'bg-white text-slate-700 hover:bg-saffron-50 border border-slate-200'
          }`}
        >
          सर्व पदाधिकारी ({teamMembers.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('core')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'core'
              ? 'bg-saffron-600 text-white shadow-saffron'
              : 'bg-white text-slate-700 hover:bg-saffron-50 border border-slate-200'
          }`}
        >
          मुख्य कार्यकारणी ({coreCount})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('director')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'director'
              ? 'bg-navy-900 text-white shadow-sm'
              : 'bg-white text-slate-700 hover:bg-saffron-50 border border-slate-200'
          }`}
        >
          संचालक मंडळ ({directorCount})
        </button>
      </div>

      {/* Team Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filteredMembers.map((member) => {
          const isCore = member.roleCategory === 'core';
          return (
            <article
              key={member.id}
              className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-card hover:shadow-card-hover hover:border-saffron-300 transition-all text-center flex flex-col justify-between group"
            >
              <div>
                {/* Profile Image or Dignified Placeholder */}
                <div className="relative w-24 h-24 mx-auto mb-4">
                  {member.photoUrl ? (
                    <img
                      src={member.photoUrl}
                      alt={member.name}
                      className="w-full h-full rounded-full object-cover border-2 border-gold-400 shadow-sm group-hover:scale-105 transition-transform"
                    />
                  ) : (
                    <div
                      className={`w-full h-full rounded-full flex items-center justify-center border-2 shadow-sm group-hover:scale-105 transition-transform ${
                        isCore
                          ? 'bg-navy-900 text-gold-300 border-gold-400'
                          : 'bg-ivory-100 text-navy-800 border-saffron-300'
                      }`}
                    >
                      <User className="w-10 h-10" />
                    </div>
                  )}

                  <span
                    className={`absolute -bottom-1 right-0 w-7 h-7 rounded-full border-2 border-white flex items-center justify-center shadow-xs ${
                      isCore ? 'bg-saffron-600 text-white' : 'bg-navy-800 text-gold-300'
                    }`}
                    title={isCore ? 'मुख्य कार्यकारणी' : 'संचालक मंडळ'}
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                  </span>
                </div>

                <h3 className="font-extrabold text-base text-navy-900 leading-snug">
                  {member.name}
                </h3>
                <p className="inline-block mt-1.5 text-xs font-bold text-saffron-700 bg-saffron-50 border border-saffron-200/70 px-3 py-0.5 rounded-full">
                  {member.designation}
                </p>
                <p className="mt-2.5 text-xs text-slate-500">श्री छत्रपती शिवाजी ब्रिगेड, नागपूर</p>
              </div>

              {member.phone && (
                <div className="mt-4 pt-3 border-t border-slate-100">
                  <a
                    href={`tel:${member.phone}`}
                    className="inline-flex items-center gap-1.5 text-xs text-slate-700 hover:text-saffron-600 font-semibold bg-slate-50 hover:bg-saffron-50 px-3 py-1.5 rounded-lg transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-saffron-500" />
                    <span>{member.phone}</span>
                  </a>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* Join Banner */}
      <div className="bg-navy-900 text-white rounded-3xl p-8 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6 shadow-navy">
        <div className="space-y-2 text-center md:text-left">
          <div className="inline-flex items-center gap-2 text-gold-300 text-xs font-bold">
            <ShieldCheck className="w-4 h-4" />
            <span>कार्यकारणी सहभाग</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold">
            समाजसेवेच्या कार्यात आमच्यासोबत काम करू इच्छिता?
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
            नागपूर शहर व परिसरातील सामाजिक उपक्रम आणि युवा संघटनासाठी स्वयंसेवक म्हणून आजच जोडले जा.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('join')}
          className="bg-saffron-600 hover:bg-saffron-500 text-white font-bold text-sm px-6 py-3 rounded-xl shadow-saffron whitespace-nowrap inline-flex items-center gap-2 transition-colors"
        >
          <HeartHandshake className="w-4 h-4" />
          <span>स्वयंसेवक म्हणून जोडा</span>
        </button>
      </div>
    </div>
  );
};
