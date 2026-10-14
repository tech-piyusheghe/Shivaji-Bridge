import React, { useState } from 'react';
import { Phone, Mail, MapPin, Send, MessageCircle, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { DataService } from '../services/dataService';
import { WebsiteSettings } from '../types';

interface ContactPageProps {
  settings: WebsiteSettings;
}

export const ContactPage: React.FC<ContactPageProps> = ({ settings }) => {
  const [formData, setFormData] = useState({
    full_name: '',
    mobile: '',
    email: '',
    subject: '',
    message: '',
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (!formData.full_name.trim() || !formData.mobile.trim() || !formData.message.trim()) {
      setError('कृपया सर्व आवश्यक माहिती भरा (नाव, मोबाईल आणि संदेश अनिवार्य आहे).');
      return;
    }

    if (formData.mobile.replace(/\D/g, '').length < 10) {
      setError('कृपया अचूक १० अंकी मोबाईल नंबर प्रविष्ट करा.');
      return;
    }

    setLoading(true);

    try {
      await DataService.submitContactMessage({
        full_name: formData.full_name.trim(),
        mobile: formData.mobile.trim(),
        email: formData.email.trim() || undefined,
        subject: formData.subject.trim() || 'सामान्य संपर्क',
        message: formData.message.trim(),
      });

      setSuccess(true);
      setFormData({
        full_name: '',
        mobile: '',
        email: '',
        subject: '',
        message: '',
      });
    } catch (err: unknown) {
      console.error(err);
      setError('संदेश पाठवताना तांत्रिक अडचण आली. कृपया पुन्हा प्रयत्न करा किंवा थेट कॉल करा.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:py-12 space-y-10">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center space-x-1.5 text-saffron-600 font-bold text-xs bg-amber-100/70 px-3 py-1 rounded-full mb-2">
          <Phone className="w-3.5 h-3.5" />
          <span>संवाद व साहाय्य</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-maroon-900 font-devanagari">
          आमच्याशी संपर्क साधा
        </h1>
        <p className="text-stone-600 text-xs sm:text-sm mt-2">
          आपल्या सूचना, मदतीची विनंती अथवा सविस्तर माहितीसाठी आम्ही सदैव तत्पर आहोत
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Contact Info & Address */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-amber-200/90 shadow-sm space-y-6">
            <h2 className="text-xl font-extrabold text-maroon-900">
              केंद्रीय कार्यालय — नागपूर
            </h2>

            <div className="space-y-4 text-stone-700 text-xs sm:text-sm">
              <div className="flex items-start space-x-3">
                <div className="p-2.5 rounded-xl bg-amber-100 text-saffron-700 shrink-0 mt-0.5">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-stone-900">पत्ता:</div>
                  <div className="text-stone-600 leading-relaxed mt-0.5">
                    {settings.office_address || 'पारडी, नागपूर, महाराष्ट्र - ४४००३५'}
                  </div>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="p-2.5 rounded-xl bg-amber-100 text-saffron-700 shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-stone-900">फोन व हेल्पलाइन:</div>
                  <div className="mt-0.5 space-y-0.5">
                    <a href={`tel:${settings.contact_phone}`} className="block text-saffron-700 font-bold hover:underline">
                      {settings.contact_phone}
                    </a>
                    {settings.contact_phone_alt && (
                      <a href={`tel:${settings.contact_phone_alt}`} className="block text-stone-600 hover:underline">
                        {settings.contact_phone_alt}
                      </a>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="p-2.5 rounded-xl bg-amber-100 text-saffron-700 shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-stone-900">ई-मेल:</div>
                  <a href={`mailto:${settings.contact_email}`} className="text-saffron-700 font-semibold hover:underline mt-0.5 block">
                    {settings.contact_email}
                  </a>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="p-2.5 rounded-xl bg-amber-100 text-saffron-700 shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-stone-900">कार्यालयीन वेळ:</div>
                  <div className="text-stone-600 mt-0.5">
                    सोमवार ते शनिवार: सकाळी १०:०० ते सायं. ७:०० <br />
                    (रविवार: आपत्कालीन मदतीसाठी उपलब्ध)
                  </div>
                </div>
              </div>
            </div>

            {/* Direct WhatsApp CTA */}
            <div className="pt-2">
              <a
                href={`https://wa.me/${settings.whatsapp_number}`}
                target="_blank"
                rel="noreferrer"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-xl shadow-md flex items-center justify-center space-x-2 text-xs sm:text-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>थेट व्हॉट्सॲपवर संपर्क करा</span>
              </a>
            </div>
          </div>
        </div>

        {/* Right: Working Contact Form */}
        <div className="lg:col-span-7">
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-amber-200/90 shadow-sm">
            <h2 className="text-xl font-extrabold text-maroon-900 mb-2">
              आम्हाला संदेश पाठवा
            </h2>
            <p className="text-stone-600 text-xs sm:text-sm mb-6">
              फॉर्म भरून पाठवल्यास आमचे प्रतिनिधी २४ तासांच्या आत आपल्याशी संपर्क साधतील.
            </p>

            {success ? (
              <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-3 animate-fadeIn">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h3 className="font-extrabold text-base text-emerald-900">
                  आपला संदेश यशस्वीरीत्या प्राप्त झाला आहे!
                </h3>
                <p className="text-xs text-emerald-700 max-w-sm mx-auto">
                  आपण शिवाजी ब्रिगेडशी संपर्क केल्याबद्दल धन्यवाद. आमचे कार्यकर्ते लवकरात लवकर आपल्याशी संपर्क साधतील.
                </p>
                <button
                  onClick={() => setSuccess(false)}
                  className="mt-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition-colors"
                >
                  आणखी एक संदेश पाठवा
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
                      placeholder="उदा. राहुल सचिन देशमुख"
                      value={formData.full_name}
                      onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-saffron-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      मोबाईल नंबर <span className="text-rose-500">*</span>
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      ई-मेल पत्ता (ऐच्छिक)
                    </label>
                    <input
                      type="email"
                      placeholder="उदा. yourname@gmail.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-saffron-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      विषय
                    </label>
                    <select
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-saffron-500"
                    >
                      <option value="सामान्य संपर्क">सामान्य संपर्क</option>
                      <option value="गरबा महोत्सव माहिती">गरबा महोत्सव माहिती</option>
                      <option value="दहीहंडी उत्सव सहभाग">दहीहंडी उत्सव सहभाग</option>
                      <option value="रक्तदान मदत/शिबिर">रक्तदान मदत/शिबिर</option>
                      <option value="वृक्षारोपण उपक्रम">वृक्षारोपण उपक्रम</option>
                      <option value="इतर सामाजिक सहकार्य">इतर सामाजिक सहकार्य</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    आपला संदेश / प्रश्न <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="येथे आपला संदेश सविस्तर लिहा..."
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
                  <Send className="w-4 h-4" />
                  <span>{loading ? 'संदेश पाठवत आहे...' : 'संदेश पाठवा'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
