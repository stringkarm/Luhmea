import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Coffee,
  Compass,
  Box,
  Users,
  ChefHat,
  ShieldCheck,
  PlusCircle,
  Menu,
  X,
  LogOut,
  LogIn,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Navbar() {
  const { currentUser, signOut, setAuthModalOpen } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const navItems = [
    { to: '/explore', label: 'Explore Recipes', icon: Compass },
    { to: '/simulator', label: '3D Kitchen', icon: Box },
    { to: '/community', label: 'Community', icon: Users },
    { to: '/my-kitchen', label: 'My Kitchen', icon: ChefHat },
  ];

  if (currentUser?.role === 'admin') {
    navItems.push({ to: '/admin', label: 'Admin', icon: ShieldCheck });
  }

  return (
    <header className="sticky top-0 z-40 border-b border-espresso/10 bg-cream/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-espresso text-cream shadow-soft transition-transform group-hover:scale-105">
            <Coffee className="h-5 w-5 text-caramel-light" />
          </div>
          <div>
            <span className="font-display text-xl font-bold tracking-tight text-espresso">Luhmea</span>
            <p className="hidden text-[11px] font-medium tracking-wide text-coffee sm:block">
              Learn it. Make it. Share it.
            </p>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-espresso text-cream shadow-soft'
                      : 'text-espresso/80 hover:bg-espresso/5 hover:text-espresso'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="hidden items-center gap-2.5 md:flex">
          <button
            onClick={() => navigate('/publish')}
            className="flex items-center gap-1.5 rounded-full bg-caramel px-4 py-2 text-sm font-semibold text-white shadow-soft transition hover:bg-caramel-dark"
          >
            <PlusCircle className="h-4 w-4" />
            Share Recipe
          </button>

          {currentUser ? (
            <div className="flex items-center gap-2 rounded-full border border-espresso/15 bg-white py-1 pl-1.5 pr-3 shadow-sm">
              <Link to={`/creator/${currentUser.id}`} className="flex items-center gap-2">
                <img
                  src={currentUser.avatar}
                  alt={currentUser.displayName}
                  className="h-7 w-7 rounded-full object-cover"
                />
                <span className="text-xs font-semibold text-espresso">{currentUser.displayName.split(' ')[0]}</span>
              </Link>
              <button
                onClick={signOut}
                title="Sign out"
                className="ml-1 rounded-full p-1 text-espresso/50 hover:bg-cream hover:text-espresso"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setAuthModalOpen(true)}
              className="flex items-center gap-1.5 rounded-full border border-espresso/20 bg-white px-4 py-2 text-sm font-semibold text-espresso transition hover:bg-espresso hover:text-cream"
            >
              <LogIn className="h-4 w-4" />
              Sign In
            </button>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="rounded-xl p-2 text-espresso hover:bg-espresso/5 md:hidden"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-espresso/10 bg-cream px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                      isActive ? 'bg-espresso text-cream' : 'text-espresso hover:bg-espresso/5'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </NavLink>
              );
            })}
            <button
              onClick={() => {
                setMobileOpen(false);
                navigate('/publish');
              }}
              className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-caramel px-4 py-2.5 text-sm font-semibold text-white"
            >
              <PlusCircle className="h-4 w-4" />
              Share Your Recipe
            </button>
            {currentUser ? (
              <div className="mt-2 flex items-center justify-between rounded-xl bg-white p-3">
                <Link
                  to={`/creator/${currentUser.id}`}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5"
                >
                  <img src={currentUser.avatar} alt="" className="h-8 w-8 rounded-full object-cover" />
                  <div>
                    <p className="text-sm font-semibold text-espresso">{currentUser.displayName}</p>
                    <p className="text-xs text-coffee">@{currentUser.username}</p>
                  </div>
                </Link>
                <button onClick={signOut} className="text-xs font-semibold text-coffee underline">
                  Sign out
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setMobileOpen(false);
                  setAuthModalOpen(true);
                }}
                className="mt-2 rounded-xl border border-espresso/20 bg-white py-2.5 text-sm font-semibold text-espresso"
              >
                Sign In / Create Account
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
