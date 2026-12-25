import { useEffect, useRef, type RefObject } from 'react';

/**
 * Runs `frame(now)` on every animation frame while `target` is on screen,
 * and stops when it scrolls away, so off-screen canvases cost nothing.
 */
export function useFrameLoop(
  target: RefObject<Element | null>,
  frame: (now: number) => void,
  always = false,
) {
  const cb = useRef(frame);
  useEffect(() => {
    cb.current = frame;
  });
  useEffect(() => {
    const el = target.current;
    let visible = always;
    let raf = 0;
    let warned = false;
    const tick = (now: number) => {
      // Schedule first, so one failed frame can't stop the animation for good.
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      try {
        cb.current(now);
      } catch (err) {
        if (!warned && import.meta.env.DEV) console.error(err);
        warned = true;
      }
    };
    raf = requestAnimationFrame(tick);
    let io: IntersectionObserver | null = null;
    if (!always && el) {
      io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
      });
      io.observe(el);
    }
    return () => {
      cancelAnimationFrame(raf);
      io?.disconnect();
    };
  }, [target, always]);
}
