import React, { useEffect } from 'react';
import type { ToolCategoryMeta, ToolDefinition } from '../types/tool';

export const SITE_NAME = 'ToolCabin';
export const DEFAULT_OG_IMAGE = '/src/assets/images/hero_precision_toolbox_1795798384761.jpg';
const ROUTE_JSONLD_ID = 'toolcabin-route-jsonld';

export interface GeneratedMetadata {
  title: string;
  description: string;
  canonicalPath: string;
  keywords: string[];
  ogType?: 'website' | 'article';
  imagePath?: string;
  jsonLd?: Record<string, unknown>;
}

export interface GenerateMetadataInput {
  tool?: ToolDefinition;
  category?: ToolCategoryMeta;
  categoryToolCount?: number;
  categoryTools?: ToolDefinition[];
  title?: string;
  description?: string;
  canonicalPath?: string;
  keywords?: string[];
  imagePath?: string;
  origin?: string;
}

function clampDescription(text: string, maxLength = 160): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLength) return clean;
  const sliced = clean.slice(0, maxLength - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 90 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}

/**
 * Generates SEO-optimized title, meta description, canonical path, keywords,
 * and Schema.org JSON-LD structured data for any active tool, category, or page.
 */
export function generateMetadata(input: GenerateMetadataInput): GeneratedMetadata {
  const origin =
    input.origin ?? (typeof window !== 'undefined' ? window.location.origin : '');

  if (input.tool) {
    const { tool, category } = input;
    const categoryName = category?.name || tool.category;
    const title = `${tool.name} – Free Online Tool | ${SITE_NAME}`;
    const description = clampDescription(
      `${tool.shortDescription} Use ${tool.name} free online on ${SITE_NAME} — fast, private, and works on mobile and desktop.`
    );
    const canonicalPath = `/tools/${tool.slug}`;
    const keywords = Array.from(
      new Set([tool.name, categoryName, 'free online tool', SITE_NAME, ...tool.keywords])
    );

    const jsonLd: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'SoftwareApplication',
          name: `${tool.name} – ${SITE_NAME}`,
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'All',
          description: tool.shortDescription,
          url: `${origin}${canonicalPath}`,
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
          },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
            {
              '@type': 'ListItem',
              position: 2,
              name: categoryName,
              item: `${origin}/categories/${tool.category}`,
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: tool.name,
              item: `${origin}${canonicalPath}`,
            },
          ],
        },
        ...(tool.howToSteps.length > 0
          ? [
              {
                '@type': 'HowTo',
                name: `How to use ${tool.name}`,
                step: tool.howToSteps.map((text, index) => ({
                  '@type': 'HowToStep',
                  position: index + 1,
                  text,
                })),
              },
            ]
          : []),
        ...(tool.faqs.length > 0
          ? [
              {
                '@type': 'FAQPage',
                mainEntity: tool.faqs.map((faq) => ({
                  '@type': 'Question',
                  name: faq.question,
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: faq.answer,
                  },
                })),
              },
            ]
          : []),
      ],
    };

    return {
      title,
      description,
      canonicalPath,
      keywords,
      ogType: 'website',
      imagePath: input.imagePath || DEFAULT_OG_IMAGE,
      jsonLd,
    };
  }

  if (input.category) {
    const { category, categoryTools = [] } = input;
    const count = input.categoryToolCount ?? categoryTools.length;
    const title = `${category.name} – Free Online Utilities | ${SITE_NAME}`;
    const description = clampDescription(
      `${category.description} Explore ${count} free browser-based tools in ${category.name} on ${SITE_NAME}.`
    );
    const canonicalPath = `/categories/${category.id}`;
    const keywords = Array.from(
      new Set([
        category.name,
        category.shortName,
        SITE_NAME,
        ...categoryTools.slice(0, 6).map((t) => t.name),
      ])
    );

    const jsonLd: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          name: `${category.name} – ${SITE_NAME}`,
          description: category.description,
          url: `${origin}${canonicalPath}`,
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
            { '@type': 'ListItem', position: 2, name: 'All Tools', item: `${origin}/directory` },
            {
              '@type': 'ListItem',
              position: 3,
              name: category.name,
              item: `${origin}${canonicalPath}`,
            },
          ],
        },
        ...(categoryTools.length > 0
          ? [
              {
                '@type': 'ItemList',
                name: category.name,
                numberOfItems: categoryTools.length,
                itemListElement: categoryTools.map((t, index) => ({
                  '@type': 'ListItem',
                  position: index + 1,
                  name: t.name,
                  url: `${origin}/tools/${t.slug}`,
                })),
              },
            ]
          : []),
      ],
    };

    return {
      title,
      description,
      canonicalPath,
      keywords,
      ogType: 'website',
      imagePath: input.imagePath || DEFAULT_OG_IMAGE,
      jsonLd,
    };
  }

  const title = input.title || `${SITE_NAME} – Every Tool You Need. One Place.`;
  const description = clampDescription(
    input.description ||
      `Convert, compress, calculate, create and organize with ${SITE_NAME}. Free, privacy-first online PDF, image, video, audio, finance, land, currency, resume, and developer tools.`
  );

  return {
    title,
    description,
    canonicalPath: input.canonicalPath || '/',
    keywords: input.keywords || [SITE_NAME, 'online tools', 'free utilities', 'PDF tools'],
    ogType: 'website',
    imagePath: input.imagePath || DEFAULT_OG_IMAGE,
  };
}

