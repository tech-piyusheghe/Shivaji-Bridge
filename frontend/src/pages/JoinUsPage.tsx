import React, { useState } from 'react';
import {
  HeartHandshake,
  CheckCircle2,
  AlertCircle,
  Shield,
  Award,
  Users,
} from 'lucide-react';
import { submitVolunteerRegistration } from '../services/apiClient';
import { SectionHeader } from '../components/SectionHeader';

const INTEREST_OPTIONS = [
  'रास गरबा महोत्सव नियोजन',
  'दहीहंडी उत्सव व्यवस्थापन',
  'रक्तदान शिबिर व रुग्णसेवा',
  'हरित नागपूर वृक्षारोपण',
  'सामूहिक सोहळे व विद्यार्थी मदत',
  'आपत्कालीन व पूर मदत कार्य',
  'सोशल मीडिया व जनसंपर्क',
  'महिला सक्षमीकरण उपक्रम',
];

export const JoinUsPage: React.FC = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    mobile: '',
    email: '',
    age: '',
    address: '',
    bloodGroup: 'O+',
    occupation: '',
    interestAreas: [] as string[],
    message: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const toggleInterest = (item: string) => {
    setFormData((prev) => ({
      ...prev,
      interestAreas: prev.interestAreas.includes(item)
        ? prev.interestAreas.filter((i) => i !== item)
        : [...prev.interestAreas, item],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (
      !formData.fullName.trim() ||
      !formData.mobile.trim() ||
      !formData.address.trim() ||
      !formData.age.trim()
    ) {
      setError('कृपया सर्व अनिवार्य माहिती (नाव, मोबाईल, वय आणि पत्ता) भरा.');
      return;
    }

    if (formData.mobile.replace(/\D/g, '').length < 10) {
      setError('कृपया अचूक १० अंकी मोबाईल नंबर प्रविष्ट करा.');
      return;
    }

    if (formData.interestAreas.length === 0) {
      setError('कृपया किमान एक आवडीचे कार्यक्षेत्र निवडा.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitVolunteerRegistration({
        fullName: formData.fullName.trim(),
        mobile: formData.mobile.trim(),
        email: formData.email.trim() || undefined,
        age: formData.age.trim(),
        address: formData.address.trim(),
        bloodGroup: formData.bloodGroup,
        occupation: formData.occupation.trim() || undefined,
        interestAreas: formData.interestAreas,
        message: formData.message.trim() || undefined,
      });

      setSubmittedNotice(res.message);
      setFormData({
        fullName: '',
        mobile: '',
        email: '',
        age: '',
        address: '',
        bloodGroup: 'O+',
        occupation: '',
        interestAreas: [],
        message: '',
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'नोंदणी करताना तांत्रिक अडचण आली. कृपया पुन्हा प्रयत्न करा.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-12">
      <SectionHeader
        badge="स्वयंसेवक नोंदणी अभियान"
        badgeIcon={HeartHandshake}
        title="आमच्याशी जोडा — शिवकार्याचे शिलेदार व्हा!"
        subtitle="नागपूर शहरात सामाजिक कार्य, संस्कृती जतन आणि आपत्ती मदतीसाठी श्री छत्रपती शिवाजी ब्रिगेडचे स्वयंसेवक बना"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-4 bg-white p-6 sm:p-7 rounded-3xl border border-slate-200/80 shadow-card space-y-5">
          <h2 className="text-lg font-extrabold text-navy-900">स्वयंसेवक सहभागाचे महत्त्व</h2>

          <div className="space-y-3.5 text-sm text-slate-700">
            <div className="flex items-start gap-3">
              <Shield className="w-4 h-4 text-saffron-600 shrink-0 mt-1" />
              <span>संस्कृती आणि समाजसेवेत थेट योगदान देण्याची संधी</span>
            </div>
            <div className="flex items-start gap-3">
              <Users className="w-4 h-4 text-saffron-600 shrink-0 mt-1" />
              <span>नागपूर व विदर्भातील सकारात्मक युवा नेटवर्कशी जोडले जाणे</span>
            </div>
            <div className="flex items-start gap-3">
              <Award className="w-4 h-4 text-saffron-600 shrink-0 mt-1" />
              <span>भव्य उत्सव व सेवा शिबिरांत नेतृत्व व व्यवस्थापन अनुभव</span>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-saffron-600 shrink-0 mt-1" />
              <span>स्वयंसेवक ओळखपत्र व उपक्रम सहभाग प्रमाणपत्र</span>
            </div>
          </div>

          <div className="bg-ivory-100 p-4 rounded-xl border border-saffron-200 text-xs text-navy-900 leading-relaxed">
            <strong>टीप:</strong> स्वयंसेवक नोंदणी पूर्णतः निःशुल्क आहे. कोणत्याही शुल्काची आवश्यकता नाही.
          </div>
        </div>

        <div className="lg:col-span-8 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-card">
          <h2 className="text-xl font-extrabold text-navy-900 mb-1">स्वयंसेवक नोंदणी अर्ज</h2>
          <p className="text-slate-500 text-xs sm:text-sm mb-6">
            हा फॉर्म फ्रंटएंड प्रिव्ह्यूसाठी तयार आहे. नवीन बॅकएंड जोडल्यानंतर अर्ज थेट सर्व्हरवर साठवले जातील.
          </p>

          {submittedNotice ? (
            <div className="p-8 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-4 animate-fadeIn">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
              <h3 className="font-extrabold text-lg text-emerald-950">
                स्वयंसेवक अर्जाची प्रविष्टी पूर्ण झाली!
              </h3>
              <p className="text-xs sm:text-sm text-emerald-800 max-w-md mx-auto leading-relaxed">
                {submittedNotice}
              </p>
              <button
                type="button"
                onClick={() => setSubmittedNotice(null)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition-colors"
              >
                नवीन अर्ज भरा
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs sm:text-sm text-rose-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-navy-900 mb-1.5">
                    पूर्ण नाव <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="उदा. अमित पाटील"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full px-4 py-2.5 text-sm bg-ivory-50 border border-slate-200 rounded-xl focus:outline-none focus:border-saffron-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-navy-900 mb-1.5">
                    मोबाईल नंबर (WhatsApp) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="उदा. 9876543210"
                    value={formData.mobile}
                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                    className="w-full px-4 py-2.5 text-sm bg-ivory-50 border border-slate-200 rounded-xl focus:outline-none focus:border-saffron-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-navy-900 mb-1.5">
                    वय (वर्षे) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="15"
                    max="80"
                    placeholder="24"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                    className="w-full px-4 py-2.5 text-sm bg-ivory-50 border border-slate-200 rounded-xl focus:outline-none focus:border-saffron-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-navy-900 mb-1.5">रक्तगट</label>
                  <select
                    value={formData.bloodGroup}
                    onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                    className="w-full px-4 py-2.5 text-sm bg-ivory-50 border border-slate-200 rounded-xl focus:outline-none focus:border-saffron-500"
                  >
                    {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-navy-900 mb-1.5">व्यवसाय / शिक्षण</label>
                  <input
                    type="text"
                    placeholder="विद्यार्थी / नोकरी"
                    value={formData.occupation}
                    onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
                    className="w-full px-4 py-2.5 text-sm bg-ivory-50 border border-slate-200 rounded-xl focus:outline-none focus:border-saffron-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-navy-900 mb-1.5">ई-मेल पत्ता (ऐच्छिक)</label>
                  <input
                    type="email"
                    placeholder="amit@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-2.5 text-sm bg-ivory-50 border border-slate-200 rounded-xl focus:outline-none focus:border-saffron-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-navy-900 mb-1.5">
                    रहिवासी पत्ता (नागपूर) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="उदा. पारडी, महाल, रेशीमबाग"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full px-4 py-2.5 text-sm bg-ivory-50 border border-slate-200 rounded-xl focus:outline-none focus:border-saffron-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-navy-900 mb-2">
                  आवडीचे कार्यक्षेत्र निवडा <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {INTEREST_OPTIONS.map((opt) => {
                    const checked = formData.interestAreas.includes(opt);
                    return (
                      <label
                        key={opt}
                        className={`flex items-center gap-2.5 p-3 rounded-xl border text-xs sm:text-sm cursor-pointer transition-colors ${
                          checked
                            ? 'bg-saffron-50 border-saffron-500 text-navy-900 font-semibold'
                            : 'bg-ivory-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleInterest(opt)}
                          className="rounded text-saffron-600 focus:ring-saffron-500"
                        />
                        <span>{opt}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-navy-900 mb-1.5">
                  विशेष अनुभव किंवा संदेश (ऐच्छिक)
                </label>
                <textarea
                  rows={2}
                  placeholder="आपल्या सामाजिक कार्याबद्दल लिहा..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full px-4 py-2.5 text-sm bg-ivory-50 border border-slate-200 rounded-xl focus:outline-none focus:border-saffron-500"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-saffron-600 hover:bg-saffron-700 text-white font-bold py-3 px-6 rounded-xl shadow-saffron text-sm inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                <HeartHandshake className="w-4 h-4" />
                <span>{submitting ? 'प्रक्रिया सुरू आहे...' : 'स्वयंसेवक अर्ज सादर करा'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
