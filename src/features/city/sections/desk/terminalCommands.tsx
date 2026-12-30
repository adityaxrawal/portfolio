import type { ReactNode } from 'react';

import { CHANNELS, JOBS, OWNER, SIGNALS, WHOAMI } from '../../data/site.data';
import { goTo } from '../../lib/events';

import { M, Y } from './TermText';

import { navigate } from '@/app/router';

/** What each terminal command prints (and, for some, where it scrolls to). */
export const CMDS: Record<string, () => ReactNode> = {
  help: () => (
    <>
      {[
        'whoami',
        'work',
        'projects',
        'ledger',
        'notes',
        'resume',
        'contact',
        'clear',
      ].map((c) => (
        <span key={c}>
          <Y>{c}</Y>
          {'  '}
        </span>
      ))}
    </>
  ),
  whoami: () => WHOAMI,
  work: () => {
    goTo('work');
    return (
      <>
        {JOBS.map((j) => (
          <span key={j.company} className="tl">
            <Y>{j.dates}</Y> {j.company}, {j.role}
          </span>
        ))}
      </>
    );
  },
  projects: () => {
    goTo('projects');
    return CHANNELS.map((c) => c.n).join(' · ');
  },
  ledger: () => (
    <>
      {SIGNALS.map(([name, t, ok]) => (
        <span key={name} className="tl">
          {name.padEnd(10, ' ')} t = {t.toFixed(2)}{' '}
          {ok ? <Y>survived costs</Y> : <M>failed after costs</M>}
        </span>
      ))}
    </>
  ),
  notes: () => {
    navigate('/notes');
    return 'Opening field notes…';
  },
  resume: () => {
    if (!OWNER.resume) return 'No résumé link yet.';
    window.open(OWNER.resume, '_blank', 'noopener,noreferrer');
    return 'Opening the résumé in a new tab.';
  },
  contact: () => {
    goTo('contact');
    return OWNER.email;
  },
  ls: () => <>about/ work/ projects/ research/ skills/ contact/ notes/</>,
};
