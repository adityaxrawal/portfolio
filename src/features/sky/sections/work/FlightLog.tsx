/**
 * @file FlightLog.tsx
 * @description "02 · Flight log": the work history as boarding tickets you
 * fly through sideways. On wide screens the section pins and vertical scroll
 * moves the track; on phones the track scrolls natively.
 * Jobs live in `work.data.ts`.
 */
import { useEffect, useRef, useState } from 'react';

import JobPanel from './components/JobPanel';
import { useSideScroll } from './hooks/useSideScroll';
import { JOBS, WORK_SECTION } from './work.data';

import { Eyebrow, Heading } from '@/features/sky/shared/components/SectionHead';
import { Plane } from '@/features/sky/shared/components/SvgDefs';
import { useMotion } from '@/features/sky/shared/lib/motion';
import { gsap, ScrollTrigger } from '@/features/sky/shared/lib/scroll';

/** Where each stop sits on the flight bar, in percent. */
const stopAt = (i: number) => 12 + i * (66 / Math.max(1, JOBS.length - 1));
const FINAL_STOP = 96;
/** Screens big enough to pin the flight log. */
const PIN_QUERY = '(min-width: 901px) and (min-height: 560px)';

export default function FlightLog() {
  const { animate } = useMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const hwrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [onPanels, setOnPanels] = useState<boolean[]>(() =>
    JOBS.map(() => !animate),
  );
  const [pinned, setPinned] = useState(false);

  // Paint flight-bar progress (0..1) without re-rendering.
  const paint = (p: number) => {
    const bar = barRef.current;
    if (!bar) return;
    const fp = p * FINAL_STOP;
    bar.style.setProperty('--fp', `${fp}%`);
    bar.querySelectorAll<HTMLElement>('.ap').forEach((ap) => {
      ap.classList.toggle('on', fp >= parseFloat(ap.style.left) - 2);
    });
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

  // Wide screens: pin the section and drive the track with vertical scroll.
  // Phones, tablets in portrait and very short windows scroll sideways.
  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track || !animate) return;
    const mm = gsap.matchMedia();
    mm.add(PIN_QUERY, () => {
      setPinned(true);
      const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
      const tween = gsap.to(track, {
        x: () => -dist(),
        ease: 'none',
        scrollTrigger: {
          trigger: section.querySelector('.pin'),
          start: 'top top',
          end: () => `+=${dist()}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => paint(self.progress),
        },
      });
      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
        setPinned(false);
      };
    });
    ScrollTrigger.refresh();
    return () => mm.revert();
  }, [animate]);

  // Phones, or motion off: the track scrolls sideways on its own.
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

  // The pinned class changes panel sizes, so measure the pin again after it.
  useEffect(() => {
    if (pinned) ScrollTrigger.refresh();
  }, [pinned]);

  const { step } = useSideScroll(hwrapRef, !pinned);

  const { next, intro } = WORK_SECTION;
  return (
    <section
      id="work"
      ref={sectionRef}
      className={pinned ? 'pinned' : undefined}
    >
      <div className="pin">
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
          <div className="lognav">
            <p className="swipe">Swipe, drag or use the arrows →</p>
            <button
              type="button"
              aria-label="Previous job"
              onClick={() => step(-1)}
            >
              ←
            </button>
            <button type="button" aria-label="Next job" onClick={() => step(1)}>
              →
            </button>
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
