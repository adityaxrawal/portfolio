import type { FallbackProps } from 'react-error-boundary';

import './PixelErrorFallback.css';

export default function PixelErrorFallback({
  resetErrorBoundary,
}: FallbackProps) {
  return (
    <div className="px-error" role="alert">
      <p className="px-error__label">Signal failure</p>
      <h1 className="px-error__title">
        Something went wrong loading the page.
      </h1>
      <button
        type="button"
        className="px-error__button"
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
