/**
 * @file Formulas.tsx
 * @description 1lasthour card: rotating formula cards.
 */
import { useState } from 'react';

import { FORMULAS } from '../../projects.data';

import { useLiveTick } from './useLiveTick';

import { useMotion } from '@/features/sky/shared/lib/motion';

// ── 1lasthour: rotating formulas ───────────────────────────────────────────

export default function Formulas() {
  const { animate } = useMotion();
  const [i, setI] = useState(0);
  const [out, setOut] = useState(false);
  const ref = useLiveTick<HTMLDivElement>(3200, () => {
    setOut(true);
    window.setTimeout(() => {
      setI((v) => (v + 1) % FORMULAS.length);
      setOut(false);
    }, 350);
  });
  const f = FORMULAS[i];
  return (
    <div className="fx" ref={ref} aria-live="off">
      <small>{f.name}</small>
      <div className={out && animate ? 'fxe out' : 'fxe'}>
        {f.parts.map((p, j) =>
          typeof p === 'string' ? (
            <span key={j}>{p}</span>
          ) : (
            <span key={j} className="fr">
              <span>{p.num}</span>
              <span>{p.den}</span>
            </span>
          ),
        )}
      </div>
    </div>
  );
}
