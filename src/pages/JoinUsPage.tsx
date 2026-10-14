import React, { useState } from 'react';
import { HeartHandshake, CheckCircle2, AlertCircle, Shield, Award, Users } from 'lucide-react';
import { DataService } from '../services/dataService';

export const JoinUsPage: React.FC = () => {
  const [formData, setFormData] = useState({
    full_name: '',
    mobile: '',
    email: '',
    age: '',
    address: '',
    blood_group: 'O+',
    occupation: '',
    interest_areas: [] as string[],
    message: '',
  });

  const [loading, setLoading] = useState(false);
  const [submittedAppId, setSubmittedAppId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const interestOptions = [
    'भव्य गरबा महोत्सव नियोजन',
    'दहीहंडी उत्सव व्यवस्थापन',
    'रक्तदान शिबिर व रुग्णसेवा',
    'हरित नागपूर वृक्षारोपण',
    'विद्यार्थी मदत व शिक्षण सोहळे',
    'आपत्कालीन व पूर मदत कार्य',
    'सोशल मीडिया व डिजिटल प्रसिद्धी',
    'महिला सक्षमीकरण उपक्रम'
  ];

  const handleCheckboxToggle = (interest: string) => {
    if (formData.interest_areas.includes(interest)) {
      setFormData({
        ...formData,
        interest_areas: formData.interest_areas.filter((i) => i !== interest)
      });
    } else {
      setFormData({
        ...formData,
        interest_areas: [...formData.interest_areas, interest]
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (!formData.full_name.trim() || !formData.mobile.trim() || !formData.address.trim() || !formData.age.trim()) {
      setError('कृपया सर्व अनिवार्य माहिती (नाव, मोबाईल, वय आणि पत्ता) भरा.');
      return;
    }

    if (formData.mobile.replace(/\D/g, '').length < 10) {
      setError('कृपया अचूक १० अंकी मोबाईल नंबर प्रविष्ट करा.');
      return;
    }

    if (formData.interest_areas.length === 0) {
      setError('कृपया किमान एक आवडीचे कार्यक्षेत्र निवडा.');
      return;
    }

    setLoading(true);

    try {
      const res = await DataService.submitVolunteerApplication({
        full_name: formData.full_name.trim(),
        mobile: formData.mobile.trim(),
        email: formData.email.trim() || undefined,
        age: formData.age.trim(),
        address: formData.address.trim(),
        blood_group: formData.blood_group,
        occupation: formData.occupation.trim() || undefined,
        interest_areas: formData.interest_areas,
        message: formData.message.trim() || undefined,
      });

      setSubmittedAppId(res.id);
      setFormData({
        full_name: '',
        mobile: '',
        email: '',
        age: '',
        address: '',
        blood_group: 'O+',
        occupation: '',
        interest_areas: [],
        message: '',
      });
    } catch (err: unknown) {
      console.error(err);
      setError('नोंदणी करताना तांत्रिक अडचण आली. कृपया पुन्हा प्रयत्न करा.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:py-12 space-y-10">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center space-x-1.5 text-saffron-600 font-bold text-xs bg-amber-100/70 px-3 py-1 rounded-full mb-2">
          <HeartHandshake className="w-3.5 h-3.5" />
          <span>स्वयंसेवक नोंदणी अभियान</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-maroon-900 font-devanagari">
          आमच्याशी जोडा — शिवकार्याचे शिलेदार व्हा!
        </h1>
        <p className="text-stone-600 text-xs sm:text-sm mt-2">
          नागपूर शहरात सामाजिक कार्य, संस्कृती जतन आणि आपत्ती मदतीसाठी शिवाजी ब्रिगेडचे अधिकृत स्वयंसेवक बना
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Why Join? */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white p-6 rounded-3xl border border-amber-200/90 shadow-sm space-y-4">
            <h2 className="text-lg font-extrabold text-maroon-900">
              स्वयंसेवक बनण्याचे फायदे
            </h2>
            <div className="space-y-3 text-xs sm:text-sm text-stone-700">
              <div className="flex items-start space-x-2.5">
                <Shield className="w-4 h-4 text-saffron-600 shrink-0 mt-0.5" />
                <span>संस्कृती आणि समाजाच्या सेवेत थेट योगदान देण्याची संधी</span>
              </div>
              <div className="flex items-start space-x-2.5">
                <Users className="w-4 h-4 text-saffron-600 shrink-0 mt-0.5" />
                <span>नागपुरातील हजारो सकारात्मक तरुणांशी नेटवर्किंग</span>
              </div>
              <div className="flex items-start space-x-2.5">
                <Award className="w-4 h-4 text-saffron-600 shrink-0 mt-0.5" />
                <span>मोठ्या उत्सवांमध्ये नेतृत्व आणि व्यवस्थापन कौशल्य विकास</span>
              </div>
              <div className="flex items-start space-x-2.5">
                <CheckCircle2 className="w-4 h-4 text-saffron-600 shrink-0 mt-0.5" />
                <span>अधिकृत स्वयंसेवक ओळखपत्र व सहभाग प्रमाणपत्र</span>
              </div>
            </div>

            <div className="pt-3 border-t border-amber-100">
              <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 text-xs text-amber-900 font-medium">
                🚩 <strong>टीप:</strong> स्वयंसेवक नोंदणी पूर्णतः विनामूल्य आहे. कोणत्याही शुल्काची आवश्यकता नाही.
              </div>
            </div>
          </div>
        </div>

        {/* Right: Registration Form */}
        <div className="lg:col-span-8">
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-amber-200/90 shadow-sm">
            <h2 className="text-xl font-extrabold text-maroon-900 mb-1">
              स्वयंसेवक नोंदणी अर्ज
            </h2>
            <p className="text-stone-500 text-xs mb-6">
              खालील माहिती अचूक भरा. आमची टीम आपल्याशी संपर्क साधून पुढील मार्गदर्शन करेल.
            </p>

            {submittedAppId ? (
              <div className="p-8 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-4 animate-fadeIn">
                <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto" />
                <h3 className="font-extrabold text-lg text-emerald-900">
                  अभिनंदन! आपला स्वयंसेवक नोंदणी अर्ज यशस्वीरीत्या सादर झाला आहे!
                </h3>
                <div className="inline-block bg-white px-4 py-2 rounded-xl border border-emerald-300 text-xs text-emerald-800 font-mono font-bold">
                  अर्ज क्रमांक: {submittedAppId}
                </div>
                <p className="text-xs sm:text-sm text-emerald-700 max-w-md mx-auto leading-relaxed">
                  आपण छत्रपती शिवाजी महाराजांच्या विचारांचे पाईक होण्यासाठी पुढे आलात याबद्दल मनःपूर्वक स्वागत. आमचे समन्वयक लवकरच आपल्याला फोन किंवा व्हॉट्सॲपवर संपर्क साधतील.
                </p>
                <button
                  onClick={() => setSubmittedAppId(null)}
                  className="mt-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition-colors"
                >
                  आणखी एका सदस्याची नोंदणी करा
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center space-x-2">
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      पूर्ण नाव <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="उदा. अमित गजानन पाटील"
                      value={formData.full_name}
                      onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-saffron-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      मोबाईल नंबर (WhatsApp) <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="उदा. 9876543210"
                      value={formData.mobile}
                      onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-saffron-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      वय (वर्षे) <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="number"
                      required
                      min="15"
                      max="80"
                      placeholder="उदा. 24"
                      value={formData.age}
                      onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-saffron-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      रक्तगट (Blood Group)
                    </label>
                    <select
                      value={formData.blood_group}
                      onChange={(e) => setFormData({ ...formData, blood_group: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-saffron-500"
                    >
                      <option value="A+">A+</option>
                      <option value="A-">A-</option>
                      <option value="B+">B+</option>
                      <option value="B-">B-</option>
                      <option value="O+">O+</option>
                      <option value="O-">O-</option>
                      <option value="AB+">AB+</option>
                      <option value="AB-">AB-</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      व्यवसाय / शिक्षण
                    </label>
                    <input
                      type="text"
                      placeholder="उदा. विद्यार्थी / नोकरी / व्यावसायिक"
                      value={formData.occupation}
                      onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-saffron-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      ई-मेल पत्ता (ऐच्छिक)
                    </label>
                    <input
                      type="email"
                      placeholder="उदा. amit@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-saffron-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      रहिवासी पत्ता (नागपूर परिसर) <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="उदा. महाल, रेशीमबाग, मानेवाडा, इत्यादी"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-saffron-500"
                    />
                  </div>
                </div>

                {/* Interest Areas Checkboxes */}
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-2">
                    आपल्याला कोणत्या उपक्रमांत योगदान द्यायला आवडेल? (किमान १ निवडा) <span className="text-rose-500">*</span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {interestOptions.map((opt) => {
                      const isChecked = formData.interest_areas.includes(opt);
                      return (
                        <label
                          key={opt}
                          className={`flex items-center space-x-2 p-2.5 rounded-xl border text-xs cursor-pointer transition-colors ${
                            isChecked
                              ? 'bg-amber-50 border-saffron-500 text-saffron-900 font-semibold'
                              : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleCheckboxToggle(opt)}
                            className="rounded text-saffron-600 focus:ring-saffron-500"
                          />
                          <span>{opt}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    काही विशेष संदेश किंवा अनुभव (ऐच्छिक)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="आपल्या सामाजिक कार्याबद्दल किंवा कौशल्याबद्दल लिहा..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-saffron-500 font-devanagari"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-saffron-600 to-amber-600 hover:from-saffron-500 hover:to-amber-500 text-white font-bold py-3 px-6 rounded-xl shadow-saffron text-xs sm:text-sm flex items-center justify-center space-x-2 transition-all disabled:opacity-50"
                >
                  <HeartHandshake className="w-4 h-4" />
                  <span>{loading ? 'नोंदणी करत आहे...' : 'स्वयंसेवक अर्ज सबमिट करा'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
