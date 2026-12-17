/**
 * @file Hero.tsx
 * @description The opening scene: sun with lens flare, three layers of
 * drifting clouds with pointer and scroll parallax, a plane crossing the sky,
 * the headline and the boarding pass. Copy lives in `data/profile.ts`.
 */
import { useEffect, useRef, useState, type CSSProperties } from 'react';

import { PROFILE } from '../../data/profile';
import { useInterval, useMotion } from '../../lib/motion';
import { gsap } from '../../lib/scroll';
import { Plane } from '../common/SvgDefs';

import BoardingPass from './BoardingPass';

interface CloudSpec {
  y: number;
  w: number;
  d: number;
  p: number;
  o?: number;
}

/** Back to front. `depth` is how far a layer moves with the pointer. */
const CLOUD_LAYERS: { cls: string; depth: number; clouds: CloudSpec[] }[] = [
  {
    cls: 'l3',
    depth: 6,
    clouds: [
      { y: 12, w: 260, d: 120, p: 0.1, o: 0.75 },
      { y: 22, w: 200, d: 140, p: 0.45, o: 0.7 },
      { y: 8, w: 300, d: 130, p: 0.75, o: 0.65 },
      { y: 30, w: 180, d: 150, p: 0.95, o: 0.6 },
    ],
  },
  {
    cls: 'l2',
    depth: 14,
    clouds: [
      { y: 34, w: 380, d: 80, p: 0.05 },
      { y: 18, w: 320, d: 90, p: 0.35 },
      { y: 44, w: 300, d: 85, p: 0.6 },
      { y: 26, w: 420, d: 95, p: 0.85 },
    ],
  },
  {
    cls: 'l1',
    depth: 26,
    clouds: [
      { y: 66, w: 560, d: 55, p: 0.15, o: 0.95 },
      { y: 74, w: 640, d: 62, p: 0.55, o: 0.95 },
      { y: 70, w: 480, d: 58, p: 0.88, o: 0.9 },
    ],
  },
];

/** Lens flare ghosts: position along the sun→centre line, radius, colour. */
const FLARE: [number, number, string, boolean][] = [
  [0.32, 26, 'rgba(255,240,200,.22)', false],
  [0.52, 12, 'rgba(160,220,255,.35)', false],
  [0.74, 54, 'rgba(255,214,150,.10)', true],
  [0.98, 18, 'rgba(140,200,255,.28)', false],
  [1.22, 80, 'rgba(255,230,190,.08)', true],
  [1.42, 30, 'rgba(190,230,255,.18)', false],
];

const cloudStyle = (c: CloudSpec): CSSProperties =>
  ({
    '--y': `${c.y}%`,
    '--w': `${c.w}px`,
    '--d': `${c.d}s`,
    '--p': c.p,
    ...(c.o !== undefined ? { '--o': c.o } : {}),
  }) as CSSProperties;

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

