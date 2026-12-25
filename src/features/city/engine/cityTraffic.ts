import { vehicleSprites, type Vehicle } from './cityVehicles';
import { R, clamp, cone, disc, mix, type Ctx } from './pixel';

type Car = {
  s: Vehicle;
  lane: 0 | 1;
  x: number;
  v: number;
  vmax: number;
  honk: number;
  bob: number;
  spin: number;
};

/** A speech bubble over something in the scene. */
export type Bubble = { x: number; y: number; t: number; s: string };
/** A puff of auto-rickshaw exhaust. */
export type Puff = { x: number; y: number; life: number; vx: number };

/** Where traffic hands off its speech bubbles and exhaust puffs. */
type Out = { bubbles: Bubble[]; puffs: Puff[] };

/**
 * The two lanes of traffic and the signal they stop at: autos, a 500D bus,
 * scooters and cars that queue at red, honk when stuck, and puff exhaust.
 */
export function createTraffic() {
  let W = 0;
  let H = 0;
  let base = 0;
  let sigX = 0;
  let cars: Car[] = [];
  const sig = { t: 0 };

  const laneY = (lane: number) => (lane ? H - 4 : H - 13);

  /** Fill both lanes; `r` is the scene's seeded random, so the layout repeats. */
  const build = (r: () => number, w: number, h: number, signalX: number) => {
    W = w;
    H = h;
    base = H - 24;
    sigX = signalX;
    const S = vehicleSprites();
    cars = [];
    const pick = () => {
      const k = r();
      if (k < 0.42) return S.auto;
      if (k < 0.52) return S.bus;
      if (k < 0.72) return S.scooter;
      return S.cars[(r() * S.cars.length) | 0];
    };
    for (const lane of [0, 1] as const) {
      let px = r() * 40;
      const n = Math.max(2, (W / 150) | 0);
      for (let i = 0; i < n; i++) {
        const s = pick();
        cars.push({
          s,
          lane,
          x: lane ? W - px - s.w : px,
          v: s.v,
          vmax: s.v * (0.85 + r() * 0.3),
          honk: 0,
          bob: r() * 6,
          spin: 0,
        });
        px += s.w + 60 + r() * 90;
      }
    }
  };

  const sigState = () => {
    const t = sig.t % 1100;
    return t < 560 ? 'G' : t < 680 ? 'A' : 'R';
  };

  /** The traffic light, with a glow on the lit lamp after dusk. */
  const drawSignal = (c: Ctx, dark: number) => {
    const st = sigState();
    R(c, sigX, base - 30, 2, 30, '#34303E');
    R(c, sigX - 1, base - 40, 4, 11, '#17141D');
    R(c, sigX, base - 39, 2, 2, st === 'R' ? '#FF3B3B' : '#4A1E22');
    R(c, sigX, base - 36, 2, 2, st === 'A' ? '#FFC23B' : '#4A3A1E');
    R(c, sigX, base - 33, 2, 2, st === 'G' ? '#3BFF7A' : '#1E4A2C');
    if (dark <= 0.3) return;
    const glow = {
      R: ['rgba(255,59,59,.25)', 40],
      A: ['rgba(255,194,59,.25)', 37],
      G: ['rgba(59,255,122,.25)', 34],
    } as const;
    const [col, dy] = glow[st];
    R(c, sigX - 1, base - dy, 4, 4, col);
  };

  /** The zebra crossing at the signal. */
  const drawCrossing = (c: Ctx, dark: number) => {
    for (let x = sigX - 8; x < sigX + 24; x += 3)
      R(c, x, base + 6, 2, H - base - 7, mix('#E7E2DA', '#77707E', dark * 0.5));
  };

  /** How far ahead a vehicle may drive: the car in front, or a red light. */
  const room = (v: Car, leader: Car | undefined, lane: 0 | 1, st: string) => {
    const front = lane ? v.x : v.x + v.s.w;
    let gap = 1e9;
    if (leader)
      gap = lane
        ? v.x - (leader.x + leader.s.w) - 8
        : leader.x - (v.x + v.s.w) - 8;
    const stopLine = lane ? sigX + 16 : sigX - 6;
    const before = lane ? front > stopLine : front < stopLine;
    const dist = Math.abs(stopLine - front);
    if (st !== 'G' && before && !(st === 'A' && dist < 10))
      return Math.min(gap, dist);
    return gap;
  };

  /** Move one vehicle a step, with a honk when stuck and exhaust from autos. */
  const drive = (v: Car, lim: number, lane: 0 | 1, k: number, out: Out) => {
    const S = vehicleSprites();
    const boost = v.honk > 0 && v.s === S.auto ? 1.6 : 1;
    const target = v.vmax * clamp(lim / 26, 0, 1) * boost;
    v.v += (target - v.v) * 0.1 * k;
    if (v.v < 0.02) v.v = 0;
    v.x += (lane ? -v.v : v.v) * k;
    v.spin += v.v * k * 0.5;
    if (v.v === 0 && Math.random() < 0.0015 * k && !v.honk) {
      v.honk = 70;
      out.bubbles.push({
        x: v.x + v.s.w / 2,
        y: laneY(lane) - v.s.h - 4,
        t: 70,
        s: Math.random() < 0.5 ? 'PEE PEE' : 'BEEP',
      });
    }
    if (v.honk > 0) v.honk -= k;
    if (v.s === S.auto && v.v > 0.3 && Math.random() < 0.05 * k)
      out.puffs.push({
        x: lane ? v.x + v.s.w : v.x,
        y: laneY(lane) - 5,
        life: 40,
        vx: lane ? 0.2 : -0.2,
      });
  };

  /** Vehicles that drive off one side come back on the other, behind the queue. */
  const wrap = (list: Car[], lane: 0 | 1) => {
    for (const v of list) {
      if (lane && v.x < -v.s.w - 10)
        v.x =
          Math.max(W, ...list.map((u) => u.x + u.s.w)) +
          30 +
          Math.random() * 80;
      if (!lane && v.x > W + 10)
        v.x =
          Math.min(0, ...list.map((u) => u.x)) -
          v.s.w -
          30 -
          Math.random() * 80;
    }
  };

  /** Advance the signal and every vehicle by `k` frames. */
  const update = (k: number, out: Out) => {
    sig.t += k;
    const st = sigState();
    for (const lane of [0, 1] as const) {
      const list = cars
        .filter((v) => v.lane === lane)
        .sort((a, b) => (lane ? a.x - b.x : b.x - a.x));
      list.forEach((v, i) =>
        drive(v, room(v, list[i - 1], lane, st), lane, k, out),
      );
      wrap(list, lane);
    }
  };

  /** One vehicle: its sprite, spinning wheels and, after dusk, a headlight. */
  const drawCar = (c: Ctx, v: Car, now: number, dark: number) => {
    const { s, lane } = v;
    const bounce = v.v > 0.2 && ((now / 120 + v.bob) | 0) % 2 ? -1 : 0;
    const y = (laneY(lane) - s.h + bounce) | 0;
    const x = Math.round(v.x);
    if (x > W + 70 || x < -70) return;
    c.drawImage(lane ? s.imgL : s.img, x, y);
    for (const wx0 of s.wheels) {
      const wx = lane ? x + s.w - wx0 : x + wx0;
      const wy = laneY(lane) - s.h + s.wy + 1;
      disc(c, wx + 0.5, wy, s.r, s.r, '#17141D');
      const a = lane ? -v.spin : v.spin;
      R(
        c,
        wx + Math.round(Math.cos(a) * (s.r - 1)),
        wy + Math.round(Math.sin(a) * (s.r - 1)) - 1,
        1,
        1,
        '#9C98A8',
      );
    }
    if (dark <= 0.4) return;
    const hx = lane ? x - 1 : x + s.w;
    const hy = laneY(lane) - s.h + Math.round(s.h * 0.55);
    cone(c, hx, hy, 16, 0.3, '#FFE9A0', 0.3 * dark, lane ? 'left' : 'right');
  };

  /** Draw the far lane, then the near lane. */
  const draw = (c: Ctx, now: number, dark: number) => {
    for (const lane of [0, 1])
      for (const v of cars) if (v.lane === lane) drawCar(c, v, now, dark);
  };

  /** If (x, y) is on a vehicle, make it honk; returns whether it hit one. */
  const honkAt = (x: number, y: number, out: Out) => {
    const S = vehicleSprites();
    for (const v of cars) {
      const vy = laneY(v.lane) - v.s.h;
      if (x <= v.x - 2 || x >= v.x + v.s.w + 2) continue;
      if (y <= vy - 2 || y >= laneY(v.lane) + 2) continue;
      v.honk = 80;
      out.bubbles.push({
        x: v.x + v.s.w / 2,
        y: vy - 2,
        t: 80,
        s: v.s === S.auto ? 'POM POM!' : v.s === S.bus ? '500D!' : 'HONK!',
      });
      return true;
    }
    return false;
  };

  return { build, update, draw, drawSignal, drawCrossing, honkAt };
}
