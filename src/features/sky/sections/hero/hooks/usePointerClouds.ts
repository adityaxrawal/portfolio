/**
 * @file usePointerClouds.ts
 * @description Moves the hero's cloud layers a little with the pointer, by
 * each layer's `data-depth`. Only with a fine pointer and motion on.
 */
import { useEffect, type RefObject } from 'react';

import { useMotion } from '@/features/sky/shared/lib/motion';

export function usePointerClouds(rootRef: RefObject<HTMLElement | null>) {
  const { animate, fine } = useMotion();
  // Cloud layers follow the pointer.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !fine || !animate) return;
    const layers = Array.from(root.querySelectorAll<HTMLElement>('.cl-mouse'));
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const x = e.clientX / window.innerWidth - 0.5;
        const y = e.clientY / window.innerHeight - 0.5;
        layers.forEach((l) => {
          const d = Number(l.dataset.depth);
          l.style.transform = `translate3d(${-x * d}px,${-y * d * 0.6}px,0)`;
        });
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [rootRef, fine, animate]);
}
