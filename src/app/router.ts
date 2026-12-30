/**
 * Lightweight History API router for the portfolio SPA.
 * Handles `/`, `/notes`, `/notes/:slug`, and legacy `/writing/*` normalization
 * without pulling in a routing library.
 */

import { useSyncExternalStore } from 'react';

export type AppRoute =
  | { readonly kind: 'city'; readonly hash: string }
  | {
      readonly kind: 'notes';
      readonly slug: string | null;
      readonly hash: string;
    };

const NAV_EVENT = 'app:navigate';

/** Decode a URL path segment safely without throwing on malformed percent-encoding. */
export function safeDecodeSegment(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

/** Normalize a legacy `/writing` pathname to `/notes`, or return null if not legacy. */
export function getLegacyRedirectPath(pathname: string): string | null {
  if (pathname === '/writing' || pathname === '/writing/') {
    return '/notes';
  }
  if (pathname.startsWith('/writing/')) {
    const rest = pathname.slice('/writing/'.length);
    if (!rest || rest === 'index.html') return '/notes';
    const clean = rest.replace(/\.html$/i, '').replace(/\/+$/, '');
    return clean ? `/notes/${clean}` : '/notes';
  }
  return null;
}

/** Parse a pathname + hash into a typed `AppRoute`. */
export function parseRoute(pathname: string, hash = ''): AppRoute {
  const normalizedPath = getLegacyRedirectPath(pathname) ?? pathname;
  const trimmed = normalizedPath.replace(/\/+$/, '') || '/';

  if (trimmed === '/notes' || trimmed === '/notes/index.html') {
    return { kind: 'notes', slug: null, hash };
  }

  if (trimmed.startsWith('/notes/')) {
    const rawRest = trimmed.slice('/notes/'.length);
    if (!rawRest || rawRest === 'index.html') {
      return { kind: 'notes', slug: null, hash };
    }
    const withoutHtml = rawRest.replace(/\.html$/i, '');
    return { kind: 'notes', slug: safeDecodeSegment(withoutHtml), hash };
  }

  return { kind: 'city', hash };
}

/** Return canonical pathname for an `AppRoute`. */
export function canonicalPath(route: AppRoute): string {
  if (route.kind === 'city') return '/';
  return route.slug ? `/notes/${encodeURIComponent(route.slug)}` : '/notes';
}

/** Return a stable key for ErrorBoundary reset and effect synchronization. */
export function routeKey(route: AppRoute): string {
  return route.kind === 'city' ? 'city' : `notes:${route.slug ?? 'index'}`;
}

/** True if a click event is a plain primary click intended for SPA navigation. */
export function isPlainLeftClick(event: {
  button: number;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
  defaultPrevented: boolean;
}): boolean {
  return (
    !event.defaultPrevented &&
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  );
}

/** True if an href points to a route managed by this SPA router. */
export function isSpaHref(href: string): boolean {
  if (!href) return false;
  if (href.startsWith('#')) return false;
  if (/^(mailto:|tel:|https?:|\/\/)/i.test(href)) return false;
  const path = href.split('#')[0].split('?')[0];
  return (
    path === '/' ||
    path === '/notes' ||
    path.startsWith('/notes/') ||
    path === '/writing' ||
    path.startsWith('/writing/')
  );
}

function getLocationSnapshot(): string {
  if (typeof window === 'undefined') return '/';
  return `${window.location.pathname}${window.location.search}${window.location.hash}`;
}

function subscribe(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => undefined;
  window.addEventListener('popstate', callback);
  window.addEventListener(NAV_EVENT, callback);
  return () => {
    window.removeEventListener('popstate', callback);
    window.removeEventListener(NAV_EVENT, callback);
  };
}

/** Dispatch navigation event so `useSyncExternalStore` subscribers update synchronously. */
export function notifyLocationChange(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(NAV_EVENT));
}

/** Navigate programmatically using the History API, avoiding redundant pushes. */
export function navigate(to: string, options?: { replace?: boolean }): void {
  if (typeof window === 'undefined') return;

  const target = new URL(to, window.location.origin);
  if (target.origin !== window.location.origin) {
    window.location.assign(to);
    return;
  }

  const nextUrl = `${target.pathname}${target.search}${target.hash}`;
  const currentUrl = getLocationSnapshot();
  if (nextUrl === currentUrl) {
    if (target.hash) {
      const el = document.getElementById(target.hash.slice(1));
      el?.scrollIntoView({ behavior: 'smooth' });
    }
    return;
  }

  if (options?.replace) {
    window.history.replaceState(null, '', nextUrl);
  } else {
    window.history.pushState(null, '', nextUrl);
  }
  notifyLocationChange();
}

/** Normalize legacy `/writing/*` or `/notes/index.html` URLs in place without adding history. */
export function normalizeCurrentLocation(): void {
  if (typeof window === 'undefined') return;
  const { pathname, search, hash } = window.location;
  const legacyTarget = getLegacyRedirectPath(pathname);
  if (legacyTarget) {
    window.history.replaceState(null, '', `${legacyTarget}${search}${hash}`);
    return;
  }
  if (pathname === '/notes/index.html') {
    window.history.replaceState(null, '', `/notes${search}${hash}`);
    return;
  }
  if (pathname.startsWith('/notes/') && pathname.endsWith('.html')) {
    const clean = pathname.slice(0, -'.html'.length);
    window.history.replaceState(null, '', `${clean}${search}${hash}`);
  }
}

/** Subscribe to the current location string safely under concurrent rendering. */
export function useLocationString(): string {
  return useSyncExternalStore(subscribe, getLocationSnapshot, () => '/');
}

/** Subscribe to the parsed `AppRoute` derived from `window.location`. */
export function useAppRoute(): AppRoute {
  const loc = useLocationString();
  if (typeof window === 'undefined') {
    return { kind: 'city', hash: '' };
  }
  const url = new URL(loc, window.location.origin);
  return parseRoute(url.pathname, url.hash);
}
