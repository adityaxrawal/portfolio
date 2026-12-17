/**
 * @file SectionHead.tsx
 * @description Eyebrow, headline and lede used at the top of each section.
 * The eyebrow scrambles in and the lede reveals word by word when motion is on.
 */
import { useRef, useState, type ReactNode } from 'react';

import { useInView, useMotion } from '@/features/sky/shared/lib/motion';

// The characters the eyebrow text cycles through; not a secret.
// eslint-disable-next-line no-secrets/no-secrets
const SCRAMBLE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·/<>$%';

export function Eyebrow({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const { animate } = useMotion();
  const [shown, setShown] = useState(text);
  const done = useRef(false);

  useInView(
    ref,
    (visible) => {
      if (!visible || done.current || !animate) return;
      done.current = true;
      const total = Math.max(18, text.length * 1.4);
      let frame = 0;
      const tick = () => {
        frame++;
        setShown(
          text
            .split('')
            .map((c, i) =>
              c === ' ' || i < (frame / total) * text.length
                ? c
                : SCRAMBLE[(Math.random() * SCRAMBLE.length) | 0],
            )
            .join(''),
        );
        if (frame < total) requestAnimationFrame(tick);
        else setShown(text);
      };
      tick();
    },
    { threshold: 0.6 },
  );

  return (
    <span className="eyebrow" data-r ref={ref} aria-label={text}>
      <span aria-hidden="true">{shown}</span>
    </span>
  );
}

export function Heading({
  title,
  accent,
  after,
  className = 'sec',
}: {
  title: ReactNode;
  accent: string;
  after?: ReactNode;
  className?: string;
}) {
  return (
    <h2 className={className} data-r>
      {title} <span className="serif">{accent}</span>
      {after}
    </h2>
  );
}

export function Lede({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { animate } = useMotion();
  const [on, setOn] = useState(false);
  useInView(
    ref,
    (visible) => {
      if (visible) setOn(true);
    },
    { threshold: 0.4 },
  );

  if (!animate) {
    return (
      <p className="lede" data-r>
        {text}
      </p>
    );
  }
  const words = text.trim().split(/\s+/);
  return (
    <p className={on ? 'lede wds' : 'lede'} data-r ref={ref}>
      {words.map((w, i) => (
        <span key={i} className="wd" style={{ transitionDelay: `${i * 22}ms` }}>
          {w}
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </p>
  );
}
