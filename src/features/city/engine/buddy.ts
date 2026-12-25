import {
  R,
  clamp,
  disc,
  lerp,
  lineP,
  outlinePass,
  type Ctx,
  resetFill,
} from './pixel';
import { THEME as T } from './theme';

export const MW = 44;
export const MH = 34;

type Pose = 'run' | 'crouch' | 'air' | 'land' | 'sit' | 'wake' | 'sleep';
export type BuddyKind = 'squirrel' | 'robot';
type Jump = {
  t: number;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  dur: number;
  hgt: number;
};

const SQ = {
  fur: '#9A836C',
  back: '#6A5644',
  stripe: '#F1E4C6',
  belly: '#EADCC2',
  tail: '#6F5D4E',
  tailHi: '#D9CBB4',
  ear: '#6A5644',
  eye: '#17110E',
  nose: '#D97A86',
  paw: '#4A3828',
};
const BIT = {
  body: '#E9EEF2',
  sh: '#B8C2CC',
  dark: '#1B2230',
  screen: '#0E1A22',
  eye: '#5CF2D6',
};

type Buddy = {
  kind: BuddyKind;
  x: number;
  y: number;
  tx: number;
  ty: number;
  face: 1 | -1;
  st: Pose;
  f: number;
  t: number;
  still: number;
  nib: number;
  tail: number[];
  jump: Jump | null;
  look: number;
  say: (s: string) => void;
  step: (k: number, reduced: boolean) => void;
  hop: (x1: number, y1: number, small?: boolean) => void;
  draw: (c: Ctx, now: number, k: number) => void;
};

/** A bushy tail: a chain of fluffy discs whose angles ease toward a shape. */
const drawTail = (
  c: Ctx,
  tail: number[],
  rx: number,
  ry: number,
  target: (i: number) => number,
  wave: number,
  now: number,
  k: number,
) => {
  let x = rx;
  let y = ry;
  const pts: [number, number, number][] = [];
  for (let i = 0; i < tail.length; i++) {
    const tgt =
      target(i) + Math.sin(now / 260 - i * 0.7) * wave * (i / tail.length);
    tail[i] += (tgt - tail[i]) * Math.min(1, 0.22 * k * (1 - i * 0.05));
    x += Math.cos(tail[i]) * 1.8;
    y += Math.sin(tail[i]) * 1.8;
    pts.push([
      x,
      y,
      1.4 + Math.sin((Math.PI * (i + 1)) / (tail.length + 1)) * 2.6,
    ]);
  }
  for (const [px, py, r] of pts) disc(c, px, py, r + 0.8, r + 0.8, SQ.tailHi);
  for (const [px, py, r] of pts)
    disc(c, px - 0.3, py + 0.3, r - 0.3, r - 0.3, SQ.tail);
  for (let i = 1; i < pts.length - 1; i += 2)
    R(c, pts[i][0] - 0.5, pts[i][1] - 0.5, 1, 1, SQ.back);
};
const sqHead = (
  c: Ctx,
  hx: number,
  hy: number,
  blink: boolean,
  nib: number,
  earT: boolean,
) => {
  disc(c, hx, hy, 4.4, 4, SQ.fur);
  disc(c, hx + 3.6, hy + 1.2, 2.6, 2, SQ.fur);
  disc(c, hx + 1.2, hy + 2.4, 2.6, 1.4, SQ.belly);
  R(c, hx - 2, hy - 5 - (earT ? 1 : 0), 2, 3, SQ.ear);
  R(c, hx - 1, hy - 6 - (earT ? 1 : 0), 1, 1, SQ.ear);
  R(c, hx + 6, hy + nib, 1, 1, SQ.nose);
  if (blink) R(c, hx + 1, hy - 1, 3, 1, SQ.eye);
  else {
    R(c, hx + 1, hy - 2, 2, 3, SQ.eye);
    R(c, hx + 1, hy - 2, 1, 1, '#FFFFFF');
  }
  R(c, hx - 2, hy - 1, 3, 1, SQ.stripe);
};
/** The palm squirrel's three back stripes. */
const sqStripes = (
  c: Ctx,
  bx: number,
  by: number,
  rx: number,
  ry: number,
  a0: number,
  a1: number,
) => {
  for (let s = 0; s < 3; s++) {
    const rr = 1 - (s * 1.5 + 1.2) / ry;
    for (let a = a0; a < a1; a += 0.06)
      R(
        c,
        Math.round(bx + Math.cos(a) * rx * rr),
        Math.round(by + Math.sin(a) * ry * rr),
        1,
        1,
        s === 1 ? SQ.stripe : SQ.back,
      );
  }
};

