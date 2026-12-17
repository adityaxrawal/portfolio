/**
 * @file ContributionGrid.tsx
 * @description A year of GitHub contributions as a week-by-day grid, with a
 * hover tooltip and a legend. Cells start on the right weekday. On narrow
 * screens the grid scrolls sideways and opens on the latest weeks.
 */
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';

import type { ContributionDay } from './github.types';
import { contributionLevel, fullDay } from './githubFormat';

const LEGEND = ['#173a60', '#1e6aa8', '#2f9be8', '#7cc8ff', '#e6f5ff'];

interface Props {
  days: ContributionDay[];
  /** Short summary read out instead of the grid. */
  summary: string;
  /** The card that holds the grid; the tooltip renders in its `.sky` root. */
  cardRef: RefObject<HTMLElement | null>;
}

export default function ContributionGrid({ days, summary, cardRef }: Props) {
  const [tip, setTip] = useState<{ text: string; x: number; y: number } | null>(
    null,
  );
  const wrapRef = useRef<HTMLDivElement>(null);

  const cells = useMemo(() => {
    if (!days.length) return [];
    const pad = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
    return [
      ...Array.from({ length: pad }, () => null),
      ...days.map((d) => ({
        level: contributionLevel(d.count),
        label: `${d.count} contribution${d.count === 1 ? '' : 's'} · ${fullDay(d.date)}`,
      })),
    ];
  }, [days]);

  // Show the most recent weeks first when the year doesn't fit.
  useEffect(() => {
    const wrap = wrapRef.current;
    if (wrap) wrap.scrollLeft = wrap.scrollWidth;
  }, [cells.length]);

  const onOver = (e: MouseEvent<HTMLDivElement>) => {
    const t = e.target as HTMLElement;
    const text = t.dataset.t;
    if (!text) return setTip(null);
    const r = t.getBoundingClientRect();
    // Keep the tooltip on screen near the left and right edges.
    const x = Math.min(
      Math.max(r.left + r.width / 2, 110),
      window.innerWidth - 110,
    );
    setTip({ text, x, y: r.top });
  };

  return (
    <>
      <div className="gwrap" ref={wrapRef}>
        {/* Hover only adds a tooltip; the totals carry the same data. */}
        <div
          className="ggrid"
          role="img"
          aria-label={summary}
          // eslint-disable-next-line jsx-a11y/mouse-events-have-key-events
          onMouseOver={onOver}
          onMouseLeave={() => setTip(null)}
        >
          {cells.map((c, i) =>
            c ? (
              <i
                key={i}
                data-l={c.level}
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
      {/* The tooltip is fixed-position, so it lives outside the card, whose
          hover transform would otherwise become its frame. */}
      {tip &&
        createPortal(
          <div
            className="tip on"
            role="tooltip"
            style={{ left: tip.x, top: tip.y }}
          >
            {tip.text}
          </div>,
          cardRef.current?.closest('.sky') ?? document.body,
        )}
    </>
  );
}
