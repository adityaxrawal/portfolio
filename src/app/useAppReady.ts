import { useEffect, useState } from 'react';

/** The page's chunk, imported once and shared with App's lazy(). */
export const loadCityPage = () => import('@/features/city');

/**
 * True once the web font and the page code have loaded, or after 15s so a
 * slow network never leaves the loader up for good.
 */
export function useAppReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const done = () => setReady(true);
    const fonts = document.fonts?.ready ?? Promise.resolve();
    void Promise.all([fonts, loadCityPage()]).then(done, done);
    const t = window.setTimeout(done, 15000);
    return () => window.clearTimeout(t);
  }, []);
  return ready;
}
