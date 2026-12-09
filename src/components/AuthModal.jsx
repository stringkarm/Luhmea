import React, { useState } from 'react';
import { X, Sparkles, UserPlus, LogIn, Mail, KeyRound } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SPECIALTY_OPTIONS } from '../data/categories';
import { APP_CONFIG } from '../config/appConfig';
import { isSupabaseConfigured } from '../lib/supabaseClient';

export default function AuthModal() {
  const { authModalOpen, setAuthModalOpen, signIn, registerUser, resetPassword } = useApp();
  const [mode, setMode] = useState('signin'); // 'signin' | 'register' | 'forgot'
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [forgotEmail, setForgotEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [bio, setBio] = useState('');
  const [selectedSpecialties, setSelectedSpecialties] = useState(['Beginner cook']);
  const [loading, setLoading] = useState(false);

  if (!authModalOpen) return null;

  const toggleSpecialty = (spec) => {
    setSelectedSpecialties((prev) =>
      prev.includes(spec) ? prev.filter((s) => s !== spec) : [...prev, spec]
    );
  };

  const handleSignInSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await signIn(emailInput, passwordInput);
    setLoading(false);
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const ok = await registerUser({
      displayName,
      username,
      email: regEmail,
      password: regPassword,
      bio,
      specialties: selectedSpecialties,
    });
    setLoading(false);
    if (ok) {
      setEmailInput(regEmail);
      setPasswordInput('');
      setMode('signin');
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const ok = await resetPassword(forgotEmail, newPassword);
    setLoading(false);
    if (ok) {
      setEmailInput(forgotEmail);
      setPasswordInput('');
      setNewPassword('');
      setMode('signin');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-espresso-deep/45 p-4 backdrop-blur-md">
      <div className="relative w-full max-w-lg rounded-[2rem] border border-white/60 bg-cream/85 p-6 shadow-elevated backdrop-blur-2xl sm:p-8">
        <button
          onClick={() => setAuthModalOpen(false)}
          className="absolute right-5 top-5 rounded-full p-2 text-espresso/60 hover:bg-white/60 hover:text-espresso"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-6">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/60 bg-white/70 px-3 py-1 text-xs font-semibold text-caramel-dark backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5" />
            Luhmea Account
          </span>
          <h2 className="mt-2 font-display text-2xl font-bold text-espresso">
            {mode === 'signin'
              ? 'Sign in to your kitchen'
              : mode === 'register'
              ? 'Create your creator account'
              : 'Reset your password'}
          </h2>
          <p className="mt-1 text-sm text-coffee">
            Save recipes, track 3D cooking achievements, and publish your specialties.
          </p>
        </div>

        <div className="mb-5 flex rounded-2xl border border-white/50 bg-white/45 p-1 backdrop-blur-sm">
          <button
            onClick={() => setMode('signin')}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-sm font-semibold transition ${
              mode === 'signin' ? 'bg-white text-espresso shadow-sm' : 'text-coffee'
            }`}
          >
            <LogIn className="h-4 w-4" /> Sign In
          </button>
          <button
            onClick={() => setMode('register')}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-sm font-semibold transition ${
              mode === 'register' ? 'bg-white text-espresso shadow-sm' : 'text-coffee'
            }`}
          >
            <UserPlus className="h-4 w-4" /> Create Account
          </button>
        </div>

        {mode === 'signin' ? (
          <form onSubmit={handleSignInSubmit} className="space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-coffee">
                Email Address
              </label>
              <input
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-2xl border border-white/60 bg-white/80 px-4 py-2.5 text-sm text-espresso outline-none focus:border-caramel"
              />
            </div>
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-coffee">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setForgotEmail(emailInput);
                    setMode('forgot');
                  }}
                  className="text-xs font-semibold text-caramel-dark hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <input
                type="password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-2xl border border-white/60 bg-white/80 px-4 py-2.5 text-sm text-espresso outline-none focus:border-caramel"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl bg-espresso py-3 text-sm font-semibold text-cream transition hover:bg-espresso-light disabled:opacity-50"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        ) : mode === 'forgot' ? (
          <form onSubmit={handleForgotSubmit} className="space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-coffee">
                Registered Email Address
              </label>
              <input
                type="email"
                required
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-2xl border border-white/60 bg-white/80 px-4 py-2.5 text-sm text-espresso outline-none focus:border-caramel"
              />
            </div>
            {!isSupabaseConfigured && (
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-coffee">
                  New Password (min 6 chars)
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-2xl border border-white/60 bg-white/80 px-4 py-2.5 text-sm text-espresso outline-none focus:border-caramel"
                />
              </div>
            )}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-espresso py-3 text-sm font-semibold text-cream transition hover:bg-espresso-light disabled:opacity-50"
            >
              <KeyRound className="h-4 w-4" />
              {loading
                ? 'Sending...'
                : isSupabaseConfigured
                ? 'Send Password Reset Email'
                : 'Update Password'}
            </button>
            <button
              type="button"
              onClick={() => setMode('signin')}
              className="w-full text-center text-xs font-semibold text-coffee hover:text-espresso hover:underline"
            >
              ← Back to Sign In
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit} className="space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-coffee">Display Name</label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="w-full rounded-2xl border border-white/60 bg-white/80 px-3.5 py-2 text-sm outline-none focus:border-caramel"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-coffee">Username</label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="alexbrews"
                  className="w-full rounded-2xl border border-white/60 bg-white/80 px-3.5 py-2 text-sm outline-none focus:border-caramel"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-coffee">Email</label>
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="alex@example.com"
                  className="w-full rounded-2xl border border-white/60 bg-white/80 px-3.5 py-2 text-sm outline-none focus:border-caramel"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-coffee">Password (min 6 chars)</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-2xl border border-white/60 bg-white/80 px-3.5 py-2 text-sm outline-none focus:border-caramel"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-coffee">Short Bio</label>
              <input
                type="text"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Home barista and weekend baker"
                className="w-full rounded-2xl border border-white/60 bg-white/80 px-3.5 py-2 text-sm outline-none focus:border-caramel"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-coffee">Your Specialties</label>
              <div className="flex flex-wrap gap-1.5">
                {SPECIALTY_OPTIONS.map((spec) => {
                  const active = selectedSpecialties.includes(spec);
                  return (
                    <button
                      type="button"
                      key={spec}
                      onClick={() => toggleSpecialty(spec)}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                        active
                          ? 'bg-espresso text-cream'
                          : 'border border-white/60 bg-white/70 text-coffee hover:border-caramel'
                      }`}
                    >
                      {spec}
                    </button>
                  );
                })}
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="mt-2 w-full rounded-2xl bg-caramel py-3 text-sm font-semibold text-white transition hover:bg-caramel-dark disabled:opacity-50"
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
        )}

        <div className="mt-5 flex items-center justify-center gap-1.5 border-t border-espresso/10 pt-4 text-[11px] text-coffee">
          <Mail className="h-3.5 w-3.5 text-caramel-dark" />
          <span>
            Need help? Contact{' '}
            <a href={`mailto:${APP_CONFIG.supportEmail}`} className="font-semibold text-espresso underline">
              {APP_CONFIG.supportEmail}
            </a>
          </span>
        </div>
      </div>
    </div>
  );
}