export default function Hero() {
  const { hero } = PROFILE;
  const { animate, fine } = useMotion();
  const rootRef = useRef<HTMLElement>(null);
  const flareRef = useRef<HTMLDivElement>(null);

  // Intro and scroll parallax.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !animate) return;
    const ctx = gsap.context(() => {
      gsap.from('.hero h1 .ln>span', {
        yPercent: 110,
        duration: 1.1,
        stagger: 0.12,
        ease: 'expo.out',
      });
      gsap.from(['.hero .eyebrow', '.hero .sub', '.rotl', '.btns', '.badges'], {
        y: 24,
        opacity: 0,
        duration: 0.9,
        stagger: 0.08,
        delay: 0.25,
        ease: 'power3.out',
      });
      gsap.from('.pass-wrap', {
        y: 60,
        rotate: 6,
        opacity: 0,
        duration: 1.3,
        delay: 0.2,
        ease: 'expo.out',
      });
      const st = {
        trigger: root,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      };
      gsap.to('.l3', { yPercent: -10, scrollTrigger: st });
      gsap.to('.l2', { yPercent: -22, scrollTrigger: st });
      gsap.to('.l1', { yPercent: -40, scrollTrigger: st });
      gsap.to('.sun', { yPercent: 60, scale: 0.8, scrollTrigger: st });
      gsap.to('.hero-copy', {
        y: -90,
        opacity: 0.2,
        scrollTrigger: {
          trigger: root,
          start: '20% top',
          end: 'bottom top',
          scrub: true,
        },
      });
      gsap.to('.pass-wrap', { y: -40, rotate: -4, scrollTrigger: st });
    }, root);
    return () => ctx.revert();
  }, [animate]);

  // Cloud layers follow the pointer.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !fine || !animate) return;
    const layers = Array.from(root.querySelectorAll<HTMLElement>('.cl-mouse'));
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const x = e.clientX / window.innerWidth - 0.5;
        const y = e.clientY / window.innerHeight - 0.5;
        layers.forEach((l) => {
          const d = Number(l.dataset.depth);
          l.style.transform = `translate3d(${-x * d}px,${-y * d * 0.6}px,0)`;
        });
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [fine, animate]);

  // Lens flare ghosts sit on the line from the sun through the centre.
  useEffect(() => {
    const hero = rootRef.current;
    const fl = flareRef.current;
    const sun = hero?.querySelector('.sun .core');
    if (!hero || !fl || !sun) return;
    const ghosts = Array.from(fl.children) as HTMLElement[];
    let mx = 0;
    let my = 0;
    const place = () => {
      const hr = hero.getBoundingClientRect();
      const sr = sun.getBoundingClientRect();
      const sx = sr.left + sr.width / 2 - hr.left;
      const sy = sr.top + sr.height / 2 - hr.top;
      const cx = hr.width / 2 + mx * 120;
      const cy = Math.min(hr.height, window.innerHeight) / 2 + my * 80;
      ghosts.forEach((g, i) => {
        const t = FLARE[i][0] * 1.6;
        g.style.left = `${sx + (cx - sx) * t}px`;
        g.style.top = `${sy + (cy - sy) * t}px`;
      });
    };
    let q = 0;
    let q2 = 0;
    const onMove = (e: PointerEvent) => {
      mx = e.clientX / window.innerWidth - 0.5;
      my = e.clientY / window.innerHeight - 0.5;
      if (!q) q = requestAnimationFrame(() => ((q = 0), place()));
    };
    const onScroll = () => {
      if (q2) return;
      q2 = requestAnimationFrame(() => {
        q2 = 0;
        const k = Math.max(0, 1 - window.scrollY / (window.innerHeight * 0.6));
        fl.style.opacity = String(k);
        if (k > 0) place();
      });
    };
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', onScroll, { passive: true });
    if (fine && animate)
      window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(q);
      cancelAnimationFrame(q2);
    };
  }, [fine, animate]);

  return (
    <section className="hero" id="home" ref={rootRef}>
      <div className="sun" aria-hidden="true">
        <i className="bloom" />
        <i className="rays" />
        <i className="rays r2" />
        <i className="corona" />
        <i className="core" />
      </div>
      <div className="flare" ref={flareRef} aria-hidden="true">
        {FLARE.map(([, r, c, hx], i) => (
          <i
            key={i}
            className={hx ? 'hx' : undefined}
            style={{
              width: r * 2,
              height: r * 2,
              background: `radial-gradient(circle,${c} 0,${c} 55%,rgba(255,255,255,0) 72%)`,
            }}
          />
        ))}
      </div>
      {CLOUD_LAYERS.map((layer) => (
        <div
          key={layer.cls}
          className={`cl-layer ${layer.cls}`}
          aria-hidden="true"
          style={layer.cls === 'l1' ? { zIndex: 3 } : undefined}
        >
          <div className="cl-mouse" data-depth={layer.depth}>
            {layer.clouds.map((c, i) => (
              <div key={i} className="cloud" style={cloudStyle(c)} />
            ))}
          </div>
        </div>
      ))}
      <Plane className="plane" style={{ color: '#fff' }} />
      <div className="bank" aria-hidden="true">
        <span
          className="mv"
          style={{ left: '-4%', width: '42%', height: '70%' }}
        />
        <span style={{ left: '26%', width: '36%', height: '58%' }} />
        <span
          className="mv"
          style={{ left: '52%', width: '44%', height: '76%' }}
        />
        <span style={{ left: '80%', width: '30%', height: '60%' }} />
      </div>

      <div className="wrap hero-grid">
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
          <RotatingWords
            prefix={hero.rotatingPrefix}
            words={hero.rotatingWords}
          />
          <div className="btns">
            <a className="btn pri mag" href="#quant">
              Enter the quant desk <span aria-hidden="true">↘</span>
            </a>
            <a className="btn sec mag" href="#work">
              See the flight log
            </a>
          </div>
          <div className="badges">
            {hero.badges.map((b) => (
              <span key={b}>{b}</span>
            ))}
          </div>
        </div>
        <BoardingPass />
      </div>
      <a className="scue" href="#about">
        <span />
        SCROLL
      </a>
    </section>
  );
}
