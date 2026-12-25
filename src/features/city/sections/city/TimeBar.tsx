import { fmtTime } from '../../lib/events';

function PlayIcon({ playing }: { playing: boolean }) {
  return (
    <svg viewBox="0 0 7 7" shapeRendering="crispEdges" aria-hidden="true">
      {playing ? (
        <>
          <rect x={1} y={1} width={2} height={5} />
          <rect x={4} y={1} width={2} height={5} />
        </>
      ) : (
        <>
          <rect x={1} y={0} width={1} height={7} />
          <rect x={2} y={1} width={1} height={5} />
          <rect x={3} y={2} width={1} height={3} />
          <rect x={4} y={3} width={1} height={1} />
        </>
      )}
    </svg>
  );
}

export default function TimeBar({
  minute,
  live,
  lapse,
  onScrub,
  onNow,
  onLapse,
}: {
  minute: number;
  live: boolean;
  lapse: boolean;
  onScrub: (m: number) => void;
  onNow: () => void;
  onLapse: () => void;
}) {
  const m = Math.floor(minute) % 1440;
  const hr = m / 60;
  const night = hr < 5.8 || hr >= 18.8;
  return (
    <div className="timebar">
      <output htmlFor="clock" className="tb-time" data-live={live}>
        {fmtTime(m)}
      </output>
      <label htmlFor="clock" className="sr-only">
        Time in Bengaluru
      </label>
      <input
        id="clock"
        type="range"
        min={0}
        max={1439}
        step={1}
        value={m}
        data-night={night}
        aria-valuetext={`${fmtTime(m)} in Bengaluru`}
        onChange={(e) => onScrub(+e.target.value)}
      />
      {!live && (
        <button type="button" className="tb-btn" onClick={onNow}>
          Now
        </button>
      )}
      <button
        type="button"
        className="tb-btn tb-icon"
        aria-pressed={lapse}
        aria-label={lapse ? 'Pause the day' : 'Play a whole day'}
        title={lapse ? 'Pause the day' : 'Play a whole day'}
        onClick={onLapse}
      >
        <PlayIcon playing={lapse} />
      </button>
    </div>
  );
}
