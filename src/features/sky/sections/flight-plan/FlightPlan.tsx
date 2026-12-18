/**
 * @file FlightPlan.tsx
 * @description "07 · Flight plan": the career path as a route the plane
 * flies as you scroll, lighting each waypoint it passes. Waypoints live in
 * `data/flightPlan.ts`.
 */
import { useEffect, useRef, useState } from 'react';

import { FLIGHT_PLAN_SECTION, WAYPOINTS } from './flightPlan.data';

import { Eyebrow, Heading } from '@/features/sky/shared/components/SectionHead';
import { PLANE_ID } from '@/features/sky/shared/components/SvgDefs';
import { useMotion } from '@/features/sky/shared/lib/motion';
import { ScrollTrigger } from '@/features/sky/shared/lib/scroll';

const ROUTE =
  'M20 260 C 180 250, 220 200, 320 190 S 520 160, 600 130 S 820 60, 980 30';

/** How many waypoints the plane has passed at progress `p`. */
const lit = (p: number) => WAYPOINTS.filter((w) => p >= w.at - 0.02).length;

/** Where the plane parks when motion is off. */
const STILL_AT = 0.58;

export default function FlightPlan() {
  const { animate } = useMotion();
  const pathRef = useRef<SVGPathElement>(null);
  const planeRef = useRef<SVGGElement>(null);
  const fpRef = useRef<HTMLDivElement>(null);
  const [dots, setDots] = useState<{ x: number; y: number }[]>([]);
  // How many waypoints the plane has passed.
  const [passed, setPassed] = useState(() => lit(animate ? 0 : 0.6));

  // Waypoint dots sit on the route at each waypoint's `at`.
  useEffect(() => {
    const path = pathRef.current;
    if (!path) return;
    const len = path.getTotalLength();
    setDots(
      WAYPOINTS.map((w) => {
        const p = path.getPointAtLength(w.at * len);
        return { x: p.x, y: p.y };
      }),
    );
  }, []);

  // Fly the plane along the route, drawing the line behind it.
  useEffect(() => {
    const path = pathRef.current;
    const plane = planeRef.current;
    const fp = fpRef.current;
    if (!path || !plane || !fp) return;
    const len = path.getTotalLength();
    const place = (p: number) => {
      const at = Math.min(len, Math.max(0, p * len));
      const a = path.getPointAtLength(at);
      const b = path.getPointAtLength(Math.min(len, at + 1));
      const deg = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
      plane.setAttribute(
        'transform',
        `translate(${a.x} ${a.y}) rotate(${deg})`,
      );
      path.style.strokeDashoffset = String(len * (1 - p));
    };
    path.style.strokeDasharray = String(len);

    if (!animate) {
      place(STILL_AT);
      path.style.strokeDashoffset = String(len * 0.4);
      return;
    }
    place(0);
    const st = ScrollTrigger.create({
      trigger: fp,
      start: 'top 80%',
      end: 'bottom 45%',
      scrub: true,
      onUpdate: (self) => {
        place(self.progress);
        setPassed(lit(self.progress));
      },
    });
    return () => st.kill();
  }, [animate]);

  return (
    <section id="flight">
      <div className="wrap pad">
        <Eyebrow text={FLIGHT_PLAN_SECTION.eyebrow} />
        <Heading
          title={FLIGHT_PLAN_SECTION.title}
          accent={FLIGHT_PLAN_SECTION.titleAccent}
        />
        <div className="fp" ref={fpRef}>
          <svg viewBox="0 0 1000 300" aria-hidden="true">
            <path
              d={ROUTE}
              fill="none"
              stroke="rgba(11,37,64,.15)"
              strokeWidth="3"
              strokeDasharray="2 10"
              strokeLinecap="round"
            />
            <path
              ref={pathRef}
              d={ROUTE}
              fill="none"
              stroke="#0b2540"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            {dots.map((d, i) =>
              WAYPOINTS[i].destination ? (
                <circle
                  key={i}
                  cx={d.x}
                  cy={d.y}
                  r="12"
                  fill="#ffb547"
                  stroke="#0b2540"
                  strokeWidth="3"
                />
              ) : (
                <circle
                  key={i}
                  cx={d.x}
                  cy={d.y}
                  r="8"
                  fill="#fff"
                  stroke="#0b2540"
                  strokeWidth="3"
                />
              ),
            )}
            <g ref={planeRef}>
              <svg
                x="-22"
                y="-22"
                width="44"
                height="44"
                viewBox="0 0 64 64"
                style={{ color: '#1670c2' }}
              >
                <use href={`#${PLANE_ID}`} />
              </svg>
            </g>
          </svg>
          <div className="wps">
            {WAYPOINTS.map((w, i) => (
              <div
                key={w.title}
                className={['wp', w.destination && 'dest', i < passed && 'on']
                  .filter(Boolean)
                  .join(' ')}
              >
                <small>{w.when}</small>
                <b>{w.title}</b>
                <p>{w.note}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
