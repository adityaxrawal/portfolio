/**
 * @file useStickyTrack.ts
 * @description The stage is taller than the screen by the track's overflow;
 * its inner block sticks to the top with CSS `position: sticky`, and the
 * page's own vertical scroll moves the track sideways from stop to stop
 * (see `trackStops.ts`). Wheel, trackpad, touch, keyboard and the scrollbar
 * all work, because nothing listens for a horizontal gesture. The track also
 * eases toward its place, except when the visitor asks for reduced motion.
 */
import { useEffect, useRef, type RefObject } from 'react';

import { measureStops, offsetAt, progressOfStop } from './trackStops';

import { ScrollTrigger } from '@/features/sky/shared/lib/scroll';

interface Refs {
  section: RefObject<HTMLElement | null>;
  sticky: RefObject<HTMLElement | null>;
  track: RefObject<HTMLElement | null>;
}

/** Share of the remaining distance the track covers each frame. */
const EASE = 0.18;
/** Extra page, as a share of the screen height, to rest on the last ticket
 * before the stage lets go. */
const END_HOLD = 0.6;

export function useStickyTrack(
  { section, sticky, track }: Refs,
  smooth: boolean,
  /** `at` is the track's place in stops (1.5 = halfway from 2nd to 3rd). */
  onProgress: (at: number, stops: number) => void,
) {
  const stopsRef = useRef<number[]>([0]);

  useEffect(() => {
    const sec = section.current;
    const box = sticky.current;
    const tr = track.current;
    // The track slides inside its own column, so measure against that.
    const view = tr?.parentElement;
    if (!sec || !box || !tr || !view) return;

    let run = 0;
    let x = 0;
    let frame = 0;

    const progress = () => {
      const top = -sec.getBoundingClientRect().top;
      return run > 0 ? Math.min(1, Math.max(0, top / run)) : 0;
    };
    const draw = () => {
      tr.style.transform = `translate3d(${-x}px, 0, 0)`;
      const stops = stopsRef.current;
      let i = 0;
      while (i < stops.length - 2 && x > stops[i + 1]) i += 1;
      const span = (stops[i + 1] ?? stops[i]) - stops[i];
      onProgress(i + (span > 0 ? (x - stops[i]) / span : 0), stops.length);
    };
    const tick = () => {
      frame = 0;
      const tx = offsetAt(stopsRef.current, progress());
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
      tr.style.transform = '';
      const next = Math.max(0, Math.round(tr.scrollWidth - view.clientWidth));
      stopsRef.current = measureStops(tr, next);
      const hold = next > 0 ? Math.round(window.innerHeight * END_HOLD) : 0;
      const total = `${next + hold}px`;
      if (next !== run || sec.style.getPropertyValue('--run') !== total) {
        run = next;
        sec.style.setProperty('--run', total);
        // Sections below moved, so their reveal triggers need new positions.
        ScrollTrigger.refresh();
      }
      // Jump straight to place after a resize; easing would look like a slide.
      x = offsetAt(stopsRef.current, progress());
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
  }, [smooth, section, sticky, track]);

  /** Scroll the page to rest on the next (1) or previous (-1) ticket. */
  const stepPage = (dir: 1 | -1) => {
    const sec = section.current;
    const tr = track.current;
    const view = tr?.parentElement;
    if (!sec || !tr || !view) return;
    const stops = stopsRef.current;
    const run = Math.max(0, tr.scrollWidth - view.clientWidth);
    if (run <= 0 || stops.length < 2) return;
    const top = -sec.getBoundingClientRect().top;
    const f = (Math.min(run, Math.max(0, top)) / run) * (stops.length - 1);
    const i = dir > 0 ? Math.floor(f + 0.05) + 1 : Math.ceil(f - 0.05) - 1;
    if (i < 0 || i > stops.length - 1) return;
    window.scrollBy({
      top: progressOfStop(stops, i) * run - top,
      behavior: smooth ? 'smooth' : 'auto',
    });
  };

  return { stepPage };
}
