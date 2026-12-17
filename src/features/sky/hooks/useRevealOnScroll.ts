/**
 * @file useRevealOnScroll.ts
 * @description Fades and lifts each `[data-r]` block the first time it scrolls
 * into view. `clearProps` hands the transform back to CSS so hover lifts
 * keep working.
 */
import { useEffect, type RefObject } from 'react';

import { useMotion } from '@/features/sky/shared/lib/motion';
import { gsap, ScrollTrigger } from '@/features/sky/shared/lib/scroll';

export function useRevealOnScroll(rootRef: RefObject<HTMLElement | null>) {
  const { animate } = useMotion();
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !animate) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-r]').forEach((el) => {
        gsap.from(el, {
          y: 26,
          opacity: 0,
          duration: 0.9,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: el, start: 'top 94%', once: true },
        });
      });
    }, root);
    // Fonts and images change heights after the first layout.
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);
    document.fonts?.ready.then(refresh).catch(() => undefined);
    return () => {
      window.removeEventListener('load', refresh);
      ctx.revert();
    };
  }, [rootRef, animate]);
}
