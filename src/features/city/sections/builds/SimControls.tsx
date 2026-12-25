import type { Sim } from '../../engine/tvScreens';

import { Slider } from './Slider';

/** The trading simulator's three sliders. */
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
        shown={`${sim.rr}R`}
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
    </div>
  );
}