/** Squirrel on the move (running, in the air, crouching or landing). */
const squirrelMoving = (c: Ctx, m: Buddy, now: number, k: number) => {
  const st = m.st;
  const low = st === 'crouch' || st === 'land';
  const air = st === 'air';
  const wave = Math.sin(m.f * Math.PI * 2);
  // g: 0 when legs are stretched out, 1 when tucked under.
  const g = st === 'run' ? (wave + 1) / 2 : air ? 0 : 1;
  const bob = st === 'run' ? -Math.round(wave * 1.5) : low ? 2 : -1;
  const bx = 19;
  const by = 22 + bob;
  const rx = 8.5 + (1 - g) * 1.5 + (low ? 1 : 0);
  const ry = 5 - (1 - g) * 0.6 - (low ? 0.8 : 0);
  drawTail(
    c,
    m.tail,
    bx - rx + 1.5,
    by - 1,
    (i) => Math.PI * (air ? 1.1 : 1.22) + i * (air ? 0.04 : 0.085),
    st === 'run' ? 1.2 : 0.5,
    now,
    k,
  );
  const ext = 1 - g;
  const lift = air ? 2 : 0;
  // far legs, body, near legs, head
  lineP(c, bx - 5, by + 2, bx - 6 - ext * 7 + g * 6, by + 8 - lift, 2, SQ.paw);
  lineP(c, bx + 5, by + 2, bx + 6 + ext * 7 - g * 5, by + 8 - lift, 2, SQ.paw);
  disc(c, bx, by, rx, ry, SQ.fur);
  disc(c, bx + 1, by + 2, rx - 2, ry - 3, SQ.belly);
  disc(c, bx - rx + 3.5, by + 0.5, 3.2, 3.6, SQ.fur);
  sqStripes(c, bx, by, rx, ry, Math.PI * 1.05, Math.PI * 1.92);
  lineP(c, bx - 3, by + 3, bx - 4 - ext * 6 + g * 7, by + 8, 2, SQ.back);
  lineP(c, bx + 6, by + 2, bx + 8 + ext * 6 - g * 4, by + 8, 2, SQ.back);
  sqHead(
    c,
    bx + rx + 1.5,
    by - 3.5 - (air ? 1 : 0),
    false,
    0,
    st === 'run' && g > 0.5,
  );
};

/** Squirrel sitting up, breathing, blinking, and nibbling a nut when it has one. */
const squirrelSitting = (c: Ctx, m: Buddy, now: number, k: number) => {
  const breathe = Math.sin(now / 500) * 0.3;
  const blink = now % 3600 < 140;
  const nib = m.nib > 0 ? ((now / 90) | 0) % 2 : 0;
  const bx = 18;
  const by = 21;
  drawTail(
    c,
    m.tail,
    bx - 4,
    by + 5,
    (i) => -Math.PI / 2 - 0.35 + i * (i > 4 ? 0.5 : 0.05),
    0.6,
    now,
    k,
  );
  disc(c, bx - 1, by + 5, 5, 4.2, SQ.fur);
  disc(c, bx, by - 1 + breathe, 5, 7, SQ.fur);
  disc(c, bx + 1.5, by, 3, 5.4, SQ.belly);
  sqStripes(c, bx, by - 1, 5, 7, Math.PI * 0.62, Math.PI * 1.25);
  R(c, bx + 1, by + 8, 4, 2, SQ.paw);
  R(c, bx - 4, by + 8, 3, 2, SQ.paw);
  sqHead(c, bx + 1.5, by - 9.5 + breathe, blink, nib, now % 5000 < 160);
  R(c, bx + 3, by - 4 - nib, 2, 2, SQ.paw);
  R(c, bx + 5, by - 4 - nib, 1, 2, SQ.paw);
  if (m.nib <= 0) return;
  R(c, bx + 5, by - 6 - nib, 3, 3, '#A2672E');
  R(c, bx + 6, by - 7 - nib, 1, 1, '#5A3A1A');
};

