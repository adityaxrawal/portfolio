/**
 * @file HeroCopy.tsx
 * @description The hero's headline, rotating line, buttons and badges.
 * Copy comes from `hero.data.ts`.
 */
import { useState } from 'react';

import { HERO } from '../hero.data';

import { useInterval, useMotion } from '@/features/sky/shared/lib/motion';

function RotatingWords({ prefix, words }: { prefix: string; words: string[] }) {
  const { animate } = useMotion();
  const [i, setI] = useState(0);
  const [out, setOut] = useState(false);
  useInterval(
    () => {
      if (document.hidden) return;
      setOut(true);
      window.setTimeout(() => {
        setI((n) => (n + 1) % words.length);
        setOut(false);
      }, 350);
    },
    2600,
    animate,
  );
  return (
    <p className="rotl">
      {prefix} <b className={out ? 'out' : undefined}>{words[i]}</b>
    </p>
  );
}

export default function HeroCopy() {
  const hero = HERO;
  return (
    <div className="hero-copy">
      <span className="eyebrow">
        <i />
        {hero.eyebrow}
      </span>
      <h1>
        <span className="ln">
          <span>{hero.lineOne}</span>
        </span>
        <span className="ln">
          <span>
            <span className="serif">{hero.accent}</span> {hero.lineTwo}
          </span>
        </span>
      </h1>
      <p className="sub">{hero.sub}</p>
      <RotatingWords prefix={hero.rotatingPrefix} words={hero.rotatingWords} />
      <div className="btns">
        {hero.buttons.map((b, i) => (
          <a
            key={b.href}
            className={i === 0 ? 'btn pri mag' : 'btn sec mag'}
            href={b.href}
          >
            {b.label}
            {i === 0 && <span aria-hidden="true"> ↘</span>}
          </a>
        ))}
      </div>
      <div className="badges">
        {hero.badges.map((b) => (
          <span key={b}>{b}</span>
        ))}
      </div>
    </div>
  );
}
