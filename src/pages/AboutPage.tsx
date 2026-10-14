import React from 'react';
import { Shield, Target, Eye, Award, CheckCircle, Heart, Users, Sparkles } from 'lucide-react';
import { WebsiteSettings } from '../types';

interface AboutPageProps {
  settings?: WebsiteSettings;
  onNavigate: (page: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ settings, onNavigate }) => {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:py-12 space-y-10">
      {/* Page Title & Breadcrumb */}
      <div className="text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center space-x-1.5 text-saffron-600 font-bold text-xs bg-amber-100/70 px-3 py-1 rounded-full mb-2">
          <Shield className="w-3.5 h-3.5" />
          <span>संघटनेचा परिचय व इतिहास</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-maroon-900 font-devanagari">
          {settings?.about_title || 'आमच्याबद्दल माहिती'}
        </h1>
        <p className="text-stone-600 text-xs sm:text-sm mt-2">
          {settings?.about_subtitle ||
            'श्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटना, नागपूर — १७ वर्षांची अविरत समाजसेवा आणि संस्कृती जतन'}
        </p>
      </div>

      {/* Main Feature Story */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-white p-6 sm:p-8 rounded-3xl border border-amber-200/80 shadow-sm">
        <div className="lg:col-span-7 space-y-4">
          <span className="text-xs font-bold text-saffron-600 uppercase tracking-wider">
            स्थापना व पार्श्वभूमी
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-maroon-900 leading-snug">
            {settings?.about_history_heading ||
              'छत्रपती शिवाजी महाराजांच्या लोककल्याणकारी विचारांची प्रेरणा'}
          </h2>
          <p className="text-stone-700 text-sm leading-relaxed font-devanagari whitespace-pre-line">
            {settings?.about_history_p1 ||
              "नागपूरच्या ऐतिहासिक भूमीत २००७ साली काही निष्ठावंत आणि समाजहितैषी तरुणांनी एकत्र येऊन 'श्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटना' ची स्थापना केली. या संघटनेचा मूळ उद्देश केवळ सण-उत्सव साजरे करणे नव्हे, तर उत्सवांच्या माध्यमातून समाजप्रबोधन, संस्कृती जतन आणि गरजूंची सेवा करणे हा राहिला आहे."}
          </p>
          <p className="text-stone-700 text-sm leading-relaxed font-devanagari whitespace-pre-line">
            {settings?.about_history_p2 ||
              'गेल्या १७ वर्षांत संघटनेने नागपुरात भव्य गरबा महोत्सवाचे यशस्वी आयोजन करून एक सुरक्षित आणि कौटुंबिक वातावरण निर्माण केले आहे. त्याचप्रमाणे ३ वर्षांपासून आयोजित होणारा भव्य दहीहंडी उत्सव संपूर्ण विदर्भात नावाजला जात आहे.'}
          </p>
          <div className="pt-2 flex flex-wrap gap-2 text-xs">
            <span className="bg-amber-100 text-amber-900 px-3 py-1 rounded-full font-semibold">
              ✓ {settings?.about_tag1 || 'बिगर राजकीय संघटना'}
            </span>
            <span className="bg-amber-100 text-amber-900 px-3 py-1 rounded-full font-semibold">
              ✓ {settings?.about_tag2 || 'सर्वधर्मीय सामाजिक ऐक्य'}
            </span>
            <span className="bg-amber-100 text-amber-900 px-3 py-1 rounded-full font-semibold">
              ✓ {settings?.about_tag3 || 'युवक सक्षमीकरण'}
            </span>
          </div>
        </div>

        <div className="lg:col-span-5 flex justify-center">
          <div className="relative">
            <img
              src="/images/logo.jpg"
              alt="Shivaji Brigade Logo"
              className="w-56 h-56 sm:w-64 sm:h-64 rounded-full border-4 border-amber-400 shadow-2xl object-cover"
            />
            <div className="absolute -bottom-3 -right-2 bg-saffron-600 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
              🚩 नागपूर, महाराष्ट्र
            </div>
          </div>
        </div>
      </div>

      {/* Vision, Mission, Values */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-amber-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 rounded-xl bg-saffron-100 text-saffron-600 flex items-center justify-center mb-4">
              <Eye className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-maroon-900 mb-2">दृष्टीकोन (Vision)</h3>
            <p className="text-stone-600 text-xs sm:text-sm leading-relaxed whitespace-pre-line">
              {settings?.about_vision ||
                'एक असा सुसंस्कृत, स्वावलंबी आणि जागरूक समाज घडवणे, जिथे प्रत्येक युवकामध्ये छत्रपती शिवाजी महाराजांचे शौर्य, नीतिमत्ता आणि लोककल्याणकारी विचार रुजलेले असतील.'}
            </p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-amber-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center mb-4">
              <Target className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-maroon-900 mb-2">ध्येय (Mission)</h3>
            <p className="text-stone-600 text-xs sm:text-sm leading-relaxed whitespace-pre-line">
              {settings?.about_mission ||
                'नागपूर व विदर्भातील उपेक्षित घटकांना शिक्षण, आरोग्य, आपत्कालीन मदत पुरवणे आणि पारंपारिक उत्सवांच्या माध्यमातून युवकांमध्ये राष्ट्रभक्ती व सामाजिक ऐक्य जागवणे.'}
            </p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-emerald-100 text-emerald-600 flex flex-col justify-between p-6 rounded-2xl border border-amber-200/80 shadow-xs bg-white">
          <div>
            <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4">
              <Heart className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-maroon-900 mb-2">मूल्ये (Core Values)</h3>
            <p className="text-stone-600 text-xs sm:text-sm leading-relaxed whitespace-pre-line">
              {settings?.about_values ||
                'पारदर्शकता, बंधुभाव, महिलांचा सन्मान, निस्वार्थ सेवा आणि निसर्गाचे संरक्षण हे संघटनेच्या प्रत्येक कार्याचे मूलभूत अधिष्ठान आहे.'}
            </p>
          </div>
        </div>
      </div>

      {/* Key Achievements Timeline Highlight */}
      <div className="bg-gradient-to-r from-maroon-900 via-maroon-950 to-maroon-900 text-white p-6 sm:p-8 rounded-3xl shadow-xl">
        <h2 className="text-xl sm:text-2xl font-extrabold text-amber-300 text-center mb-6">
          संस्थेची प्रमुख वैशिष्ट्ये आणि कार्यप्रणाली
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-center">
          <div className="bg-white/10 p-4 rounded-xl backdrop-blur-sm border border-white/10">
            <Award className="w-8 h-8 text-amber-300 mx-auto mb-2" />
            <h4 className="font-bold text-sm">
              {settings?.garba_years ? `${settings.garba_years} अविरत सेवा` : '१७ वर्षांची अविरत सेवा'}
            </h4>
            <p className="text-xs text-stone-300 mt-1">२००७ पासून सातत्याने नागपुरात कार्यरत</p>
          </div>
          <div className="bg-white/10 p-4 rounded-xl backdrop-blur-sm border border-white/10">
            <Users className="w-8 h-8 text-amber-300 mx-auto mb-2" />
            <h4 className="font-bold text-sm">
              {settings?.total_volunteers ? `${settings.total_volunteers} निष्ठावंत शिलेदार` : '५००+ निष्ठावंत शिलेदार'}
            </h4>
            <p className="text-xs text-stone-300 mt-1">प्रत्येक कार्यक्रमात सक्रिय योगदान</p>
          </div>
          <div className="bg-white/10 p-4 rounded-xl backdrop-blur-sm border border-white/10">
            <Sparkles className="w-8 h-8 text-amber-300 mx-auto mb-2" />
            <h4 className="font-bold text-sm">कौटुंबिक व सुरक्षित वातावरण</h4>
            <p className="text-xs text-stone-300 mt-1">महिला व बालकांसाठी १००% सुरक्षित</p>
          </div>
          <div className="bg-white/10 p-4 rounded-xl backdrop-blur-sm border border-white/10">
            <CheckCircle className="w-8 h-8 text-amber-300 mx-auto mb-2" />
            <h4 className="font-bold text-sm">१००% पारदर्शक कारभार</h4>
            <p className="text-xs text-stone-300 mt-1">नागरिकांच्या विश्वासावर आधारलेली संस्था</p>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="text-center pt-4">
        <button
          onClick={() => onNavigate('join')}
          className="bg-gradient-to-r from-saffron-600 to-amber-600 text-white font-bold px-6 py-3 rounded-xl shadow-saffron text-sm hover:from-saffron-500 hover:to-amber-500 transition-all"
        >
          तुम्हीही या कार्यात आमचे सोबती व्हा
        </button>
      </div>
    </div>
  );
};
