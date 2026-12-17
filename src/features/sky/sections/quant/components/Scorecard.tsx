/**
 * @file Scorecard.tsx
 * @description One real result from the research ledger, gate by gate,
 * with a link to the note that explains it. Data in `quant.data.ts`.
 */
import { useRef, type CSSProperties } from 'react';

import { SCORECARD } from '../quant.data';

import { useOpenNote } from '@/features/sky/sections/notes';
import { useSeenOnce } from '@/features/sky/shared/lib/motion';

export default function Scorecard() {
  const ref = useRef<HTMLElement>(null);
  const seen = useSeenOnce(ref, 0.3);
  const openNote = useOpenNote();
  const s = SCORECARD;
  const summary =
    'Gate results: ' +
    s.rows
      .map(
        (r) =>
          `${r.label} ${r.value}${r.need ? `, ${r.need}` : ''}, ${r.passed ? 'pass' : 'fail'}`,
      )
      .join('. ') +
    '.';

  return (
    <article
      className={seen ? 'qc w4 score on' : 'qc w4 score'}
      data-r
      ref={ref}
    >
      <span className="lab">{s.label}</span>
      <h3>{s.title}</h3>
      <p className="sub">{s.sub}</p>
      <ul className="sc-list" role="img" aria-label={summary}>
        {s.rows.map((r) => (
          <li key={r.label} className={r.passed ? 'ok' : 'bad'}>
            <span>{r.label}</span>
            <b>{r.value}</b>
            <i style={{ '--v': `${r.bar}%` } as CSSProperties} />
            <small>{r.need ?? ''}</small>
          </li>
        ))}
      </ul>
      <p className="verdict">
        <b>{s.verdict}</b> {s.verdictNote}{' '}
        <button
          type="button"
          className="lnk"
          aria-haspopup="dialog"
          onClick={() => openNote(s.noteId)}
        >
          Read the note →
        </button>
      </p>
    </article>
  );
}
