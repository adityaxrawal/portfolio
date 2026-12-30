import { useEffect, useState } from 'react';

import type { TocHeading } from '../types';

interface ActiveState {
  readonly routeKey: string;
  readonly id: string | null;
}

/**
 * Tracks which article heading is currently active in the viewport using
 * IntersectionObserver, with clean teardown on route change and bottom-of-page fallback.
 * Stores `routeKey` alongside `id` so route transitions derive cleanly with no effect setState.
 */
export function useActiveSection(
  headings: readonly TocHeading[],
  routeKey: string,
): string | null {
  const [state, setState] = useState<ActiveState>({
    routeKey,
    id: headings[0]?.id ?? null,
  });

  useEffect(() => {
    if (headings.length === 0 || typeof window === 'undefined') return;

    const elements = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const onScrollBottom = () => {
      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 24;
      if (nearBottom) {
        setState({ routeKey, id: headings[headings.length - 1].id });
      }
    };

    if (typeof IntersectionObserver === 'undefined') {
      window.addEventListener('scroll', onScrollBottom, { passive: true });
      return () => {
        window.removeEventListener('scroll', onScrollBottom);
      };
    }

    const visibleIds = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visibleIds.add(entry.target.id);
          } else {
            visibleIds.delete(entry.target.id);
          }
        }
        const firstVisible = headings.find((h) => visibleIds.has(h.id));
        if (firstVisible) {
          setState({ routeKey, id: firstVisible.id });
        }
      },
      {
        rootMargin: '-64px 0px -55% 0px',
        threshold: [0, 1],
      },
    );

    for (const el of elements) {
      observer.observe(el);
    }
    window.addEventListener('scroll', onScrollBottom, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScrollBottom);
    };
  }, [headings, routeKey]);

  if (headings.length === 0) return null;
  return state.routeKey === routeKey && state.id ? state.id : headings[0].id;
}
