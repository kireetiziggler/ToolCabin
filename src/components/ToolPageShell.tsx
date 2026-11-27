import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Globe, ShieldCheck, Star } from 'lucide-react';
import type { ToolDefinition } from '../types/tool';
import { getCategoryTheme } from '../config/categoryThemes';
import { getCategoryMeta, getToolsByCategory } from '../config/toolsRegistry';
import { ToolMetadata } from '../utils/generateMetadata';
import { AdSlot } from './AdSlot';
import { ToolCard } from './ToolCard';
import { ToolIcon } from './ToolIcon';

interface ToolPageShellProps {
  tool: ToolDefinition;
  isFavorite: boolean;
  onToggleFavorite: (slug: string) => void;
  onRecordVisit: (slug: string) => void;
  children: React.ReactNode;
}

export const ToolPageShell: React.FC<ToolPageShellProps> = ({
  tool,
  isFavorite,
  onToggleFavorite,
  onRecordVisit,
  children,
}) => {
  const categoryMeta = getCategoryMeta(tool.category);
  const categoryTheme = getCategoryTheme(tool.category);
  const relatedTools = getToolsByCategory(tool.category)
    .filter((t) => t.slug !== tool.slug)
    .slice(0, 4);

  useEffect(() => {
    onRecordVisit(tool.slug);
  }, [tool.slug, onRecordVisit]);

  return (
    <div className="mx-auto w-full min-w-0 max-w-6xl px-3.5 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Dynamic Per-Tool SEO Title, Meta Description, Canonical, OG, Twitter & Schema.org JSON-LD */}
      <ToolMetadata tool={tool} category={categoryMeta} />

      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 sm:mb-5 dark:text-slate-400"
      >
        <Link to="/" className="hover:text-slate-900 dark:hover:text-slate-100">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <Link
          to={`/categories/${tool.category}`}
          className="hover:text-slate-900 dark:hover:text-slate-100"
        >
          {categoryMeta?.name || tool.category}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="truncate font-medium text-slate-900 dark:text-slate-100">{tool.name}</span>
      </nav>

      {/* Tool Header */}
      <div className="mb-5 flex flex-col gap-4 sm:mb-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3.5 sm:gap-4">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl shadow-md sm:h-12 sm:w-12 ${categoryTheme.solidBadge}`}
          >
            <ToolIcon name={tool.iconName} className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl dark:text-white">
              {tool.name}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
              {tool.shortDescription}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onToggleFavorite(tool.slug)}
          aria-pressed={isFavorite}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 self-start whitespace-nowrap rounded-lg border border-slate-200/90 bg-white px-4 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#0f1624] dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <Star className={`h-4 w-4 ${isFavorite ? 'fill-amber-400 text-amber-500' : ''}`} />
          <span>{isFavorite ? 'Saved to Favourites' : 'Save Favourite'}</span>
        </button>
      </div>

      {/* Honest Privacy / Network Disclosure Banner */}
      {tool.localProcessing ? (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-3.5 py-3 text-xs leading-relaxed text-emerald-900 sm:mb-6 sm:items-center sm:px-4 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-200">
          <ShieldCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 sm:mt-0 dark:text-emerald-400"
            aria-hidden="true"
          />
          <span>
            Your files are processed on your device whenever supported. We do not store your processed documents.
          </span>
        </div>
      ) : (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-slate-200/90 bg-slate-100/80 px-3.5 py-3 text-xs leading-relaxed text-slate-700 sm:mb-6 sm:items-center sm:px-4 dark:border-slate-800 dark:bg-[#0f1624] dark:text-slate-300">
          <Globe
            className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 sm:mt-0 dark:text-blue-400"
            aria-hidden="true"
          />
          <span>{tool.externalApiDisclosure}</span>
        </div>
      )}

      {/* Active Tool Workspace */}
      <section
        aria-label={`${tool.name} Workspace`}
        className="toolnest-surface-sheen min-w-0 overflow-x-auto rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_8px_30px_-18px_rgba(15,23,42,0.12)] sm:p-7 lg:p-8 dark:border-slate-800/90 dark:bg-[#0f1624] dark:shadow-none"
      >
        {children}
      </section>

      {/* Documentation: How to use, Supported Formats & Limitations */}
      <div className="mt-10 grid gap-8 border-t border-slate-200 pt-8 sm:mt-12 sm:pt-10 lg:grid-cols-2 dark:border-slate-800">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            How to use {tool.name}
          </h2>
          <ol className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {tool.howToSteps.map((step, index) => (
              <li key={index} className="flex gap-3">
                <span className={`font-mono text-xs font-semibold ${categoryTheme.accentText}`}>
                  0{index + 1}.
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Supported formats &amp; limitations
          </h2>
          <div className="mt-4 space-y-4 text-sm text-slate-600 dark:text-slate-400">
            <div>
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-200">
                Supported formats
              </h3>
              <ul className="mt-1.5 list-disc space-y-1 pl-5">
                {tool.supportedFormats.map((fmt, idx) => (
                  <li key={idx}>{fmt}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-200">
                Important notes &amp; limitations
              </h3>
              <ul className="mt-1.5 list-disc space-y-1 pl-5">
                {tool.limitations.map((lim, idx) => (
                  <li key={idx}>{lim}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* FAQs */}
      <section className="mt-10 border-t border-slate-200 pt-8 sm:pt-10 dark:border-slate-800">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Frequently asked questions
        </h2>
        <dl className="mt-5 grid gap-6 sm:grid-cols-2">
          {tool.faqs.map((faq, idx) => (
            <div key={idx}>
              <dt className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {faq.question}
              </dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {faq.answer}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Related Tools */}
      {relatedTools.length > 0 && (
        <section className="mt-10 border-t border-slate-200 pt-8 sm:mt-12 sm:pt-10 dark:border-slate-800">
          <div className="mb-5 flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              More in {categoryMeta?.name}
            </h2>
            <Link
              to={`/categories/${tool.category}`}
              className="shrink-0 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              View all
            </Link>
          </div>
          <div className="grid gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
            {relatedTools.map((rel) => (
              <ToolCard key={rel.slug} tool={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Responsive Monetization Slot (clearly separated below tool content) */}
      <AdSlot placement="tool-footer" />
    </div>
  );
};
