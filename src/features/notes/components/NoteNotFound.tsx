import { NotesLink } from './NotesLink';
import { TopicBadge } from './TopicBadge';

interface NoteNotFoundProps {
  readonly slug: string;
}

export function NoteNotFound({ slug }: NoteNotFoundProps) {
  return (
    <section className="np-not-found">
      <div className="np-wrap">
        <div className="np-not-found-card">
          <TopicBadge tone="fail" label="404 · Not found" />
          <h1 tabIndex={-1}>That note isn’t here</h1>
          <p>
            I couldn’t find a note at <code>/notes/{slug}</code>. It may have
            moved or the link might have a typo.
          </p>
          <div className="np-not-found-actions">
            <NotesLink className="np-btn np-btn--acc" href="/notes">
              ← Browse all notes
            </NotesLink>
            <NotesLink className="np-btn np-btn--ghost" href="/">
              Back to city
            </NotesLink>
          </div>
        </div>
      </div>
    </section>
  );
}
