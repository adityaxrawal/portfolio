import { lazy, Suspense, useEffect } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { Route, Routes } from 'react-router-dom';

import { useLoading } from '@/app/providers/LoadingContext';
import SkyErrorFallback from '@/components/ui/SkyErrorFallback';
import SkyLoader from '@/components/ui/SkyLoader';

const SkyPage = lazy(() => import('@/features/sky'));

/** Wraps a lazy page with its loader and error fallback. */
function LazyRoute({ children }: { children: React.ReactNode }) {
  const { resolveTask } = useLoading();

  useEffect(() => {
    // Once this wrapper mounts, the page chunk has started loading.
    resolveTask('page-chunk');
  }, [resolveTask]);

  return (
    <ErrorBoundary FallbackComponent={SkyErrorFallback}>
      <Suspense fallback={<SkyLoader />}>{children}</Suspense>
    </ErrorBoundary>
  );
}

export function AppRoutes() {
  return (
    <Routes>
      <Route
        path="*"
        element={
          <LazyRoute>
            <SkyPage />
          </LazyRoute>
        }
      />
    </Routes>
  );
}
