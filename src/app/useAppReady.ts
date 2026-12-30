import { useEffect, useState } from 'react';

import type { AppRoute } from './router';

/** Each route's chunk, imported once and shared with App's lazy(). */
export const loadCityPage = () => import('@/features/city');
export const loadNotesPage = () => import('@/features/notes');

/**
 * True once the active route's code has loaded and either the web font
 * finishes or ~1s elapses (font-display: swap keeps text readable on slow networks).
 */
export function useAppReady(routeKind: AppRoute['kind']) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    let fontTimer: number | undefined;
    const done = () => {
      if (active) setReady(true);
    };

    const loader = routeKind === 'notes' ? loadNotesPage() : loadCityPage();
    const fonts = document.fonts?.ready ?? Promise.resolve();
    const fontCap = new Promise<void>((resolve) => {
      fontTimer = window.setTimeout(resolve, 1000);
    });

    void Promise.all([loader, Promise.race([fonts, fontCap])]).then(done, done);
    const safetyTimer = window.setTimeout(done, 15000);

    return () => {
      active = false;
      if (fontTimer !== undefined) window.clearTimeout(fontTimer);
      window.clearTimeout(safetyTimer);
    };
  }, [routeKind]);

  return ready;
}
