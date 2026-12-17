/**
 * @file useStickyTrack.ts
 * @description Wide screens: the section grows by the track's overflow, its
 * inner block sticks to the top with CSS `position: sticky`, and the page's
 * own vertical scroll slides the track sideways. Wheel, trackpad, touch,
 * keyboard and the scrollbar all work, because nothing listens for a
 * horizontal gesture.
 */
import { useEffect, type RefObject } from 'react';

import { ScrollTrigger } from '@/features/sky/shared/lib/scroll';

interface Refs {
  section: RefObject<HTMLElement | null>;
  sticky: RefObject<HTMLElement | null>;
  track: RefObject<HTMLElement | null>;
}

export function useStickyTrack(
  { section, sticky, track }: Refs,
  enabled: boolean,
  onProgress: (p: number) => void,
) {
  useEffect(() => {
    const sec = section.current;
    const box = sticky.current;
    const tr = track.current;
    if (!enabled || !sec || !box || !tr) return;

    let run = 0;
    let frame = 0;

    const place = () => {
      frame = 0;
      const top = -sec.getBoundingClientRect().top;
      const p = run > 0 ? Math.min(1, Math.max(0, top / run)) : 0;
      tr.style.transform = `translate3d(${-p * run}px, 0, 0)`;
      onProgress(p);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(place);
    };
    // How far the track overflows decides how much extra page to scroll.
    const measure = () => {
      const next = Math.max(0, Math.round(tr.scrollWidth - box.clientWidth));
      if (next !== run) {
        run = next;
        sec.style.setProperty('--run', `${run}px`);
        // Sections below moved, so their reveal triggers need new positions.
        ScrollTrigger.refresh();
      }
      place();
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(tr);
    ro.observe(box);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
      cancelAnimationFrame(frame);
      tr.style.transform = '';
      sec.style.removeProperty('--run');
      ScrollTrigger.refresh();
    };
    // onProgress only paints; a new function each render needs no re-run.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, section, sticky, track]);

  /** Scroll the page one panel's width forward (1) or back (-1). */
  const stepPage = (dir: 1 | -1) => {
    const panel =
      track.current?.querySelector<HTMLElement>('.panel:not(.intro)');
    const by = (panel?.offsetWidth ?? window.innerWidth * 0.8) + 26;
    window.scrollBy({ top: dir * by, behavior: 'smooth' });
  };

  return { stepPage };
}
