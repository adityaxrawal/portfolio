/**
 * @file usePauseOffscreen.ts
 * @description Marks sections that are off screen with `.off`, so their CSS
 * animations pause.
 */
import { useEffect, type RefObject } from 'react';

export function usePauseOffscreen(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) =>
          e.target.classList.toggle('off', !e.isIntersecting),
        ),
      { rootMargin: '200px 0px' },
    );
    root.querySelectorAll('section').forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [rootRef]);
}
