import { Analytics } from '@vercel/analytics/react';
import { lazy, Suspense, useEffect } from 'react';
import { ErrorBoundary } from 'react-error-boundary';

import { normalizeCurrentLocation, routeKey, useAppRoute } from './router';
import { loadCityPage, loadNotesPage, useAppReady } from './useAppReady';

import PixelErrorFallback from '@/components/ui/PixelErrorFallback';
import PixelLoader from '@/components/ui/PixelLoader';

const CityPage = lazy(loadCityPage);
const NotesPage = lazy(loadNotesPage);

export default function App() {
  const route = useAppRoute();
  const ready = useAppReady(route.kind);
  const currentKey = routeKey(route);

  // Clean up legacy /writing/* or *.html URLs without adding extra history entries.
  useEffect(() => {
    normalizeCurrentLocation();
  }, [currentKey]);

  // When arriving on `/` with a hash from another route, wait briefly for lazy
  // sections to mount, cancelling immediately on subsequent navigation.
  useEffect(() => {
    if (route.kind !== 'city' || !route.hash) return;
    const targetId = route.hash.slice(1);
    if (!targetId) return;

    let cancelled = false;
    let rafId = 0;
    const startedAt = performance.now();

    const tryScroll = () => {
      if (cancelled) return;
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'auto' });
        return;
      }
      if (performance.now() - startedAt < 2500) {
        rafId = window.requestAnimationFrame(tryScroll);
      }
    };

    rafId = window.requestAnimationFrame(tryScroll);
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
    };
  }, [route.kind, route.hash]);

  return (
    <>
      <Analytics />
      <ErrorBoundary
        FallbackComponent={PixelErrorFallback}
        resetKeys={[currentKey]}
      >
        {/* The full-screen loader covers the page until the initial route is ready. */}
        <Suspense fallback={null}>
          {route.kind === 'notes' ? (
            <NotesPage slug={route.slug} hash={route.hash} />
          ) : (
            <CityPage />
          )}
        </Suspense>
        <PixelLoader isAppReady={ready} />
      </ErrorBoundary>
    </>
  );
}
