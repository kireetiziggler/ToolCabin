import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { getCategoryTheme } from '../config/categoryThemes';
import { TOOLS_REGISTRY, TOOL_CATEGORIES, searchTools } from '../config/toolsRegistry';
import type { CategoryId } from '../types/tool';
import { usePageSEO } from '../hooks/usePageSEO';
import { ToolCard } from '../components/ToolCard';
import { ToolIcon } from '../components/ToolIcon';

interface DirectoryPageProps {
  recentSlugs: string[];
  favoriteSlugs: string[];
  onToggleFavorite: (slug: string) => void;
}

type ViewFilter = 'all' | 'popular' | 'recent' | 'favorites';
type SortMode = 'default' | 'az' | 'za';

export const DirectoryPage: React.FC<DirectoryPageProps> = ({
  recentSlugs,
  favoriteSlugs,
  onToggleFavorite,
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const initialFilter = (searchParams.get('filter') as ViewFilter) || 'all';

  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all'>('all');
  const [viewFilter, setViewFilter] = useState<ViewFilter>(
    ['all', 'popular', 'recent', 'favorites'].includes(initialFilter) ? initialFilter : 'all'
  );
  const [sortMode, setSortMode] = useState<SortMode>('default');

  usePageSEO({
    title: 'All Tools Directory – ToolCabin',
    description: `Browse and search all ${TOOLS_REGISTRY.length} free online utilities on ToolCabin across PDF, Image, Video, Audio, Indian Financial Calculators, Land Converters, Resume & Developer categories.`,
    canonicalPath: '/directory',
  });

  const filteredTools = useMemo(() => {
    let list = query.trim() ? searchTools(query) : [...TOOLS_REGISTRY];

    if (selectedCategory !== 'all') {
      list = list.filter((t) => t.category === selectedCategory);
    }

    if (viewFilter === 'popular') {
      list = list.filter((t) => t.popular);
    } else if (viewFilter === 'recent') {
      const order = new Map(recentSlugs.map((slug, idx) => [slug, idx]));
      list = list
        .filter((t) => order.has(t.slug))
        .sort((a, b) => (order.get(a.slug) ?? 999) - (order.get(b.slug) ?? 999));
    } else if (viewFilter === 'favorites') {
      const favSet = new Set(favoriteSlugs);
      list = list.filter((t) => favSet.has(t.slug));
    }

    if (sortMode === 'az') {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortMode === 'za') {
      list = [...list].sort((a, b) => b.name.localeCompare(a.name));
    }

    return list;
  }, [query, selectedCategory, viewFilter, sortMode, recentSlugs, favoriteSlugs]);

  const handleFilterClick = (next: ViewFilter) => {
    setViewFilter(next);
    const params = new URLSearchParams(searchParams);
    if (next === 'all') params.delete('filter');
    else params.set('filter', next);
    setSearchParams(params, { replace: true });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          All Tools Directory
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 sm:mt-2 dark:text-slate-400">
          Search by tool name or what you want to accomplish across all {TOOLS_REGISTRY.length} available utilities.
        </p>
      </div>

      {/* Controls Bar */}
      <div className="mb-6 space-y-3.5 sm:space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative min-w-0 flex-1 md:max-w-lg">
            <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tools (e.g. merge pdf, hra, ankanam, regex, mp3)..."
              className="min-h-[44px] w-full rounded-xl border border-slate-300/90 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 transition-colors focus:border-blue-600 focus:outline-none dark:border-slate-700/90 dark:bg-[#0f1624] dark:text-slate-100"
            />
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            <div className="no-scrollbar flex max-w-full items-center gap-1 overflow-x-auto rounded-xl border border-slate-200/80 bg-slate-100/90 p-1 dark:border-slate-800 dark:bg-[#0f1624]">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'popular', label: 'Popular' },
                  { id: 'recent', label: `Recent (${recentSlugs.length})` },
                  { id: 'favorites', label: `Favourites (${favoriteSlugs.length})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleFilterClick(tab.id)}
                  className={`shrink-0 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition-colors sm:py-1.5 ${
                    viewFilter === tab.id
                      ? 'bg-white text-slate-950 shadow-xs dark:bg-slate-800 dark:text-white'
                      : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <select
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              aria-label="Sort tools"
              className="min-h-[40px] w-full rounded-xl border border-slate-300/90 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 sm:w-auto dark:border-slate-700/90 dark:bg-[#0f1624] dark:text-slate-200"
            >
              <option value="default">Sort: Featured</option>
              <option value="az">Sort: A → Z</option>
              <option value="za">Sort: Z → A</option>
            </select>
          </div>
        </div>

        {/* Category Filter Buttons */}
        <div className="no-scrollbar -mx-4 flex flex-nowrap gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`shrink-0 whitespace-nowrap rounded-lg border px-3 py-2 text-xs font-semibold transition-colors sm:py-1.5 ${
              selectedCategory === 'all'
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-slate-200/90 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#0f1624] dark:text-slate-300 dark:hover:bg-slate-800/80'
            }`}
          >
            All Categories
          </button>
          {TOOL_CATEGORIES.map((cat) => {
            const theme = getCategoryTheme(cat.id);
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-2 text-xs font-semibold transition-colors sm:py-1.5 ${
                  active
                    ? `${theme.solidBadge} border-transparent`
                    : 'border-slate-200/90 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#0f1624] dark:text-slate-300 dark:hover:bg-slate-800/80'
                }`}
              >
                <ToolIcon
                  name={cat.iconName}
                  className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-white' : theme.filterIconText}`}
                  aria-hidden="true"
                />
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Count */}
      <p className="mb-4 font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
        Showing {filteredTools.length} of {TOOLS_REGISTRY.length} tools
      </p>

      {filteredTools.length === 0 ? (
        <div className="toolnest-surface-sheen rounded-2xl border border-slate-200/90 bg-white p-12 text-center dark:border-slate-800 dark:bg-[#0f1624]">
          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
            No tools match your current filter.
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {viewFilter === 'favorites'
              ? 'Click the star icon on any tool card to save it to your favourites.'
              : viewFilter === 'recent'
              ? 'Open any tool and it will appear here for quick access.'
              : 'Try broadening your search terms or clearing the category filter.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedCategory('all');
              handleFilterClick('all');
            }}
            className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredTools.map((tool) => (
            <ToolCard
              key={tool.slug}
              tool={tool}
              isFavorite={favoriteSlugs.includes(tool.slug)}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      )}
    </div>
  );
};
