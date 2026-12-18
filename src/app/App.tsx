import { Analytics } from '@vercel/analytics/react';
import { LazyMotion, domAnimation } from 'framer-motion';
import { ErrorBoundary } from 'react-error-boundary';
import { BrowserRouter as Router } from 'react-router-dom';

import { LoadingProvider, useLoading } from './providers/LoadingContext';

import SkyErrorFallback from '@/components/ui/SkyErrorFallback';
import SkyLoader from '@/components/ui/SkyLoader';
import { AppRoutes } from '@/config/routes';
import { useFontsReady } from '@/hooks/useFontsReady';

function App() {
  return (
    // LazyMotion + `m` components load only the animation features the app
    // uses, instead of the full `motion` bundle.
    <LazyMotion features={domAnimation}>
      <Router>
        <LoadingProvider>
          <Analytics />
          <AppShell />
        </LoadingProvider>
      </Router>
    </LazyMotion>
  );
}

function AppShell() {
  useFontsReady();
  const { isAppReady } = useLoading();

  return (
    <ErrorBoundary FallbackComponent={SkyErrorFallback}>
      <AppRoutes />
      <SkyLoader isAppReady={isAppReady} />
    </ErrorBoundary>
  );
}

export default App;
