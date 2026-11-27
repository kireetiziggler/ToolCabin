import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Layers,
  Search,
  ShieldCheck,
  Smartphone,
  Zap,
} from 'lucide-react';
import { getCategoryTheme } from '../config/categoryThemes';
import {
  TOOLS_REGISTRY,
  TOOL_CATEGORIES,
  getCategoryMeta,
  getToolsByCategory,
  searchTools,
} from '../config/toolsRegistry';
import { ToolMetadata } from '../utils/generateMetadata';
import { AdSlot } from '../components/AdSlot';
import { ToolCard } from '../components/ToolCard';
import { ToolIcon } from '../components/ToolIcon';

interface HomePageProps {
  recentSlugs: string[];
  favoriteSlugs: string[];
  onToggleFavorite: (slug: string) => void;
}

const HERO_IMAGE_PATH = '/src/assets/images/hero_precision_toolbox_1795798384761.jpg';
const PRIVACY_IMAGE_PATH = '/src/assets/images/privacy_local_vault_1795798386126.jpg';

const POPULAR_SUGGESTIONS = [
  { label: 'Compress PDF', slug: 'pdf-compressor' },
  { label: 'CTC Salary', slug: 'salary-calculator' },
  { label: 'Ankanam to Sq Ft', slug: 'land-converter' },
  { label: 'Resume Builder', slug: 'resume-builder' },
  { label: 'ATS Checker', slug: 'ats-checker' },
  { label: 'USD to INR', slug: 'currency-converter' },
  { label: 'MP3 Cutter', slug: 'mp3-cutter' },
];

type SpotlightTab = 'popular' | 'documents' | 'india-finance' | 'media-career';

const SPOTLIGHT_TABS: Array<{ id: SpotlightTab; label: string }> = [
  { id: 'popular', label: 'Most Popular' },
  { id: 'documents', label: 'PDF & Images' },
  { id: 'india-finance', label: 'India Finance & Land' },
  { id: 'media-career', label: 'Career, Media & Dev' },
];

