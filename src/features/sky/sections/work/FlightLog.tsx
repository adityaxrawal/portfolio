/**
 * @file FlightLog.tsx
 * @description "02 · Flight log": the work history as boarding tickets you
 * fly through sideways. On wide screens the section sticks and the page's
 * vertical scroll moves the track (`useStickyTrack`); on smaller screens the
 * track is its own sideways scroller (`useSideScroll`).
 * Jobs live in `work.data.ts`.
 */
import { useEffect, useRef, useState } from 'react';

import JobPanel from './components/JobPanel';
import { useMediaQuery } from './hooks/useMediaQuery';
import { useSideScroll } from './hooks/useSideScroll';
import { useStickyTrack } from './hooks/useStickyTrack';
import { JOBS, WORK_SECTION } from './work.data';

import { Eyebrow, Heading } from '@/features/sky/shared/components/SectionHead';
import { Plane } from '@/features/sky/shared/components/SvgDefs';
import { useMotion } from '@/features/sky/shared/lib/motion';

/** Where each stop sits on the flight bar, in percent. */
const stopAt = (i: number) => 12 + i * (66 / Math.max(1, JOBS.length - 1));
const FINAL_STOP = 96;
/** Intro, one ticket per job, and the closing card. */
const TICKETS = JOBS.length + 2;
/** Screens big enough to hold the flight log in place while it slides. */
const PIN_QUERY = '(min-width: 901px) and (min-height: 700px)';

export default function FlightLog() {
  const { animate } = useMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const hwrapRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [onPanels, setOnPanels] = useState<boolean[]>(() =>
    JOBS.map(() => !animate),
  );
  const pinned = useMediaQuery(PIN_QUERY);

  // Paint flight-bar progress (0..1) without re-rendering.
  const paint = (p: number) => {
    const bar = barRef.current;
    if (!bar) return;
    const fp = p * FINAL_STOP;
    bar.style.setProperty('--fp', `${fp}%`);
    bar.querySelectorAll<HTMLElement>('.ap').forEach((ap) => {
      ap.classList.toggle('on', fp >= parseFloat(ap.style.left) - 2);
    });
    // Ticket count and arrow states follow the same progress.
    const nav = navRef.current;
    if (!nav) return;
    const count = nav.querySelector('.count');
    if (count) {
      count.textContent = `${Math.round(p * (TICKETS - 1)) + 1} / ${TICKETS}`;
    }
    const [prev, next] = nav.querySelectorAll('button');
    if (prev) prev.disabled = p <= 0.005;
    if (next) next.disabled = p >= 0.995;
  };

  // Light each ticket the first time most of it is on screen.
  useEffect(() => {
    const track = trackRef.current;
    if (!track || !animate) return;
    const panels = Array.from(
      track.querySelectorAll<HTMLElement>('.panel[data-job]'),
    );
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const i = Number((e.target as HTMLElement).dataset.job);
          setOnPanels((prev) =>
            prev[i] ? prev : prev.map((v, j) => v || j === i),
          );
        }),
      { threshold: 0.35 },
    );
    panels.forEach((p) => io.observe(p));
    return () => io.disconnect();
  }, [animate]);

  // Smaller screens: the track scrolls sideways on its own.
  useEffect(() => {
    const wrap = hwrapRef.current;
    if (!wrap || pinned) return;
    const onScroll = () => {
      const max = wrap.scrollWidth - wrap.clientWidth;
      paint(max > 0 ? wrap.scrollLeft / max : 0);
    };
    onScroll();
    wrap.addEventListener('scroll', onScroll, { passive: true });
    return () => wrap.removeEventListener('scroll', onScroll);
  }, [pinned]);

  const { stepPage } = useStickyTrack(
    { section: sectionRef, sticky: pinRef, track: trackRef },
    pinned,
    animate,
    paint,
  );
  const { step } = useSideScroll(hwrapRef, !pinned, animate);

  const { next, intro } = WORK_SECTION;
  return (
    <section
      id="work"
      ref={sectionRef}
      className={pinned ? 'pinned' : undefined}
    >
      <div className="pin" ref={pinRef}>
        <div className="wrap w-head">
          <Eyebrow text={WORK_SECTION.eyebrow} />
          <Heading
            title={WORK_SECTION.title}
            accent={WORK_SECTION.titleAccent}
          />
          <div className="flightbar" ref={barRef} aria-hidden="true">
            <div className="ln" />
            <div className="fill" />
            {JOBS.map((j, i) => (
              <div
                className="ap"
                key={j.code}
                style={{ left: `${stopAt(i)}%` }}
              >
                <span>
                  {j.code} {j.shortYear}
                </span>
                <i />
              </div>
            ))}
            <div className="ap" style={{ left: `${FINAL_STOP}%` }}>
              <span>QNT →</span>
              <i />
            </div>
            <Plane className="jet" />
          </div>
          <div className="lognav" ref={navRef}>
            <p className="swipe">
              {pinned
                ? 'Scroll down to fly through, or use the arrows →'
                : 'Swipe, drag, scroll or use the arrows →'}
            </p>
            <button
              type="button"
              aria-label="Previous job"
              onClick={() => (pinned ? stepPage(-1) : step(-1))}
            >
              ←
            </button>
            <button
              type="button"
              aria-label="Next job"
              onClick={() => (pinned ? stepPage(1) : step(1))}
            >
              →
            </button>
            <span className="count" aria-hidden="true">
              1 / {TICKETS}
            </span>
          </div>
        </div>
        <div className="hwrap" ref={hwrapRef}>
          <div className="track" ref={trackRef}>
            <div className="panel intro">
              <div>
                <p className="eyebrow">{intro.eyebrow}</p>
                <h3>
                  {intro.title}{' '}
                  <span className="serif">{intro.titleAccent}</span>
                </h3>
                <p className="lede">{intro.lede}</p>
              </div>
            </div>
            {JOBS.map((job, i) => (
              <JobPanel key={job.code} job={job} index={i} on={onPanels[i]} />
            ))}
            <div className="panel next">
              <div className="inner">
                <p className="eyebrow" style={{ color: 'var(--sun)' }}>
                  {next.eyebrow}
                </p>
                <h3>
                  {next.title} <span className="serif">{next.titleAccent}</span>
                </h3>
                <p style={{ color: '#a8c6e6' }}>{next.note}</p>
                <a className="btn sec" href="#quant">
                  {next.cta}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
