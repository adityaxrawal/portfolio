import { useCallback, useState, useSyncExternalStore } from 'react';
import { FiRefreshCw, FiX } from 'react-icons/fi';

import './AppUpdatePrompt.css';
import { useSharedState } from '@/app';
import {
  clearPendingAppUpdate,
  getPendingAppUpdate,
  subscribeToAppUpdates,
} from '@/lib/appUpdateEvents';

const getServerSnapshot = () => null;

const AppUpdatePrompt = () => {
  // Reads the pending update straight from its window-level store, so an
  // update announced before this component mounted is still picked up.
  const registration = useSyncExternalStore(
    subscribeToAppUpdates,
    getPendingAppUpdate,
    getServerSnapshot,
  );
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { isDarkTheme } = useSharedState();

  const refreshToLatest = useCallback(() => {
    setIsRefreshing(true);

    let hasReloaded = false;
    const reloadOnce = () => {
      if (hasReloaded) return;
      hasReloaded = true;
      window.location.reload();
    };

    if (registration?.waiting) {
      navigator.serviceWorker?.addEventListener(
        'controllerchange',
        reloadOnce,
        {
          once: true,
        },
      );
      registration.waiting.postMessage({ type: 'SKIP_WAITING' });
      window.setTimeout(reloadOnce, 1200);
      return;
    }

    reloadOnce();
  }, [registration]);

  const dismissUpdate = useCallback(() => {
    clearPendingAppUpdate();
  }, []);

  if (!registration) return null;

  const themeClass = isDarkTheme
    ? 'app-update-prompt--dark'
    : 'app-update-prompt--light';

  return (
    <section
      className={`app-update-prompt ${themeClass}`}
      role="status"
      aria-live="polite"
      aria-label="Portfolio update available"
    >
      <div className="app-update-prompt__content">
        <p className="app-update-prompt__eyebrow">Fresh build landed</p>
        <h2 className="app-update-prompt__title">New work is ready</h2>
        <p className="app-update-prompt__message">
          Refresh to load the latest version of the portfolio.
        </p>

        <div className="app-update-prompt__actions">
          <button
            className="app-update-prompt__refresh"
            type="button"
            onClick={refreshToLatest}
            disabled={isRefreshing}
          >
            <FiRefreshCw aria-hidden="true" />
            <span>{isRefreshing ? 'Refreshing' : 'Refresh now'}</span>
          </button>
        </div>
      </div>

      <button
        className="app-update-prompt__dismiss"
        type="button"
        onClick={dismissUpdate}
        aria-label="Dismiss update message"
      >
        <FiX aria-hidden="true" />
      </button>
    </section>
  );
};

export default AppUpdatePrompt;
