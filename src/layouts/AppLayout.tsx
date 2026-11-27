import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  Grid2x2,
  Home,
  Menu,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { getCategoryTheme } from '../config/categoryThemes';
import {
  getCategoryMeta,
  searchTools,
  TOOL_CATEGORIES,
  TOOLS_REGISTRY,
} from '../config/toolsRegistry';
import type { ThemeMode } from '../hooks/useToolPreferences';
import { ConsentBanner } from '../components/ConsentBanner';
import { DownloadStatusToast } from '../components/DownloadStatusToast';
import { OfflineIndicator } from '../components/OfflineIndicator';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { PWAUpdatePrompt } from '../components/PWAUpdatePrompt';
import { ToolIcon } from '../components/ToolIcon';
import { TopProgressBar } from '../components/TopProgressBar';
import {
  exitAndroidApp,
  hideNativeSplash,
  registerAndroidBackHandler,
  syncNativeChrome,
} from '../platform/nativeBridge';

interface AppLayoutProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  children: React.ReactNode;
}

const NAV_LINKS = [
  { label: 'Home', to: '/', match: (p: string, s: string) => p === '/' && !s },
  {
    label: 'All Tools',
    to: '/directory',
    match: (p: string, s: string) => p === '/directory' && !s.includes('popular'),
  },
  {
    label: 'Categories',
    to: '/#categories',
    match: (p: string) => p.startsWith('/categories'),
  },
  {
    label: 'Popular',
    to: '/directory?filter=popular',
    match: (p: string, s: string) => p === '/directory' && s.includes('popular'),
  },
  { label: 'About', to: '/about', match: (p: string) => p === '/about' },
];

