import type { NoteEntry, NoteTopic, TocHeading, TopicFilter } from '../types';

const VALID_TOPICS: readonly NoteTopic[] = ['research', 'systems', 'frontend'];

/** Narrow an unknown string (e.g. from `?topic=`) into a valid `TopicFilter`. */
export function parseTopicFilter(value: string | null): TopicFilter {
  if (!value) return 'all';
  const normalized = value.trim().toLowerCase();
  return (VALID_TOPICS as readonly string[]).includes(normalized)
    ? (normalized as NoteTopic)
    : 'all';
}

/** Filter notes by topic while keeping original order intact. */
export function filterNotes(
  notes: readonly NoteEntry[],
  topic: TopicFilter,
): readonly NoteEntry[] {
  if (topic === 'all') return notes;
  return notes.filter((note) => note.topic === topic);
}

/** Compute counts for each filter chip including `all`. */
export function countByTopic(
  notes: readonly NoteEntry[],
): Record<TopicFilter, number> {
  const counts: Record<TopicFilter, number> = {
    all: notes.length,
    research: 0,
    systems: 0,
    frontend: 0,
  };
  for (const note of notes) {
    counts[note.topic] += 1;
  }
  return counts;
}

/** Resolve a note entry safely by slug (handles trailing `.html` or slashes). */
export function resolveNoteBySlug(
  notes: readonly NoteEntry[],
  slug: string | null,
): NoteEntry | null {
  if (!slug) return null;
  const clean = slug.replace(/\.html$/i, '').replace(/^\/+|\/+$/g, '');
  if (!clean) return null;
  return notes.find((note) => note.slug === clean) ?? null;
}

/** Find adjacent previous and next notes for article paging. */
export function getAdjacentNotes(
  notes: readonly NoteEntry[],
  slug: string,
): { prev: NoteEntry | null; next: NoteEntry | null } {
  const idx = notes.findIndex((note) => note.slug === slug);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? notes[idx - 1] : null,
    next: idx < notes.length - 1 ? notes[idx + 1] : null,
  };
}

/** Extract table-of-contents headings from an article's structured blocks. */
export function extractTocHeadings(note: NoteEntry): readonly TocHeading[] {
  const headings: TocHeading[] = [];
  for (const block of note.blocks) {
    if (block.type === 'heading') {
      headings.push({
        id: block.id,
        number: block.number,
        label: block.tocLabel,
      });
    }
  }
  return headings;
}

/** Canonical href for a note article route. */
export function noteHref(slug: string): string {
  return `/notes/${encodeURIComponent(slug)}`;
}

/**
 * Append `?from=<returnPath>` to local companion document URLs (`/reports/*`,
 * `/projects/*`) so their back link returns directly to the originating Notes route.
 */
export function withReturnPath(href: string, fromPath: string): string {
  if (!href.startsWith('/reports/') && !href.startsWith('/projects/')) {
    return href;
  }
  const [baseAndQuery, hash = ''] = href.split('#');
  const [pathname, query = ''] = baseAndQuery.split('?');
  const params = new URLSearchParams(query);
  params.set('from', fromPath);
  const nextQuery = params.toString();
  return `${pathname}${nextQuery ? `?${nextQuery}` : ''}${hash ? `#${hash}` : ''}`;
}
