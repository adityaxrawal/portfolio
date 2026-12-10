declare global {
  interface Window {
    __portfolioUpdateRegistration?: ServiceWorkerRegistration | null;
  }
}

export const APP_UPDATE_AVAILABLE_EVENT = 'portfolio:update-available';

export const notifyAppUpdateAvailable = (
  registration: ServiceWorkerRegistration,
) => {
  window.__portfolioUpdateRegistration = registration;

  window.dispatchEvent(
    new CustomEvent(APP_UPDATE_AVAILABLE_EVENT, {
      detail: { registration },
    }),
  );
};

export const getPendingAppUpdate = () =>
  window.__portfolioUpdateRegistration ?? null;

export const clearPendingAppUpdate = () => {
  window.__portfolioUpdateRegistration = null;
  // Tell subscribers (useSyncExternalStore) that the pending update is gone.
  window.dispatchEvent(
    new CustomEvent(APP_UPDATE_AVAILABLE_EVENT, {
      detail: { registration: null },
    }),
  );
};

/** useSyncExternalStore subscriber for the pending service-worker update. */
export const subscribeToAppUpdates = (onChange: () => void) => {
  window.addEventListener(APP_UPDATE_AVAILABLE_EVENT, onChange);
  return () => window.removeEventListener(APP_UPDATE_AVAILABLE_EVENT, onChange);
};
