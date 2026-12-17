/**
 * @file ResearchLab.tsx
 * @description "03 · Research lab": the risk lab and a real scorecard. Copy
 * and numbers live in `lab.data.ts`.
 */
import { useEffect, useRef } from 'react';

import RiskLab from './components/RiskLab';
import Scorecard from './components/Scorecard';
import { LAB_SECTION } from './lab.data';

import {
  Eyebrow,
  Heading,
  Lede,
} from '@/features/sky/shared/components/SectionHead';
import { useMotion } from '@/features/sky/shared/lib/motion';
import { gsap } from '@/features/sky/shared/lib/scroll';
import { spotlight } from '@/features/sky/shared/lib/spotlight';

export default function ResearchLab() {
  const { animate, fine } = useMotion();
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!animate || !ref.current) return;
    const ctx = gsap.context(() => {
      gsap.to('.stars', {
        yPercent: 20,
        ease: 'none',
        scrollTrigger: {
          trigger: ref.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, ref);
    return () => ctx.revert();
  }, [animate]);

  return (
    <section id="lab" ref={ref}>
      <div className="stars" aria-hidden="true" />
      <div
        className="wrap pad"
        style={{ paddingTop: 'clamp(160px,18vw,240px)' }}
      >
        <Eyebrow text={LAB_SECTION.eyebrow} />
        <Heading title={LAB_SECTION.title} accent={LAB_SECTION.titleAccent} />
        <Lede text={LAB_SECTION.lede} />
        <div
          className="qgrid"
          onPointerMove={fine ? (e) => spotlight(e, '.qc') : undefined}
        >
          <RiskLab />
          <Scorecard />
        </div>
      </div>
    </section>
  );
}
