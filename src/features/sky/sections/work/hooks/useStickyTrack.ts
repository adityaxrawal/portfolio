/**
 * @file useStickyTrack.ts
 * @description Wide screens: the section grows by the track's overflow, its
 * inner block sticks to the top with CSS `position: sticky`, and the page's
 * own vertical scroll slides the track sideways. Wheel, trackpad, touch,
 * keyboard and the scrollbar all work, because nothing listens for a
 * horizontal gesture. The track eases toward the scroll position, except
 * when the visitor asks for reduced motion.
 */
import { useEffect, type RefObject } from 'react';

import { ScrollTrigger } from '@/features/sky/shared/lib/scroll';

interface Refs {
  section: RefObject<HTMLElement | null>;
  sticky: RefObject<HTMLElement | null>;
  track: RefObject<HTMLElement | null>;
}

/** Share of the remaining distance the track covers each frame. */
const EASE = 0.16;

export function useStickyTrack(
  { section, sticky, track }: Refs,
  enabled: boolean,
  smooth: boolean,
  onProgress: (p: number) => void,
) {
  useEffect(() => {
    const sec = section.current;
    const box = sticky.current;
    const tr = track.current;
    // The track slides inside its own column, so measure against that.
    const view = tr?.parentElement;
    if (!enabled || !sec || !box || !tr || !view) return;

    let run = 0;
    let x = 0;
    let frame = 0;

    const target = () => {
      const top = -sec.getBoundingClientRect().top;
      return run > 0 ? Math.min(1, Math.max(0, top / run)) * run : 0;
    };
    const draw = () => {
      tr.style.transform = `translate3d(${-x}px, 0, 0)`;
      onProgress(run > 0 ? x / run : 0);
    };
    const tick = () => {
      frame = 0;
      const tx = target();
      const gap = tx - x;
      x = !smooth || Math.abs(gap) < 0.5 ? tx : x + gap * EASE;
      draw();
      if (x !== tx) frame = requestAnimationFrame(tick);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    // How far the track overflows decides how much extra page to scroll.
    const measure = () => {
      const next = Math.max(0, Math.round(tr.scrollWidth - view.clientWidth));
      if (next !== run) {
        run = next;
        sec.style.setProperty('--run', `${run}px`);
        // Sections below moved, so their reveal triggers need new positions.
        ScrollTrigger.refresh();
      }
      // Jump straight to place after a resize; easing would look like a slide.
      x = target();
      draw();
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(tr);
    ro.observe(view);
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
  }, [enabled, smooth, section, sticky, track]);

  /** Scroll the page so the next (1) or previous (-1) ticket is centred. */
  const stepPage = (dir: 1 | -1) => {
    const sec = section.current;
    const box = sticky.current;
    const tr = track.current;
    const view = tr?.parentElement;
    if (!sec || !box || !tr || !view) return;
    const run = Math.max(0, tr.scrollWidth - view.clientWidth);
    const left = tr.getBoundingClientRect().left;
    const half = view.clientWidth / 2;
    const centres = Array.from(tr.querySelectorAll<HTMLElement>('.panel')).map(
      (p) => {
        const r = p.getBoundingClientRect();
        return Math.min(run, Math.max(0, r.left - left + r.width / 2 - half));
      },
    );
    const now = Math.min(run, Math.max(0, -sec.getBoundingClientRect().top));
    const goal =
      dir > 0
        ? centres.find((c) => c > now + 4)
        : [...centres].reverse().find((c) => c < now - 4);
    if (goal === undefined) return;
    window.scrollBy({
      top: goal - now,
      behavior: smooth ? 'smooth' : 'auto',
    });
  };

  return { stepPage };
}
