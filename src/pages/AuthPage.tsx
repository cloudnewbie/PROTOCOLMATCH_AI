import { useState } from 'react';
import { Activity, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { novus } from '../lib/analytics';

interface AuthPageProps {
  mode: 'login' | 'signup';
  onModeChange: (mode: 'login' | 'signup') => void;
  onSuccess: () => void;
  onBack: () => void;
}

export default function AuthPage({ mode, onModeChange, onSuccess, onBack }: AuthPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [company, setCompany] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (mode === 'signup') {
      novus.signupStarted(email, !!company, !!fullName);
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName, company } },
      });
      if (error) {
        novus.signupFailed(email, error.message, !!company, !!fullName);
        setError(error.message);
      } else {
        novus.signupCompleted(email, company, !!fullName);
        onSuccess();
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        novus.loginFailed(email, error.message);
        setError(error.message);
      } else {
        novus.loginCompleted(email);
        onSuccess();
      }
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex">
      {/* Left panel */}
      <div className="hidden lg:flex flex-col w-1/2 bg-gradient-to-br from-cyan-950/40 via-slate-900 to-slate-950 border-r border-slate-800/50 p-12">
        <button onClick={onBack} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm mb-12 w-fit">
          <ArrowLeft size={16} />
          Back to home
        </button>
        <div className="flex items-center gap-3 mb-16">
          <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 to-teal-500 rounded-xl flex items-center justify-center">
            <Activity size={20} className="text-white" />
          </div>
          <span className="font-bold text-white text-xl">ProtocolMatch AI</span>
        </div>

        <div className="flex-1 flex flex-col justify-center">
          <h2 className="text-3xl font-bold text-white mb-4">Clinical trial site selection in 48 hours</h2>
          <p className="text-slate-400 text-lg mb-10 leading-relaxed">
            Upload a protocol PDF and let AI identify the best sites across 250+ locations — ranked by patient availability, velocity, diversity, and cost.
          </p>

          <div className="space-y-5">
            {[
              { metric: '$5M+', label: 'Average savings per trial' },
              { metric: '90%', label: 'Site success rate achieved' },
              { metric: '48hrs', label: 'From protocol to ranked sites' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="w-14 h-14 bg-slate-800/80 rounded-2xl flex items-center justify-center flex-shrink-0 border border-slate-700/50">
                  <span className="text-cyan-400 font-bold text-sm">{item.metric}</span>
                </div>
                <span className="text-slate-300">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <button onClick={onBack} className="lg:hidden flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm mb-8 w-fit">
            <ArrowLeft size={16} />
            Back to home
          </button>

          <div className="mb-8">
            <h1 className="text-2xl font-bold text-white mb-2">
              {mode === 'signup' ? 'Create your account' : 'Welcome back'}
            </h1>
            <p className="text-slate-400 text-sm">
              {mode === 'signup'
                ? '14-day free trial, no credit card required.'
                : 'Sign in to your ProtocolMatch AI dashboard.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Full Name</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Dr. Sarah Chen"
                    required
                    className="w-full bg-slate-900 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Company / Organization</label>
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="ACME Pharmaceuticals"
                    className="w-full bg-slate-900 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-colors"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                required
                className="w-full bg-slate-900 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'signup' ? 'At least 8 characters' : 'Your password'}
                  required
                  minLength={mode === 'signup' ? 8 : undefined}
                  className="w-full bg-slate-900 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-4 py-3 pr-11 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-xl">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-700 disabled:text-slate-500 text-white font-semibold py-3 px-4 rounded-xl text-sm transition-colors flex items-center justify-center gap-2 mt-2"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                mode === 'signup' ? 'Create Account' : 'Sign In'
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <span className="text-slate-500 text-sm">
              {mode === 'signup' ? 'Already have an account? ' : "Don't have an account? "}
            </span>
            <button
              onClick={() => onModeChange(mode === 'signup' ? 'login' : 'signup')}
              className="text-cyan-400 hover:text-cyan-300 text-sm font-medium transition-colors"
            >
              {mode === 'signup' ? 'Sign In' : 'Start Free Trial'}
            </button>
          </div>

          {mode === 'signup' && (
            <p className="text-xs text-slate-500 text-center mt-4">
              By creating an account, you agree to our Terms of Service and Privacy Policy. HIPAA-compliant · No credit card required.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
