import { Analytics } from '@vercel/analytics/react';
import { lazy, Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';

import { loadCityPage, useAppReady } from './useAppReady';

import PixelErrorFallback from '@/components/ui/PixelErrorFallback';
import PixelLoader from '@/components/ui/PixelLoader';

const CityPage = lazy(loadCityPage);

export default function App() {
  const ready = useAppReady();
  return (
    <>
      <Analytics />
      <ErrorBoundary FallbackComponent={PixelErrorFallback}>
        {/* The full-screen loader covers the page until it's ready. */}
        <Suspense fallback={null}>
          <CityPage />
        </Suspense>
        <PixelLoader isAppReady={ready} />
      </ErrorBoundary>
    </>
  );
}
