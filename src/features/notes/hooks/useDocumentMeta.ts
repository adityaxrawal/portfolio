import { useEffect } from 'react';

interface DocumentMetaInput {
  readonly title: string;
  readonly description: string;
  readonly canonicalUrl: string;
  readonly ogType?: 'website' | 'article';
  readonly robots?: string;
}

function setMetaAttr(
  attr: 'name' | 'property',
  key: string,
  value: string,
): () => void {
  const selector = `meta[${attr}="${key}"]`;
  const existing = document.head.querySelector<HTMLMetaElement>(selector);
  if (existing) {
    const prev = existing.content;
    existing.content = value;
    return () => {
      existing.content = prev;
    };
  }
  const el = document.createElement('meta');
  el.setAttribute(attr, key);
  el.content = value;
  document.head.appendChild(el);
  return () => {
    el.remove();
  };
}

function setCanonical(href: string): () => void {
  const existing = document.head.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]',
  );
  if (existing) {
    const prev = existing.href;
    existing.href = href;
    return () => {
      existing.href = prev;
    };
  }
  const el = document.createElement('link');
  el.rel = 'canonical';
  el.href = href;
  document.head.appendChild(el);
  return () => {
    el.remove();
  };
}

/**
 * Synchronize document `<title>`, description, canonical, and Open Graph tags
 * for the active Notes route. StrictMode-safe: restores previous values on unmount.
 */
export function useDocumentMeta({
  title,
  description,
  canonicalUrl,
  ogType = 'website',
  robots = 'index, follow',
}: DocumentMetaInput): void {
  useEffect(() => {
    const prevTitle = document.title;
    document.title = title;

    const cleanups = [
      setMetaAttr('name', 'title', title),
      setMetaAttr('name', 'description', description),
      setMetaAttr('name', 'robots', robots),
      setMetaAttr('property', 'og:type', ogType),
      setMetaAttr('property', 'og:url', canonicalUrl),
      setMetaAttr('property', 'og:title', title),
      setMetaAttr('property', 'og:description', description),
      setMetaAttr('property', 'twitter:url', canonicalUrl),
      setMetaAttr('property', 'twitter:title', title),
      setMetaAttr('property', 'twitter:description', description),
      setCanonical(canonicalUrl),
    ];

    return () => {
      document.title = prevTitle;
      for (const cleanup of cleanups) {
        cleanup();
      }
    };
  }, [title, description, canonicalUrl, ogType, robots]);
}