/** Squirrel curled up asleep, tail over its back. */
const squirrelSleeping = (c: Ctx, m: Buddy, now: number, k: number) => {
  const br = Math.sin(now / 900) * 0.45;
  const bx = 20;
  const by = 25;
  disc(c, bx, by - br * 0.5, 9.5, 6.2 + br, SQ.fur);
  disc(c, bx + 2, by + 2, 6, 3, SQ.belly);
  sqStripes(c, bx, by - br * 0.5, 9.5, 6.2 + br, Math.PI * 1.1, Math.PI * 1.85);
  disc(c, bx + 7, by + 1, 3.6, 3.2, SQ.fur);
  disc(c, bx + 9.5, by + 2.2, 2, 1.5, SQ.fur);
  R(c, bx + 7, by, 3, 1, SQ.eye);
  R(c, bx + 11, by + 2, 1, 1, SQ.nose);
  R(c, bx + 4, by - 3, 2, 2, SQ.ear);
  drawTail(
    c,
    m.tail,
    bx - 8,
    by + 2,
    (i) => -Math.PI * 0.58 + i * 0.21,
    0.12,
    now,
    k,
  );
};

const drawSquirrel = (c: Ctx, m: Buddy, now: number, k: number) => {
  const st = m.st;
  if (st === 'run' || st === 'air' || st === 'crouch' || st === 'land')
    squirrelMoving(c, m, now, k);
  else if (st === 'sit' || st === 'wake') squirrelSitting(c, m, now, k);
  else squirrelSleeping(c, m, now, k);
};

/** The robot's rocket flame while it's in the air. */
const robotFlame = (c: Ctx, bx: number, by: number, now: number) => {
  for (let i = 0; i < 6; i++) {
    const col = i < 2 ? '#FFF2A8' : i < 4 ? '#FFB13B' : '#F25C2A';
    R(c, bx + 6 + (((now / 60 + i) % 3) | 0) - 1, by + 18 + i, 2, 1, col);
  }
};

/** Legs and feet: walking, tucked up in the air, or flat out asleep. */
const robotLegs = (c: Ctx, m: Buddy, bx: number, by: number) => {
  if (m.st === 'sleep') {
    R(c, bx + 1, by + 16, 6, 3, BIT.dark);
    R(c, bx + 9, by + 16, 6, 3, BIT.dark);
    return;
  }
  const legA = m.st === 'run' ? Math.sin(m.f * Math.PI * 2) * 3 : 0;
  const lh = m.st === 'air' ? 2 : 4;
  R(c, bx + 3 + legA, by + 16, 3, lh, BIT.dark);
  R(c, bx + 10 - legA, by + 16, 3, lh, BIT.dark);
  R(c, bx + 2 + legA, by + 15 + lh, 5, 2, BIT.sh);
  R(c, bx + 9 - legA, by + 15 + lh, 5, 2, BIT.sh);
};

/** The boxy body with its screen, arms and blinking aerial. */
const robotBody = (c: Ctx, m: Buddy, bx: number, by: number, now: number) => {
  R(c, bx, by + 2, 16, 15, BIT.body);
  R(c, bx + 1, by + 1, 14, 1, BIT.body);
  R(c, bx + 13, by + 2, 3, 15, BIT.sh);
  R(c, bx + 1, by + 15, 14, 2, BIT.sh);
  R(c, bx + 2, by + 4, 11, 8, BIT.screen);
  let arm = 0;
  if (m.st === 'run') arm = Math.sin(m.f * Math.PI * 2) * 2;
  else if (m.st === 'sit' && m.nib > 0) arm = -3;
  R(c, bx - 2, by + 8 + arm, 2, 5, BIT.sh);
  R(c, bx + 16, by + 8 - arm, 2, 5, BIT.sh);
  R(c, bx + 7, by - 3, 1, 4, BIT.dark);
  const aerial = ((now / 500) | 0) % 2 ? T.acc2 : T.acc;
  R(c, bx + 6, by - 5, 3, 2, m.st === 'sleep' ? '#4A4A5A' : aerial);
  R(c, bx + 2, by + 13, 2, 1, T.acc);
  R(c, bx + 5, by + 13, 1, 1, '#FFC53D');
};

