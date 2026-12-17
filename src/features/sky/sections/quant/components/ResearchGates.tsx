/**
 * @file ResearchGates.tsx
 * @description The eight gates a strategy walks before live money. Steps
 * through on its own until the visitor picks one; arrow keys move between tabs.
 */
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from 'react';

import { QUANT_SECTION, RESEARCH_GATES } from '../quant.data';

import {
  useInView,
  useInterval,
  useMotion,
} from '@/features/sky/shared/lib/motion';

const pad2 = (n: number) => String(n).padStart(2, '0');

export default function ResearchGates() {
  const { animate } = useMotion();
  const { pipeline } = QUANT_SECTION;
  const [active, setActive] = useState(0);
  const [shown, setShown] = useState(0);
  const [fading, setFading] = useState(false);
  const [auto, setAuto] = useState(true);
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  useInView(ref, setVisible, { threshold: 0.3 });

  // Fade the description out, swap it, fade back in.
  useEffect(() => {
    if (active === shown) return;
    if (!animate) {
      setShown(active);
      return;
    }
    setFading(true);
    const id = window.setTimeout(() => {
      setShown(active);
      setFading(false);
    }, 180);
    return () => window.clearTimeout(id);
  }, [active, shown, animate]);

  useInterval(
    () => setActive((a) => (a + 1) % RESEARCH_GATES.length),
    2600,
    animate && auto && visible,
  );

  const pick = (i: number, focus = false) => {
    setAuto(false);
    setActive(i);
    if (focus) tabs.current[i]?.focus();
  };

  const onKey = (e: KeyboardEvent) => {
    const n = RESEARCH_GATES.length;
    if (e.key === 'ArrowRight') pick((active + 1) % n, true);
    else if (e.key === 'ArrowLeft') pick((active - 1 + n) % n, true);
    else return;
    e.preventDefault();
  };

  const px = 4 + (active / (RESEARCH_GATES.length - 1)) * 92;
  return (
    <article className="qc w12 pipe" data-r ref={ref}>
      <span className="lab">{pipeline.label}</span>
      <div className="pipe-h">
        <h3>{pipeline.title}</h3>
        <p className="sub">{pipeline.sub}</p>
      </div>
      <div
        className="gates"
        role="tablist"
        aria-label="Research gates"
        style={{ '--px': `${px}%` } as CSSProperties}
      >
        {RESEARCH_GATES.map((g, i) => (
          <button
            key={g.title}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`sky-gate-${i}`}
            aria-selected={i === active}
            aria-controls="sky-gate-d"
            tabIndex={i === active ? 0 : -1}
            className={i < active ? 'passed' : undefined}
            onClick={() => pick(i)}
            onKeyDown={onKey}
          >
            <b>{pad2(i + 1)}</b>
            {g.title}
          </button>
        ))}
        <span className="pulse" aria-hidden="true" />
      </div>
      <p
        className={fading ? 'gate-d out' : 'gate-d'}
        id="sky-gate-d"
        role="tabpanel"
        aria-labelledby={`sky-gate-${shown}`}
        aria-live="polite"
      >
        {RESEARCH_GATES[shown].detail}
      </p>
    </article>
  );
}
