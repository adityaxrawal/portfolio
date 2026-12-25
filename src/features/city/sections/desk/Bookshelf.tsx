import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { KeyboardEvent } from 'react';

import { BOOKS, DESK } from '../../data/site.data';
import { on } from '../../lib/events';
import { flipSound } from '../../lib/sound';

const KEYS: Record<string, (i: number) => number> = {
  ArrowRight: (i) => (i + 1) % BOOKS.length,
  ArrowDown: (i) => (i + 1) % BOOKS.length,
  ArrowLeft: (i) => (i - 1 + BOOKS.length) % BOOKS.length,
  ArrowUp: (i) => (i - 1 + BOOKS.length) % BOOKS.length,
  Home: () => 0,
  End: () => BOOKS.length - 1,
};

/** A shelf of books. Click a spine, or use the arrow keys, to pull a book
 * out and see its cover. */
export default function Bookshelf() {
  const [out, setOut] = useState(0);
  const spines = useRef<(HTMLButtonElement | null)[]>([]);

  const pull = (i: number) => {
    if (i === out) return;
    setOut(i);
    flipSound();
  };
  const pullRef = useRef(pull);
  useEffect(() => {
    pullRef.current = pull;
  });
  useEffect(
    () =>
      on((e) => {
        if (e.type === 'pullBook')
          pullRef.current(Math.floor(Math.random() * BOOKS.length));
      }),
    [],
  );

  const onKey = (e: KeyboardEvent) => {
    const move = KEYS[e.key];
    if (!move) return;
    e.preventDefault();
    const next = move(out);
    pull(next);
    spines.current[next]?.focus();
  };

  const book = BOOKS[out];
  return (
    <div className="prop wide shelfcard">
      <div className="shelf" role="radiogroup" aria-label={DESK.shelf.label}>
        {BOOKS.map((b, i) => (
          <button
            key={b.id}
            ref={(el) => {
              spines.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={i === out}
            aria-label={`${b.title} by ${b.author}`}
            tabIndex={i === out ? 0 : -1}
            className={`bk${i === out ? ' out' : ''}`}
            style={
              {
                '--c': b.color,
                '--i': b.ink,
                '--t': b.thick,
                '--h': b.tall,
              } as CSSProperties
            }
            onClick={() => pull(i)}
            onKeyDown={onKey}
          >
            <span className="spine" aria-hidden="true">
              {b.spine}
            </span>
            <span className="face" aria-hidden="true">
              <b className={b.title.length > 32 ? 'long' : undefined}>
                {b.title}
              </b>
              <span>{b.author}</span>
              {b.shelf && <em>{b.shelf}</em>}
            </span>
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {book.title} by {book.author}
        {book.shelf && `, ${book.shelf}`}
      </p>
    </div>
  );
}