/** Eyes on the screen: closed lines asleep, a blink now and then, a smile when sitting. */
const robotFace = (c: Ctx, m: Buddy, bx: number, by: number, now: number) => {
  if (m.st === 'sleep') {
    R(c, bx + 4, by + 8, 3, 1, BIT.eye);
    R(c, bx + 9, by + 8, 3, 1, BIT.eye);
    return;
  }
  const look = m.look;
  if (now % 3200 < 120) {
    R(c, bx + 4 + look, by + 8, 2, 1, BIT.eye);
    R(c, bx + 9 + look, by + 8, 2, 1, BIT.eye);
  } else {
    R(c, bx + 4 + look, by + 6, 2, 3, BIT.eye);
    R(c, bx + 9 + look, by + 6, 2, 3, BIT.eye);
  }
  if (m.st === 'sit') R(c, bx + 6 + look, by + 10, 3, 1, BIT.eye);
};

const robotBob = (m: Buddy) => {
  if (m.st === 'run')
    return Math.round(Math.abs(Math.sin(m.f * Math.PI * 2)) * -1.5);
  return m.st === 'crouch' || m.st === 'land' || m.st === 'sleep' ? 2 : 0;
};

const drawRobot = (c: Ctx, m: Buddy, now: number) => {
  const bx = 14;
  const by = 9 + robotBob(m);
  if (m.st === 'air') robotFlame(c, bx, by, now);
  robotLegs(c, m, bx, by);
  robotBody(c, m, bx, by, now);
  robotFace(c, m, bx, by, now);
};

/** The buddy's state machine: chase, hop up to the cursor, sit, nibble, sleep. */
export function createBuddy(): Buddy {
  const m: Buddy = {
    kind: 'squirrel',
    x: 60,
    y: 300,
    tx: 60,
    ty: 300,
    face: 1,
    st: 'sit',
    f: 0,
    t: 0,
    still: 0,
    nib: 0,
    tail: Array(9).fill(Math.PI * 1.25),
    jump: null,
    look: 0,
    say: () => undefined,
    step: (k, reduced) => {
      const dx = m.tx - m.x;
      const dy = m.ty - m.y;
      const dist = Math.hypot(dx, dy);
      if (m.jump) {
        const J = m.jump;
        J.t += k;
        if (J.t < 7) m.st = 'crouch';
        else if (J.t < 7 + J.dur) {
          m.st = 'air';
          const p = (J.t - 7) / J.dur;
          m.x = lerp(J.x0, J.x1, p);
          m.y = lerp(J.y0, J.y1, p) - Math.sin(Math.PI * p) * J.hgt;
        } else if (J.t < 14 + J.dur) m.st = 'land';
        else {
          m.jump = null;
          m.st = 'sit';
        }
        return;
      }
      if (dist > 34 && !reduced) {
        if (m.st === 'sleep') {
          m.st = 'wake';
          m.t = 0;
          m.say('!');
        }
        if (m.st === 'wake') {
          m.t += k;
          if (m.t < 22) return;
        }
        if (dy < -80 && dist < 420 && Math.abs(dx) < 260) {
          m.hop(m.tx, m.ty);
          return;
        }
        const sp = Math.min(6.5, dist / 9) * k;
        m.x += (dx / dist) * sp;
        m.y += (dy / dist) * sp;
        m.face = dx < 0 ? -1 : 1;
        m.st = 'run';
        m.f += 0.055 * k * Math.min(2.2, sp / 2.2 + 0.6);
        m.still = 0;
      } else {
        if (m.st === 'run' || m.st === 'wake') {
          m.st = 'sit';
          m.still = 0;
        }
        m.still += k;
        if (m.nib > 0) m.nib -= k;
        else if (m.st === 'sit' && Math.random() < 0.002 * k) m.nib = 150;
        if (m.still > 540 && m.st === 'sit') m.st = 'sleep';
      }
      m.look = Math.round(clamp(dx / 60, -1, 1));
    },
    hop: (x1, y1, small) => {
      if (m.jump) return;
      const d = Math.hypot(x1 - m.x, y1 - m.y);
      m.face = x1 < m.x ? -1 : 1;
      m.jump = {
        t: 0,
        x0: m.x,
        y0: m.y,
        x1,
        y1,
        dur: small ? 18 : clamp(d / 9, 18, 34),
        hgt: small ? 26 : 30 + d * 0.18,
      };
      m.still = 0;
    },
    draw: (c, now, k) => {
      c.clearRect(0, 0, MW, MH);
      resetFill(c);
      if (m.kind === 'robot') drawRobot(c, m, now);
      else drawSquirrel(c, m, now, k);
      outlinePass(c, MW, MH, m.kind === 'robot' ? '#141820' : '#2A1E16');
    },
  };
  return m;
}
