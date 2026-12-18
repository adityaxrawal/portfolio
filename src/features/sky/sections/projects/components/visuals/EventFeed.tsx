/**
 * @file EventFeed.tsx
 * @description realtime-market-events card: a sample event feed (sample data, labelled).
 */
import { useState } from 'react';

import { SAMPLE_EVENTS } from '../../projects.data';

import { useLiveTick } from './useLiveTick';

// ── Realtime market events: a sample feed ──────────────────────────────────

export default function EventFeed({
  flow,
  sampleNote,
}: {
  flow?: string[];
  sampleNote?: string;
}) {
  const [start, setStart] = useState(0);
  const [n, setN] = useState(0);
  const ref = useLiveTick<HTMLUListElement>(1800, () => {
    setStart((s) => (s + 1) % SAMPLE_EVENTS.length);
    setN((v) => v + 1);
  });
  const shown = Array.from({ length: 4 }, (_, i) => {
    const idx = (start + 3 - i) % SAMPLE_EVENTS.length;
    return { ...SAMPLE_EVENTS[idx], key: n - i };
  });
  return (
    <>
      {flow && (
        <div className="flow" aria-label={`Pipeline: ${flow.join(', ')}`}>
          {flow.map((f, i) => (
            <span key={f} style={{ display: 'contents' }}>
              {i > 0 && <i />}
              <span>{f}</span>
            </span>
          ))}
        </div>
      )}
      <ul className="feed" ref={ref} aria-label="Simulated event feed">
        {shown.map((e) => (
          <li key={e.key}>
            <b style={{ background: e.color }}>{e.tag}</b>
            {e.text}
          </li>
        ))}
      </ul>
      {sampleNote && <small className="smp">{sampleNote}</small>}
    </>
  );
}
