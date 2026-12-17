import { lazy, Suspense, useState, useEffect } from 'react';
import { Route, Routes } from 'react-router-dom';

import { useLoading } from '@/app/providers/LoadingContext';
import ErrorBoundary from '@/components/ui/ErrorBoundary';
import Loader from '@/components/ui/Loader';
import SkyLoader from '@/components/ui/SkyLoader';
import { LOADER_LOGS } from '@/config';

const PortfolioPage = lazy(
  () => import('@/features/portfolio/components/PortfolioPage/PortfolioPage'),
);
const SkyPage = lazy(() => import('@/features/sky'));
const Companies = lazy(() => import('@/features/companies'));

let isFirstRoute = true;

function LazyRoute({
  children,
  sky = false,
}: {
  children: React.ReactNode;
  /** Show the sky loader instead of the classic one while the chunk loads. */
  sky?: boolean;
}) {
  const [isFirst] = useState(isFirstRoute);
  const { resolveTask } = useLoading();

  useEffect(() => {
    if (isFirst) {
      isFirstRoute = false;
    }
  }, [isFirst]);

  useEffect(() => {
    // Once this wrapper mounts (meaning Suspense is resolved or resolving),
    // we can signal that the initial component chunk has loaded.
    resolveTask('portfolio-chunk');
  }, [resolveTask]);

  return (
    <ErrorBoundary>
      <Suspense
        fallback={
          sky ? (
            <SkyLoader />
          ) : (
            <Loader
              isFullScreen={true}
              logLines={
                (isFirst
                  ? LOADER_LOGS.GLOBAL_BOOT
                  : LOADER_LOGS.ROUTES) as unknown as string[]
              }
            />
          )
        }
      >
        {children}
      </Suspense>
    </ErrorBoundary>
  );
}

export function AppRoutes() {
  return (
    <Routes>
      <Route
        path="*"
        element={
          <LazyRoute sky>
            <SkyPage />
          </LazyRoute>
        }
      />
      {/* The previous portfolio, kept while the sky page settles in. */}
      <Route
        path="/classic"
        element={
          <LazyRoute>
            <PortfolioPage />
          </LazyRoute>
        }
      />
      <Route
        path="/companies"
        element={
          <LazyRoute>
            <Companies />
          </LazyRoute>
        }
      />
    </Routes>
  );
}
