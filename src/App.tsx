import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useToolPreferences } from './hooks/useToolPreferences';
import { AppLayout } from './layouts/AppLayout';
import { CategoryPage } from './pages/CategoryPage';
import { DirectoryPage } from './pages/DirectoryPage';
import { HomePage } from './pages/HomePage';
import {
  AboutPage,
  ContactFeedbackPage,
  CookiePolicyPage,
  DisclaimerPage,
  PrivacyPolicyPage,
  TermsPage,
} from './pages/PolicyPages';
import { ToolPage } from './pages/ToolPage';

class RootErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || 'Unexpected rendering error.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-6 text-center text-slate-900 dark:bg-slate-950 dark:text-slate-100">
          <h1 className="text-xl font-bold">Something went wrong</h1>
          <p className="mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
            {this.state.message}
          </p>
          <button
            type="button"
            onClick={() => window.location.assign('/')}
            className="mt-5 rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Return to ToolCabin Home
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const {
    theme,
    toggleTheme,
    recentSlugs,
    favoriteSlugs,
    recordToolVisit,
    toggleFavorite,
  } = useToolPreferences();

  return (
    <RootErrorBoundary>
      <BrowserRouter>
        <AppLayout theme={theme} onToggleTheme={toggleTheme}>
          <Routes>
            <Route
              path="/"
              element={
                <HomePage
                  recentSlugs={recentSlugs}
                  favoriteSlugs={favoriteSlugs}
                  onToggleFavorite={toggleFavorite}
                />
              }
            />
            <Route
              path="/directory"
              element={
                <DirectoryPage
                  recentSlugs={recentSlugs}
                  favoriteSlugs={favoriteSlugs}
                  onToggleFavorite={toggleFavorite}
                />
              }
            />
            <Route
              path="/categories/:categoryId"
              element={
                <CategoryPage
                  favoriteSlugs={favoriteSlugs}
                  onToggleFavorite={toggleFavorite}
                />
              }
            />
            <Route
              path="/tools/:slug"
              element={
                <ToolPage
                  favoriteSlugs={favoriteSlugs}
                  onToggleFavorite={toggleFavorite}
                  onRecordVisit={recordToolVisit}
                />
              }
            />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/privacy" element={<PrivacyPolicyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/cookies" element={<CookiePolicyPage />} />
            <Route path="/disclaimer" element={<DisclaimerPage />} />
            <Route path="/contact" element={<ContactFeedbackPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppLayout>
      </BrowserRouter>
    </RootErrorBoundary>
  );
}