export const AppLayout: React.FC<AppLayoutProps> = ({ theme, onToggleTheme, children }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [exitHintVisible, setExitHintVisible] = useState(false);
  const lastBackPressRef = useRef<number>(0);
  const exitHintTimerRef = useRef<number | null>(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Sync native Android splash screen & status bar chrome with active light/dark theme
  useEffect(() => {
    void hideNativeSplash();
  }, []);

  useEffect(() => {
    void syncNativeChrome(theme);
  }, [theme]);

  // Android hardware / gesture back button support inside Capacitor
  useEffect(() => {
    const unsubscribe = registerAndroidBackHandler(() => {
      if (searchOpen) {
        setSearchOpen(false);
        return;
      }
      if (mobileMenuOpen) {
        setMobileMenuOpen(false);
        return;
      }
      if (location.pathname !== '/' || location.search || location.hash) {
        navigate(-1);
        return;
      }
      const now = Date.now();
      if (now - lastBackPressRef.current < 2000) {
        void exitAndroidApp();
        return;
      }
      lastBackPressRef.current = now;
      setExitHintVisible(true);
      if (exitHintTimerRef.current) {
        window.clearTimeout(exitHintTimerRef.current);
      }
      exitHintTimerRef.current = window.setTimeout(() => {
        setExitHintVisible(false);
      }, 2000);
    });

    return () => {
      unsubscribe();
      if (exitHintTimerRef.current) {
        window.clearTimeout(exitHintTimerRef.current);
      }
    };
  }, [searchOpen, mobileMenuOpen, location.pathname, location.search, location.hash, navigate]);

  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
    if (!location.hash) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const quickResults = useMemo(() => {
    if (!query.trim()) {
      return TOOLS_REGISTRY.filter((t) => t.popular).slice(0, 7);
    }
    return searchTools(query).slice(0, 8);
  }, [query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, searchOpen]);

  const openSelectedTool = (slug: string) => {
    navigate(`/tools/${slug}`);
    setSearchOpen(false);
    setQuery('');
  };

  return (
    <div className="flex min-h-screen w-full max-w-full flex-col overflow-x-clip bg-[#f8fafc] text-slate-900 dark:bg-[#090d16] dark:text-slate-100">
      <TopProgressBar />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-blue-600 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>

      {/* Compact Responsive 3-zone Top Bar */}
      <header className="no-print safe-pt sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#090d16]/90">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-3 sm:h-16 sm:gap-6 sm:px-6 lg:gap-8 lg:px-8">
          {/* Zone 1: Single-line Brand wordmark */}
          <Link
            to="/"
            className="flex shrink-0 items-center gap-2 whitespace-nowrap font-display text-base font-extrabold tracking-tight text-slate-950 sm:gap-2.5 sm:text-lg dark:text-white"
          >
            <img
              src="/icon.svg"
              alt=""
              width={28}
              height={28}
              className="h-7 w-7 rounded-lg shadow-xs"
            />
            <span>ToolCabin</span>
          </Link>

          {/* Zone 2: 5 clean single-line navigation links (desktop/tablet) */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex lg:gap-7 dark:text-slate-300"
          >
            {NAV_LINKS.map((item) => {
              const isActive = item.match(location.pathname, location.search);
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`relative shrink-0 whitespace-nowrap py-1 transition-colors ${
                    isActive
                      ? 'font-semibold text-slate-950 dark:text-white'
                      : 'hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[19px] h-[2px] bg-blue-600 dark:bg-blue-400"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Compact Touch-Friendly Action Controls */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Open quick tool search"
              className="inline-flex h-10 min-w-[40px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-slate-200/90 bg-slate-50/90 px-2.5 text-xs font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-100 hover:text-slate-950 sm:px-3 dark:border-slate-800 dark:bg-[#0f1624] dark:text-slate-300 dark:hover:border-slate-700 dark:hover:text-white"
            >
              <Search className="h-4 w-4 text-slate-400" aria-hidden="true" />
              <span className="hidden sm:inline">Search tools</span>
              <kbd className="hidden rounded border border-slate-300/80 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-500 lg:inline dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
                Ctrl K
              </kbd>
            </button>

            <PWAInstallButton />

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200/90 bg-white text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:bg-[#0f1624] dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200/90 bg-white text-slate-700 md:hidden dark:border-slate-800 dark:bg-[#0f1624] dark:text-slate-200"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="max-h-[75vh] overflow-y-auto border-t border-slate-200 bg-white px-4 py-4 md:hidden dark:border-slate-800 dark:bg-[#090d16]">
            <nav aria-label="Mobile navigation" className="flex flex-col space-y-1 text-sm font-medium">
              <Link
                to="/"
                className="flex min-h-[44px] items-center rounded-lg px-3 text-slate-900 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-900"
              >
                Home
              </Link>
              <Link
                to="/directory"
                className="flex min-h-[44px] items-center rounded-lg px-3 text-slate-900 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-900"
              >
                All Tools
              </Link>
              <Link
                to="/directory?filter=popular"
                className="flex min-h-[44px] items-center rounded-lg px-3 text-slate-900 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-900"
              >
                Popular Tools
              </Link>
              <Link
                to="/directory?filter=recent"
                className="flex min-h-[44px] items-center rounded-lg px-3 text-slate-900 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-900"
              >
                Recently Used
              </Link>
              <Link
                to="/about"
                className="flex min-h-[44px] items-center rounded-lg px-3 text-slate-900 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-900"
              >
                About &amp; Mobile App
              </Link>
            </nav>
            <div className="mt-4 border-t border-slate-200 pt-3 dark:border-slate-800">
              <p className="px-3 text-xs font-medium text-slate-500 dark:text-slate-400">
                Categories
              </p>
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                {TOOL_CATEGORIES.map((cat) => {
                  const catTheme = getCategoryTheme(cat.id);
                  return (
                    <Link
                      key={cat.id}
                      to={`/categories/${cat.id}`}
                      className="flex min-h-[42px] items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-900"
                    >
                      <ToolIcon
                        name={cat.iconName}
                        className={`h-3.5 w-3.5 shrink-0 ${catTheme.filterIconText}`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{cat.name}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Keyboard-Navigable Command Palette */}
      {searchOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Quick tool search"
          className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/65 px-3 pt-12 backdrop-blur-xs sm:px-4 sm:pt-24"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="toolnest-surface-sheen w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0f1624]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3.5 dark:border-slate-800">
              <Search
                className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400"
                aria-hidden="true"
              />
              <input
                type="search"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setActiveIndex((prev) =>
                      quickResults.length ? (prev + 1) % quickResults.length : 0
                    );
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setActiveIndex((prev) =>
                      quickResults.length
                        ? (prev - 1 + quickResults.length) % quickResults.length
                        : 0
                    );
                  } else if (e.key === 'Enter' && quickResults[activeIndex]) {
                    e.preventDefault();
                    openSelectedTool(quickResults[activeIndex].slug);
                  }
                }}
                placeholder="Search tools (e.g. compress pdf, ankanam, salary)..."
                className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-2 sm:max-h-96">
              <div className="flex items-center justify-between px-3 py-1.5 text-xs text-slate-500 dark:text-slate-400">
                <span>{query.trim() ? 'Matching tools' : 'Popular shortcuts'}</span>
                <span className="font-mono text-[11px] tabular-nums">
                  {quickResults.length} shown
                </span>
              </div>

              {quickResults.length === 0 ? (
                <p className="px-3 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                  No matching tools found for &ldquo;{query}&rdquo;.
                </p>
              ) : (
                <ul className="mt-1 space-y-0.5">
                  {quickResults.map((tool, idx) => {
                    const cat = getCategoryMeta(tool.category);
                    const catTheme = getCategoryTheme(tool.category);
                    const selected = idx === activeIndex;
                    return (
                      <li key={tool.slug}>
                        <button
                          type="button"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => openSelectedTool(tool.slug)}
                          className={`flex min-h-[48px] w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                            selected
                              ? 'bg-slate-100 text-slate-950 dark:bg-slate-800/90 dark:text-white'
                              : 'text-slate-800 hover:bg-slate-100/80 dark:text-slate-200 dark:hover:bg-slate-800/70'
                          }`}
                        >
                          <div
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                              selected
                                ? `${catTheme.solidBadge} border-transparent`
                                : catTheme.iconSurface
                            }`}
                          >
                            <ToolIcon name={tool.iconName} className="h-4 w-4" aria-hidden="true" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <p className="truncate text-sm font-semibold">{tool.name}</p>
                              <span
                                aria-hidden="true"
                                className="text-xs text-slate-300 dark:text-slate-700"
                              >
                                ·
                              </span>
                              <span className="truncate text-xs text-slate-500 dark:text-slate-400">
                                {cat?.shortName || tool.category}
                              </span>
                            </div>
                            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                              {tool.shortDescription}
                            </p>
                          </div>
                          <ArrowRight
                            className={`h-4 w-4 shrink-0 transition-opacity ${
                              selected ? 'text-blue-600 opacity-100 dark:text-blue-400' : 'opacity-0'
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="hidden items-center justify-between border-t border-slate-100 bg-slate-50/80 px-4 py-2 text-[11px] text-slate-500 sm:flex dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
              <span>Use arrow keys to navigate · Enter to open</span>
              <span>Esc to close</span>
            </div>
          </div>
        </div>
      )}

      <main id="main-content" className="min-w-0 flex-1">
        {children}
      </main>

      {/* Architectural Footer (extra bottom spacing on mobile for bottom thumb nav) */}
      <footer className="no-print mt-16 border-t border-slate-200/80 bg-white pb-20 md:mt-20 md:pb-0 dark:border-slate-800/80 dark:bg-[#090d16]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
            <div>
              <Link
                to="/"
                className="flex items-center gap-2.5 font-display text-base font-extrabold tracking-tight text-slate-950 dark:text-white"
              >
                <img src="/icon.svg" alt="" width={24} height={24} className="h-6 w-6 rounded-md" />
                <span>ToolCabin</span>
              </Link>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Everything you need. One simple toolbox. Free, local-first online utilities built for mobile and desktop.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-950 dark:text-slate-100">
                Popular Categories
              </h3>
              <ul className="mt-3.5 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
                <li>
                  <Link
                    to="/categories/pdf-tools"
                    className="transition-colors hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    PDF Tools
                  </Link>
                </li>
                <li>
                  <Link
                    to="/categories/image-tools"
                    className="transition-colors hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    Image Tools
                  </Link>
                </li>
                <li>
                  <Link
                    to="/categories/calculators"
                    className="transition-colors hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    Indian Financial Calculators
                  </Link>
                </li>
                <li>
                  <Link
                    to="/categories/unit-converters"
                    className="transition-colors hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    Land &amp; Unit Converters
                  </Link>
                </li>
                <li>
                  <Link
                    to="/categories/resume-career"
                    className="transition-colors hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    Resume &amp; ATS Tools
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-950 dark:text-slate-100">Explore</h3>
              <ul className="mt-3.5 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
                <li>
                  <Link
                    to="/directory"
                    className="transition-colors hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    All Tools Directory
                  </Link>
                </li>
                <li>
                  <Link
                    to="/directory?filter=popular"
                    className="transition-colors hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    Popular Tools
                  </Link>
                </li>
                <li>
                  <Link
                    to="/directory?filter=recent"
                    className="transition-colors hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    Recently Used
                  </Link>
                </li>
                <li>
                  <Link
                    to="/about"
                    className="transition-colors hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    About &amp; Android App
                  </Link>
                </li>
                <li>
                  <Link
                    to="/contact"
                    className="transition-colors hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    Contact &amp; Feedback
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-950 dark:text-slate-100">
                Policies &amp; Disclosures
              </h3>
              <ul className="mt-3.5 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
                <li>
                  <Link
                    to="/privacy"
                    className="transition-colors hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link
                    to="/terms"
                    className="transition-colors hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link
                    to="/cookies"
                    className="transition-colors hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    Cookie Policy
                  </Link>
                </li>
                <li>
                  <Link
                    to="/disclaimer"
                    className="transition-colors hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    Disclaimer &amp; Ad Disclosure
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-slate-200/80 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center dark:border-slate-800/80 dark:text-slate-400">
            <p>© {new Date().getFullYear()} ToolCabin. All rights reserved.</p>
            <p>Local-first processing · PWA &amp; Capacitor Android Ready</p>
          </div>
        </div>
      </footer>

      {/* Ergonomic Mobile Thumb-Zone Bottom Tab Bar (phones only) */}
      <nav
        aria-label="Mobile quick navigation"
        className="no-print pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/90 bg-white/95 backdrop-blur-md md:hidden dark:border-slate-800/90 dark:bg-[#090d16]/95"
      >
        <div className="grid h-14 grid-cols-4 items-center">
          <Link
            to="/"
            className={`flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
              location.pathname === '/'
                ? 'text-blue-600 dark:text-blue-400'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Home className="h-5 w-5" aria-hidden="true" />
            <span>Home</span>
          </Link>

          <Link
            to="/directory"
            className={`flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
              location.pathname === '/directory' && !location.search.includes('popular')
                ? 'text-blue-600 dark:text-blue-400'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Grid2x2 className="h-5 w-5" aria-hidden="true" />
            <span>All Tools</span>
          </Link>

          <Link
            to="/directory?filter=popular"
            className={`flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
              location.search.includes('popular')
                ? 'text-blue-600 dark:text-blue-400'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Compass className="h-5 w-5" aria-hidden="true" />
            <span>Popular</span>
          </Link>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-slate-600 transition-colors hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
          >
            <Search className="h-5 w-5" aria-hidden="true" />
            <span>Search</span>
          </button>
        </div>
      </nav>

      {exitHintVisible && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-full bg-slate-900/95 px-4 py-2 text-xs font-medium text-white shadow-lg dark:bg-slate-800"
        >
          Press back again to exit ToolCabin
        </div>
      )}

      <PWAUpdatePrompt />
      <DownloadStatusToast />
      <ConsentBanner />
      <OfflineIndicator />
    </div>
  );
};
