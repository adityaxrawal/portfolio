/**
 * @file CodeTyping.tsx
 * @description A few lines of code typed out on the engineering desk.
 * Shown whole when motion is off.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';

import { useInView, useMotion } from '@/features/sky/shared/lib/motion';

type Tok = [text: string, cls?: 'k' | 'f' | 's'];

const LINES: Tok[][] = [
  [['const ', 'k'], ['price = '], ['bs', 'f'], ['(S, K, T, r, σ);']],
  [
    ['await ', 'k'],
    ['api.'],
    ['post', 'f'],
    ['('],
    ['"/signals"', 's'],
    [', {'],
  ],
  [['  symbol: '], ['"NIFTY"', 's'], [', delta,']],
  [['  ts: Date.'], ['now', 'f'], ['() });']],
  [['render', 'f'], ['(<Dashboard data={kpis} />);']],
];

const LENGTHS = LINES.map((l) => l.reduce((n, [t]) => n + t.length, 0));

function renderLine(line: Tok[], chars: number): ReactNode[] {
  const out: ReactNode[] = [];
  let left = chars;
  line.forEach(([text, cls], i) => {
    if (left <= 0) return;
    const part = text.slice(0, left);
    left -= part.length;
    out.push(
      cls ? (
        <span key={i} className={cls}>
          {part}
        </span>
      ) : (
        part
      ),
    );
  });
  return out;
}

export default function CodeTyping() {
  const { animate } = useMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  // [line, chars] typed so far.
  const [pos, setPos] = useState<[number, number]>(
    animate ? [0, 0] : [LINES.length, 0],
  );
  useInView(ref, setVisible, { threshold: 0.2 });

  useEffect(() => {
    if (!animate || !visible) return;
    const [line, chars] = pos;
    let delay = 28;
    let next: [number, number];
    if (line >= LINES.length) {
      delay = 1800;
      next = [0, 0];
    } else if (chars >= LENGTHS[line]) {
      delay = 260;
      next = [line + 1, 0];
    } else {
      next = [line, chars + 1];
    }
    const id = window.setTimeout(() => setPos(next), delay);
    return () => window.clearTimeout(id);
  }, [animate, visible, pos]);

  const [line, chars] = pos;
  return (
    <div className="codeviz" ref={ref} aria-hidden="true">
      {LINES.map((l, i) => {
        if (i > line) return null;
        const n = i < line ? LENGTHS[i] : chars;
        return (
          <div key={i}>
            {renderLine(l, n)}
            {i === Math.min(line, LINES.length - 1) && (
              <span className="caret" />
            )}
          </div>
        );
      })}
    </div>
  );
}
