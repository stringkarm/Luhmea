import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { APP_CONFIG } from './config/appConfig';
import Navbar from './components/Navbar';
import AuthModal from './components/AuthModal';
import HomePage from './pages/HomePage';
import RecipeExplorerPage from './pages/RecipeExplorerPage';
import RecipeDetailPage from './pages/RecipeDetailPage';
import SimulatorPage from './pages/SimulatorPage';
import CommunityPage from './pages/CommunityPage';
import CreatorProfilePage from './pages/CreatorProfilePage';
import PublishRecipePage from './pages/PublishRecipePage';
import MyKitchenPage from './pages/MyKitchenPage';
import AdminPage from './pages/AdminPage';

function ToastBanner() {
  const { toast } = useApp();
  if (!toast) return null;

  const colors =
    toast.type === 'error'
      ? 'bg-rose-600/90 text-white'
      : toast.type === 'info'
      ? 'bg-espresso/90 text-cream'
      : 'bg-sage-dark/90 text-white';

  return (
    <div className="fixed bottom-5 right-5 z-50">
      <div className={`rounded-2xl border border-white/30 px-5 py-3 text-xs font-semibold shadow-elevated backdrop-blur-xl ${colors}`}>
        {toast.message}
      </div>
    </div>
  );
}

function Footer() {
  return (
    <footer className="mt-16 border-t border-white/50 bg-white/45 py-10 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
        <div>
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:justify-start">
            <p className="font-display text-lg font-bold text-espresso">{APP_CONFIG.name}</p>
            <span className="rounded-full border border-white/60 bg-white/75 px-2.5 py-0.5 text-[11px] font-semibold text-caramel-dark">
              {APP_CONFIG.version} • {APP_CONFIG.releaseDate}
            </span>
          </div>
          <p className="mt-1 text-xs text-coffee">{APP_CONFIG.tagline}</p>
        </div>

        <div className="flex flex-col items-center gap-1 sm:items-end">
          <p className="text-xs font-semibold text-espresso">
            Developed by: <span className="text-caramel-dark">{APP_CONFIG.developer}</span>
          </p>
          <p className="text-xs text-coffee">
            Support:{' '}
            <a
              href={`mailto:${APP_CONFIG.supportEmail}`}
              className="font-medium text-espresso underline decoration-caramel/50 hover:text-caramel-dark"
            >
              {APP_CONFIG.supportEmail}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-gradient-to-br from-[#FBF8F2] via-[#F7F3EB] to-[#EDE3D3] text-espresso">
          {/* Ambient Glassmorphism Background Orbs */}
          <div className="pointer-events-none fixed -left-32 -top-32 h-96 w-96 rounded-full bg-caramel/20 blur-3xl" />
          <div className="pointer-events-none fixed right-0 top-1/3 h-96 w-96 rounded-full bg-sage/25 blur-3xl" />
          <div className="pointer-events-none fixed bottom-0 left-1/4 h-80 w-80 rounded-full bg-caramel-light/20 blur-3xl" />

          <Navbar />
          <main className="relative z-10 flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/explore" element={<RecipeExplorerPage />} />
              <Route path="/recipe/:id" element={<RecipeDetailPage />} />
              <Route path="/simulator" element={<SimulatorPage />} />
              <Route path="/simulator/:recipeId" element={<SimulatorPage />} />
              <Route path="/community" element={<CommunityPage />} />
              <Route path="/creator/:id" element={<CreatorProfilePage />} />
              <Route path="/publish" element={<PublishRecipePage />} />
              <Route path="/edit/:recipeId" element={<PublishRecipePage />} />
              <Route path="/my-kitchen" element={<MyKitchenPage />} />
              <Route path="/admin" element={<AdminPage />} />
            </Routes>
          </main>
          <Footer />
          <AuthModal />
          <ToastBanner />
        </div>
      </BrowserRouter>
    </AppProvider>
  );
}
