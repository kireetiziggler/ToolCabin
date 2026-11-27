import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { getCategoryTheme } from '../config/categoryThemes';
import { getCategoryMeta, getToolsByCategory } from '../config/toolsRegistry';
import type { CategoryId } from '../types/tool';
import { ToolMetadata } from '../utils/generateMetadata';
import { AdSlot } from '../components/AdSlot';
import { ToolCard } from '../components/ToolCard';
import { ToolIcon } from '../components/ToolIcon';

interface CategoryPageProps {
  favoriteSlugs: string[];
  onToggleFavorite: (slug: string) => void;
}

export const CategoryPage: React.FC<CategoryPageProps> = ({
  favoriteSlugs,
  onToggleFavorite,
}) => {
  const { categoryId } = useParams<{ categoryId: string }>();
  const meta = getCategoryMeta(categoryId as CategoryId);
  const tools = meta ? getToolsByCategory(meta.id) : [];
  const theme = meta ? getCategoryTheme(meta.id) : null;

  if (!meta || !theme) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:py-20">
        <ToolMetadata
          title="Category Not Found | ToolCabin"
          description="Explore all free online utilities on ToolCabin."
          canonicalPath="/directory"
        />
        <h1 className="text-2xl font-bold">Category Not Found</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          The requested utility category does not exist.
        </p>
        <Link
          to="/directory"
          className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Browse All Tools
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      <ToolMetadata category={meta} categoryTools={tools} />

      <nav
        aria-label="Breadcrumb"
        className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 sm:mb-5 dark:text-slate-400"
      >
        <Link to="/" className="hover:text-slate-900 dark:hover:text-white">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5 shrink-0" />
        <Link to="/directory" className="hover:text-slate-900 dark:hover:text-white">
          All Tools
        </Link>
        <ChevronRight className="h-3.5 w-3.5 shrink-0" />
        <span className="font-medium text-slate-900 dark:text-slate-100">{meta.name}</span>
      </nav>

      <div className="mb-6 flex items-start gap-3.5 sm:mb-8 sm:gap-4">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl shadow-md sm:h-12 sm:w-12 ${theme.solidBadge}`}
        >
          <ToolIcon name={meta.iconName} className="h-5 w-5 sm:h-6 sm:w-6" />
        </div>
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl dark:text-white">
            {meta.name}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600 sm:mt-1.5 dark:text-slate-400">
            {meta.description} ·{' '}
            <span className={`font-mono font-semibold tabular-nums ${theme.accentText}`}>
              {tools.length}
            </span>{' '}
            available {tools.length === 1 ? 'tool' : 'tools'}.
          </p>
        </div>
      </div>

      <AdSlot placement="category-top" />

      <div className="grid gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
        {tools.map((tool) => (
          <ToolCard
            key={tool.slug}
            tool={tool}
            isFavorite={favoriteSlugs.includes(tool.slug)}
            onToggleFavorite={onToggleFavorite}
          />
        ))}
      </div>
    </div>
  );
};
