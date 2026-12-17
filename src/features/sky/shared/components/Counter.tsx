/**
 * @file Counter.tsx
 * @description A number that counts up the first time it scrolls into view.
 */
import { useRef, useState } from 'react';

import { fmt } from '@/features/sky/shared/lib/math';
import { useInView, useMotion } from '@/features/sky/shared/lib/motion';

export default function Counter({
  value,
  suffix = '',
  duration = 1600,
}: {
  value: number;
  suffix?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLElement>(null);
  const { animate } = useMotion();
  const [shown, setShown] = useState(value);
  const done = useRef(false);

  useInView(
    ref,
    (visible) => {
      if (!visible || done.current) return;
      done.current = true;
      if (!animate) return;
      const t0 = performance.now();
      const step = (now: number) => {
        const v = Math.min(1, (now - t0) / duration);
        setShown(Math.round(value * (1 - Math.pow(1 - v, 4))));
        if (v < 1) requestAnimationFrame(step);
      };
      setShown(0);
      requestAnimationFrame(step);
    },
    { threshold: 0.6 },
  );

  return (
    <b ref={ref}>
      {fmt(shown)}
      {suffix}
    </b>
  );
}
