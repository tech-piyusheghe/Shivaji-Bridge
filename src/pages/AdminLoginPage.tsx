import React, { useState } from 'react';
import { Lock, Mail, Eye, EyeOff, ShieldCheck, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface AdminLoginPageProps {
  onLoginSuccess: () => void;
  onNavigateHome: () => void;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({ onLoginSuccess, onNavigateHome }) => {
  const { login, isSupabaseConnected } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password.trim()) {
      setError('कृपया ईमेल आणि पासवर्ड दोन्ही प्रविष्ट करा.');
      return;
    }

    setLoading(true);
    const result = await login(email, password);
    setLoading(false);

    if (result.success) {
      onLoginSuccess();
    } else {
      setError(result.error || 'लॉगिन अयशस्वी झाले. कृपया क्रेडेंशियल्स तपासा.');
    }
  };

  const handleDemoFill = () => {
    setEmail('admin@shivajibrigade.org');
    setPassword('Shivaji@1674');
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full border border-amber-200/90 shadow-2xl space-y-6">
        {/* Header with Logo */}
        <div className="text-center">
          <div className="relative inline-block">
            <img
              src="/images/logo.jpg"
              alt="Logo"
              className="w-20 h-20 mx-auto rounded-full border-2 border-saffron-500 shadow-md mb-3"
            />
            <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-maroon-900 border-2 border-white flex items-center justify-center text-white text-[10px]">
              <Lock className="w-3 h-3" />
            </div>
          </div>

          <h1 className="text-xl sm:text-2xl font-extrabold text-maroon-900 font-devanagari">
            प्रशासक लॉगिन (Admin)
          </h1>
          <p className="text-stone-500 text-xs mt-1">
            श्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटना, नागपूर
          </p>

          <div className="mt-2 inline-flex items-center space-x-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
            <ShieldCheck className="w-3.5 h-3.5 text-saffron-600" />
            <span>
              {isSupabaseConnected ? 'Supabase Live Auth' : 'सुरक्षित स्थानिक ऍडमिन सत्र'}
            </span>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">
              ईमेल आयडी
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                required
                placeholder="admin@shivajibrigade.org"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-9 pr-3.5 py-2.5 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-saffron-500 font-sans"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">
              गुप्त पासवर्ड
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-9 pr-10 py-2.5 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-saffron-500 font-sans"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-saffron-600 to-amber-600 hover:from-saffron-500 hover:to-amber-500 text-white font-bold py-2.5 px-4 rounded-xl shadow-saffron text-xs sm:text-sm transition-all disabled:opacity-50"
          >
            {loading ? 'लॉगिन करत आहे...' : 'डॅशबोर्डमध्ये प्रवेश करा'}
          </button>
        </form>

        {/* Quick Demo Credentials Autofill Helper */}
        <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl text-center space-y-1.5">
          <div className="text-[11px] text-amber-900 font-semibold">
            चाचणीसाठी पूर्वनिर्धारित ऍडमिन क्रेडेंशियल्स:
          </div>
          <div className="text-[11px] font-mono text-stone-600">
            admin@shivajibrigade.org / Shivaji@1674
          </div>
          <button
            type="button"
            onClick={handleDemoFill}
            className="text-xs text-saffron-700 hover:text-saffron-800 font-bold underline"
          >
            क्रेडेंशियल्स आपोआप भरा (Auto-fill)
          </button>
        </div>

        {/* Back to Home */}
        <div className="text-center pt-2">
          <button
            onClick={onNavigateHome}
            className="text-xs text-stone-500 hover:text-stone-800 underline"
          >
            ← मुख्य संकेतस्थळावर परत जा
          </button>
        </div>
      </div>
    </div>
  );
};
