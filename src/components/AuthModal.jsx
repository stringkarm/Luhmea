import React, { useState } from 'react';
import { X, Sparkles, UserPlus, LogIn } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SPECIALTY_OPTIONS } from '../data/categories';

export default function AuthModal() {
  const { authModalOpen, setAuthModalOpen, users, signIn, registerUser } = useApp();
  const [mode, setMode] = useState('signin');
  const [emailInput, setEmailInput] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [bio, setBio] = useState('');
  const [selectedSpecialties, setSelectedSpecialties] = useState(['Beginner cook']);

  if (!authModalOpen) return null;

  const toggleSpecialty = (spec) => {
    setSelectedSpecialties((prev) =>
      prev.includes(spec) ? prev.filter((s) => s !== spec) : [...prev, spec]
    );
  };

  const handleSignInSubmit = (e) => {
    e.preventDefault();
    signIn(emailInput);
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    registerUser({
      displayName,
      username,
      email: regEmail,
      bio,
      specialties: selectedSpecialties,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-espresso-deep/50 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-lg rounded-3xl bg-cream p-6 shadow-elevated sm:p-8">
        <button
          onClick={() => setAuthModalOpen(false)}
          className="absolute right-5 top-5 rounded-full p-2 text-espresso/60 hover:bg-espresso/10 hover:text-espresso"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-caramel/15 px-3 py-1 text-xs font-semibold text-caramel-dark">
            <Sparkles className="h-3.5 w-3.5" />
            Luhmea Kitchen Access
          </span>
          <h2 className="mt-2 font-display text-2xl font-bold text-espresso">
            {mode === 'signin' ? 'Sign in to your kitchen' : 'Create your creator profile'}
          </h2>
          <p className="mt-1 text-sm text-coffee">
            Save recipes, track 3D cooking achievements, and publish your specialties.
          </p>
        </div>

        <div className="mb-5 flex rounded-2xl bg-cream-dark p-1">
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
          <div>
            <form onSubmit={handleSignInSubmit} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-coffee">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="mika@luhmea.app"
                  className="w-full rounded-2xl border border-espresso/15 bg-white px-4 py-2.5 text-sm text-espresso outline-none focus:border-caramel"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-2xl bg-espresso py-3 text-sm font-semibold text-cream transition hover:bg-espresso-light"
              >
                Sign In with Email
              </button>
            </form>

            <div className="mt-5 border-t border-espresso/10 pt-4">
              <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-coffee">
                Quick Demo Profiles
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {users.slice(0, 4).map((u) => (
                  <button
                    key={u.id}
                    onClick={() => signIn(u.id)}
                    className="flex items-center gap-2.5 rounded-2xl border border-espresso/10 bg-white p-2.5 text-left transition hover:border-caramel hover:shadow-soft"
                  >
                    <img src={u.avatar} alt="" className="h-9 w-9 rounded-full object-cover" />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-espresso">{u.displayName}</p>
                      <p className="truncate text-[11px] text-coffee">
                        @{u.username} • {u.role === 'admin' ? 'Admin' : 'Creator'}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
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
                  className="w-full rounded-2xl border border-espresso/15 bg-white px-3.5 py-2 text-sm outline-none focus:border-caramel"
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
                  className="w-full rounded-2xl border border-espresso/15 bg-white px-3.5 py-2 text-sm outline-none focus:border-caramel"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-coffee">Email</label>
              <input
                type="email"
                required
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder="alex@example.com"
                className="w-full rounded-2xl border border-espresso/15 bg-white px-3.5 py-2 text-sm outline-none focus:border-caramel"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-coffee">Short Bio</label>
              <input
                type="text"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Home barista and weekend baker"
                className="w-full rounded-2xl border border-espresso/15 bg-white px-3.5 py-2 text-sm outline-none focus:border-caramel"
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
                          : 'border border-espresso/15 bg-white text-coffee hover:border-caramel'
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
              className="mt-2 w-full rounded-2xl bg-caramel py-3 text-sm font-semibold text-white transition hover:bg-caramel-dark"
            >
              Join Luhmea Community
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
