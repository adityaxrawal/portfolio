/**
 * @file FieldNotes.tsx
 * @description "05 · Field notes": case studies and research notes as cards
 * that open in a dialog. Notes live in `notes.data.ts`.
 */
import { useOpenNote } from './components/NoteDialog';
import { NOTES, NOTES_SECTION } from './notes.data';

import {
  Eyebrow,
  Heading,
  Lede,
} from '@/features/sky/shared/components/SectionHead';


export default function FieldNotes() {
  const openNote = useOpenNote();
  return (
    <section id="notes">
      <div className="wrap pad">
        <Eyebrow text={NOTES_SECTION.eyebrow} />
        <Heading
          title={NOTES_SECTION.title}
          accent={NOTES_SECTION.titleAccent}
        />
        <Lede text={NOTES_SECTION.lede} />
        <div className="ngrid">
          {NOTES.map((n) => (
            <button
              key={n.id}
              type="button"
              className={n.type === 'case' ? 'nc case' : 'nc'}
              data-r
              aria-haspopup="dialog"
              onClick={() => openNote(n.id)}
            >
              <span className="kind">{n.label}</span>
              <h3>{n.title}</h3>
              <p>{n.summary}</p>
              {n.cardFacts && (
                <div className="nk">
                  {n.cardFacts.map((f) => (
                    <div key={f.label}>
                      <b>{f.value}</b>
                      {f.label}
                    </div>
                  ))}
                </div>
              )}
              <span className="more" aria-hidden="true">
                Read →
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
