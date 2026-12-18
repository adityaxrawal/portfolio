/**
 * @file motion.tsx
 * @description Motion preferences and small DOM hooks for the sky page.
 *
 * - `still`: the visitor turned motion off with the nav switch (saved).
 * - `reduced`: the OS asks for reduced motion.
 * - `animate`: scroll-driven GSAP effects are allowed.
 * - `fine`: a mouse or trackpad is present (hover effects, custom cursor).
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';

const STORAGE_KEY = 'sky:motion';

interface MotionState {
  still: boolean;
  reduced: boolean;
  animate: boolean;
  fine: boolean;
  setStill: (off: boolean) => void;
}

const MotionContext = createContext<MotionState>({
  still: false,
  reduced: false,
  animate: false,
  fine: false,
  setStill: () => undefined,
});

function readStill(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'off';
  } catch {
    return false;
  }
}

function media(query: string): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.(query).matches;
}

export function SkyMotionProvider({ children }: { children: ReactNode }) {
  const [still, setStillState] = useState(readStill);
  const [reduced] = useState(() => media('(prefers-reduced-motion: reduce)'));
  const [fine] = useState(() => media('(hover: hover) and (pointer: fine)'));

  const setStill = useCallback((off: boolean) => {
    let saved = false;
    try {
      localStorage.setItem(STORAGE_KEY, off ? 'off' : 'on');
      saved = true;
    } catch {
      // Storage blocked: switch in place for this visit only.
    }
    // Scroll-pinned sections are rebuilt most reliably by a reload.
    if (saved) window.location.reload();
    else setStillState(off);
  }, []);

  const value = useMemo<MotionState>(
    () => ({
      still,
      reduced,
      fine,
      animate: !still && !reduced,
      setStill,
    }),
    [still, reduced, fine, setStill],
  );

  return (
    <MotionContext.Provider value={value}>{children}</MotionContext.Provider>
  );
}

export function useMotion(): MotionState {
  return useContext(MotionContext);
}

/**
 * Calls `onChange` whenever the element enters or leaves the viewport.
 * The callback is kept in a ref so callers don't need to memoise it.
 */
export function useInView<T extends Element>(
  ref: RefObject<T | null>,
  onChange: (visible: boolean) => void,
  options: IntersectionObserverInit = { threshold: 0.25 },
): void {
  const cb = useRef(onChange);
  useEffect(() => {
    cb.current = onChange;
  });
  const { threshold, rootMargin } = options;
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      cb.current(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => cb.current(e.isIntersecting)),
      { threshold, rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, threshold, rootMargin]);
}

/** Becomes true the first time the element is on screen, then stays true. */
export function useSeenOnce<T extends Element>(
  ref: RefObject<T | null>,
  threshold = 0.25,
): boolean {
  const [seen, setSeen] = useState(false);
  useInView(
    ref,
    (v) => {
      if (v) setSeen(true);
    },
    { threshold },
  );
  return seen;
}

/** Page scroll progress from 0 to 1, delivered once per animation frame. */
export function useScrollProgress(onProgress: (p: number) => void): void {
  const cb = useRef(onProgress);
  useEffect(() => {
    cb.current = onProgress;
  });
  useEffect(() => {
    let raf = 0;
    const run = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      cb.current(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(run);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    run();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
}

/** Runs `tick` on an interval only while `active` is true. */
export function useInterval(
  tick: () => void,
  ms: number,
  active: boolean,
): void {
  const cb = useRef(tick);
  useEffect(() => {
    cb.current = tick;
  });
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => cb.current(), ms);
    return () => window.clearInterval(id);
  }, [ms, active]);
}
