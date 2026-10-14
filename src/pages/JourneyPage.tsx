import React from 'react';
import { Milestone, Award, Flag, Heart, Calendar } from 'lucide-react';

interface JourneyPageProps {
  onNavigate: (page: string) => void;
}

export const JourneyPage: React.FC<JourneyPageProps> = ({ onNavigate }) => {
  const milestones = [
    {
      year: '२००७',
      title: 'संस्थेची स्थापना — एक नवी पहाट',
      desc: 'छत्रपती शिवाजी महाराजांच्या विचारांचे पाईक होऊन नागपुरातील राष्ट्रप्रेमी व समाजहितैषी युवकांनी श्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटनेची मुहूर्तमेढ रोवली.',
      badge: 'स्थापना वर्ष',
      icon: Flag
    },
    {
      year: '२००८',
      title: 'पहिल्या भव्य गरबा महोत्सवाचा शुभारंभ',
      desc: 'नागपुरात कौटुंबिक, सुरक्षित आणि शिस्तप्रिय वातावरणात गरबा खेळता यावा यासाठी पहिल्या भव्य गरबा महोत्सवाचे आयोजन करण्यात आले. या उपक्रमाने नागपूरकरांचे मन जिंकले.',
      badge: '१७ वर्षांची परंपरा सुरू',
      icon: Award
    },
    {
      year: '२०१२',
      title: 'महारक्तदान शिबिर चळवळीची सुरुवात',
      desc: 'शासकीय वैद्यकीय रुग्णालयात रक्ताच्या तुटवड्यामुळे रुग्णांचे प्राण जाऊ नयेत यासाठी शिवजयंतीला महारक्तदान शिबिराची परंपरा सुरू झाली, जी आजतागायत अविरत सुरू आहे.',
      badge: 'जीवनदान संकल्प',
      icon: Heart
    },
    {
      year: '२०१६',
      title: 'हरित नागपूर — ५००० वृक्ष लागवड मोहीम',
      desc: 'पर्यावरणाचा समतोल राखण्यासाठी नागपूर शहर व टेकड्यांवर ५,००० देशी वृक्षांची लागवड करून त्यांचे संवर्धन करण्याचा मोठा प्रकल्प हाती घेण्यात आला.',
      badge: 'पर्यावरण रक्षण',
      icon: Milestone
    },
    {
      year: '२०२०-२१',
      title: 'कोरोना महामारीत अविरत जनसेवा',
      desc: 'लॉकडाऊनच्या अत्यंत बिकट काळात उपाशी मजुरांना, गरजू कुटुंबांना ५,००० हून अधिक अन्नधान्य किट वाटप, मोफत औषधे आणि सॅनिटायझेशन मोहीम राबवली.',
      badge: 'संकटमोचक कार्य',
      icon: Heart
    },
    {
      year: '२०२२',
      title: 'भव्य दहीहंडी उत्सवाची सुरुवात',
      desc: 'विदर्भातील गोविंदा पथकांना प्रोत्साहन देण्यासाठी नागपुरात भव्य मानाची दहीहंडी व मानवी मनोऱ्यांची थरारक सलामी सुरू करण्यात आली, जी ३ वर्षांत प्रचंड लोकप्रिय झाली.',
      badge: '३ वर्षांची परंपरा',
      icon: Award
    },
    {
      year: '२०२४+',
      title: 'डिजिटल युगातील शिवकार्य विस्तार',
      desc: 'आज ५०० हून अधिक सक्रिय स्वयंसेवकांसह, आधुनिक डिजिटल प्रणाली व नागपूरच्या कानाकोपऱ्यातील युवकांना जोडण्यासाठी संघटना अधिक सशक्त होत आहे.',
      badge: 'सद्यस्थिती व भविष्य',
      icon: Calendar
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:py-12 space-y-12">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center space-x-1.5 text-saffron-600 font-bold text-xs bg-amber-100/70 px-3 py-1 rounded-full mb-2">
          <Milestone className="w-3.5 h-3.5" />
          <span>गौरवशाली इतिहास व टप्पे</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-maroon-900 font-devanagari">
          आमचा प्रवास — १७ वर्षांची सेवागाथा
        </h1>
        <p className="text-stone-600 text-xs sm:text-sm mt-2">
          २००७ मधील छोट्याशा बीजापासून आज नागपूरच्या वटवृक्षापर्यंतचा संघर्षाचा व समाजसेवेचा प्रेरणादायी प्रवास
        </p>
      </div>

      {/* Timeline */}
      <div className="relative max-w-4xl mx-auto">
        {/* Central Vertical Line */}
        <div className="hidden sm:block absolute left-1/2 -translate-x-1/2 top-4 bottom-4 w-1 bg-gradient-to-b from-saffron-500 via-amber-400 to-maroon-900 rounded-full"></div>

        <div className="space-y-8 relative">
          {milestones.map((item, index) => {
            const isEven = index % 2 === 0;
            const Icon = item.icon;

            return (
              <div
                key={index}
                className={`flex flex-col sm:flex-row items-center gap-6 ${
                  isEven ? 'sm:flex-row-reverse' : ''
                }`}
              >
                {/* Content Card */}
                <div className="w-full sm:w-1/2">
                  <div className="bg-white p-6 rounded-3xl border border-amber-200/90 shadow-xs hover:shadow-saffron transition-all">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-lg sm:text-xl font-extrabold text-saffron-600 font-devanagari">
                        {item.year}
                      </span>
                      <span className="bg-amber-100 text-amber-900 text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                        {item.badge}
                      </span>
                    </div>
                    <h3 className="font-extrabold text-base text-maroon-900 leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-stone-600 text-xs sm:text-sm mt-2 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>

                {/* Center Node */}
                <div className="hidden sm:flex z-10 w-10 h-10 rounded-full bg-saffron-500 text-white items-center justify-center border-4 border-white shadow-md">
                  <Icon className="w-4 h-4" />
                </div>

                {/* Empty side spacer for alignment */}
                <div className="hidden sm:block sm:w-1/2"></div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quote / Footer Banner */}
      <div className="bg-gradient-to-r from-saffron-600 to-amber-600 text-white rounded-3xl p-8 text-center max-w-3xl mx-auto shadow-saffron-lg">
        <h3 className="text-xl sm:text-2xl font-extrabold">
          “हा प्रवास थांबणारा नाही, समाजसेवेची ही ज्योत अखंड तेवत राहील!”
        </h3>
        <p className="text-amber-100 text-xs sm:text-sm mt-2 font-medium">
          श्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटना, नागपूर
        </p>
        <button
          onClick={() => onNavigate('join')}
          className="mt-5 bg-white text-maroon-900 hover:bg-amber-100 font-bold text-xs sm:text-sm px-6 py-2.5 rounded-xl shadow transition-colors"
        >
          या प्रवासाचे साक्षीदार व्हा
        </button>
      </div>
    </div>
  );
};
