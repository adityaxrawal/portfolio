import { useEffect, useRef, useState } from 'react';

import { DESK } from '../../data/site.data';
import {
  KH,
  KW,
  drawFlame,
  mokaSprite,
  spit,
  steam,
  stepPuffs,
  type Puff,
} from '../../engine/mokaSprite';
import { clamp, ctx2d, resetFill } from '../../engine/pixel';
import {
  PH,
  PW,
  petal,
  plantSprite,
  stepDrops,
  waterDrops,
  type Drop,
} from '../../engine/plantSprite';
import { useFrameLoop } from '../../hooks/useFrameLoop';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { on, store } from '../../lib/events';
import { beep } from '../../lib/sound';

/** A fresh number of cups each visit: 2, 3 or 4. */
const startingCups = () => 2 + Math.floor(Math.random() * 3);

export function Moka() {
  const cv = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const [cups, setCups] = useState(startingCups);
  const [brewing, setBrewing] = useState(false);
  const st = useRef({ heat: 0, brew: 0, last: 0, puffs: [] as Puff[] });

  const brew = () => {
    st.current.brew = reduced ? 1 : 150; // frames of heat, then it gurgles
    setBrewing(true);
    setCups((n) => n + 1);
    beep(220, 0.5, 'sine', 0.03, 120);
  };
  const brewRef = useRef(brew);
  useEffect(() => {
    brewRef.current = brew;
  });
  useEffect(() => on((e) => e.type === 'pour' && brewRef.current()), []);

  useFrameLoop(cv, (now) => {
    const c = cv.current && ctx2d(cv.current);
    if (!c) return;
    const s = st.current;
    const k = s.last ? clamp((now - s.last) / 16.67, 0.2, 3) : 1;
    s.last = now;
    if (s.brew > 0) {
      s.brew -= k;
      s.heat = Math.min(1, s.heat + 0.05 * k);
      if (!reduced && s.brew < 90) {
        if (Math.random() < 0.35 * k) s.puffs.push(steam());
        if (Math.random() < 0.12 * k) s.puffs.push(spit());
      }
      if (s.brew <= 0) {
        setBrewing(false);
        beep(520, 0.12, 'triangle', 0.03, 200);
      }
    } else {
      s.heat = Math.max(0, s.heat - 0.04 * k);
      // a wisp of steam now and then, like a pot just off the stove
      if (!reduced && Math.random() < 0.02 * k) s.puffs.push(steam());
    }
    c.clearRect(0, 0, KW, KH);
    resetFill(c);
    drawFlame(c, s.heat, now);
    c.drawImage(mokaSprite(), 0, 0);
    s.puffs = stepPuffs(c, s.puffs, k, now);
  });

  return (
    <div className="prop">
      <canvas
        ref={cv}
        className="pix"
        width={KW}
        height={KH}
        style={{ width: KW * 3, height: KH * 3 }}
        role="img"
        aria-label={
          brewing
            ? 'An aluminium moka pot on a gas flame, steam rising from its spout'
            : 'An aluminium moka pot with a black handle'
        }
      />
      <button className="btn gold sm" type="button" onClick={brew}>
        {brewing ? DESK.moka.brewing : DESK.moka.brew}
      </button>
      <small aria-live="polite">
        {cups} {cups === 1 ? 'cup' : 'cups'} {DESK.moka.unit}
      </small>
    </div>
  );
}

export function Plant() {
  const cv = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const [stage, setStage] = useState(() =>
    clamp(Number(store.get('plant', '1')) || 1, 1, 5),
  );
  const fx = useRef<{ drops: Drop[]; last: number; stage: number }>({
    drops: [],
    last: 0,
    stage,
  });

  useFrameLoop(cv, (now) => {
    const c = cv.current && ctx2d(cv.current);
    if (!c) return;
    const f = fx.current;
    const k = f.last ? clamp((now - f.last) / 16.67, 0.2, 3) : 1;
    f.last = now;
    if (
      !reduced &&
      f.stage === 5 &&
      f.drops.length < 4 &&
      Math.random() < 0.012 * k
    )
      f.drops.push(petal());
    c.clearRect(0, 0, PW, PH);
    resetFill(c);
    c.drawImage(plantSprite(f.stage), 0, 0);
    f.drops = reduced ? [] : stepDrops(c, f.drops, k, now);
  });

  const water = () => {
    const next = stage < 5 ? stage + 1 : 1;
    store.set('plant', String(next));
    setStage(next);
    fx.current.stage = next;
    if (!reduced) fx.current.drops.push(...waterDrops());
    beep(700, 0.1, 'sine', 0.04, 300);
  };
  return (
    <div className="prop">
      <canvas
        ref={cv}
        className="pix plant"
        width={PW}
        height={PH}
        style={{ width: PW * 3, height: PH * 3 }}
        role="img"
        aria-label={`A pink trumpet bonsai in a blue-banded clay pot, growth stage ${stage} of 5`}
      />
      <button className="btn gold sm" type="button" onClick={water}>
        {DESK.plant.water}
      </button>
      <small aria-live="polite">
        {stage < 5 ? DESK.plant.growing(stage) : DESK.plant.bloom}
      </small>
    </div>
  );
}
