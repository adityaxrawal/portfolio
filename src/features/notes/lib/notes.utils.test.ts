import { describe, expect, test } from 'vitest';

import { NOTES } from '../data/notes.data';

import {
  countByTopic,
  extractTocHeadings,
  filterNotes,
  getAdjacentNotes,
  noteHref,
  parseTopicFilter,
  resolveNoteBySlug,
  withReturnPath,
} from './notes.utils';

describe('notes utils', () => {
  test('parseTopicFilter validates known topics and falls back safely', () => {
    expect(parseTopicFilter(null)).toBe('all');
    expect(parseTopicFilter('')).toBe('all');
    expect(parseTopicFilter('RESEARCH')).toBe('research');
    expect(parseTopicFilter(' systems ')).toBe('systems');
    expect(parseTopicFilter('frontend')).toBe('frontend');
    expect(parseTopicFilter('unknown')).toBe('all');
  });

  test('filterNotes and countByTopic stay consistent with data', () => {
    expect(countByTopic(NOTES)).toEqual({
      all: 3,
      research: 1,
      systems: 1,
      frontend: 1,
    });
    expect(filterNotes(NOTES, 'all')).toHaveLength(3);
    expect(filterNotes(NOTES, 'research').map((n) => n.slug)).toEqual([
      'intraday-momentum-costs',
    ]);
    expect(filterNotes(NOTES, 'systems').map((n) => n.slug)).toEqual([
      'dinero-local-first',
    ]);
    expect(filterNotes(NOTES, 'frontend').map((n) => n.slug)).toEqual([
      'pixel-bengaluru-canvas',
    ]);
  });

  test('resolveNoteBySlug strips .html suffix and handles missing slugs', () => {
    expect(resolveNoteBySlug(NOTES, null)).toBeNull();
    expect(resolveNoteBySlug(NOTES, '')).toBeNull();
    expect(resolveNoteBySlug(NOTES, 'missing')).toBeNull();
    expect(resolveNoteBySlug(NOTES, 'dinero-local-first')?.topic).toBe(
      'systems',
    );
    expect(resolveNoteBySlug(NOTES, 'dinero-local-first.html')?.topic).toBe(
      'systems',
    );
    expect(resolveNoteBySlug(NOTES, '/pixel-bengaluru-canvas/')?.topic).toBe(
      'frontend',
    );
  });

  test('getAdjacentNotes computes prev/next boundaries accurately', () => {
    const first = getAdjacentNotes(NOTES, NOTES[0].slug);
    expect(first.prev).toBeNull();
    expect(first.next?.slug).toBe(NOTES[1].slug);

    const middle = getAdjacentNotes(NOTES, NOTES[1].slug);
    expect(middle.prev?.slug).toBe(NOTES[0].slug);
    expect(middle.next?.slug).toBe(NOTES[2].slug);

    const last = getAdjacentNotes(NOTES, NOTES[2].slug);
    expect(last.prev?.slug).toBe(NOTES[1].slug);
    expect(last.next).toBeNull();

    expect(getAdjacentNotes(NOTES, 'nope')).toEqual({
      prev: null,
      next: null,
    });
  });

  test('extractTocHeadings returns ordered section links', () => {
    const headings = extractTocHeadings(NOTES[0]);
    expect(headings.map((h) => h.id)).toEqual([
      'cost-model',
      'comparison',
      'gates',
    ]);
    expect(headings[0].number).toBe('01');
  });

  test('noteHref encodes special characters safely', () => {
    expect(noteHref('dinero-local-first')).toBe('/notes/dinero-local-first');
    expect(noteHref('a b')).toBe('/notes/a%20b');
  });

  test('withReturnPath appends ?from= only to local report/project docs', () => {
    expect(withReturnPath('/reports/vanta-nifty500.html', '/notes')).toBe(
      '/reports/vanta-nifty500.html?from=%2Fnotes',
    );
    expect(
      withReturnPath('/projects/dinero.html', '/notes/dinero-local-first'),
    ).toBe('/projects/dinero.html?from=%2Fnotes%2Fdinero-local-first');
    expect(withReturnPath('/notes', '/notes/foo')).toBe('/notes');
    expect(withReturnPath('https://github.com/adityaxrawal', '/notes')).toBe(
      'https://github.com/adityaxrawal',
    );
  });
});
