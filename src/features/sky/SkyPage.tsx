/**
 * @file SkyPage.tsx
 * @description The "sky" portfolio page: a morning-to-night flight from the
 * hero to the contact section. Each section lives in `sections/<name>/` with
 * its own components, data file and types, so editing content never means
 * touching layout code. Page-wide behaviour lives in `hooks/`.
 */
import { useEffect, useRef } from 'react';

import { useLoading } from '@/app/providers/LoadingContext';
import {
  useAnchorScroll,
  useMagneticButtons,
  usePauseOffscreen,
  useRevealOnScroll,
} from '@/features/sky/hooks';
import { TwoDesks } from '@/features/sky/sections/about';
import { Contact } from '@/features/sky/sections/contact';
import { FlightPlan } from '@/features/sky/sections/flight-plan';
import { Hero, Ticker } from '@/features/sky/sections/hero';
import { Cursor, Nav, ScrollChrome } from '@/features/sky/sections/navigation';
import { FieldNotes, NoteDialogProvider } from '@/features/sky/sections/notes';
import { Projects } from '@/features/sky/sections/projects';
import { QuantDesk } from '@/features/sky/sections/quant';
import { SkillClouds } from '@/features/sky/sections/skills';
import { FlightLog } from '@/features/sky/sections/work';
import SvgDefs from '@/features/sky/shared/components/SvgDefs';
import { SkyMotionProvider, useMotion } from '@/features/sky/shared/lib/motion';
import './styles/index.css';

function SkyContent() {
  const { still } = useMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const { resolveTask } = useLoading();
  const onClick = useAnchorScroll();
  useRevealOnScroll(rootRef);
  usePauseOffscreen(rootRef);
  useMagneticButtons(rootRef);

  // Release the global loader's waits that belong to the classic page: this
  // page has no lanyard scene, and its GitHub card shows its own loading
  // state, so the page need not wait for GitHub before it appears.
  useEffect(() => {
    resolveTask('lanyard');
    resolveTask('github-stats');
  }, [resolveTask]);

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
