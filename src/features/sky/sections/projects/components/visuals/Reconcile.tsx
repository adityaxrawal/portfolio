/**
 * @file Reconcile.tsx
 * @description dinero card: alerts matched to statement lines.
 */
import { useEffect, useState, type CSSProperties } from 'react';

import { useLiveTick } from './useLiveTick';

import { useMotion, useSeenOnce } from '@/features/sky/shared/lib/motion';

// ── Dinero: alerts matched to statement lines ──────────────────────────────

const RECON_W = [72, 48, 60, 60, 72, 48];

export default function Reconcile() {
  const { animate } = useMotion();
  const [on, setOn] = useState(false);
  const ref = useLiveTick<HTMLDivElement>(4200, () => setOn((v) => !v));
  const seen = useSeenOnce(ref, 0.3);
  useEffect(() => {
    if (seen) setOn(true);
  }, [seen]);
  return (
    <div
      ref={ref}
      className={on || !animate ? 'recon on' : 'recon'}
      aria-label="Email alerts matched to statement lines"
    >
      <div className="col">
        <small>ALERTS</small>
        {RECON_W.slice(0, 3).map((w, i) => (
          <span key={i} style={{ '--w': `${w}%` } as CSSProperties} />
        ))}
      </div>
      <svg viewBox="0 0 60 90" aria-hidden="true">
        <path d="M2 22 C30 22 30 22 58 22" />
        <path d="M2 46 C30 46 30 70 58 70" />
        <path d="M2 70 C30 70 30 46 58 46" />
      </svg>
      <div className="col">
        <small>STATEMENT</small>
        {RECON_W.slice(3).map((w, i) => (
          <span key={i} style={{ '--w': `${w}%` } as CSSProperties} />
        ))}
      </div>
    </div>
  );
}
