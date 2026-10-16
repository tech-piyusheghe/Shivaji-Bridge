import React from 'react';
import { Calendar, Clock, MapPin, HeartHandshake, PhoneCall, CheckCircle } from 'lucide-react';

interface UpcomingEventsPageProps {
  onNavigate: (page: string) => void;
}

export const UpcomingEventsPage: React.FC<UpcomingEventsPageProps> = ({ onNavigate }) => {
  const upcomingList = [
    {
      id: 'up-1',
      title: '१७ वा भव्य गरबा महोत्सव — शारदीय नवरात्र',
      date: 'ऑक्टोबर 2026 (९ रात्री)',
      time: 'दररोज सायं. ७:०० ते रात्र १०:००',
      venue: 'मानकरवाडी ग्राउंड, भवानी माता मंदिर रोड, पारडी, नागपूर',
      desc: 'नागपूर शहरातील सर्वात प्रतिष्ठित कौटुंबिक गरबा महोत्सव. मोफत प्रवेश पासेस, आकर्षक रोख पारितोषिके, महाआरती आणि विख्यात गायकांची उपस्थिती.',
      category: 'भव्य उत्सव',
      status: 'नोंदणी सुरू',
      highlights: ['कौटुंबिक व सुरक्षित वातावरण', 'पारंपरिक वेशभूषा स्पर्धा', 'महाआरती व प्रसाद वाटप']
    },
    {
      id: 'up-2',
      title: 'महारक्तदान शिबिर — शिवजयंती विशेष संकल्प',
      date: '१९ फेब्रुवारी २०२५',
      time: 'सकाळी ८:०० ते दुपारी २:००',
      venue: 'दत्त मंदिर सभागृह, महाल चौक, नागपूर',
      desc: 'शिवजयंतीनिमित्त ५०० बाटल्यांचे विक्रमी रक्त संकलन करण्याचे उद्दिष्ट. सर्व रक्तदात्यांना विशेष सन्मानचिन्ह व प्रमाणपत्र प्रदान करण्यात येईल.',
      category: 'आरोग्य सेवा',
      status: 'तयारी सुरू',
      highlights: ['शासकीय रक्तपेढी पथक', 'तातडीचे रक्तदाता कार्ड', 'अल्पोपहार व सन्मान']
    },
    {
      id: 'up-3',
      title: 'हरित नागपूर — टेकडी वृक्षारोपण मोहीम भाग ४',
      date: 'पावसाळी रविवार (जुलै - ऑगस्ट)',
      time: 'सकाळी ६:३० ते ९:३०',
      venue: 'अंबाझरी टेकडी व सेमिनरी हिल्स परिसर',
      desc: '१,००० देशी वृक्षांची लागवड व जलसंधारण खड्डे खोदण्याचा स्वयंसेवक श्रमदान उपक्रम. युवकांनी बहुसंख्येने उपस्थित राहावे.',
      category: 'पर्यावरण',
      status: 'स्वयंसेवक नोंदणी',
      highlights: ['देशी वृक्षांचे संवर्धन', 'श्रमदान व पर्यावरण जागृती', 'नागपूर शहर हरित संकल्प']
    },
    {
      id: 'up-4',
      title: '४ था भव्य दहीहंडी उत्सव — गोकुळाष्टमी',
      date: 'ऑगस्ट २०२५',
      time: 'दुपारी ४:०० वाजता',
      venue: 'महाल चौक मुख्य परिसर, नागपूर',
      desc: 'विदर्भातील नामांकित गोविंदा पथकांची थरारक सलामी व मानाची दहीहंडी. रोख ५ लाख रुपयांची बक्षिसे.',
      category: 'भव्य उत्सव',
      status: 'आगामी',
      highlights: ['आधुनिक सुरक्षा जाळी', 'गोविंदा पथकांचा विमा', 'क्रीडा व साहस संवर्धन']
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:py-12 space-y-10">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center space-x-1.5 text-saffron-600 font-bold text-xs bg-amber-100/70 px-3 py-1 rounded-full mb-2">
          <Calendar className="w-3.5 h-3.5" />
          <span>नियोजन व वेळापत्रक</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-maroon-900 font-devanagari">
          आगामी नियोजित कार्यक्रम
        </h1>
        <p className="text-stone-600 text-xs sm:text-sm mt-2">
          संघटना आयोजित नजीकच्या काळातील भव्य उत्सव, शिबिरे आणि सेवा उपक्रमांची माहिती
        </p>
      </div>

      {/* List */}
      <div className="space-y-6">
        {upcomingList.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-3xl p-6 sm:p-8 border border-amber-200/90 shadow-xs hover:shadow-md transition-shadow flex flex-col lg:flex-row gap-6 justify-between items-start"
          >
            <div className="space-y-3 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="bg-saffron-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                  {item.category}
                </span>
                <span className="bg-amber-100 text-amber-900 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                  {item.status}
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl font-extrabold text-maroon-900 leading-snug">
                {item.title}
              </h2>

              <p className="text-stone-600 text-xs sm:text-sm leading-relaxed max-w-3xl">
                {item.desc}
              </p>

              {/* Timing & Venue */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-stone-700 bg-amber-50/50 p-3 rounded-2xl border border-amber-100">
                <div className="flex items-center space-x-2">
                  <Calendar className="w-4 h-4 text-saffron-600 shrink-0" />
                  <span className="font-semibold">{item.date}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-saffron-600 shrink-0" />
                  <span>{item.time}</span>
                </div>
                <div className="flex items-start space-x-2 sm:col-span-2">
                  <MapPin className="w-4 h-4 text-saffron-600 shrink-0 mt-0.5" />
                  <span>{item.venue}</span>
                </div>
              </div>

              {/* Highlights */}
              <div className="flex flex-wrap gap-2 pt-1 text-xs text-stone-600">
                {item.highlights.map((h, i) => (
                  <span key={i} className="flex items-center space-x-1 bg-stone-100 px-2.5 py-1 rounded-lg">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{h}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Action Box */}
            <div className="w-full lg:w-48 flex flex-col gap-2 shrink-0 pt-2 lg:pt-0">
              <button
                onClick={() => onNavigate('join')}
                className="w-full bg-saffron-600 hover:bg-saffron-700 text-white font-bold py-2.5 px-4 rounded-xl shadow-saffron text-xs flex items-center justify-center space-x-1.5 transition-colors"
              >
                <HeartHandshake className="w-4 h-4" />
                <span>स्वयंसेवक बना</span>
              </button>

              <button
                onClick={() => onNavigate('contact')}
                className="w-full bg-white hover:bg-amber-50 text-stone-800 border border-stone-300 font-semibold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center space-x-1.5 transition-colors"
              >
                <PhoneCall className="w-4 h-4 text-stone-600" />
                <span>माहिती विचारा</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
