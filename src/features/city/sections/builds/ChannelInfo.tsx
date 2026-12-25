import { OWNER, type Channel } from '../../data/site.data';
import type { Sim } from '../../engine/tvScreens';

import { SimControls } from './SimControls';

/** The text beside the TV: what the project is, its stack and its link. */
export function ChannelInfo({
  c,
  index,
  sim,
  onSim,
}: {
  c: Channel;
  index: number;
  sim: Sim;
  onSim: (sim: Sim) => void;
}) {
  return (
    <div className="info" aria-live="polite">
      <div className="ch">CHANNEL {index + 1} OF 5</div>
      <h3>{c.n}</h3>
      <p>{c.t}</p>
      <div className="stack">
        {c.s.map((s) => (
          <span key={s}>{s}</span>
        ))}
      </div>
      {c.ctrl && <SimControls sim={sim} onChange={onSim} />}
      <p className="note">{c.note}</p>
      {c.shot && (
        <figure className="shot">
          <img src={c.shot.src} alt={c.shot.alt} loading="lazy" />
          <figcaption>The real app</figcaption>
        </figure>
      )}
      <a className="btn ghost sm" href={`${OWNER.github}/${c.repo}`}>
        See it on GitHub ↗
      </a>
    </div>
  );
}
