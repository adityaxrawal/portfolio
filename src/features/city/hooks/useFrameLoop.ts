import { useEffect, useRef, type RefObject } from 'react';

/**
 * Runs `frame(now)` on every animation frame while `target` is on screen.
 * When it scrolls away the loop stops asking for frames at all, and starts
 * again when it comes back, so off-screen canvases cost nothing. Browsers
 * already stop frames in hidden tabs. With `always`, it runs regardless.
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
    let raf = 0;
    let warned = false;
    const tick = (now: number) => {
      // Schedule first, so one failed frame can't stop the animation for good.
      raf = requestAnimationFrame(tick);
      try {
        cb.current(now);
      } catch (err) {
        if (!warned && import.meta.env.DEV) console.error(err);
        warned = true;
      }
    };
    const start = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    let io: IntersectionObserver | null = null;
    if (always) start();
    else if (el) {
      io = new IntersectionObserver(([e]) =>
        e?.isIntersecting ? start() : stop(),
      );
      io.observe(el);
    }
    return () => {
      cancelAnimationFrame(raf);
      raf = 0;
      io?.disconnect();
    };
  }, [target, always]);
}
