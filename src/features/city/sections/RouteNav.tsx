import { useEffect, useRef, useState, type CSSProperties } from 'react';

import { STATIONS } from '../data/site.data';
import { emit } from '../lib/events';
import { setSound } from '../lib/sound';

import { useSound } from './Tools';

export default function RouteNav() {
  const ref = useRef<HTMLElement>(null);
  const [cur, setCur] = useState(-1);
  const [stuck, setStuck] = useState(false);
  const [instant, setInstant] = useState(false);
  const sound = useSound();

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      // A section counts as current once its top passes a third of the way down.
      const line = window.innerHeight * 0.34;
      let c = -1;
      STATIONS.forEach(([id], i) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) c = i;
      });
      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2
      ) {
        c = STATIONS.length - 1;
      }
      setCur(c);
      setStuck((ref.current?.getBoundingClientRect().top ?? 2) <= 1);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onHash = () => {
      setInstant(true);
      window.setTimeout(() => setInstant(false), 60);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('hashchange', onHash);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('hashchange', onHash);
    };
  }, []);

  return (
    <nav
      ref={ref}
      className="route"
      data-stuck={stuck}
      data-instant={instant}
      aria-label="Sections"
    >
      <div className="wrap route-in">
        <a
          className="logo route-logo"
          href="#top"
          tabIndex={stuck ? 0 : -1}
          aria-hidden={!stuck}
        >
          <b>AR</b> aditya
        </a>
        <ol
          className="line"
          style={
            {
              '--n': STATIONS.length,
              '--cur': Math.max(cur, 0),
            } as CSSProperties
          }
        >
          {STATIONS.map(([id, label], i) => (
            <li key={id}>
              <a href={`#${id}`} aria-current={i === cur ? 'true' : undefined}>
                {label}
              </a>
            </li>
          ))}
          <li className="train" aria-hidden="true">
            <svg viewBox="0 0 24 8" shapeRendering="crispEdges">
              <rect x="0" y="0" width="22" height="7" fill="#E9E6EF" />
              <rect x="22" y="2" width="2" height="5" fill="#E9E6EF" />
              <rect x="0" y="4" width="24" height="2" fill="#7E3C9C" />
              <rect x="2" y="1" width="3" height="2" fill="#334259" />
              <rect x="7" y="1" width="3" height="2" fill="#334259" />
              <rect x="12" y="1" width="3" height="2" fill="#334259" />
              <rect x="17" y="1" width="3" height="2" fill="#334259" />
              <rect x="22" y="2" width="1" height="2" fill="#334259" />
            </svg>
          </li>
        </ol>
        <div className="route-tools" aria-hidden={!stuck}>
          <button
            className="tool"
            type="button"
            tabIndex={stuck ? 0 : -1}
            aria-label="⌘K, open command menu"
            onClick={() => emit({ type: 'palette' })}
          >
            ⌘K
          </button>
          <button
            className="tool"
            type="button"
            tabIndex={stuck ? 0 : -1}
            aria-pressed={sound}
            aria-label={sound ? 'Turn sound off' : 'Turn sound on'}
            onClick={() => setSound(!sound)}
          >
            {sound ? '♪' : '♪×'}
          </button>
        </div>
      </div>
    </nav>
  );
}
