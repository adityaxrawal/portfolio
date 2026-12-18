/**
 * @file useMagneticButtons.ts
 * @description Buttons marked `.mag` lean a little toward the pointer. Only
 * with a fine pointer and motion on.
 */
import { useEffect, type RefObject } from 'react';

import { useMotion } from '@/features/sky/shared/lib/motion';
import { gsap } from '@/features/sky/shared/lib/scroll';

export function useMagneticButtons(rootRef: RefObject<HTMLElement | null>) {
  const { animate, fine } = useMotion();
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !fine || !animate) return;
    const buttons = Array.from(root.querySelectorAll<HTMLElement>('.mag'));
    const cleanups = buttons.map((b) => {
      const move = (e: PointerEvent) => {
        const r = b.getBoundingClientRect();
        gsap.to(b, {
          x: (e.clientX - r.left - r.width / 2) * 0.25,
          y: (e.clientY - r.top - r.height / 2) * 0.3,
          duration: 0.4,
          ease: 'power3.out',
        });
      };
      const leave = () =>
        gsap.to(b, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1,.4)' });
      b.addEventListener('pointermove', move);
      b.addEventListener('pointerleave', leave);
      return () => {
        b.removeEventListener('pointermove', move);
        b.removeEventListener('pointerleave', leave);
      };
    });
    return () => cleanups.forEach((c) => c());
  }, [rootRef, fine, animate]);
}
