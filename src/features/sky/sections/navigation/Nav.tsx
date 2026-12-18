/**
 * @file Nav.tsx
 * @description Floating nav: logo, section links (the active one is marked as
 * you scroll), a sky clock that runs from morning to night with the page,
 * the motion switch and a "Say hi" link.
 */
import { useEffect, useRef, useState } from 'react';

import { NAV_LINKS } from './navigation.data';

import { useMotion, useScrollProgress } from '@/features/sky/shared/lib/motion';
import { OWNER } from '@/features/sky/shared/owner.data';

export default function Nav() {
  const { still, setStill } = useMotion();
  const [active, setActive] = useState<string | null>(null);
  const timeRef = useRef<HTMLElement>(null);
  const sunRef = useRef<SVGCircleElement>(null);
  const moonRef = useRef<SVGPathElement>(null);

  // Mark the section in the middle of the screen.
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        }),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    NAV_LINKS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  // 07:10 at the top of the page, 21:40 at the bottom.
  useScrollProgress((p) => {
    const mins = 7 * 60 + 10 + p * (14 * 60 + 30);
    if (timeRef.current) {
      timeRef.current.textContent = `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(Math.floor(mins % 60)).padStart(2, '0')}`;
    }
    const night = Math.max(0, (p - 0.9) / 0.1);
    if (sunRef.current) sunRef.current.style.opacity = String(1 - night);
    if (moonRef.current) moonRef.current.style.opacity = String(night);
  });

  return (
    <nav className="nav" aria-label="Main">
      <a className="logo" href="#home">
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <circle cx="16" cy="16" r="15" fill="#2f9be8" />
          <path
            d="M7 21c3-1 5-5 9-5s5 3 9 2"
            stroke="#fff"
            strokeWidth="2.4"
            fill="none"
            strokeLinecap="round"
          />
          <circle cx="22" cy="10" r="3" fill="#ffb547" />
        </svg>
        {OWNER.shortName}
      </a>
      <div className="links">
        {NAV_LINKS.map((l) => (
          <a
            key={l.id}
            href={`#${l.id}`}
            className={[l.keep ? 'keep' : '', active === l.id ? 'act' : '']
              .filter(Boolean)
              .join(' ')}
          >
            {l.label}
          </a>
        ))}
      </div>
      <span className="tod" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <circle ref={sunRef} className="tod-sun" cx="12" cy="12" r="5" />
          <path
            ref={moonRef}
            className="tod-moon"
            d="M15 4a8 8 0 1 0 5 13 7 7 0 0 1-5-13Z"
          />
        </svg>
        <b ref={timeRef}>07:10</b>
      </span>
      <button
        className="mot"
        type="button"
        aria-pressed={still}
        title={still ? 'Turn animation on' : 'Turn animation off'}
        onClick={() => setStill(!still)}
      >
        <span className="mot-l">Motion</span> <b>{still ? 'off' : 'on'}</b>
      </button>
      <a className="cta" href="#contact">
        Say hi
      </a>
    </nav>
  );
}
