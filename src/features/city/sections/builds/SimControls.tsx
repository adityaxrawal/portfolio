import type { Sim } from '../../engine/tvScreens';

import { Slider } from './Slider';

/** The trading simulator's controls: win rate, reward-to-risk, risk, cost drag, and half-Kelly. */
export function SimControls({
  sim,
  onChange,
}: {
  sim: Sim;
  onChange: (sim: Sim) => void;
}) {
  return (
    <div className="ctrl">
      <Slider
        label="Win rate"
        min={30}
        max={70}
        value={sim.win}
        shown={`${sim.win}%`}
        onChange={(v) => onChange({ ...sim, win: v })}
      />
      <Slider
        label="Reward : risk"
        min={5}
        max={40}
        value={sim.rr * 10}
        shown={`${sim.rr.toFixed(1)}R`}
        onChange={(v) => onChange({ ...sim, rr: v / 10 })}
      />
      <Slider
        label="Risk / trade"
        min={1}
        max={5}
        value={sim.risk}
        shown={`${sim.risk}%`}
        onChange={(v) => onChange({ ...sim, risk: v })}
      />
      <Slider
        label="Cost / trade"
        min={0}
        max={40}
        value={sim.costBps ?? 0}
        shown={`${sim.costBps ?? 0} bps`}
        onChange={(v) => onChange({ ...sim, costBps: v })}
      />
      <label className="simtoggle">
        <input
          type="checkbox"
          checked={sim.halfKelly ?? false}
          onChange={(e) => onChange({ ...sim, halfKelly: e.target.checked })}
        />
        <span>Use half-Kelly sizing (0.5×)</span>
      </label>
    </div>
  );
}
