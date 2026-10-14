import React, { useState } from 'react';
import { Users, Phone, ShieldCheck, HeartHandshake } from 'lucide-react';
import { CommitteeMember } from '../types';

interface TeamPageProps {
  committee: CommitteeMember[];
  onNavigate: (page: string) => void;
}

export const TeamPage: React.FC<TeamPageProps> = ({ committee, onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'all' | 'core' | 'director'>('all');

  const filteredMembers = activeTab === 'all'
    ? committee
    : committee.filter((m) => m.role_category === activeTab);

  const coreCount = committee.filter((m) => m.role_category === 'core').length;
  const directorCount = committee.filter((m) => m.role_category === 'director').length;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:py-12 space-y-10">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center space-x-1.5 text-saffron-600 font-bold text-xs bg-amber-100/70 px-3 py-1 rounded-full mb-2">
          <Users className="w-3.5 h-3.5" />
          <span>संघटना नेतृत्व व कार्यकारणी</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-maroon-900 font-devanagari">
          आमची टीम — शिव ब्रिगेडचे शिलेदार
        </h1>
        <p className="text-stone-600 text-xs sm:text-sm mt-2">
          मुख्यालय: पारडी, नागपूर • छत्रपती शिवाजी महाराजांच्या विचारांवर निष्ठा ठेवून कार्यरत कार्यकारणी व संचालक मंडळ
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center justify-center space-x-2 overflow-x-auto pb-1">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'all'
              ? 'bg-saffron-600 text-white shadow-saffron'
              : 'bg-white text-stone-700 hover:bg-amber-50 border border-amber-200'
          }`}
        >
          सर्व सदस्य ({committee.length})
        </button>
        <button
          onClick={() => setActiveTab('core')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'core'
              ? 'bg-saffron-600 text-white shadow-saffron'
              : 'bg-white text-stone-700 hover:bg-amber-50 border border-amber-200'
          }`}
        >
          मुख्य कार्यकारणी ({coreCount})
        </button>
        <button
          onClick={() => setActiveTab('director')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'director'
              ? 'bg-saffron-600 text-white shadow-saffron'
              : 'bg-white text-stone-700 hover:bg-amber-50 border border-amber-200'
          }`}
        >
          संचालक मंडळ ({directorCount})
        </button>
      </div>

      {/* Team Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filteredMembers.map((member) => (
          <div
            key={member.id}
            className="bg-white rounded-3xl p-5 border border-amber-200/80 shadow-xs hover:shadow-saffron transition-all text-center flex flex-col justify-between group"
          >
            <div>
              <div className="relative w-28 h-28 mx-auto mb-4">
                <img
                  src={member.photo_url || '/images/logo.jpg'}
                  alt={member.name}
                  className="w-full h-full rounded-full object-cover border-4 border-amber-300 group-hover:scale-105 transition-transform shadow-md"
                />
                <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-saffron-600 border-2 border-white flex items-center justify-center text-white text-xs">
                  🚩
                </div>
              </div>

              <h3 className="font-extrabold text-base text-stone-900 font-devanagari leading-snug">
                {member.name}
              </h3>
              <p className="text-xs text-saffron-700 font-bold mt-1">
                {member.designation}
              </p>
              <div className="mt-2 text-[11px] text-stone-500 font-medium">
                श्री छत्रपती शिवाजी ब्रिगेड, नागपूर
              </div>
            </div>

            {member.phone && (
              <div className="mt-4 pt-3 border-t border-amber-50">
                <a
                  href={`tel:${member.phone}`}
                  className="inline-flex items-center space-x-1.5 text-xs text-stone-600 hover:text-saffron-600 font-semibold bg-stone-50 hover:bg-amber-50 px-3 py-1.5 rounded-lg transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-saffron-500" />
                  <span>{member.phone}</span>
                </a>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Join the Team Banner */}
      <div className="bg-gradient-to-r from-maroon-900 to-maroon-950 text-white rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
        <div className="space-y-2 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start space-x-2 text-amber-300 text-xs font-bold">
            <ShieldCheck className="w-4 h-4" />
            <span>कार्यकारणीत सहभाग</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold">
            तुम्हालाही संघटनेच्या कार्यकारणीत कार्य करायचे आहे का?
          </h3>
          <p className="text-xs sm:text-sm text-stone-300 max-w-xl">
            तुमच्या प्रभागातील, प्रभागाबाहेरील सामाजिक समस्या सोडवण्यासाठी आणि युवकांचे संघटन करण्यासाठी आम्हाला संपर्क करा.
          </p>
        </div>

        <button
          onClick={() => onNavigate('join')}
          className="bg-gradient-to-r from-saffron-600 to-amber-500 hover:from-saffron-500 hover:to-amber-400 text-white font-bold text-xs sm:text-sm px-6 py-3 rounded-xl shadow-saffron whitespace-nowrap transition-all flex items-center space-x-2"
        >
          <HeartHandshake className="w-4 h-4" />
          <span>स्वयंसेवक म्हणून जोडा</span>
        </button>
      </div>
    </div>
  );
};
