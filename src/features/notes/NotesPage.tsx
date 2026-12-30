import { useEffect, useMemo } from 'react';

import { ArticleBlockRenderer } from './components/ArticleBlockRenderer';
import { ArticleHero } from './components/ArticleHero';
import { ArticlePager } from './components/ArticlePager';
import { CompanionStrip } from './components/CompanionStrip';
import { LedgerFactsStrip } from './components/LedgerFactsStrip';
import { NoteCard } from './components/NoteCard';
import { NoteNotFound } from './components/NoteNotFound';
import { NotesFooter } from './components/NotesFooter';
import { NotesTopBar } from './components/NotesTopBar';
import { TableOfContents } from './components/TableOfContents';
import { TopicFilterBar } from './components/TopicFilterBar';
import {
  COMPANION_DOCS,
  LEDGER_FACTS,
  NOTES,
  NOTES_HERO,
  NOTES_SITE,
} from './data/notes.data';
import { useActiveSection } from './hooks/useActiveSection';
import { useDocumentMeta } from './hooks/useDocumentMeta';
import { useNotesFilter } from './hooks/useNotesFilter';
import {
  countByTopic,
  extractTocHeadings,
  filterNotes,
  getAdjacentNotes,
  noteHref,
  resolveNoteBySlug,
  withReturnPath,
} from './lib/notes.utils';
import type { NoteEntry } from './types';

import './styles/notes.css';

function NotesIndexView() {
  const [topic, setTopic] = useNotesFilter();
  const counts = useMemo(() => countByTopic(NOTES), []);
  const visibleNotes = useMemo(() => filterNotes(NOTES, topic), [topic]);
  const isFiltered = topic !== 'all';

  return (
    <>
      <section className="np-hero-band">
        <div className="np-wrap">
          <p className="np-kicker">{NOTES_HERO.kicker}</p>
          <h1 tabIndex={-1}>{NOTES_HERO.title}</h1>
          <p className="np-hero-lede">{NOTES_HERO.lede}</p>
          <LedgerFactsStrip facts={LEDGER_FACTS} />
        </div>
      </section>

      <section className="np-section">
        <div className="np-wrap">
          <div className="np-section-head">
            <h2>All entries</h2>
            <p className="np-section-label">Filter by topic</p>
          </div>

          <TopicFilterBar
            activeTopic={topic}
            counts={counts}
            onChange={setTopic}
          />

          <p className="np-sr-only" aria-live="polite">
            Showing {visibleNotes.length}{' '}
            {visibleNotes.length === 1 ? 'note' : 'notes'}
          </p>

          <div className="np-notes-grid">
            {visibleNotes.length === 0 ? (
              <p className="np-empty-state">No notes match this topic yet.</p>
            ) : (
              visibleNotes.map((note) => (
                <NoteCard
                  key={note.slug}
                  note={note}
                  isLead={Boolean(note.featured)}
                  spanFull={isFiltered && visibleNotes.length === 1}
                />
              ))
            )}
          </div>

          <CompanionStrip docs={COMPANION_DOCS} />
        </div>
      </section>
    </>
  );
}

function NoteArticleView({ note }: { readonly note: NoteEntry }) {
  const headings = useMemo(() => extractTocHeadings(note), [note]);
  const activeId = useActiveSection(headings, note.slug);
  const { prev, next } = useMemo(
    () => getAdjacentNotes(NOTES, note.slug),
    [note.slug],
  );

  const ctaWithReturn = note.cta.external
    ? note.cta
    : { ...note.cta, href: withReturnPath(note.cta.href, noteHref(note.slug)) };

  return (
    <>
      <ArticleHero note={note} />
      <div className="np-wrap np-article-shell">
        <TableOfContents headings={headings} activeId={activeId} />
        <article className="np-prose">
          {note.blocks.map((block, index) => (
            <ArticleBlockRenderer key={`${note.slug}-${index}`} block={block} />
          ))}
          <ArticlePager cta={ctaWithReturn} prev={prev} next={next} />
        </article>
      </div>
    </>
  );
}

export interface NotesPageProps {
  readonly slug?: string | null;
  readonly hash?: string;
}

export default function NotesPage({ slug = null, hash = '' }: NotesPageProps) {
  const activeNote = useMemo(() => resolveNoteBySlug(NOTES, slug), [slug]);
  const isNotFound = slug !== null && activeNote === null;

  // Manage scroll position cleanly on route/slug change without racing rapid clicks.
  useEffect(() => {
    let cancelled = false;
    const rafId = window.requestAnimationFrame(() => {
      if (cancelled) return;
      if (hash) {
        const target = document.getElementById(hash.slice(1));
        if (target) {
          target.scrollIntoView({ behavior: 'auto' });
          return;
        }
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    });
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
    };
  }, [slug, hash]);

  const meta = activeNote
    ? {
        title: `${activeNote.title} | ${NOTES_SITE.ownerName}`,
        description: activeNote.description,
        canonicalUrl: `${NOTES_SITE.origin}/notes/${activeNote.slug}`,
        ogType: 'article' as const,
      }
    : isNotFound
      ? {
          title: `Note not found | ${NOTES_SITE.ownerName}`,
          description: NOTES_SITE.indexDescription,
          canonicalUrl: `${NOTES_SITE.origin}/notes`,
          ogType: 'website' as const,
          robots: 'noindex',
        }
      : {
          title: NOTES_SITE.indexTitle,
          description: NOTES_SITE.indexDescription,
          canonicalUrl: `${NOTES_SITE.origin}/notes`,
          ogType: 'website' as const,
        };

  useDocumentMeta(meta);

  const returnPath = activeNote ? noteHref(activeNote.slug) : '/notes';

  return (
    <div id="top" className="np-root">
      <a className="np-skip" href="#np-main">
        Skip to content
      </a>
      <NotesTopBar activeStation="notes" returnPath={returnPath} />
      <main id="np-main" className="np-main">
        {isNotFound ? (
          <NoteNotFound slug={slug} />
        ) : activeNote ? (
          <NoteArticleView note={activeNote} />
        ) : (
          <NotesIndexView />
        )}
      </main>
      <NotesFooter />
    </div>
  );
}
