/**
 * @file Ticker.tsx
 * @description The tilted ticker tape under the hero. It leans with scroll
 * speed and pauses on hover. Items come from `TICKER` in `hero.data.ts`.
 */
import { useEffect, useMemo, useRef } from 'react';

import { TICKER } from '../hero.data';

import Sparkline from '@/features/sky/shared/components/Sparkline';
import { rng } from '@/features/sky/shared/lib/math';
import { useMotion } from '@/features/sky/shared/lib/motion';

export default function Ticker() {
  const { animate } = useMotion();
  const tapeRef = useRef<HTMLDivElement>(null);

  const sparks = useMemo(() => {
    const r = rng(4);
    return TICKER.map(() => {
      let v = 10;
      const pts: string[] = [];
      for (let i = 0; i < 12; i++) {
        v += (r() - 0.42) * 5;
        v = Math.max(2, Math.min(16, v));
        pts.push(`${i * 5},${(18 - v).toFixed(1)}`);
      }
      return pts.join(' ');
    });
  }, []);

  // Skew the tape with scroll velocity.
  useEffect(() => {
    const t = tapeRef.current;
    if (!t || !animate) return;
    let last = window.scrollY;
    let v = 0;
    let raf = 0;
    const loop = () => {
      const y = window.scrollY;
      v += (y - last - v) * 0.2;
      last = y;
      t.style.setProperty(
        '--sk',
        `${Math.max(-8, Math.min(8, v * 0.25)).toFixed(2)}deg`,
      );
      if (Math.abs(v) > 0.05) raf = requestAnimationFrame(loop);
      else {
        raf = 0;
        t.style.setProperty('--sk', '0deg');
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [animate]);

  const items = TICKER.map((it, i) => {
    const cls = it.down ? 'd' : 'u';
    return (
      <span className="it" key={it.symbol}>
        <b>{it.symbol}</b>
        <span className={cls}>
          {it.mark} {it.note}
        </span>
        <span className={cls}>
          <Sparkline points={sparks[i]} />
        </span>
      </span>
    );
  });

  return (
    <div className="tapewrap">
      <div className="tape" ref={tapeRef} aria-label="Skills ticker">
        <div className="row">
          {items}
          <span aria-hidden="true" style={{ display: 'contents' }}>
            {items}
          </span>
        </div>
      </div>
    </div>
  );
}
