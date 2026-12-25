import { drawNearRow, makeNearRow, type Near } from './cityBuildings';
import { drawFar as drawFarRow, makeFar, type Far } from './cityLandmarks';
import { createStation } from './cityStation';
import { createTraffic, type Bubble, type Puff } from './cityTraffic';
import { drawTree, makeTree, type Tree } from './cityTrees';
import {
  R,
  clamp,
  cloudColours,
  darkAt,
  dith,
  drawCloud,
  drawMoon,
  drawSun,
  makeCloud,
  mix,
  seed,
  setF,
  skyAt,
  skyLayer,
  text5,
  textW5,
  type Cloud,
  type Ctx,
} from './pixel';
import {
  drawLamp as lamp,
  drawRoad as road,
  drawStars,
  makeStars,
  type Star,
} from './streetParts';
import { THEME as T } from './theme';

type ClickResult = 'honk' | 'train' | 'star' | 'kite';

type Fx = {
  kind: 'star' | 'spark' | 'kite';
  x: number;
  y: number;
  life: number;
  col?: string;
  t?: number;
};
type Petal = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  c: string;
};
type Drift = { c: Cloud; x: number; y: number; v: number };

export function createCity() {
  let W = 0;
  let H = 0;
  let base = 0;
  let trackY = 0;
  let last = 0;
  let far: Far[] = [];
  let near: Near[] = [];
  let trees: Tree[] = [];
  let lamps: number[] = [];
  let stars: Star[] = [];
  let cloudsF: Drift[] = [];
  let cloudsN: Drift[] = [];
  let petals: Petal[] = [];
  let fx: Fx[] = [];
  let birds: { x: number; y: number }[] = [];
  let bubbles: Bubble[] = [];
  let puffs: Puff[] = [];
  const station = createStation();
  const traffic = createTraffic();
  let stationX = 0;
  let sigX = 0;

  const build = (w: number, h: number) => {
    W = w;
    H = h;
    base = H - 24;
    trackY = H - 56;
    const r = seed(42);
    far = makeFar(r, W, H - 54);
    // UB City, the tall crowned tower, a third of the way along the skyline.
    const ub = far[Math.floor(far.length * 0.3)];
    if (ub) {
      ub.h = Math.min(H - 54, 64);
      ub.w = 16;
      ub.top = 'crown';
    }
    near = makeNearRow(r, W, base);
    // Far enough right to clear the logo and clock over the top left.
    stationX = clamp(Math.round(W * 0.34), Math.min(300, W - 80), W - 80);
    sigX = Math.round(W * 0.78);
    lamps = [];
    for (let lx = 30; lx < W; lx += 92) lamps.push(lx);
    trees = [];
    for (let tx = 12; tx < W; tx += 46 + ((r() * 30) | 0)) {
      if (
        Math.abs(tx - sigX) < 12 ||
        Math.abs(tx - stationX) < 44 ||
        lamps.some((l) => Math.abs(l - tx) < 10)
      )
        continue;
      trees.push(makeTree(r, tx));
    }
    stars = makeStars(r, W, Math.min(H * 0.55, base - 40), (W * H) / 900);
    const cr = seed(9);
    cloudsF = Array.from({ length: Math.max(3, (W / 200) | 0) }, () => ({
      c: makeCloud(cr, 20),
      x: cr() * W,
      y: 2 + cr() * 14,
      v: 0.03 + cr() * 0.03,
    }));
    cloudsN = [];
    traffic.build(r, W, H, sigX);
    station.build(W, base, trackY, stationX);
  };

  /* ---------- buildings ---------- */
  const drawFar = (c: Ctx, now: number, dark: number, skyB: string) =>
    drawFarRow(c, far, base, now, dark, skyB);
  /* ---------- street ---------- */
  const drawLamp = (c: Ctx, x: number, dark: number) => lamp(c, x, base, dark);
  const drawRoad = (c: Ctx, dark: number) => {
    road(c, W, base, H, dark);
    traffic.drawCrossing(c, dark);
  };
  const drawBirds = (c: Ctx, now: number) => {
    for (const b of birds)
      for (let i = 0; i < 5; i++) {
        const bx = b.x - Math.abs(i - 2) * 7;
        const by = b.y + Math.abs(i - 2) * 3;
        const up = (((now / 160) | 0) + i) % 2;
        setF(c, '#2B2238');
        if (up) {
          c.fillRect(bx, by, 1, 1);
          c.fillRect(bx + 1, by + 1, 1, 1);
          c.fillRect(bx + 2, by + 2, 1, 1);
          c.fillRect(bx + 3, by + 1, 1, 1);
          c.fillRect(bx + 4, by, 1, 1);
        } else {
          c.fillRect(bx, by + 2, 1, 1);
          c.fillRect(bx + 1, by + 1, 3, 1);
          c.fillRect(bx + 2, by + 2, 1, 1);
          c.fillRect(bx + 4, by + 2, 1, 1);
        }
      }
  };
  const drawKite = (c: Ctx, f: Fx, now: number) => {
    const x = Math.round(f.x);
    const y = Math.round(f.y);
    const col = f.col ?? T.acc;
    for (let i = 0; i < 5; i++) {
      R(c, x - i, y - 4 + i, i * 2 + 1, 1, col);
      R(c, x - i, y + 4 - i, i * 2 + 1, 1, mix(col, '#000000', 0.2));
    }
    R(c, x, y - 4, 1, 9, '#6B4A2E');
    R(c, x - 4, y, 9, 1, '#6B4A2E');
    for (let i = 1; i < 12; i++)
      R(
        c,
        x + Math.round(Math.sin(now / 200 + i * 0.8) * 1.5),
        y + 4 + i,
        1,
        1,
        i % 3 ? '#F1EAF8' : col,
      );
  };

  /** Draw one frame. `hr` is the hour (0–24), `mouseX` 0–1 across the scene. */
  /** Move a layer of clouds with the wind and draw it. */
  const drift = (
    c: Ctx,
    list: Drift[],
    dy: number,
    step: number,
    wind: number,
    cols: ReturnType<typeof cloudColours>,
  ) => {
    for (const cl of list) {
      cl.x += cl.v * step * (1 + wind * 2);
      if (cl.x > W + 10) cl.x = -cl.c.W;
      if (cl.x < -cl.c.W - 10) cl.x = W;
      drawCloud(c, cl.c, cl.x, cl.y + dy, cols);
    }
  };

  /**
   * The sun and moon ride a low arc through the open sky between the logo
   * and the buttons, in front of the clouds so they never hide. A taller
   * header gives the sky more room, so the arc sits a little lower.
   */
  const sunAndMoon = (c: Ctx, now: number, hr: number, dark: number) => {
    const sunY = 22 + Math.max(0, H - 110) * 0.35;
    if (hr > 5.6 && hr < 18.9) {
      const t = (hr - 5.6) / 13.3;
      const y = sunY - Math.sin(Math.PI * t) * 12;
      drawSun(c, W * (0.42 + 0.44 * t), y, 9, now, 1 - dark * 0.5);
    }
    if (hr > 18.2 || hr < 6.4) {
      const t = ((hr - 18.2 + 24) % 24) / 12.2;
      const y = sunY - Math.sin(Math.PI * t) * 12;
      drawMoon(c, W * (0.42 + 0.44 * t), y, 8, 0.55, dark);
    }
  };

  /** Exhaust puffs from the vehicles, fading as they rise. */
  const stepPuffs = (c: Ctx, k: number, dark: number) => {
    puffs = puffs.filter((p) => (p.life -= k) > 0);
    for (const p of puffs) {
      p.x += p.vx * k;
      p.y -= 0.08 * k;
      if (p.life / 40 > dith(p.x | 0, p.y | 0) * 0.9)
        R(c, p.x, p.y, 2, 1, dark > 0.5 ? '#5A5468' : '#B8B2BE');
    }
  };

  /** Now and then a tree drops a blossom, which drifts down on the wind. */
  const stepPetals = (c: Ctx, k: number, mv: number, wind: number) => {
    if (mv && Math.random() < 0.03 * k)
      for (const t of trees)
        if (Math.random() < 0.25) {
          const p = t.px[(Math.random() * t.px.length) | 0];
          petals.push({
            x: t.x + p[0],
            y: base - t.trunk - t.s + p[1] + t.s * 0.4,
            vx: 0,
            vy: 0.12 + Math.random() * 0.1,
            life: 500,
            c: T.bloom[(Math.random() * 3) | 0],
          });
        }
    petals = petals.filter((p) => (p.life -= k) > 0 && p.y < H - 1);
    for (const p of petals) {
      p.vx += (wind * 1.2 - p.vx) * 0.02 * k;
      p.x += (p.vx + Math.sin((p.life + p.x) / 18) * 0.15) * k;
      p.y += p.vy * k;
      R(c, p.x, p.y, 1, 1, p.c);
    }
  };

  /** A shooting star's trail. */
  const shootingStar = (c: Ctx, f: Fx, k: number) => {
    f.x += 2.4 * k;
    f.y += 1.1 * k;
    for (let i = 0; i < 10; i++) {
      const col = i < 2 ? '#FFFFFF' : i < 5 ? '#E6DDFF' : '#8C80B0';
      R(c, f.x - i * 2, f.y - i, 1, 1, col);
    }
  };

  /** Click effects: shooting stars, sparks and kites. */
  const stepFx = (c: Ctx, k: number, wind: number) => {
    fx = fx.filter((f) => (f.life -= k) > 0);
    for (const f of fx) {
      if (f.kind === 'star') shootingStar(c, f, k);
      if (f.kind === 'spark')
        R(c, f.x, f.y, 1, 1, f.life % 2 ? '#BFE8FF' : '#FFFFFF');
      if (f.kind === 'kite') {
        f.t = (f.t ?? 0) + k;
        f.x += Math.sin(f.t / 40) * 0.3 + wind * 0.4;
        f.y += f.t > 500 ? -0.4 : Math.sin(f.t / 50) * 0.1;
      }
    }
  };

  /** Now and then by day, a flock of birds crosses the sky. */
  const stepBirds = (k: number, mv: number, dark: number) => {
    if (mv && Math.random() < 0.0016 * k && dark < 0.4 && !birds.length)
      birds.push({ x: -20, y: 16 + Math.random() * base * 0.3 });
    birds = birds.filter((b) => (b.x += 0.45 * k * mv) < W + 30);
  };

  /** Speech bubbles over honking vehicles. */
  const stepBubbles = (c: Ctx, k: number) => {
    bubbles = bubbles.filter((b) => (b.t -= k) > 0);
    for (const b of bubbles) {
      const tw = textW5(b.s) + 4;
      const bx = Math.round(b.x - tw / 2);
      const by = Math.round(b.y - 10 - (70 - b.t) * 0.05);
      R(c, bx, by, tw, 11, '#FFF8E6');
      R(c, bx, by + 11, tw, 1, '#17141D');
      R(c, (bx + tw / 2) | 0, by + 11, 2, 2, '#FFF8E6');
      text5(c, b.s, bx + 2, by + 2, '#17141D');
    }
  };

  /** Draw one frame at hour `hr`; `mouseX` 0..1 sets the wind. */
  const draw = (
    c: Ctx,
    now: number,
    hr: number,
    mouseX: number,
    reduced: boolean,
  ) => {
    if (W < 40 || H < 60) return; // not sized yet
    const k = last ? clamp((now - last) / 16.67, 0.2, 3) : 1;
    last = now;
    const mv = reduced ? 0 : 1;
    const dark = darkAt(hr);
    const [skyT, skyB] = skyAt(hr);
    const wind = (mouseX - 0.5) * 0.5;
    const ccols = cloudColours(dark);
    // Sky, far to near.
    c.drawImage(skyLayer(W, base, skyT, skyB), 0, 0);
    drawStars(c, stars, now, dark, !reduced);
    drift(c, cloudsF, 0, k * mv, wind, ccols);
    sunAndMoon(c, now, hr, dark);
    for (const f of fx) if (f.kind === 'kite') drawKite(c, f, now);
    drawBirds(c, now);
    drawFar(c, now, dark, skyB);
    drift(c, cloudsN, base * 0.12, k * mv, wind, ccols);
    // Buildings, metro and street.
    drawNearRow(c, near, base, now, dark, skyT, skyB);
    station.drawTrack(c, dark);
    if (mv) station.update(k);
    station.drawTrain(c, dark, fx);
    for (const lx of lamps) drawLamp(c, lx, dark);
    for (const t of trees) drawTree(c, base, t, now, dark, wind * mv);
    drawRoad(c, dark);
    traffic.drawSignal(c, dark);
    if (mv) traffic.update(k, { bubbles, puffs });
    traffic.draw(c, now, dark);
    // Things in the air.
    stepPuffs(c, k, dark);
    stepPetals(c, k, mv, wind);
    stepFx(c, k, wind);
    stepBirds(k, mv, dark);
    stepBubbles(c, k);
  };

  /** Handle a click in scene pixels; returns what was hit. */
  const click = (x: number, y: number, hr: number): ClickResult => {
    if (traffic.honkAt(x, y, { bubbles, puffs })) return 'honk';
    if (station.hit(x, y)) {
      bubbles.push({ x, y: trackY - 18, t: 80, s: 'NEXT: MG ROAD' });
      return 'train';
    }
    if (darkAt(hr) > 0.5) {
      fx.push({ kind: 'star', x: x - 20, y: y - 10, life: 40 });
      return 'star';
    }
    fx.push({
      kind: 'kite',
      x,
      y: Math.min(y, base - 50),
      col: [T.acc, '#F5C518', '#E8465A', '#2F8F46', T.acc2][
        (Math.random() * 5) | 0
      ],
      life: 700,
      t: 0,
    });
    return 'kite';
  };

  return { build, draw, click };
}