function setMetaTag(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

/**
 * Imperatively synchronizes document.title, description, OpenGraph, Twitter Card,
 * canonical URL, and Schema.org JSON-LD tags with the active page metadata.
 */
export function applyMetadata(meta: GeneratedMetadata): () => void {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return () => {};
  }

  document.title = meta.title;
  setMetaTag('name', 'description', meta.description);
  if (meta.keywords.length > 0) {
    setMetaTag('name', 'keywords', meta.keywords.join(', '));
  }

  const origin = window.location.origin;
  const canonicalUrl = `${origin}${meta.canonicalPath || window.location.pathname}`;
  const resolvedImage = `${origin}${meta.imagePath || DEFAULT_OG_IMAGE}`;

  setMetaTag('property', 'og:type', meta.ogType || 'website');
  setMetaTag('property', 'og:site_name', SITE_NAME);
  setMetaTag('property', 'og:title', meta.title);
  setMetaTag('property', 'og:description', meta.description);
  setMetaTag('property', 'og:url', canonicalUrl);
  setMetaTag('property', 'og:image', resolvedImage);
  setMetaTag('name', 'twitter:card', 'summary_large_image');
  setMetaTag('name', 'twitter:title', meta.title);
  setMetaTag('name', 'twitter:description', meta.description);
  setMetaTag('name', 'twitter:image', resolvedImage);

  let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.rel = 'canonical';
    document.head.appendChild(link);
  }
  link.href = canonicalUrl;

  const serialized = meta.jsonLd ? JSON.stringify(meta.jsonLd) : '';
  let script = document.getElementById(ROUTE_JSONLD_ID) as HTMLScriptElement | null;
  if (serialized) {
    if (!script) {
      script = document.createElement('script');
      script.id = ROUTE_JSONLD_ID;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = serialized;
  } else if (script) {
    script.remove();
  }

  return () => {
    if (serialized) {
      document.getElementById(ROUTE_JSONLD_ID)?.remove();
    }
  };
}

/**
 * Declarative component wrapper around generateMetadata() + applyMetadata()
 * for updating document head tags on any active tool or route page.
 */
export const ToolMetadata: React.FC<GenerateMetadataInput> = (props) => {
  const meta = generateMetadata(props);
  const serializedJsonLd = meta.jsonLd ? JSON.stringify(meta.jsonLd) : '';
  const keywordsKey = meta.keywords.join(',');

  useEffect(() => {
    return applyMetadata(meta);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meta.title, meta.description, meta.canonicalPath, meta.imagePath, keywordsKey, serializedJsonLd]);

  return null;
};
