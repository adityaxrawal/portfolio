/**
 * @file TwoDesks.tsx
 * @description "01 · Two desks": the engineering desk, the trading desk and
 * the headline numbers. Copy lives in `about.data.ts`.
 */
import { useEffect, useRef } from 'react';

import { ABOUT } from './about.data';
import CodeTyping from './components/CodeTyping';
import DeskChart from './components/DeskChart';

import Counter from '@/features/sky/shared/components/Counter';
import {
  Eyebrow,
  Heading,
  Lede,
} from '@/features/sky/shared/components/SectionHead';
import { useMotion } from '@/features/sky/shared/lib/motion';
import { gsap } from '@/features/sky/shared/lib/scroll';


export default function TwoDesks() {
  const about = ABOUT;
  const { animate } = useMotion();
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!animate || !ref.current) return;
    const ctx = gsap.context(() => {
      const st = { trigger: '.desks', start: 'top 80%', once: true };
      gsap.from('.desk.eng', {
        xPercent: -12,
        rotate: -3,
        opacity: 0,
        duration: 1.1,
        ease: 'expo.out',
        scrollTrigger: st,
      });
      gsap.from('.desk.qnt', {
        xPercent: 12,
        rotate: 3,
        opacity: 0,
        duration: 1.1,
        ease: 'expo.out',
        scrollTrigger: st,
      });
      gsap.from('.amp', {
        scale: 0,
        rotate: -90,
        duration: 0.9,
        delay: 0.3,
        ease: 'back.out(2)',
        scrollTrigger: st,
      });
    }, ref);
    return () => ctx.revert();
  }, [animate]);

  return (
    <section id="about" ref={ref}>
      <div className="wrap pad">
        <Eyebrow text={about.eyebrow} />
        <Heading
          title={
            <>
              {about.title.replace(/ and$/, '')}
              <br />
              and
            </>
          }
          accent={about.titleAccent}
          after=" by night."
        />
        <Lede text={about.lede} />
        <div className="desks">
          <article className="desk eng">
            <span className="tag">{about.engineering.tag}</span>
            <h3>{about.engineering.title}</h3>
            <ul>
              {about.engineering.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <div className="viz">
              <CodeTyping />
            </div>
          </article>
          <div className="amp" aria-hidden="true">
            &amp;
          </div>
          <article className="desk qnt">
            <span className="tag">{about.trading.tag}</span>
            <h3>{about.trading.title}</h3>
            <ul>
              {about.trading.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <div className="viz">
              <DeskChart />
            </div>
          </article>
        </div>
        <div className="stats">
          {about.stats.map((s) => (
            <div className="stat" data-r key={s.label}>
              <Counter value={s.value} suffix={s.suffix} />
              <span>{s.label}</span>
              <small>{s.note}</small>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
