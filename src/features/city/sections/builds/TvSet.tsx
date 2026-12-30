import type { CSSProperties, RefObject } from 'react';

import { CHANNELS } from '../../data/site.data';

/** The channel dial turns 30 degrees a click, from 1 on the left to 5 on the right. */
const dialAngle = (ch: number) => -60 + ch * 30;

/** A wooden 1970s TV: rabbit ears, the curved screen, a channel dial with
 * push buttons, a speaker grille and splayed legs. */
export function TvSet({
  canvas,
  ch,
  onChannel,
}: {
  canvas: RefObject<HTMLCanvasElement | null>;
  ch: number;
  onChannel: (i: number) => void;
}) {
  return (
    <div className="tv">
      <div className="tv-ears" aria-hidden="true" />
      <div className="tv-body">
        <div className="bezel">
          <div className="screen">
            <canvas
              ref={canvas}
              aria-label={`Channel ${ch + 1}: a live demo of ${CHANNELS[ch].n}`}
              role="img"
            />
          </div>
        </div>
        <div className="knobs">
          <div className="dial-wrap">
            <button
              type="button"
              className="dial"
              style={{ '--turn': `${dialAngle(ch)}deg` } as CSSProperties}
              aria-label="Turn to the next channel"
              onClick={() => onChannel((ch + 1) % CHANNELS.length)}
            >
              <span className="cap" aria-hidden="true" />
            </button>
            {CHANNELS.map((chan, i) => (
              <span
                key={chan.n}
                className="tick"
                style={{ '--at': `${dialAngle(i)}deg` } as CSSProperties}
                aria-hidden="true"
              >
                {i + 1}
              </span>
            ))}
          </div>
          <div className="keys" role="group" aria-label="Channels">
            {CHANNELS.map((chan, i) => (
              <button
                key={chan.n}
                className="chbtn"
                type="button"
                aria-pressed={i === ch}
                aria-label={`Channel ${i + 1}, ${chan.n}`}
                onClick={() => onChannel(i)}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>
        <div className="tv-foot">
          <span className="plate">AR-77</span>
          <span className="grill" aria-hidden="true" />
          <span className="power" aria-hidden="true" />
        </div>
      </div>
      <div className="tv-legs" aria-hidden="true" />
    </div>
  );
}
