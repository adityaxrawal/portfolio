/**
 * @file SkyPage.tsx
 * @description The "sky" portfolio page: a morning-to-night flight from the
 * hero to the contact section. Every section is its own component and reads
 * its words and numbers from `features/sky/data/*`, so editing content never
 * means touching layout code.
 */
import { useEffect, useRef, type MouseEvent } from 'react';

import { useLoading } from '@/app/providers/LoadingContext';

import { gsap, ScrollTrigger } from '../lib/scroll';
import { SkyMotionProvider, useMotion } from '../lib/motion';
import '../styles/sky.css';

import TwoDesks from './about/TwoDesks';
import SvgDefs from './common/SvgDefs';
import FlightPlan from './flight/FlightPlan';
import Hero from './hero/Hero';
import Ticker from './hero/Ticker';
import Contact from './layout/Contact';
import Cursor from './layout/Cursor';
import Nav from './layout/Nav';
import ScrollChrome from './layout/ScrollChrome';
import FieldNotes from './notes/FieldNotes';
import { NoteDialogProvider } from './notes/NoteDialog';
import Projects from './projects/Projects';
import QuantDesk from './quant/QuantDesk';
import SkillClouds from './skills/SkillClouds';
import FlightLog from './work/FlightLog';

function SkyContent() {
  const { animate, fine, still } = useMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const { resolveTask } = useLoading();

  // This page has no GitHub fetch or lanyard scene, so release the global
  // loader's waits for them (the classic page resolves them itself).
  useEffect(() => {
    resolveTask('github-stats');
    resolveTask('lanyard');
  }, [resolveTask]);

  // Fade and lift each `[data-r]` block the first time it scrolls into view.
  // `clearProps` hands the transform back to CSS so hover lifts keep working.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !animate) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-r]').forEach((el) => {
        gsap.from(el, {
          y: 26,
          opacity: 0,
          duration: 0.9,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: el, start: 'top 94%', once: true },
        });
      });
    }, root);
    // Fonts and images change heights after the first layout.
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);
    document.fonts?.ready.then(refresh).catch(() => undefined);
    return () => {
      window.removeEventListener('load', refresh);
      ctx.revert();
    };
  }, [animate]);

  // Pause CSS animations in sections that are off screen.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) =>
          e.target.classList.toggle('off', !e.isIntersecting),
        ),
      { rootMargin: '200px 0px' },
    );
    root.querySelectorAll('section').forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  // Buttons marked `.mag` lean a little toward the pointer.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !fine || !animate) return;
    const buttons = Array.from(root.querySelectorAll<HTMLElement>('.mag'));
    const cleanups = buttons.map((b) => {
      const move = (e: PointerEvent) => {
        const r = b.getBoundingClientRect();
        gsap.to(b, {
          x: (e.clientX - r.left - r.width / 2) * 0.25,
          y: (e.clientY - r.top - r.height / 2) * 0.3,
          duration: 0.4,
          ease: 'power3.out',
        });
      };
      const leave = () =>
        gsap.to(b, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1,.4)' });
      b.addEventListener('pointermove', move);
      b.addEventListener('pointerleave', leave);
      return () => {
        b.removeEventListener('pointermove', move);
        b.removeEventListener('pointerleave', leave);
      };
    });
    return () => cleanups.forEach((c) => c());
  }, [fine, animate]);

  // In-page links scroll smoothly (instantly with motion off) and keep the
  // address free of `#` so the router's catch-all route is not disturbed.
  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>(
      'a[href^="#"]',
    );
    if (!a) return;
    const id = a.getAttribute('href')?.slice(1);
    const target = id ? document.getElementById(id) : null;
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
  };

  return (
    // The click handler only routes clicks on real links, which are
    // already keyboard accessible.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
    <div
      ref={rootRef}
      className={`sky${still ? ' still' : ''}`}
      onClick={onClick}
    >
      <SvgDefs />
      <ScrollChrome />
      <Cursor />
      <Nav />
      <NoteDialogProvider>
        <main>
          <Hero />
          <Ticker />
          <TwoDesks />
          <FlightLog />
          <QuantDesk />
          <Projects />
          <FieldNotes />
          <SkillClouds />
          <FlightPlan />
        </main>
        <Contact />
      </NoteDialogProvider>
    </div>
  );
}

export default function SkyPage() {
  return (
    <SkyMotionProvider>
      <SkyContent />
    </SkyMotionProvider>
  );
}
