import { withReturnPath } from '../lib/notes.utils';
import type { CompanionDoc } from '../types';

interface CompanionStripProps {
  readonly docs: readonly CompanionDoc[];
  readonly returnPath?: string;
}

export function CompanionStrip({
  docs,
  returnPath = '/notes',
}: CompanionStripProps) {
  return (
    <section className="np-companions" aria-labelledby="np-companions-heading">
      <p className="np-section-label">Longer reads</p>
      <h2 id="np-companions-heading" className="np-companions-heading">
        Full reports &amp; case studies
      </h2>
      <div className="np-companions-grid">
        {docs.map((doc) => (
          <a
            key={doc.href}
            className="np-companion-card"
            href={withReturnPath(doc.href, returnPath)}
          >
            <small>{doc.kicker}</small>
            <h3>{doc.title}</h3>
            <p>{doc.summary}</p>
            <span className="np-read-more">{doc.ctaLabel}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
