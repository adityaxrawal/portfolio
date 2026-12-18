/**
 * @file useLensFlare.ts
 * @description Places the lens-flare ghosts on the line from the sun through
 * the centre of the hero, following the pointer and fading on scroll.
 */
import { useEffect, type RefObject } from 'react';

import { FLARE } from '../heroScene';

import { useMotion } from '@/features/sky/shared/lib/motion';

export function useLensFlare(
  rootRef: RefObject<HTMLElement | null>,
  flareRef: RefObject<HTMLDivElement | null>,
) {
  const { animate, fine } = useMotion();
  // Lens flare ghosts sit on the line from the sun through the centre.
  useEffect(() => {
    const hero = rootRef.current;
    const fl = flareRef.current;
    const sun = hero?.querySelector('.sun .core');
    if (!hero || !fl || !sun) return;
    const ghosts = Array.from(fl.children) as HTMLElement[];
    let mx = 0;
    let my = 0;
    const place = () => {
      const hr = hero.getBoundingClientRect();
      const sr = sun.getBoundingClientRect();
      const sx = sr.left + sr.width / 2 - hr.left;
      const sy = sr.top + sr.height / 2 - hr.top;
      const cx = hr.width / 2 + mx * 120;
      const cy = Math.min(hr.height, window.innerHeight) / 2 + my * 80;
      ghosts.forEach((g, i) => {
        const t = FLARE[i][0] * 1.6;
        g.style.left = `${sx + (cx - sx) * t}px`;
        g.style.top = `${sy + (cy - sy) * t}px`;
      });
    };
    let q = 0;
    let q2 = 0;
    const onMove = (e: PointerEvent) => {
      mx = e.clientX / window.innerWidth - 0.5;
      my = e.clientY / window.innerHeight - 0.5;
      if (!q) q = requestAnimationFrame(() => ((q = 0), place()));
    };
    const onScroll = () => {
      if (q2) return;
      q2 = requestAnimationFrame(() => {
        q2 = 0;
        const k = Math.max(0, 1 - window.scrollY / (window.innerHeight * 0.6));
        fl.style.opacity = String(k);
        if (k > 0) place();
      });
    };
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', onScroll, { passive: true });
    if (fine && animate)
      window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(q);
      cancelAnimationFrame(q2);
    };
  }, [rootRef, flareRef, fine, animate]);
}
