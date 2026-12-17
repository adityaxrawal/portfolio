/**
 * @file SkyErrorFallback.tsx
 * @description Shown by the app's error boundary when the page fails to
 * render. Keeps the sky look and offers a reload.
 */
import type { FallbackProps } from 'react-error-boundary';

import './SkyErrorFallback.css';

export default function SkyErrorFallback({
  resetErrorBoundary,
}: FallbackProps) {
  return (
    <div className="sky-error" role="alert">
      <p className="sky-error__label">Turbulence</p>
      <h1 className="sky-error__title">
        Something went wrong loading the page.
      </h1>
      <button
        type="button"
        className="sky-error__button"
        onClick={() => {
          resetErrorBoundary();
          window.location.reload();
        }}
      >
        Reload
      </button>
    </div>
  );
}