export const HomePage: React.FC<HomePageProps> = ({
  recentSlugs,
  favoriteSlugs,
  onToggleFavorite,
}) => {
  const [heroQuery, setHeroQuery] = useState('');
  const [spotlightTab, setSpotlightTab] = useState<SpotlightTab>('popular');
  const [heroImgError, setHeroImgError] = useState(false);
  const [privacyImgError, setPrivacyImgError] = useState(false);
  const navigate = useNavigate();

  const liveMatches = useMemo(() => {
    if (!heroQuery.trim()) return [];
    return searchTools(heroQuery).slice(0, 6);
  }, [heroQuery]);

  const spotlightTools = useMemo(() => {
    if (spotlightTab === 'documents') {
      return TOOLS_REGISTRY.filter(
        (t) => t.category === 'pdf-tools' || t.category === 'image-tools'
      ).slice(0, 8);
    }
    if (spotlightTab === 'india-finance') {
      return TOOLS_REGISTRY.filter(
        (t) =>
          t.category === 'calculators' ||
          t.category === 'unit-converters' ||
          t.category === 'currency-tools'
      )
        .filter((t) =>
          [
            'salary-calculator',
            'income-tax-calculator',
            'land-converter',
            'currency-converter',
            'emi-calculator',
            'sip-calculator',
            'gst-calculator',
            'hra-calculator',
          ].includes(t.slug)
        )
        .slice(0, 8);
    }
    if (spotlightTab === 'media-career') {
      return TOOLS_REGISTRY.filter((t) =>
        [
          'resume-builder',
          'ats-checker',
          'video-compressor',
          'mp3-cutter',
          'json-formatter',
          'qr-code-generator',
          'markdown-previewer',
          'youtube-link-assistant',
        ].includes(t.slug)
      ).slice(0, 8);
    }
    return TOOLS_REGISTRY.filter((t) => t.popular).slice(0, 8);
  }, [spotlightTab]);

  const recentTools = useMemo(
    () =>
      recentSlugs
        .map((s) => TOOLS_REGISTRY.find((t) => t.slug === s))
        .filter((t): t is NonNullable<typeof t> => Boolean(t))
        .slice(0, 4),
    [recentSlugs]
  );

  return (
    <div className="min-w-0">
      <ToolMetadata
        title="ToolCabin – Every Tool You Need. One Place."
        description="Convert, compress, calculate, create and organize with ToolCabin. Free, privacy-first online PDF, image, video, audio, financial, land area, currency, career, and developer tools."
        canonicalPath="/"
      />

      {/* Editorial Responsive Hero */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-white dark:border-slate-800/80 dark:bg-[#090d16]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(148,163,184,0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.07)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_80%_70%_at_30%_0%,#000_50%,transparent_100%)]"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Left Column: Typography + Universal Search */}
            <div className="flex min-w-0 flex-col justify-center lg:col-span-7">
              <p className="text-xs font-medium tracking-wide text-blue-600 dark:text-blue-400">
                {TOOLS_REGISTRY.length} free utilities · Local-first privacy · Zero sign-up
              </p>

              <h1
                className="mt-3 max-w-2xl font-display text-[2rem] leading-[1.1] font-extrabold tracking-[-0.03em] text-slate-950 sm:mt-4 sm:text-5xl lg:text-[3.5rem] lg:leading-[1.06] dark:text-white"
                style={{ textWrap: 'balance' }}
              >
                Every Tool You Need. One Place.
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-600 sm:mt-5 sm:text-[17px] dark:text-slate-400">
                Convert, compress, calculate, create and organize. Precision browser-native utilities crafted for phones, tablets, and desktops—completely free.
              </p>

              {/* Mobile-Fitted Command Search Box */}
              <div className="relative mt-6 max-w-xl sm:mt-8">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (liveMatches[0]) {
                      navigate(`/tools/${liveMatches[0].slug}`);
                    } else if (heroQuery.trim()) {
                      navigate(`/directory?q=${encodeURIComponent(heroQuery.trim())}`);
                    }
                  }}
                  className="flex items-center rounded-xl border border-slate-300/90 bg-white p-1.5 shadow-[0_8px_30px_-14px_rgba(15,23,42,0.14)] transition-colors focus-within:border-blue-600 focus-within:ring-4 focus-within:ring-blue-600/10 dark:border-slate-700/90 dark:bg-[#0f1624] dark:shadow-none dark:focus-within:border-blue-500"
                >
                  <Search
                    className="ml-2.5 h-4 w-4 shrink-0 text-slate-400 sm:ml-3 sm:h-5 sm:w-5"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={heroQuery}
                    onChange={(e) => setHeroQuery(e.target.value)}
                    aria-label="Search tools"
                    placeholder="What do you want to do today?"
                    className="min-w-0 flex-1 bg-transparent px-2.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none sm:px-3 sm:text-[15px] dark:text-slate-100"
                  />
                  <button
                    type="submit"
                    className="min-h-[42px] shrink-0 whitespace-nowrap rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 sm:px-5 sm:text-sm"
                  >
                    <span className="sm:hidden">Go</span>
                    <span className="hidden sm:inline">Find Tool</span>
                  </button>
                </form>

                {/* Instant Results Popover */}
                {liveMatches.length > 0 && (
                  <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0f1624]">
                    <ul className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {liveMatches.map((tool) => {
                        const cat = getCategoryMeta(tool.category);
                        const catTheme = getCategoryTheme(tool.category);
                        return (
                          <li key={tool.slug}>
                            <Link
                              to={`/tools/${tool.slug}`}
                              className="flex min-h-[52px] items-center justify-between gap-3 px-3.5 py-2.5 transition-colors hover:bg-slate-50 sm:px-4 dark:hover:bg-slate-800/70"
                            >
                              <div className="flex min-w-0 items-center gap-3">
                                <div
                                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${catTheme.iconSurface}`}
                                >
                                  <ToolIcon
                                    name={tool.iconName}
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                  />
                                </div>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                                      {tool.name}
                                    </p>
                                    <span
                                      aria-hidden="true"
                                      className="hidden text-slate-300 sm:inline dark:text-slate-700"
                                    >
                                      ·
                                    </span>
                                    <span className="hidden truncate text-xs text-slate-500 sm:inline dark:text-slate-400">
                                      {cat?.shortName}
                                    </span>
                                  </div>
                                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                                    {tool.shortDescription}
                                  </p>
                                </div>
                              </div>
                              <ArrowRight
                                className="h-4 w-4 shrink-0 text-slate-400"
                                aria-hidden="true"
                              />
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}

                {/* Clean Inline Task Suggestions */}
                <div className="mt-3.5 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-slate-500 sm:mt-4 sm:gap-x-2.5 dark:text-slate-400">
                  <span className="font-medium text-slate-400 dark:text-slate-500">Quick launch:</span>
                  {POPULAR_SUGGESTIONS.map((item, idx) => (
                    <React.Fragment key={item.slug}>
                      <Link
                        to={`/tools/${item.slug}`}
                        className="py-0.5 font-medium text-slate-700 underline-offset-4 transition-colors hover:text-blue-600 hover:underline dark:text-slate-300 dark:hover:text-blue-400"
                      >
                        {item.label}
                      </Link>
                      {idx < POPULAR_SUGGESTIONS.length - 1 && (
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                          ·
                        </span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Studio Precision Visual */}
            <div className="min-w-0 lg:col-span-5">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-100 sm:aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[280px] dark:border-slate-800 dark:bg-slate-900">
                {!heroImgError ? (
                  <img
                    src={HERO_IMAGE_PATH}
                    alt="Precision anodized aluminum measurement dial, optical glass prism, and architectural drafting tools representing ToolCabin utilities"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-slate-50 to-blue-50 p-8 text-center dark:from-slate-900 dark:via-slate-900 dark:to-slate-800">
                    <Layers className="h-10 w-10 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                    <p className="mt-3 font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                      ToolCabin Precision Workspace
                    </p>
                  </div>
                )}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-transparent p-4 pt-12 text-white sm:p-5 sm:pt-14">
                  <p className="font-display text-sm font-semibold tracking-tight">
                    Engineered for immediate utility
                  </p>
                  <p className="mt-0.5 text-xs text-slate-200/90">
                    PDFs, media, Indian finance, regional land units, and developer tools in one quiet workspace.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Full-Width 4-Column Capability Strip */}
          <dl className="mt-10 grid grid-cols-2 gap-4 border-t border-slate-200/80 pt-7 sm:mt-12 sm:gap-6 sm:pt-8 lg:grid-cols-4 dark:border-slate-800/80">
            <div className="min-w-0">
              <dt className="text-xs text-slate-500 dark:text-slate-400">Available Utilities</dt>
              <dd className="mt-1 font-mono text-xl font-bold tracking-tight text-slate-950 tabular-nums sm:text-2xl dark:text-white">
                {TOOLS_REGISTRY.length}
              </dd>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Across all 12 categories
              </p>
            </div>
            <div className="min-w-0">
              <dt className="text-xs text-slate-500 dark:text-slate-400">Server File Storage</dt>
              <dd className="mt-1 font-mono text-xl font-bold tracking-tight text-slate-950 tabular-nums sm:text-2xl dark:text-white">
                0 bytes
              </dd>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Files stay on your device
              </p>
            </div>
            <div className="min-w-0">
              <dt className="text-xs text-slate-500 dark:text-slate-400">Indian Tax &amp; Land</dt>
              <dd className="mt-1 font-mono text-xl font-bold tracking-tight text-slate-950 tabular-nums sm:text-2xl dark:text-white">
                FY 25–26
              </dd>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                36 &amp; 72 sq ft Ankanam presets
              </p>
            </div>
            <div className="min-w-0">
              <dt className="text-xs text-slate-500 dark:text-slate-400">Live Currency Cache</dt>
              <dd className="mt-1 font-mono text-xl font-bold tracking-tight text-slate-950 tabular-nums sm:text-2xl dark:text-white">
                15 min
              </dd>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Free ECB &amp; Open ER-API feeds
              </p>
            </div>
          </dl>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Recently Used Strip */}
        {recentTools.length > 0 && (
          <section className="pt-12 sm:pt-14">
            <div className="mb-5 flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-bold tracking-tight text-slate-950 dark:text-white">
                Recently Used
              </h2>
              <Link
                to="/directory?filter=recent"
                className="shrink-0 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
              >
                View history
              </Link>
            </div>
            <div className="grid gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
              {recentTools.map((tool) => (
                <ToolCard
                  key={tool.slug}
                  tool={tool}
                  isFavorite={favoriteSlugs.includes(tool.slug)}
                  onToggleFavorite={onToggleFavorite}
                />
              ))}
            </div>
          </section>
        )}

        {/* Featured & Curated Workbench Spotlight */}
        <section className="py-12 sm:py-16">
          <div className="mb-6 flex flex-col justify-between gap-4 sm:mb-7 lg:flex-row lg:items-end">
            <div className="min-w-0">
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-[28px] dark:text-white">
                Featured Tools
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                Jump directly into our highest-utility instruments or switch collections by workflow.
              </p>
            </div>

            {/* Horizontally Scrollable Segmented Tabs on Mobile */}
            <div
              role="tablist"
              aria-label="Featured tool collections"
              className="no-scrollbar flex max-w-full items-center gap-1 overflow-x-auto rounded-xl border border-slate-200/90 bg-slate-100/80 p-1 sm:flex-wrap dark:border-slate-800 dark:bg-[#0f1624]"
            >
              {SPOTLIGHT_TABS.map((tab) => {
                const active = spotlightTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSpotlightTab(tab.id)}
                    className={`min-h-[38px] shrink-0 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-white text-slate-950 shadow-xs dark:bg-slate-800 dark:text-white'
                        : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
            {spotlightTools.map((tool) => (
              <ToolCard
                key={tool.slug}
                tool={tool}
                isFavorite={favoriteSlugs.includes(tool.slug)}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
          </div>

          <div className="mt-6 flex justify-end">
            <Link
              to="/directory"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 transition-colors hover:text-blue-700 hover:underline dark:text-blue-400"
            >
              <span>Browse all {TOOLS_REGISTRY.length} tools in the directory</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>

        <AdSlot placement="homepage-mid" />

        {/* Twelve Categories Grid with Editorial Numbering */}
        <section
          id="categories"
          className="scroll-mt-20 border-t border-slate-200/80 py-12 sm:py-16 dark:border-slate-800/80"
        >
          <div className="mb-7 flex flex-col justify-between gap-2 sm:mb-8 sm:flex-row sm:items-end">
            <div className="min-w-0">
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-[28px] dark:text-white">
                Twelve Focused Categories
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                Modular tool suites organized cleanly by discipline—no clutter, no installation.
              </p>
            </div>
            <Link
              to="/directory"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400"
            >
              <span>Open full directory</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
            {TOOL_CATEGORIES.map((cat, idx) => {
              const catTools = getToolsByCategory(cat.id);
              const theme = getCategoryTheme(cat.id);
              const previewNames = catTools
                .slice(0, 2)
                .map((t) => t.name)
                .join(' · ');
              return (
                <Link
                  key={cat.id}
                  to={`/categories/${cat.id}`}
                  className={`toolnest-card toolnest-surface-sheen group flex min-w-0 flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-5 hover:shadow-[0_10px_28px_-14px_rgba(15,23,42,0.14)] dark:border-slate-800/90 dark:bg-[#0f1624] ${theme.cardHoverBorder}`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors duration-150 ${theme.iconSurface} ${theme.iconHoverSurface}`}
                      >
                        <ToolIcon name={cat.iconName} className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <span className="font-mono text-xs text-slate-400 tabular-nums dark:text-slate-500">
                        {String(idx + 1).padStart(2, '0')} · {catTools.length}{' '}
                        {catTools.length === 1 ? 'tool' : 'tools'}
                      </span>
                    </div>

                    <h3
                      className={`mt-4 flex items-center justify-between gap-2 font-display text-base font-semibold tracking-tight text-slate-950 transition-colors dark:text-slate-100 ${theme.titleHoverText}`}
                    >
                      <span className="truncate">{cat.name}</span>
                      <ArrowUpRight
                        className={`h-4 w-4 shrink-0 text-slate-300 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 dark:text-slate-600 ${theme.titleHoverText}`}
                        aria-hidden="true"
                      />
                    </h3>

                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {cat.description}
                    </p>
                  </div>

                  {previewNames && (
                    <p className="mt-4 truncate border-t border-slate-100 pt-3 text-[11px] text-slate-500 dark:border-slate-800/80 dark:text-slate-400">
                      {previewNames}
                    </p>
                  )}
                </Link>
              );
            })}
          </div>
        </section>

        {/* Architecture & Privacy Editorial Section */}
        <section className="border-t border-slate-200/80 py-12 sm:py-16 dark:border-slate-800/80">
          <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="min-w-0 lg:col-span-5">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-900 lg:aspect-auto lg:h-full lg:min-h-[240px] dark:border-slate-800">
                {!privacyImgError ? (
                  <img
                    src={PRIVACY_IMAGE_PATH}
                    alt="Optical glass cube resting on dark anodized aluminum representing browser-local privacy architecture"
                    referrerPolicy="no-referrer"
                    onError={() => setPrivacyImgError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-slate-900 p-8 text-slate-300">
                    <ShieldCheck className="h-12 w-12 text-blue-400" aria-hidden="true" />
                  </div>
                )}
              </div>
            </div>

            <div className="flex min-w-0 flex-col justify-center lg:col-span-7">
              <h2
                className="font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl dark:text-white"
                style={{ textWrap: 'balance' }}
              >
                Built for speed, mathematical rigor, and private local execution.
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
                ToolCabin is engineered so heavy file engines run directly inside your browser rather than uploading your private PDFs, resumes, photos, or media clips to remote servers.
              </p>

              <div className="mt-7 grid gap-6 sm:mt-8 sm:grid-cols-3">
                <div className="space-y-2">
                  <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-200/80 bg-emerald-50 text-emerald-600 dark:border-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-400">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-sm font-semibold text-slate-950 dark:text-slate-100">
                    Local-First Privacy
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    PDFs, images, audio, video, and resumes process directly on your device—never saved on third-party servers.
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-amber-200/80 bg-amber-50 text-amber-600 dark:border-amber-500/25 dark:bg-amber-500/15 dark:text-amber-400">
                    <Zap className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-sm font-semibold text-slate-950 dark:text-slate-100">
                    Lazy-Loaded Engines
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    Document and media processors load only when opened, keeping initial loads light across mobile networks.
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-blue-200/80 bg-blue-50 text-blue-600 dark:border-blue-500/25 dark:bg-blue-500/15 dark:text-blue-400">
                    <Smartphone className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-sm font-semibold text-slate-950 dark:text-slate-100">
                    Installable Android &amp; PWA App
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    Install ToolCabin directly on Android, iPhone, or desktop—and package effortlessly for Google Play via TWA.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
