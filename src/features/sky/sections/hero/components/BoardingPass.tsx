/**
 * @file BoardingPass.tsx
 * @description The boarding pass card in the hero. It tilts towards the
 * pointer, and an "x-ray" lens follows the pointer to reveal the black and
 * white photo under the blue one. On touch screens a tap shows the lens.
 */
import { useMemo, useRef, useState } from 'react';

import photoMonoAvif from '../assets/photo-mono.avif';
import photoMonoJpg from '../assets/photo-mono.jpg';
import photoSkyAvif from '../assets/photo-sky.avif';
import photoSkyJpg from '../assets/photo-sky.jpg';
import { BOARDING_PASS } from '../hero.data';

import { Plane } from '@/features/sky/shared/components/SvgDefs';
import { rng } from '@/features/sky/shared/lib/math';
import { useMotion } from '@/features/sky/shared/lib/motion';
import { OWNER } from '@/features/sky/shared/owner.data';

export default function BoardingPass() {
  const pass = BOARDING_PASS;
  const { fine } = useMotion();
  const cardRef = useRef<HTMLElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState(false);

  // Seeded so the barcode looks the same on every visit.
  const bars = useMemo(() => {
    const r = rng(9);
    return Array.from({ length: 46 }, () => 1 + Math.floor(r() * 4));
  }, []);

  const move = (e: React.MouseEvent) => {
    const c = cardRef.current;
    const ph = photoRef.current;
    if (!c || !ph) return;
    const r = c.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    c.style.setProperty('--rx', `${((0.5 - y) * 10).toFixed(2)}deg`);
    c.style.setProperty('--ry', `${((x - 0.5) * 12).toFixed(2)}deg`);
    const p = ph.getBoundingClientRect();
    c.style.setProperty('--mx', `${e.clientX - p.left}px`);
    c.style.setProperty('--my', `${e.clientY - p.top}px`);
    setHover(true);
  };

  const leave = () => {
    const c = cardRef.current;
    c?.style.setProperty('--rx', '0deg');
    c?.style.setProperty('--ry', '0deg');
    setHover(false);
  };

  return (
    <div className="pass-wrap">
      {/* The tap only tilts the card on touch screens; it is decorative. */}
      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events */}
      <article
        ref={cardRef}
        className={hover ? 'pass hov' : 'pass'}
        aria-label={`Boarding pass with ${OWNER.name.split(' ')[0]}'s photo`}
        onPointerMove={fine ? move : undefined}
        onPointerLeave={fine ? leave : undefined}
        onClick={
          fine
            ? undefined
            : (e) => {
                if (hover) setHover(false);
                else move(e);
              }
        }
      >
        <div className="photo" ref={photoRef}>
          <picture>
            <source srcSet={photoMonoAvif} type="image/avif" />
            <img
              className="ph-clean"
              src={photoMonoJpg}
              alt=""
              width={720}
              height={900}
              decoding="async"
            />
          </picture>
          <div className="ph-top" style={{ position: 'absolute', inset: 0 }}>
            <picture>
              <source srcSet={photoSkyAvif} type="image/avif" />
              <img
                src={photoSkyJpg}
                alt={pass.photoAlt}
                width={720}
                height={900}
                fetchPriority="high"
              />
            </picture>
            <div className="dots" />
          </div>
          <div className="shine" />
          <span className="stamp">BOARDING</span>
          <span className="hint">
            {fine ? 'hover to x-ray' : 'tap to x-ray'}
          </span>
        </div>
        <div className="route">
          <div>
            <b>{pass.from}</b>
            <small>{pass.fromNote}</small>
          </div>
          <div className="mid">
            <Plane />
          </div>
          <div style={{ textAlign: 'right' }}>
            <b>{pass.to}</b>
            <small>{pass.toNote}</small>
          </div>
        </div>
        <div className="perf">
          <i />
        </div>
        <div className="meta">
          <div>
            <small>PASSENGER</small>
            {pass.passenger}
          </div>
          <div>
            <small>FLIGHT</small>
            {pass.flight}
          </div>
          <div>
            <small>SEAT</small>
            {pass.seat}
          </div>
        </div>
        <div className="bar" aria-hidden="true">
          {bars.map((f, i) => (
            <i key={i} style={{ '--f': f } as React.CSSProperties} />
          ))}
        </div>
      </article>
    </div>
  );
}
