import { TOPIC_LABELS } from '../data/notes.data';
import type { NoteEntry } from '../types';

import { NotesLink } from './NotesLink';
import { TopicBadge } from './TopicBadge';

interface ArticleHeroProps {
  readonly note: NoteEntry;
}

export function ArticleHero({ note }: ArticleHeroProps) {
  return (
    <header className="np-article-hero">
      <div className="np-wrap">
        <div className="np-article-hero-top">
          <NotesLink className="np-crumb" href="/notes">
            ← All notes
          </NotesLink>
          <TopicBadge
            tone={note.topic}
            label={TOPIC_LABELS[note.topic]}
            variant="hero"
          />
          <span className="np-hero-meta">
            {note.dateLabel} · {note.readTime} · {note.projectLabel}
          </span>
        </div>
        <h1 tabIndex={-1}>{note.title}</h1>
        <p className="np-article-deck">{note.deck}</p>
      </div>
    </header>
  );
}
