/**
 * @file FlightLog.tsx
 * @description "02 · Flight log": the work history as boarding tickets. At
 * every screen size the flight line and tickets stick to the top while the
 * visitor's ordinary scroll slides the tickets sideways, from the intro to
 * the "Next stop" card; scrolling back up plays it in reverse
 * (`useStickyTrack`). Jobs live in `work.data.ts`.
 */
import { useEffect, useRef, useState } from 'react';

import JobPanel from './components/JobPanel';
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
/** Where the plane sits for each ticket: start, each job, then the next stop. */
const AIRPORTS = [0, ...JOBS.map((_, i) => stopAt(i)), FINAL_STOP];

export default function FlightLog() {
  const { animate } = useMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [onPanels, setOnPanels] = useState<boolean[]>(() =>
    JOBS.map(() => !animate),
  );

  // Paint the flight line without re-rendering: the plane sits on each
  // stop's airport while that ticket rests in view.
  const paint = (at: number, total: number) => {
    const bar = barRef.current;
    if (!bar) return;
    const i = Math.min(AIRPORTS.length - 2, Math.floor(at));
    const t = Math.min(1, at - i);
    const fp = AIRPORTS[i] + (AIRPORTS[i + 1] - AIRPORTS[i]) * t;
    bar.style.setProperty('--fp', `${fp}%`);
    bar.querySelectorAll<HTMLElement>('.ap').forEach((ap) => {
      ap.classList.toggle('on', fp >= parseFloat(ap.style.left) - 2);
    });
    // Ticket count and arrow states follow the same place.
    const nav = navRef.current;
    if (!nav) return;
    const stop = Math.round(at);
    const count = nav.querySelector('.count');
    if (count) count.textContent = `${stop + 1} / ${total}`;
    const [prev, next] = nav.querySelectorAll('button');
    if (prev) prev.disabled = at <= 0.01;
    if (next) next.disabled = at >= total - 1.01;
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

  const { stepPage } = useStickyTrack(
    { section: stageRef, sticky: pinRef, track: trackRef },
    animate,
    paint,
  );

  const { next, intro } = WORK_SECTION;
  return (
    <section id="work">
      <div className="wrap w-head">
        <Eyebrow text={WORK_SECTION.eyebrow} />
        <Heading title={WORK_SECTION.title} accent={WORK_SECTION.titleAccent} />
      </div>
      {/* The stage is taller than the screen by the track's overflow, so the
          sticky block holds still while the page scroll slides the tickets. */}
      <div className="stage" ref={stageRef}>
        <div className="pin" ref={pinRef}>
          <div className="wrap fl-top">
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
                <span>NXT →</span>
                <i />
              </div>
              <Plane className="jet" />
            </div>
            <div className="lognav" ref={navRef}>
              <p className="swipe">Keep scrolling to fly through →</p>
              <button
                type="button"
                aria-label="Previous job"
                onClick={() => stepPage(-1)}
              >
                ←
              </button>
              <button
                type="button"
                aria-label="Next job"
                onClick={() => stepPage(1)}
              >
                →
              </button>
              <span className="count" aria-hidden="true">
                1 / {TICKETS}
              </span>
            </div>
          </div>
          <div className="hwrap">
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
                    {next.title}{' '}
                    <span className="serif">{next.titleAccent}</span>
                  </h3>
                  <p style={{ color: '#a8c6e6' }}>{next.note}</p>
                  <a className="btn sec" href="#lab">
                    {next.cta}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
