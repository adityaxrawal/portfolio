import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi } from 'vitest';

import NotesPage from './NotesPage';

describe('NotesPage', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/notes');
    window.scrollTo = vi.fn();
  });

  test('renders index with ledger facts, all 3 notes, and companion reads', () => {
    render(<NotesPage />);

    expect(document.title).toBe('Notes | Aditya Rawal');
    expect(
      screen.getByRole('heading', { level: 1, name: 'Field notes' }),
    ).toBeInTheDocument();
    expect(screen.getByText('t = 6.42 → net -28 bps')).toBeInTheDocument();
    expect(screen.getByText('SQLCipher · Tauri v2')).toBeInTheDocument();
    expect(screen.getByText('0 sprite sheets')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /VANTA NIFTY 500 Research Report/i }),
    ).toHaveAttribute('href', '/reports/vanta-nifty500.html?from=%2Fnotes');
    expect(
      screen.getByRole('link', { name: /Dinero Architecture Case Study/i }),
    ).toHaveAttribute('href', '/projects/dinero.html?from=%2Fnotes');
  });

  test('filters notes by topic, updates ?topic=, and supports keyboard arrows', () => {
    render(<NotesPage />);

    const researchRadio = screen.getByRole('radio', { name: /Research/i });
    fireEvent.click(researchRadio);

    expect(window.location.search).toBe('?topic=research');
    expect(researchRadio).toHaveAttribute('aria-checked', 'true');
    expect(
      screen.getByText(/Why a t = 6.42 intraday momentum signal died/i),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/Keeping bank reconciliation off the cloud/i),
    ).not.toBeInTheDocument();

    // ArrowRight moves selection to Systems cleanly.
    fireEvent.keyDown(researchRadio, { key: 'ArrowRight' });
    expect(window.location.search).toBe('?topic=systems');
    expect(screen.getByRole('radio', { name: /Systems/i })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    expect(
      screen.getByText(/Keeping bank reconciliation off the cloud/i),
    ).toBeInTheDocument();

    // Clicking All removes query param cleanly.
    fireEvent.click(screen.getByRole('radio', { name: /^All/i }));
    expect(window.location.search).toBe('');
  });

  test('falls back to all notes on bogus ?topic= query value', () => {
    window.history.replaceState(null, '', '/notes?topic=invalid');
    render(<NotesPage />);

    expect(screen.getByRole('radio', { name: /^All/i })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    expect(screen.getAllByText('Read note →')).toHaveLength(3);
  });

  test('renders VANTA article with cost table, §6.2 gates, and next pager', () => {
    render(<NotesPage slug="intraday-momentum-costs" />);

    expect(document.title).toContain('t = 6.42');
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Why a t = 6.42 intraday momentum signal died after costs/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('0.2667')).toBeInTheDocument();
    expect(screen.getByText('0.3936')).toBeInTheDocument();
    expect(screen.getByText('21.82%')).toBeInTheDocument();
    expect(screen.getByText('Next note →')).toBeInTheDocument();
    expect(screen.queryByText('← Previous note')).not.toBeInTheDocument();
  });

  test('renders Dinero article with flow pipeline, 5 egress hosts, and both pagers', () => {
    render(<NotesPage slug="dinero-local-first" />);

    expect(screen.getByText('ON-DEVICE ONLY')).toBeInTheDocument();
    expect(
      screen.getByText('https://gmail.googleapis.com'),
    ).toBeInTheDocument();
    expect(screen.getByText('https://huggingface.co')).toBeInTheDocument();
    expect(screen.getByText('← Previous note')).toBeInTheDocument();
    expect(screen.getByText('Next note →')).toBeInTheDocument();
  });

  test('renders Canvas article with 3 pillars and previous pager only', () => {
    render(<NotesPage slug="pixel-bengaluru-canvas" />);

    expect(screen.getAllByText('cityClock')).toHaveLength(2);
    expect(screen.getByText('image-rendering: pixelated')).toBeInTheDocument();
    expect(screen.getByText('← Previous note')).toBeInTheDocument();
    expect(screen.queryByText('Next note →')).not.toBeInTheDocument();
  });

  test('renders 404 state cleanly for unknown or malformed slugs', () => {
    const { rerender } = render(<NotesPage slug="does-not-exist" />);
    expect(
      screen.getByRole('heading', { level: 1, name: /That note isn’t here/i }),
    ).toBeInTheDocument();
    expect(document.title).toBe('Note not found | Aditya Rawal');

    rerender(<NotesPage slug="%E0%A4%A" />);
    expect(
      screen.getByRole('heading', { level: 1, name: /That note isn’t here/i }),
    ).toBeInTheDocument();
  });

  test('restores previous document.title on unmount', () => {
    document.title = 'Initial Title';
    const { unmount } = render(<NotesPage slug="dinero-local-first" />);
    expect(document.title).toContain('SQLCipher');
    unmount();
    expect(document.title).toBe('Initial Title');
  });
});
