import type { CategoryId } from '../types/tool';

export interface CategoryColorTheme {
  iconSurface: string;
  iconHoverSurface: string;
  solidBadge: string;
  cardHoverBorder: string;
  titleHoverText: string;
  accentText: string;
  filterIconText: string;
}

export const CATEGORY_THEMES: Record<CategoryId, CategoryColorTheme> = {
  'pdf-tools': {
    iconSurface:
      'border-rose-200/80 bg-rose-50 text-rose-600 dark:border-rose-500/25 dark:bg-rose-500/15 dark:text-rose-400',
    iconHoverSurface:
      'group-hover:border-rose-600 group-hover:bg-rose-600 group-hover:text-white dark:group-hover:border-rose-500 dark:group-hover:bg-rose-500',
    solidBadge: 'bg-rose-600 text-white shadow-rose-600/25',
    cardHoverBorder: 'hover:border-rose-500/50 dark:hover:border-rose-500/50',
    titleHoverText: 'group-hover:text-rose-600 dark:group-hover:text-rose-400',
    accentText: 'text-rose-600 dark:text-rose-400',
    filterIconText: 'text-rose-600 dark:text-rose-400',
  },
  'image-tools': {
    iconSurface:
      'border-violet-200/80 bg-violet-50 text-violet-600 dark:border-violet-500/25 dark:bg-violet-500/15 dark:text-violet-400',
    iconHoverSurface:
      'group-hover:border-violet-600 group-hover:bg-violet-600 group-hover:text-white dark:group-hover:border-violet-500 dark:group-hover:bg-violet-500',
    solidBadge: 'bg-violet-600 text-white shadow-violet-600/25',
    cardHoverBorder: 'hover:border-violet-500/50 dark:hover:border-violet-500/50',
    titleHoverText: 'group-hover:text-violet-600 dark:group-hover:text-violet-400',
    accentText: 'text-violet-600 dark:text-violet-400',
    filterIconText: 'text-violet-600 dark:text-violet-400',
  },
  'video-tools': {
    iconSurface:
      'border-fuchsia-200/80 bg-fuchsia-50 text-fuchsia-600 dark:border-fuchsia-500/25 dark:bg-fuchsia-500/15 dark:text-fuchsia-400',
    iconHoverSurface:
      'group-hover:border-fuchsia-600 group-hover:bg-fuchsia-600 group-hover:text-white dark:group-hover:border-fuchsia-500 dark:group-hover:bg-fuchsia-500',
    solidBadge: 'bg-fuchsia-600 text-white shadow-fuchsia-600/25',
    cardHoverBorder: 'hover:border-fuchsia-500/50 dark:hover:border-fuchsia-500/50',
    titleHoverText: 'group-hover:text-fuchsia-600 dark:group-hover:text-fuchsia-400',
    accentText: 'text-fuchsia-600 dark:text-fuchsia-400',
    filterIconText: 'text-fuchsia-600 dark:text-fuchsia-400',
  },
  'audio-tools': {
    iconSurface:
      'border-orange-200/80 bg-orange-50 text-orange-600 dark:border-orange-500/25 dark:bg-orange-500/15 dark:text-orange-400',
    iconHoverSurface:
      'group-hover:border-orange-600 group-hover:bg-orange-600 group-hover:text-white dark:group-hover:border-orange-500 dark:group-hover:bg-orange-500',
    solidBadge: 'bg-orange-600 text-white shadow-orange-600/25',
    cardHoverBorder: 'hover:border-orange-500/50 dark:hover:border-orange-500/50',
    titleHoverText: 'group-hover:text-orange-600 dark:group-hover:text-orange-400',
    accentText: 'text-orange-600 dark:text-orange-400',
    filterIconText: 'text-orange-600 dark:text-orange-400',
  },
  calculators: {
    iconSurface:
      'border-emerald-200/80 bg-emerald-50 text-emerald-600 dark:border-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-400',
    iconHoverSurface:
      'group-hover:border-emerald-600 group-hover:bg-emerald-600 group-hover:text-white dark:group-hover:border-emerald-500 dark:group-hover:bg-emerald-500',
    solidBadge: 'bg-emerald-600 text-white shadow-emerald-600/25',
    cardHoverBorder: 'hover:border-emerald-500/50 dark:hover:border-emerald-500/50',
    titleHoverText: 'group-hover:text-emerald-600 dark:group-hover:text-emerald-400',
    accentText: 'text-emerald-600 dark:text-emerald-400',
    filterIconText: 'text-emerald-600 dark:text-emerald-400',
  },
  'unit-converters': {
    iconSurface:
      'border-teal-200/80 bg-teal-50 text-teal-600 dark:border-teal-500/25 dark:bg-teal-500/15 dark:text-teal-400',
    iconHoverSurface:
      'group-hover:border-teal-600 group-hover:bg-teal-600 group-hover:text-white dark:group-hover:border-teal-500 dark:group-hover:bg-teal-500',
    solidBadge: 'bg-teal-600 text-white shadow-teal-600/25',
    cardHoverBorder: 'hover:border-teal-500/50 dark:hover:border-teal-500/50',
    titleHoverText: 'group-hover:text-teal-600 dark:group-hover:text-teal-400',
    accentText: 'text-teal-600 dark:text-teal-400',
    filterIconText: 'text-teal-600 dark:text-teal-400',
  },
  'currency-tools': {
    iconSurface:
      'border-amber-200/80 bg-amber-50 text-amber-700 dark:border-amber-500/25 dark:bg-amber-500/15 dark:text-amber-400',
    iconHoverSurface:
      'group-hover:border-amber-600 group-hover:bg-amber-600 group-hover:text-white dark:group-hover:border-amber-500 dark:group-hover:bg-amber-500',
    solidBadge: 'bg-amber-600 text-white shadow-amber-600/25',
    cardHoverBorder: 'hover:border-amber-500/50 dark:hover:border-amber-500/50',
    titleHoverText: 'group-hover:text-amber-700 dark:group-hover:text-amber-400',
    accentText: 'text-amber-700 dark:text-amber-400',
    filterIconText: 'text-amber-600 dark:text-amber-400',
  },
  'resume-career': {
    iconSurface:
      'border-blue-200/80 bg-blue-50 text-blue-600 dark:border-blue-500/25 dark:bg-blue-500/15 dark:text-blue-400',
    iconHoverSurface:
      'group-hover:border-blue-600 group-hover:bg-blue-600 group-hover:text-white dark:group-hover:border-blue-500 dark:group-hover:bg-blue-500',
    solidBadge: 'bg-blue-600 text-white shadow-blue-600/25',
    cardHoverBorder: 'hover:border-blue-500/50 dark:hover:border-blue-500/50',
    titleHoverText: 'group-hover:text-blue-600 dark:group-hover:text-blue-400',
    accentText: 'text-blue-600 dark:text-blue-400',
    filterIconText: 'text-blue-600 dark:text-blue-400',
  },
  'developer-tools': {
    iconSurface:
      'border-indigo-200/80 bg-indigo-50 text-indigo-600 dark:border-indigo-500/25 dark:bg-indigo-500/15 dark:text-indigo-400',
    iconHoverSurface:
      'group-hover:border-indigo-600 group-hover:bg-indigo-600 group-hover:text-white dark:group-hover:border-indigo-500 dark:group-hover:bg-indigo-500',
    solidBadge: 'bg-indigo-600 text-white shadow-indigo-600/25',
    cardHoverBorder: 'hover:border-indigo-500/50 dark:hover:border-indigo-500/50',
    titleHoverText: 'group-hover:text-indigo-600 dark:group-hover:text-indigo-400',
    accentText: 'text-indigo-600 dark:text-indigo-400',
    filterIconText: 'text-indigo-600 dark:text-indigo-400',
  },
  'text-tools': {
    iconSurface:
      'border-sky-200/80 bg-sky-50 text-sky-600 dark:border-sky-500/25 dark:bg-sky-500/15 dark:text-sky-400',
    iconHoverSurface:
      'group-hover:border-sky-600 group-hover:bg-sky-600 group-hover:text-white dark:group-hover:border-sky-500 dark:group-hover:bg-sky-500',
    solidBadge: 'bg-sky-600 text-white shadow-sky-600/25',
    cardHoverBorder: 'hover:border-sky-500/50 dark:hover:border-sky-500/50',
    titleHoverText: 'group-hover:text-sky-600 dark:group-hover:text-sky-400',
    accentText: 'text-sky-600 dark:text-sky-400',
    filterIconText: 'text-sky-600 dark:text-sky-400',
  },
  'productivity-tools': {
    iconSurface:
      'border-cyan-200/80 bg-cyan-50 text-cyan-700 dark:border-cyan-500/25 dark:bg-cyan-500/15 dark:text-cyan-400',
    iconHoverSurface:
      'group-hover:border-cyan-600 group-hover:bg-cyan-600 group-hover:text-white dark:group-hover:border-cyan-500 dark:group-hover:bg-cyan-500',
    solidBadge: 'bg-cyan-600 text-white shadow-cyan-600/25',
    cardHoverBorder: 'hover:border-cyan-500/50 dark:hover:border-cyan-500/50',
    titleHoverText: 'group-hover:text-cyan-700 dark:group-hover:text-cyan-400',
    accentText: 'text-cyan-700 dark:text-cyan-400',
    filterIconText: 'text-cyan-600 dark:text-cyan-400',
  },
  'other-utilities': {
    iconSurface:
      'border-red-200/80 bg-red-50 text-red-600 dark:border-red-500/25 dark:bg-red-500/15 dark:text-red-400',
    iconHoverSurface:
      'group-hover:border-red-600 group-hover:bg-red-600 group-hover:text-white dark:group-hover:border-red-500 dark:group-hover:bg-red-500',
    solidBadge: 'bg-red-600 text-white shadow-red-600/25',
    cardHoverBorder: 'hover:border-red-500/50 dark:hover:border-red-500/50',
    titleHoverText: 'group-hover:text-red-600 dark:group-hover:text-red-400',
    accentText: 'text-red-600 dark:text-red-400',
    filterIconText: 'text-red-600 dark:text-red-400',
  },
};

export function getCategoryTheme(categoryId: CategoryId): CategoryColorTheme {
  return CATEGORY_THEMES[categoryId] || CATEGORY_THEMES['resume-career'];
}
