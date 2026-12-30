import { TOPIC_LABELS } from '../data/notes.data';
import { noteHref } from '../lib/notes.utils';
import type { LeadLedgerSummary, NoteEntry } from '../types';

import { NotesLink } from './NotesLink';
import { TopicBadge } from './TopicBadge';

function MiniLedgerReadout({ ledger }: { readonly ledger: LeadLedgerSummary }) {
  return (
    <div className="np-mini-ledger" aria-hidden="true">
      <div className="np-mini-ledger-head">
        <span>{ledger.heading}</span>
        <span className="np-mini-ledger-verdict">{ledger.verdict}</span>
      </div>
      <dl>
        {ledger.metrics.map((metric) => {
          const toneClass =
            metric.tone === 'negative'
              ? 'is-neg'
              : metric.tone === 'amber'
                ? 'is-amber'
                : undefined;
          return (
            <div key={metric.label}>
              <dt>{metric.label}</dt>
              <dd className={toneClass}>{metric.value}</dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}

interface NoteCardProps {
  readonly note: NoteEntry;
  readonly isLead?: boolean;
  readonly spanFull?: boolean;
}

export function NoteCard({
  note,
  isLead = false,
  spanFull = false,
}: NoteCardProps) {
  const classes = [
    'np-note-card',
    isLead && note.leadLedger ? 'np-note-card--lead' : '',
    !isLead && spanFull ? 'np-note-card--full' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const metricClass =
    note.metricTone === 'fail'
      ? 'np-metric-chip np-metric-chip--fail'
      : 'np-metric-chip';

  const cardBody = (
    <>
      <div className="np-note-meta">
        <TopicBadge tone={note.topic} label={TOPIC_LABELS[note.topic]} />
        <span>{note.dateLabel}</span>
        <span>{note.readTime}</span>
      </div>
      <h2>{note.title}</h2>
      <p className="np-note-summary">{note.summary}</p>
      <div className="np-note-card-foot">
        <span className={metricClass}>{note.metricLabel}</span>
        <span className="np-read-more">Read note →</span>
      </div>
    </>
  );

  return (
    <NotesLink
      className={classes}
      data-topic={note.topic}
      href={noteHref(note.slug)}
    >
      {isLead && note.leadLedger ? (
        <>
          <div className="np-note-card-main">{cardBody}</div>
          <MiniLedgerReadout ledger={note.leadLedger} />
        </>
      ) : (
        cardBody
      )}
    </NotesLink>
  );
}
