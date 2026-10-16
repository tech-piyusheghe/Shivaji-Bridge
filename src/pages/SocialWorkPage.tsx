import React, { useState } from 'react';
import { Droplets, TreePine, GraduationCap, Heart, CheckCircle, Award, Image as ImageIcon } from 'lucide-react';
import { EventItem } from '../types';
import { EventDetailModal } from '../components/EventDetailModal';

interface SocialWorkPageProps {
  events: EventItem[];
  onNavigate: (page: string) => void;
}

export const SocialWorkPage: React.FC<SocialWorkPageProps> = ({ events, onNavigate }) => {
  const bloodEvent = events.find(e => e.category === 'blood-donation');
  const treeEvent = events.find(e => e.category === 'tree-plantation');
  const communityEvent = events.find(e => e.category === 'community');

  const raktdanPhotos = [
    { url: '/images/raktdan/raktdan_main.jpg', label: 'मुख्य: प्रत्यक्ष रक्तदान' },
    { url: '/images/raktdan/raktdan_dr_hedgewar_banner.jpg', label: 'डॉ. हेडगेवार रक्तकेंद्र व संपूर्ण टीम' },
    { url: '/images/raktdan/raktdan_active_row.jpg', label: 'रक्तदात्यांची अखंड रांग व तपासणी' },
    { url: '/images/raktdan/raktdan_camp_setup.jpg', label: 'शिबिर परिसर व बेड्स' },
    { url: '/images/raktdan/raktdan_certificate_distribution.jpg', label: 'प्रमाणपत्र वाटप सोहळा' },
    { url: '/images/raktdan/raktdan_youth_donors.jpg', label: 'उत्साही युवा रक्तदाते' },
    { url: '/images/raktdan/raktdan_donor_felicitation.jpg', label: 'रक्तदात्यांचा सन्मान' },
    { url: '/images/raktdan/raktdan_shivaji_hall_felicitation.jpg', label: 'शिवनेरी सभागृह सत्कार सोहळा' },
    { url: '/images/raktdan/raktdan_organizers.jpg', label: 'डॉक्टर व आयोजक' },
  ];

  const [activeBloodPhoto, setActiveBloodPhoto] = useState<string>(
    bloodEvent?.image_url || raktdanPhotos[0].url
  );
  const [showBloodDetailModal, setShowBloodDetailModal] = useState<boolean>(false);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:py-12 space-y-12">
      {/* Title */}
      <div className="text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center space-x-1.5 text-saffron-600 font-bold text-xs bg-amber-100/70 px-3 py-1 rounded-full mb-2">
          <Heart className="w-3.5 h-3.5" />
          <span>निस्वार्थ जनसेवा व राष्ट्रनिर्माण</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-maroon-900 font-devanagari">
          समाजसेवेची कार्ये
        </h1>
        <p className="text-stone-600 text-xs sm:text-sm mt-2">
          छत्रपती शिवाजी महाराजांच्या स्वराज्यातील रयतेच्या कल्याणाचा आदर्श डोळ्यासमोर ठेवून सातत्याने राबविलेले सेवा प्रकल्प
        </p>
      </div>

      {/* 4 Major Social Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-5 rounded-2xl border-t-4 border-rose-500 border border-stone-200/80 shadow-xs">
          <div className="w-12 h-12 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center mb-3">
            <Droplets className="w-6 h-6" />
          </div>
          <h3 className="font-extrabold text-stone-900 text-base">रक्तदान चळवळ</h3>
          <p className="text-xs text-stone-600 mt-2 leading-relaxed">
            दरवर्षी शिवजयंती व वर्धापन दिनानिमित्त शासकीय रुग्णालयांसाठी ५००+ रक्त बाटल्यांचे संकलन. आपत्कालीन रक्तासाठी २४ तास संपर्क.
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border-t-4 border-emerald-500 border border-stone-200/80 shadow-xs">
          <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-3">
            <TreePine className="w-6 h-6" />
          </div>
          <h3 className="font-extrabold text-stone-900 text-base">हरित नागपूर मोहीम</h3>
          <p className="text-xs text-stone-600 mt-2 leading-relaxed">
            नागपूर व आसपासच्या टेकड्यांवर ५,००० हून अधिक देशी झाडांची लागवड. झाडे जगवण्यासाठी ठिबक व नियमित पाणी देण्याची व्यवस्था.
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border-t-4 border-blue-500 border border-stone-200/80 shadow-xs">
          <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mb-3">
            <GraduationCap className="w-6 h-6" />
          </div>
          <h3 className="font-extrabold text-stone-900 text-base">शैक्षणिक साहाय्य</h3>
          <p className="text-xs text-stone-600 mt-2 leading-relaxed">
            आर्थिक दुर्बल विद्यार्थ्यांना दरवर्षी मोफत वह्या, पुस्तके, दप्तर वाटप आणि गुणवंत विद्यार्थ्यांना प्रोत्साहनपर शिष्यवृत्ती.
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border-t-4 border-amber-500 border border-stone-200/80 shadow-xs">
          <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center mb-3">
            <Award className="w-6 h-6" />
          </div>
          <h3 className="font-extrabold text-stone-900 text-base">आपत्ती व्यवस्थापन</h3>
          <p className="text-xs text-stone-600 mt-2 leading-relaxed">
            पूर, अतिवृष्टी वा संकटाच्या काळात नागरिकांना अन्नधान्य किट, औषधे व तातडीची मदत पुरवण्यासाठी सज्ज स्वयंसेवक दल.
          </p>
        </div>
      </div>

      {/* Detailed Section 1: Blood Donation Drive */}
      <div className="bg-white rounded-3xl overflow-hidden border border-amber-200/90 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-6 relative bg-stone-900 flex flex-col justify-between">
            <div className="relative h-72 sm:h-84 w-full bg-stone-950 flex items-center justify-center overflow-hidden">
              {/* Ambient blurred backdrop so portrait photos look great without crop */}
              <img
                src={activeBloodPhoto}
                alt=""
                className="absolute inset-0 w-full h-full object-cover blur-xl opacity-30 scale-110 pointer-events-none"
              />
              <img
                src={activeBloodPhoto}
                alt="महारक्तदान शिबिर"
                className="relative z-10 max-h-full max-w-full object-contain drop-shadow-xl transition-all duration-300"
              />
              <div className="absolute bottom-3 left-3 z-20 bg-rose-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md">
                ५००+ बाटल्या संकलन
              </div>
            </div>

            {/* Thumbnail Strip of All 9 Original Photos */}
            <div className="p-3 bg-stone-900/95 border-t border-stone-800">
              <div className="flex items-center justify-between text-xs text-stone-300 mb-2">
                <span className="font-semibold text-amber-300 text-[11px] sm:text-xs">
                  शिबिराची सर्व मूळ छायाचित्रे (९ फोटो):
                </span>
                <span className="text-[10px] sm:text-[11px] text-stone-400">
                  फोटो बदलण्यासाठी खाली क्लिक करा
                </span>
              </div>
              <div className="grid grid-cols-5 sm:grid-cols-9 gap-1.5 sm:gap-2">
                {raktdanPhotos.map((photo, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveBloodPhoto(photo.url)}
                    className={`relative aspect-square sm:aspect-[4/3] rounded-lg overflow-hidden border-2 bg-stone-900 transition-all cursor-pointer ${
                      activeBloodPhoto === photo.url
                        ? 'border-rose-500 ring-2 ring-rose-400 scale-[1.08] shadow-md z-10'
                        : 'border-stone-700 opacity-70 hover:opacity-100 hover:border-amber-400'
                    }`}
                    title={photo.label}
                  >
                    <img
                      src={photo.url}
                      alt={photo.label}
                      className="w-full h-full object-cover"
                    />
                    {idx === 0 ? (
                      <span className="absolute bottom-0.5 left-0.5 bg-black/80 text-[7px] text-white px-1 rounded font-bold">
                        मुख्य
                      </span>
                    ) : (
                      <span className="absolute bottom-0.5 right-0.5 bg-black/70 text-[7px] text-white px-0.5 rounded font-mono">
                        #{idx + 1}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between">
            <div className="space-y-3">
              <span className="text-xs font-bold text-rose-600 uppercase tracking-wide">
                जीवनदान महायज्ञ
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-maroon-900 leading-snug">
                महारक्तदान शिबिर व रुग्ण साहाय्य
              </h2>
              <p className="text-stone-600 text-xs sm:text-sm leading-relaxed">
                {bloodEvent?.full_desc ||
                  'नागपुरातील मेयो, मेडिकल यांसारख्या शासकीय रुग्णालयांमध्ये रक्ताचा तुटवडा भासू नये यासाठी संस्था नियमित रक्तदान शिबिरे घेते. सर्व रक्तदात्यांची आरोग्य तपासणी करून त्यांना विशेष सन्मानपत्र दिले जाते.'}
              </p>
              <div className="space-y-1.5 pt-2 text-xs text-stone-700">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span>शासकीय रक्तपेढ्यांच्या तज्ज्ञ डॉक्टरांचे पथक</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span>रक्तदात्यांना मोफत हेल्मेट व सन्मानचिन्ह वाटप</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span>आपत्कालीन रक्तासाठी २४ तास संपर्क हेल्पलाइन</span>
                </div>
              </div>
            </div>
            <div className="pt-4 mt-4 border-t border-stone-100 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-stone-500 font-medium">दरवर्षी १९ फेब्रुवारी व १ मे</span>
              <div className="flex items-center space-x-2">
                {bloodEvent && (
                  <button
                    onClick={() => setShowBloodDetailModal(true)}
                    className="bg-amber-100 hover:bg-amber-200 text-maroon-900 font-bold text-xs px-3.5 py-2 rounded-xl transition-colors"
                  >
                    सविस्तर माहिती व सर्व फोटो
                  </button>
                )}
                <button
                  onClick={() => onNavigate('contact')}
                  className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition-colors"
                >
                  रक्तदाता नोंदणी
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Section 2: Tree Plantation Drive */}
      <div className="bg-white rounded-3xl overflow-hidden border border-amber-200/90 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between order-2 lg:order-1">
            <div className="space-y-3">
              <span className="text-xs font-bold text-emerald-600 uppercase tracking-wide">
                पर्यावरण संवर्धन
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-maroon-900 leading-snug">
                हरित नागपूर — ५०००+ देशी वृक्ष लागवड व संगोपन
              </h2>
              <p className="text-stone-600 text-xs sm:text-sm leading-relaxed">
                {treeEvent?.full_desc ||
                  'केवळ झाडे लावून फोटो काढणे नव्हे, तर झाडे मोठी होईपर्यंत त्यांचे संगोपन करणे हे शिवाजी ब्रिगेडचे धोरण आहे. पिंपळ, वड, जांभूळ, करंज, कडूनिंब अशा देशी वृक्षांचे संवर्धन केले जाते.'}
              </p>
              <div className="space-y-1.5 pt-2 text-xs text-stone-700">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span>शहरातील रिकाम्या जागा व टेकड्यांवर लागवड</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span>स्थानिक शाळांच्या विद्यार्थ्यांमध्ये पर्यावरण जागृती</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span>उन्हाळ्यात नियमित पाणी देण्याची स्वयंसेवक व्यवस्था</span>
                </div>
              </div>
            </div>
            <div className="pt-4 mt-4 border-t border-stone-100 flex items-center justify-between">
              <span className="text-xs text-stone-500 font-medium">पावसाळा विशेष मोहीम</span>
              <button
                onClick={() => onNavigate('join')}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition-colors"
              >
                वृक्ष मित्र म्हणून जोडा
              </button>
            </div>
          </div>
          <div className="lg:col-span-6 relative min-h-[260px] bg-stone-900 order-1 lg:order-2">
            <img
              src="/images/tree_plantation.jpg"
              alt="Tree Plantation Drive"
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-3 right-3 bg-emerald-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md">
              ५,०००+ वृक्ष लागवड
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Section 3: Community & Education */}
      <div className="bg-white rounded-3xl overflow-hidden border border-amber-200/90 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-6 relative min-h-[260px] bg-stone-900">
            <img
              src="/images/community_service.jpg"
              alt="Community Welfare Drive"
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-3 left-3 bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md">
              शैक्षणिक किट वाटप
            </div>
          </div>
          <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between">
            <div className="space-y-3">
              <span className="text-xs font-bold text-blue-600 uppercase tracking-wide">
                शिक्षण व संस्कार
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-maroon-900 leading-snug">
                सामूहिक सोहळे, गुणवंत विद्यार्थी सत्कार व मदत
              </h2>
              <p className="text-stone-600 text-xs sm:text-sm leading-relaxed">
                {communityEvent?.full_desc ||
                  'गरजू कुटुंबांतील विद्यार्थ्यांना शिक्षणासाठी कोणतीही अडचण येऊ नये यासाठी वह्या, पुस्तके व शालेय साहित्याचे वाटप केले जाते. तसेच १० वी व १२ वी च्या गुणवंत विद्यार्थ्यांचा विशेष सत्कार सोहळा आयोजित केला जातो.'}
              </p>
              <div className="space-y-1.5 pt-2 text-xs text-stone-700">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span>१,०००+ गरजू विद्यार्थ्यांना दरवर्षी शैक्षणिक साहित्य</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span>ज्येष्ठ नागरिकांचा आणि समाजसेवकांचा जीवनगौरव सत्कार</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span>स्पर्धा परीक्षांसाठी विनामूल्य मार्गदर्शन कार्यशाळा</span>
                </div>
              </div>
            </div>
            <div className="pt-4 mt-4 border-t border-stone-100 flex items-center justify-between">
              <span className="text-xs text-stone-500 font-medium">शैक्षणिक वर्षारंभ व वार्षिक सोहळा</span>
              <button
                onClick={() => onNavigate('contact')}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition-colors"
              >
                विद्यार्थी मदतीसाठी संपर्क करा
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modal for Blood Donation Details */}
      {bloodEvent && (
        <EventDetailModal
          event={showBloodDetailModal ? bloodEvent : null}
          onClose={() => setShowBloodDetailModal(false)}
          onJoinClick={() => {
            setShowBloodDetailModal(false);
            onNavigate('join');
          }}
        />
      )}
    </div>
  );
};
