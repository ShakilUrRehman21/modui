/**
 * SEO & Metadata Utility for ModUI (https://modui.online)
 * Manages document title, meta description, canonical URLs, Open Graph,
 * Twitter cards, and Schema.org JSON-LD structured data for Google Search.
 */

import { routeSeo } from './routeSeo.mjs';
import seoData from './seoData.json';

export interface CategorySeoMeta {
  name: string;
  slug: string;
  h1: string;
  title: string;
  description: string;
  keywords: string[];
}

export const SEO_BASE_URL = seoData.baseUrl;
export const CATEGORY_SEO: CategorySeoMeta[] = seoData.categories;

export function getCategorySeoByName(name: string): CategorySeoMeta | undefined {
  return CATEGORY_SEO.find((c) => c.name === name);
}

export function getCategorySeoBySlug(slug: string): CategorySeoMeta | undefined {
  return CATEGORY_SEO.find((c) => c.slug === slug);
}

export function getCategoryHref(name: string): string {
  const found = getCategorySeoByName(name);
  return found ? `/categories/${found.slug}` : `/components?category=${encodeURIComponent(name)}`;
}

export function getRouteSeo(path: string, items: Parameters<typeof routeSeo>[1]) {
  return routeSeo(path, items, seoData);
}

export interface SeoConfig {
  title: string;
  description: string;
  canonicalPath?: string;
  keywords?: string[];
  ogType?: 'website' | 'article';
  noindex?: boolean;
  ogImage?: string;
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
}

const BASE_URL = SEO_BASE_URL;

function setMetaTag(selector: string, attribute: 'name' | 'property', name: string, content: string) {
  let element = document.head.querySelector(selector) as HTMLMetaElement | null;
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, name);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

function setCanonical(url: string) {
  let element = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!element) {
    element = document.createElement('link');
    element.setAttribute('rel', 'canonical');
    document.head.appendChild(element);
  }
  element.setAttribute('href', url);
}

function setJsonLd(data?: Record<string, unknown> | Array<Record<string, unknown>>) {
  const SCRIPT_ID = 'modui-jsonld-schema';
  let script = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;

  if (!data) {
    if (script) script.remove();
    return;
  }

  if (!script) {
    script = document.createElement('script');
    script.id = SCRIPT_ID;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }

  script.textContent = JSON.stringify(data);
}

export function updatePageSeo(config: SeoConfig) {
  if (typeof document === 'undefined') return;

  const fullTitle = config.title.includes('ModUI') ? config.title : `${config.title} — ModUI`;
  document.title = fullTitle;

  // Description
  setMetaTag('meta[name="description"]', 'name', 'description', config.description);

  setMetaTag('meta[name="robots"]', 'name', 'robots', config.noindex
    ? 'noindex, follow'
    : 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1');
  if (!config.keywords?.length) document.head.querySelector('meta[name="keywords"]')?.remove();
  else {
    setMetaTag('meta[name="keywords"]', 'name', 'keywords', config.keywords.join(', '));
  }

  // Canonical URL
  const canonicalUrl = `${BASE_URL}${config.canonicalPath || ''}`;
  setCanonical(canonicalUrl);

  // Open Graph
  setMetaTag('meta[property="og:title"]', 'property', 'og:title', fullTitle);
  setMetaTag('meta[property="og:description"]', 'property', 'og:description', config.description);
  setMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  setMetaTag('meta[property="og:type"]', 'property', 'og:type', config.ogType || 'website');
  if (config.ogImage) {
    setMetaTag('meta[property="og:image"]', 'property', 'og:image', config.ogImage);
  }

  setMetaTag('meta[name="twitter:url"]', 'name', 'twitter:url', canonicalUrl);
  // Twitter Cards
  setMetaTag('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
  setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', fullTitle);
  setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', config.description);
  if (config.ogImage) {
    setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', config.ogImage);
  }

  // Structured Data (JSON-LD)
  setJsonLd(config.jsonLd);
}

