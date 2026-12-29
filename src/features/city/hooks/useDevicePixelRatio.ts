import { useEffect, useState } from 'react';

const read = () =>
  typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1;

/**
 * The screen's device pixel ratio, updated when it changes: when the window
 * moves to another screen or the page is zoomed. Pixel scenes rebuild on it,
 * so every art pixel stays a whole number of screen pixels.
 */
export function useDevicePixelRatio() {
  const [dpr, setDpr] = useState(read);
  useEffect(() => {
    const on = () => setDpr(read());
    // A query for the current ratio stops matching when it changes; page
    // zoom also shows up as a resize, so listen for both.
    const mq = window.matchMedia?.(`(resolution: ${dpr}dppx)`);
    mq?.addEventListener('change', on);
    window.addEventListener('resize', on);
    return () => {
      mq?.removeEventListener('change', on);
      window.removeEventListener('resize', on);
    };
  }, [dpr]);
  return dpr;
}
