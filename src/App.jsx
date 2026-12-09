import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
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
      ? 'bg-rose-600 text-white'
      : toast.type === 'info'
      ? 'bg-espresso text-cream'
      : 'bg-sage-dark text-white';

  return (
    <div className="fixed bottom-5 right-5 z-50">
      <div className={`rounded-2xl px-5 py-3 text-xs font-semibold shadow-elevated ${colors}`}>
        {toast.message}
      </div>
    </div>
  );
}

function Footer() {
  return (
    <footer className="mt-16 border-t border-espresso/10 bg-cream-dark/50 py-10">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
        <div>
          <p className="font-display text-lg font-bold text-espresso">Luhmea</p>
          <p className="text-xs text-coffee">Learn it. Make it. Share it. • 3D Cooking & Beverage Community</p>
        </div>
        <p className="text-xs text-coffee/80">
          Built with React, Tailwind CSS, Framer Motion & Three.js
        </p>
      </div>
    </footer>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <div className="flex min-h-screen flex-col bg-cream text-espresso">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/explore" element={<RecipeExplorerPage />} />
              <Route path="/recipe/:id" element={<RecipeDetailPage />} />
              <Route path="/simulator" element={<SimulatorPage />} />
              <Route path="/simulator/:recipeId" element={<SimulatorPage />} />
              <Route path="/community" element={<CommunityPage />} />
              <Route path="/creator/:id" element={<CreatorProfilePage />} />
              <Route path="/publish" element={<PublishRecipePage />} />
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
