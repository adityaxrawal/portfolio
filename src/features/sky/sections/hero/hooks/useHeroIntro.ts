/**
 * @file useHeroIntro.ts
 * @description Hero intro animation and scroll parallax (GSAP). Does nothing
 * when motion is off.
 */
import { useEffect, type RefObject } from 'react';

import { useMotion } from '@/features/sky/shared/lib/motion';
import { gsap } from '@/features/sky/shared/lib/scroll';

export function useHeroIntro(rootRef: RefObject<HTMLElement | null>) {
  const { animate } = useMotion();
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
  }, [rootRef, animate]);
}
