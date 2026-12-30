import { noteHref } from '../lib/notes.utils';
import type { NoteCta, NoteEntry } from '../types';

import { NotesLink } from './NotesLink';

interface ArticlePagerProps {
  readonly cta: NoteCta;
  readonly prev: NoteEntry | null;
  readonly next: NoteEntry | null;
}

export function ArticlePager({ cta, prev, next }: ArticlePagerProps) {
  return (
    <>
      <div className="np-article-cta">
        {cta.external ? (
          <a
            className="np-btn np-btn--acc"
            href={cta.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            {cta.label}
          </a>
        ) : (
          <NotesLink className="np-btn np-btn--acc" href={cta.href}>
            {cta.label}
          </NotesLink>
        )}
        <NotesLink className="np-btn np-btn--ghost" href="/notes">
          ← All notes
        </NotesLink>
      </div>

      {(prev || next) && (
        <nav className="np-pager" aria-label="More notes">
          {prev && (
            <NotesLink className="np-pager-card" href={noteHref(prev.slug)}>
              <span className="np-pager-dir">← Previous note</span>
              <span className="np-pager-title">{prev.title}</span>
            </NotesLink>
          )}
          {next && (
            <NotesLink
              className="np-pager-card np-pager-card--next"
              href={noteHref(next.slug)}
            >
              <span className="np-pager-dir">Next note →</span>
              <span className="np-pager-title">{next.title}</span>
            </NotesLink>
          )}
        </nav>
      )}
    </>
  );
}
