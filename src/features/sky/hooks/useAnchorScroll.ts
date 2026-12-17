/**
 * @file useAnchorScroll.ts
 * @description In-page links scroll smoothly (instantly with motion off) and
 * keep the address free of `#`, so the router's catch-all route is not
 * disturbed. Returns a click handler for the page root.
 */
import { useCallback, type MouseEvent } from 'react';

import { useMotion } from '@/features/sky/shared/lib/motion';

export function useAnchorScroll() {
  const { still } = useMotion();
  return useCallback(
    (e: MouseEvent<HTMLElement>) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>(
        'a[href^="#"]',
      );
      if (!a) return;
      const id = a.getAttribute('href')?.slice(1);
      const target = id ? document.getElementById(id) : null;
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
    },
    [still],
  );
}
