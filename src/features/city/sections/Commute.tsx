import { useEffect, useRef, useState } from 'react';

import { JOBS, NOW_CARD, SECTIONS } from '../data/site.data';
import { FINE } from '../engine/character';
import { createCommute } from '../engine/commuteScene';
import { clamp } from '../engine/pixel';
import { useLazyRef } from '../hooks/useLazyRef';
import { PHONE, useMediaQuery } from '../hooks/useMediaQuery';
import { usePixelCanvas } from '../hooks/usePixelCanvas';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { beep } from '../lib/sound';

function JobCard({ idx }: { idx: number }) {
  // On phones the card shows the lesson and one line until it's opened,
  // so the street and the walker stay in view.
  const [open, setOpen] = useState(false);
  if (idx === JOBS.length)
    return (
      <>
        <h3>{NOW_CARD.title}</h3>
        <div className="meta">{NOW_CARD.meta}</div>
        <div className="stops">
          {JOBS.map((j) => (
            <div
              key={j.company}
              style={{ '--sc': j.col } as React.CSSProperties}
            >
              {j.company}
              <small>{j.dates.split(' – ')[0]}</small>
            </div>
          ))}
        </div>
        <p>{NOW_CARD.text}</p>
        <div className="row">
          <a className="btn acc sm" href="#contact">
            {NOW_CARD.talk}
          </a>
          <a className="btn ghost sm" href="#projects">
            {NOW_CARD.builds}
          </a>
        </div>
      </>
    );
  const j = JOBS[idx];
  return (
    <>
      <h3>{j.company}</h3>
      <div className="meta">
        <span>{j.role}</span>
        <span className="sep" aria-hidden="true">
          {' · '}
        </span>
        <span>{j.dates}</span>
      </div>
      <p className="lede">{j.pts[0]}</p>
      <ul className={open ? 'open' : undefined}>
        {j.pts.slice(1).map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
      {j.pts.length > 2 && (
        <button
          type="button"
          className="more"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? 'Show less' : 'Read more'}
        </button>
      )}
      <div className="chips">
        {j.chips.map((c) => (
          <span key={c}>{c}</span>
        ))}
      </div>
    </>
  );
}

export default function Commute() {
  const sec = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const phone = useMediaQuery(PHONE);
  const scene = useLazyRef(() => createCommute(JOBS));
  const progress = useRef(0);
  const [idx, setIdx] = useState(-1);
  const [shown, setShown] = useState(-1);
  const idxRef = useRef(-1);

  useEffect(() => {
    const onScroll = () => {
      const el = sec.current;
      if (!el) return;
      const total = el.offsetHeight - window.innerHeight;
      progress.current = clamp(-el.getBoundingClientRect().top / total, 0, 1);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const { box: stage, canvas } = usePixelCanvas({
    // Smaller pixels on phones, so a whole office and its sign fit on screen.
    scale: phone ? 2 : 3.6,
    // Aditya is drawn with finer pixels than the street
    detail: FINE,
    loopTarget: sec,
    build: (w, h) => scene.current.build(w, h),
    frame: (c, now) => {
      const i = scene.current.draw(c, now, progress.current, reduced);
      if (i === idxRef.current) return;
      idxRef.current = i;
      setIdx(i);
      if (i < 0) return;
      setShown(i);
      if (i < JOBS.length) scene.current.wave();
      beep(523 + i * 60, 0.1, 'triangle');
    },
  });

  const jumpTo = (i: number) => {
    const el = sec.current;
    if (!el) return;
    const total = el.offsetHeight - window.innerHeight;
    const top =
      el.getBoundingClientRect().top +
      window.scrollY +
      total * scene.current.stopProgress(i);
    window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <section
      className="commute"
      id="work"
      ref={sec}
      aria-label="Work history as a walk past four offices"
    >
      <div className="stage" ref={stage}>
        <canvas ref={canvas} className="pix" aria-hidden="true" />
        <h2>{SECTIONS.work.title}</h2>
        <article className={`job${idx < 0 ? ' hide' : ''}`} aria-live="polite">
          {shown >= 0 && <JobCard key={shown} idx={shown} />}
        </article>
        <nav className="dots" aria-label="Jump to a role">
          {[...JOBS.map((j) => j.company), NOW_CARD.title].map((label, i) => (
            <button
              key={label}
              type="button"
              className={i === idx ? 'on' : ''}
              aria-label={`Jump to ${label}`}
              aria-current={i === idx ? 'step' : undefined}
              onClick={() => jumpTo(i)}
            />
          ))}
        </nav>
      </div>
    </section>
  );
}
