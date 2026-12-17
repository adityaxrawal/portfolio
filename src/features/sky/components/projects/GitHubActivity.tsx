/**
 * @file GitHubActivity.tsx
 * @description A year of commits as a grid, with totals and recently pushed
 * repos. The grid reads a snapshot in `data/github.ts`; the repo list is in
 * `data/projects.ts`.
 */
import { useMemo, useRef, useState, type MouseEvent } from 'react';
import { createPortal } from 'react-dom';

import { COMMIT_HISTORY } from '../../data/github';
import { PROJECTS_SECTION, RECENT_REPOS } from '../../data/projects';
import { fmt, longestStreak } from '../../lib/math';
import { useSeenOnce } from '../../lib/motion';
import Counter from '../common/Counter';

const LEGEND = ['#173a60', '#1e6aa8', '#2f9be8', '#7cc8ff', '#e6f5ff'];

const level = (n: number) =>
  n === 0 ? 0 : n < 4 ? 1 : n < 10 ? 2 : n < 25 ? 3 : 4;

const DAY_FMT = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

export default function GitHubActivity() {
  const ref = useRef<HTMLElement>(null);
  const seen = useSeenOnce(ref, 0.2);
  const [tip, setTip] = useState<{ text: string; x: number; y: number } | null>(
    null,
  );

  const { cells, total, streak, active } = useMemo(() => {
    const start = new Date(`${COMMIT_HISTORY.start}T00:00:00Z`);
    const pad = start.getUTCDay();
    const days = COMMIT_HISTORY.days.map((n, i) => {
      const d = new Date(start.getTime() + i * 86400000);
      return {
        n,
        label: `${n} commit${n === 1 ? '' : 's'} · ${DAY_FMT.format(d)}`,
      };
    });
    return {
      cells: [...Array.from({ length: pad }, () => null), ...days],
      total: COMMIT_HISTORY.days.reduce((a, b) => a + b, 0),
      streak: longestStreak(COMMIT_HISTORY.days),
      active: COMMIT_HISTORY.days.filter((n) => n > 0).length,
    };
  }, []);

  const user = PROJECTS_SECTION.githubUser;
  const onOver = (e: MouseEvent<HTMLDivElement>) => {
    const t = e.target as HTMLElement;
    const text = t.dataset.t;
    if (!text) return setTip(null);
    const r = t.getBoundingClientRect();
    setTip({ text, x: r.left + r.width / 2, y: r.top });
  };

  return (
    <article className={seen ? 'pc gh on' : 'pc gh'} data-c="all" ref={ref}>
      <div className="top">
        <span
          className="st"
          style={{ background: '#173a60', color: '#cfe3fa' }}
        >
          GITHUB ACTIVITY
        </span>
        <a
          className="upd"
          style={{ color: '#8fb0d3' }}
          href={`https://github.com/${user}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          @{user} ↗
        </a>
      </div>
      <div className="ghrow">
        <div>
          <h3>A year of commits</h3>
          <div className="gwrap">
            {/* Hover only adds a tooltip; the totals below carry the data. */}
            {/* eslint-disable-next-line jsx-a11y/mouse-events-have-key-events */}
            <div
              className="ggrid"
              role="img"
              aria-label={`Commits per day over the last year: ${fmt(total)} commits on ${active} days, best streak ${streak} days`}
              onMouseOver={onOver}
              onMouseLeave={() => setTip(null)}
            >
              {cells.map((c, i) =>
                c ? (
                  <i
                    key={i}
                    data-l={level(c.n)}
                    data-t={c.label}
                    style={{ transitionDelay: `${Math.floor(i / 7) * 8}ms` }}
                  />
                ) : (
                  <i key={i} data-l="x" />
                ),
              )}
            </div>
          </div>
          <div className="legend">
            less
            {LEGEND.map((c) => (
              <i key={c} style={{ background: c }} />
            ))}
            more
          </div>
          <div className="ghs">
            <div>
              <Counter value={total} />
              commits
            </div>
            <div>
              <Counter value={streak} />
              day best streak
            </div>
            <div>
              <Counter value={active} />
              active days
            </div>
          </div>
          <p className="note" style={{ color: '#8fb0d3', margin: '10px 0 0' }}>
            {COMMIT_HISTORY.caption}
          </p>
        </div>
        <div>
          <h3 style={{ fontSize: 18 }}>Recently pushed</h3>
          <ul className="recent">
            {RECENT_REPOS.map((r) => (
              <li key={r.name}>
                <a href={r.url} target="_blank" rel="noopener noreferrer">
                  {r.name}
                </a>
                <span>{r.pushed}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      {/* The tooltip is fixed-position, so it lives outside the card,
          whose hover transform would otherwise become its frame. */}
      {tip &&
        createPortal(
          <div
            className="tip on"
            role="tooltip"
            style={{ left: tip.x, top: tip.y }}
          >
            {tip.text}
          </div>,
          ref.current?.closest('.sky') ?? document.body,
        )}
    </article>
  );
}
