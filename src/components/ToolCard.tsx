import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Star } from 'lucide-react';
import type { ToolDefinition } from '../types/tool';
import { getCategoryTheme } from '../config/categoryThemes';
import { getCategoryMeta } from '../config/toolsRegistry';
import { ToolIcon } from './ToolIcon';

interface ToolCardProps {
  tool: ToolDefinition;
  isFavorite?: boolean;
  onToggleFavorite?: (slug: string) => void;
}

export const ToolCard: React.FC<ToolCardProps> = ({
  tool,
  isFavorite = false,
  onToggleFavorite,
}) => {
  const category = getCategoryMeta(tool.category);
  const theme = getCategoryTheme(tool.category);

  return (
    <article
      className={`toolnest-card toolnest-surface-sheen group relative flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-5 hover:shadow-[0_10px_28px_-14px_rgba(15,23,42,0.16)] dark:border-slate-800/90 dark:bg-[#0f1624] dark:hover:shadow-[0_14px_32px_-16px_rgba(0,0,0,0.65)] ${theme.cardHoverBorder}`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-lg border transition-colors duration-150 ${theme.iconSurface} ${theme.iconHoverSurface}`}
          >
            <ToolIcon name={tool.iconName} className="h-[18px] w-[18px]" aria-hidden="true" />
          </div>

          {onToggleFavorite && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onToggleFavorite(tool.slug);
              }}
              aria-label={
                isFavorite
                  ? `Remove ${tool.name} from favourites`
                  : `Add ${tool.name} to favourites`
              }
              aria-pressed={isFavorite}
              className="relative z-10 inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-amber-500 dark:hover:bg-slate-800/80"
            >
              <Star
                className={`h-4 w-4 transition-transform duration-150 ${
                  isFavorite ? 'scale-105 fill-amber-400 text-amber-500' : ''
                }`}
              />
            </button>
          )}
        </div>

        <h3
          className={`mt-4 font-display text-[15px] font-semibold tracking-tight text-slate-950 transition-colors dark:text-slate-100 ${theme.titleHoverText}`}
        >
          <Link
            to={`/tools/${tool.slug}`}
            className="after:absolute after:inset-0 focus:outline-none"
          >
            {tool.name}
          </Link>
        </h3>

        <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-slate-600 dark:text-slate-400">
          {tool.shortDescription}
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800/80 dark:text-slate-400">
        <div className="flex min-w-0 items-center gap-1.5 truncate">
          <span className={`truncate font-medium ${theme.accentText}`}>
            {category?.shortName || tool.category}
          </span>
          {tool.popular && (
            <>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                ·
              </span>
              <span className="text-slate-500 dark:text-slate-400">Popular</span>
            </>
          )}
        </div>
        <span
          aria-hidden="true"
          className={`inline-flex shrink-0 items-center gap-1 font-medium text-slate-700 transition-transform duration-150 group-hover:translate-x-0.5 dark:text-slate-300 ${theme.titleHoverText}`}
        >
          <span>Open</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </article>
  );
};
