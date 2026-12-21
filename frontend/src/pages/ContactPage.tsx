import React, { useState } from 'react';
import {
  Phone,
  Mail,
  MapPin,
  Send,
  MessageCircle,
  Clock,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { OrganizationSettings } from '../types';
import { submitContactInquiry } from '../services/apiClient';
import { SectionHeader } from '../components/SectionHeader';

interface ContactPageProps {
  settings: OrganizationSettings;
}

export const ContactPage: React.FC<ContactPageProps> = ({ settings }) => {
  const [formData, setFormData] = useState({
    fullName: '',
    mobile: '',
    email: '',
    subject: 'सामान्य संपर्क',
    message: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const cleanPhone = settings.contactPhone.replace(/\D/g, '');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!formData.fullName.trim() || !formData.mobile.trim() || !formData.message.trim()) {
      setError('कृपया पूर्ण नाव, मोबाईल नंबर आणि संदेश भरा.');
      return;
    }

    if (formData.mobile.replace(/\D/g, '').length < 10) {
      setError('कृपया अचूक १० अंकी मोबाईल नंबर प्रविष्ट करा.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitContactInquiry({
        fullName: formData.fullName.trim(),
        mobile: formData.mobile.trim(),
        email: formData.email.trim() || undefined,
        subject: formData.subject,
        message: formData.message.trim(),
      });

      setSubmittedNotice(result.message);
      setFormData({
        fullName: '',
        mobile: '',
        email: '',
        subject: 'सामान्य संपर्क',
        message: '',
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'संदेश पाठवताना तांत्रिक अडचण आली. कृपया पुन्हा प्रयत्न करा.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-12">
      <SectionHeader
        badge="संवाद व साहाय्य"
        badgeIcon={Phone}
        title="आमच्याशी संपर्क साधा"
        subtitle="आपल्या सूचना, सामाजिक मदतीची विनंती किंवा उत्सव सहभागासाठी आम्ही सदैव तत्पर आहोत"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Office Information */}
        <div className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-card space-y-6">
          <h2 className="text-xl font-extrabold text-navy-900">केंद्रीय कार्यालय — नागपूर</h2>

          <div className="space-y-5 text-sm text-slate-700">
            <div className="flex items-start gap-3.5">
              <div className="p-2.5 rounded-xl bg-saffron-50 text-saffron-600 shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-navy-900">पत्ता</div>
                <div className="text-slate-600 mt-0.5 leading-relaxed">
                  {settings.officeAddress}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="p-2.5 rounded-xl bg-saffron-50 text-saffron-600 shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-navy-900">फोन व हेल्पलाइन</div>
                <div className="mt-0.5 space-y-0.5">
                  <a
                    href={`tel:${cleanPhone}`}
                    className="block text-saffron-700 font-bold hover:underline"
                  >
                    {settings.contactPhone}
                  </a>
                  {settings.contactPhoneAlt && (
                    <a
                      href={`tel:${settings.contactPhoneAlt.replace(/\D/g, '')}`}
                      className="block text-slate-600 hover:underline"
                    >
                      {settings.contactPhoneAlt}
                    </a>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="p-2.5 rounded-xl bg-saffron-50 text-saffron-600 shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-navy-900">ई-मेल</div>
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="text-saffron-700 font-semibold hover:underline mt-0.5 block break-all"
                >
                  {settings.contactEmail}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="p-2.5 rounded-xl bg-saffron-50 text-saffron-600 shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-navy-900">कार्यालयीन वेळ</div>
                <div className="text-slate-600 mt-0.5 leading-relaxed">
                  सोमवार ते शनिवार: सकाळी १०:०० ते सायं. ७:०० <br />
                  (रविवार: आपत्कालीन मदतीसाठी उपलब्ध)
                </div>
              </div>
            </div>
          </div>

          <div className="pt-2 space-y-3">
            <a
              href={`https://wa.me/${settings.whatsappNumber}`}
              target="_blank"
              rel="noreferrer"
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-xl shadow-sm flex items-center justify-center gap-2 text-sm transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>थेट व्हॉट्सॲपवर संपर्क करा</span>
            </a>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <span className="text-xs font-bold text-slate-500">सोशल मीडिया:</span>
              <div className="flex items-center gap-2">
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-bold text-navy-900 hover:text-saffron-600 px-2.5 py-1 rounded-lg bg-slate-100"
                >
                  Facebook
                </a>
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-bold text-navy-900 hover:text-saffron-600 px-2.5 py-1 rounded-lg bg-slate-100"
                >
                  Instagram
                </a>
                <a
                  href={settings.youtubeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-bold text-navy-900 hover:text-saffron-600 px-2.5 py-1 rounded-lg bg-slate-100"
                >
                  YouTube
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Frontend-only Contact Form */}
        <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-card">
          <h2 className="text-xl font-extrabold text-navy-900 mb-1.5">आम्हाला संदेश पाठवा</h2>
          <p className="text-slate-600 text-xs sm:text-sm mb-6">
            खालील फॉर्म भरा. (सध्या फ्रंटएंड UI तयार आहे — नवीन बॅकएंड जोडल्यानंतर थेट सबमिशन सक्रिय होईल.)
          </p>

          {submittedNotice ? (
            <div className="p-6 sm:p-8 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-3 animate-fadeIn">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
              <h3 className="font-extrabold text-base sm:text-lg text-emerald-950">
                फॉर्म प्रविष्टी पूर्ण झाली!
              </h3>
              <p className="text-xs sm:text-sm text-emerald-800 max-w-md mx-auto leading-relaxed">
                {submittedNotice}
              </p>
              <button
                type="button"
                onClick={() => setSubmittedNotice(null)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition-colors"
              >
                नवीन संदेश लिहा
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
                    placeholder="उदा. राहुल देशमुख"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full px-4 py-2.5 text-sm bg-ivory-50 border border-slate-200 rounded-xl focus:outline-none focus:border-saffron-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-navy-900 mb-1.5">
                    मोबाईल नंबर <span className="text-rose-500">*</span>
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-navy-900 mb-1.5">
                    ई-मेल पत्ता (ऐच्छिक)
                  </label>
                  <input
                    type="email"
                    placeholder="yourname@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-2.5 text-sm bg-ivory-50 border border-slate-200 rounded-xl focus:outline-none focus:border-saffron-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-navy-900 mb-1.5">विषय</label>
                  <select
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className="w-full px-4 py-2.5 text-sm bg-ivory-50 border border-slate-200 rounded-xl focus:outline-none focus:border-saffron-500"
                  >
                    <option value="सामान्य संपर्क">सामान्य संपर्क</option>
                    <option value="रास गरबा महोत्सव माहिती">रास गरबा महोत्सव माहिती</option>
                    <option value="दहीहंडी उत्सव सहभाग">दहीहंडी उत्सव सहभाग</option>
                    <option value="रक्तदान शिबिर व मदत">रक्तदान शिबिर व मदत</option>
                    <option value="वृक्षारोपण उपक्रम">वृक्षारोपण उपक्रम</option>
                    <option value="सामूहिक सोहळे व जनकल्याण">सामूहिक सोहळे व जनकल्याण</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-navy-900 mb-1.5">
                  आपला संदेश <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="येथे आपला संदेश सविस्तर लिहा..."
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
                <Send className="w-4 h-4" />
                <span>{submitting ? 'प्रक्रिया सुरू आहे...' : 'संदेश पाठवा'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
