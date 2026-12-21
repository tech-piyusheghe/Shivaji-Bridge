import React, { useState, useEffect, useCallback } from 'react';
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ShieldCheck,
  AlertCircle,
  AlertTriangle,
  KeyRound,
  CheckCircle2,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';
import { AdminProfile } from '../types';
import { AdminAuthError, loginAdmin, requestPasswordReset } from '../services/api';
import {
  checkSupabaseConnection,
  SupabaseDiagnosticResult,
  supabase,
} from '../services/supabase';

interface LoginPageProps {
  onSuccess: (admin: AdminProfile) => void;
}

const PUBLIC_SITE_URL = import.meta.env.VITE_PUBLIC_SITE_URL || 'http://localhost:5173';

export const LoginPage: React.FC<LoginPageProps> = ({ onSuccess }) => {
  const [mode, setMode] = useState<'login' | 'forgot' | 'recovery'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ kind: AdminAuthError['kind']; message: string } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [diagnostic, setDiagnostic] = useState<SupabaseDiagnosticResult | null>(null);
  const [checkingConn, setCheckingConn] = useState(true);

  const runDiagnostic = useCallback(async () => {
    try {
      const result = await checkSupabaseConnection();
      setDiagnostic(result);
    } finally {
      setCheckingConn(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) return runDiagnostic();
    });

    if (!supabase) {
      return () => {
        active = false;
      };
    }

    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setMode('recovery');
        setError(null);
        setNotice('Enter your new administrator password below.');
      }
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [runDiagnostic]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);
    try {
      const profile = await loginAdmin(email, password);
      onSuccess(profile);
    } catch (err) {
      if (err instanceof AdminAuthError) {
        setError({ kind: err.kind, message: err.message });
      } else {
        setError({
          kind: 'credentials',
          message: err instanceof Error ? err.message : 'Login failed.',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);
    try {
      await requestPasswordReset(email);
      setNotice('If this email is registered as an admin, a reset link has been sent.');
    } catch (err) {
      if (err instanceof AdminAuthError) {
        setError({ kind: err.kind, message: err.message });
      } else {
        setError({
          kind: 'credentials',
          message: err instanceof Error ? err.message : 'Could not send reset email.',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRecovery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setError(null);
    setLoading(true);
    try {
      const { error: err } = await supabase.auth.updateUser({ password: newPassword });
      if (err) throw new Error(err.message);
      setNotice('Password updated. Sign in with your new password.');
      setMode('login');
      setNewPassword('');
    } catch (err) {
      setError({
        kind: 'credentials',
        message: err instanceof Error ? err.message : 'Update failed.',
      });
    } finally {
      setLoading(false);
    }
  };

  const isConfigBlocked = diagnostic !== null && !diagnostic.ok && (diagnostic.status === 'missing_url' || diagnostic.status === 'missing_key' || diagnostic.status === 'invalid_api_key');

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 p-7 sm:p-8 space-y-5">
        <div className="flex items-center justify-between text-xs">
          <a
            href={PUBLIC_SITE_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-slate-500 hover:text-slate-900"
          >
            <span>Public Website</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <span className="inline-flex items-center gap-1 font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
            <ShieldCheck className="w-3.5 h-3.5 text-orange-600" />
            <span>Supabase Auth</span>
          </span>
        </div>

        <div className="text-center space-y-2">
          <img
            src="/logo.jpg"
            alt="Organization Logo"
            className="w-16 h-16 rounded-full mx-auto object-cover border-2 border-orange-500 shadow"
          />
          <h1 className="text-xl font-extrabold text-slate-900">
            {mode === 'login' && 'Admin Dashboard Sign In'}
            {mode === 'forgot' && 'Forgot Password'}
            {mode === 'recovery' && 'Set New Password'}
          </h1>
          <p className="text-xs text-slate-500">
            Shree Chhatrapati Shivaji Brigade Samajsevi Sanghatana, Nagpur
          </p>
        </div>

        {/* Supabase Connectivity / API Key Diagnostic Banner */}
        {diagnostic && (
          <div
            className={`p-3 rounded-xl border text-xs flex items-start justify-between gap-2 ${
              diagnostic.ok
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-amber-50 border-amber-300 text-amber-950'
            }`}
          >
            <div className="flex items-start gap-2">
              {diagnostic.ok ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              )}
              <span className="leading-relaxed">{diagnostic.message}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setCheckingConn(true);
                runDiagnostic();
              }}
              className="p-1 rounded hover:bg-black/5 shrink-0"
              title="Re-check Supabase connection"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${checkingConn ? 'animate-spin' : ''}`} />
            </button>
          </div>
        )}

        {/* Distinct Error Alert: Configuration vs Credentials */}
        {error && (
          <div
            className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
              error.kind === 'config'
                ? 'bg-amber-50 border-amber-300 text-amber-950'
                : 'bg-rose-50 border-rose-200 text-rose-700'
            }`}
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <strong className="block mb-0.5">
                {error.kind === 'config'
                  ? 'Supabase Configuration / API Key Error'
                  : error.kind === 'network'
                    ? 'Connection Error'
                    : error.kind === 'permission'
                      ? 'Authorization Denied'
                      : 'Authentication Error'}
              </strong>
              <span>{error.message}</span>
            </div>
          </div>
        )}

        {notice && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{notice}</span>
          </div>
        )}

        {mode === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Admin Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@yourdomain.org"
                  className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-10 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:border-orange-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setMode('forgot');
                  setError(null);
                  setNotice(null);
                }}
                className="text-xs font-semibold text-orange-600 hover:text-orange-700"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={loading || isConfigBlocked}
              className="w-full bg-slate-900 hover:bg-orange-600 text-white font-bold py-2.5 rounded-xl text-sm transition-colors disabled:opacity-50"
            >
              {loading ? 'Authenticating...' : 'Sign In'}
            </button>
          </form>
        )}

        {mode === 'forgot' && (
          <form onSubmit={handleForgot} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Admin Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@yourdomain.org"
                  className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 rounded-xl"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading || isConfigBlocked}
              className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-2.5 rounded-xl text-sm disabled:opacity-50"
            >
              {loading ? 'Sending...' : 'Send Password Reset Link'}
            </button>
            <button
              type="button"
              onClick={() => setMode('login')}
              className="w-full text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              Back to Sign In
            </button>
          </form>
        )}

        {mode === 'recovery' && (
          <form onSubmit={handleRecovery} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">New Password</label>
              <div className="relative">
                <KeyRound className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 rounded-xl"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-slate-900 hover:bg-orange-600 text-white font-bold py-2.5 rounded-xl text-sm disabled:opacity-50"
            >
              {loading ? 'Updating...' : 'Save New Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
