import {
  R,
  clamp,
  ctx2d,
  mkCanvas,
  outlinePass,
  seed,
  type Ctx,
} from './pixel';
import { THEME } from './theme';

export const PW = 44;
export const PH = 54;
const CX = 22;
const SOIL = 37;
const INK = '#120C1A';

const POT = {
  hi: '#E9A274',
  base: '#C2643A',
  mid: '#A65230',
  dark: '#7E3A20',
  rim: '#D27548',
  rimTop: '#F0B489',
  under: '#5E2914',
  soil: '#3A251B',
  soilHi: '#5A3B2A',
};
const BARK = { hi: '#8A5C40', base: '#634030', dark: '#3F281C' };
const LEAF = ['#2A6236', '#3E8A47', '#5FB15E', '#9AD884'];
const [B_LIGHT, B_MID, B_DEEP, B_DARK] = THEME.bloom;

type Clump = { x: number; y: number; r: number };
type Shape = {
  /** Trunk path from the soil up, as [x, y] points. */
  trunk: [number, number][];
  branches: [number, number][][];
  clumps: Clump[];
  buds: number;
  bloom: number;
};

const SHAPES: Shape[] = [
  // 1: a sprout with two leaves
  {
    trunk: [
      [22, 37],
      [22, 31],
    ],
    branches: [],
    clumps: [],
    buds: 0,
    bloom: 0,
  },
  // 2: a sapling with one small crown
  {
    trunk: [
      [22, 37],
      [21, 32],
      [22, 27],
    ],
    branches: [],
    clumps: [{ x: 22, y: 24, r: 5 }],
    buds: 0,
    bloom: 0,
  },
  // 3: branching, three crowns
  {
    trunk: [
      [22, 37],
      [20, 31],
      [22, 25],
      [23, 21],
    ],
    branches: [
      [
        [21, 29],
        [16, 25],
      ],
      [
        [22, 26],
        [28, 23],
      ],
    ],
    clumps: [
      { x: 15, y: 22, r: 5 },
      { x: 29, y: 20, r: 5 },
      { x: 23, y: 16, r: 6 },
    ],
    buds: 0,
    bloom: 0,
  },
  // 4: full crown with buds
  {
    trunk: [
      [22, 37],
      [20, 31],
      [22, 25],
      [23, 19],
    ],
    branches: [
      [
        [21, 30],
        [14, 25],
      ],
      [
        [22, 26],
        [30, 22],
      ],
      [
        [23, 21],
        [19, 15],
      ],
    ],
    clumps: [
      { x: 12, y: 22, r: 6 },
      { x: 31, y: 19, r: 6 },
      { x: 18, y: 13, r: 6 },
      { x: 26, y: 12, r: 6 },
    ],
    buds: 14,
    bloom: 0,
  },
  // 5: full bloom
  {
    trunk: [
      [22, 37],
      [20, 31],
      [22, 25],
      [23, 19],
    ],
    branches: [
      [
        [21, 30],
        [13, 25],
      ],
      [
        [22, 26],
        [31, 22],
      ],
      [
        [23, 21],
        [19, 14],
      ],
    ],
    clumps: [
      { x: 11, y: 22, r: 7 },
      { x: 32, y: 19, r: 7 },
      { x: 17, y: 12, r: 7 },
      { x: 27, y: 11, r: 7 },
      { x: 22, y: 18, r: 6 },
    ],
    buds: 0,
    bloom: 1,
  },
];

const thickLine = (c: Ctx, pts: [number, number][], w0: number, w1: number) => {
  let total = 0;
  for (let i = 1; i < pts.length; i++)
    total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  let run = 0;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const len = Math.hypot(x1 - x0, y1 - y0);
    const n = Math.max(1, Math.ceil(len * 2));
    for (let s = 0; s <= n; s++) {
      const t = s / n;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      const w = Math.max(
        1,
        Math.round(w0 + (w1 - w0) * ((run + len * t) / total)),
      );
      const lx = Math.round(x - w / 2);
      R(c, lx, Math.round(y), w, 1, BARK.base);
      R(c, lx, Math.round(y), 1, 1, BARK.hi);
      if (w > 2) R(c, lx + w - 1, Math.round(y), 1, 1, BARK.dark);
    }
    run += len;
  }
};

const drawShadow = (c: Ctx) => {
  R(c, 11, PH - 1, 22, 1, 'rgba(0,0,0,0.35)');
  R(c, 14, PH - 1, 16, 1, 'rgba(0,0,0,0.25)');
};

const drawPot = (c: Ctx) => {
  // body: a gentle taper from 22 wide to 16 wide
  for (let y = 40; y < PH - 3; y++) {
    const t = (y - 40) / (PH - 44);
    const w = Math.round(22 - t * 6);
    const x = CX - (w >> 1);
    R(c, x, y, w, 1, POT.base);
    R(c, x, y, 2, 1, POT.mid);
    R(c, x + 3, y, 2, 1, POT.hi);
    R(c, x + w - 4, y, 2, 1, POT.mid);
    R(c, x + w - 2, y, 2, 1, POT.dark);
  }
  // foot
  R(c, CX - 7, PH - 3, 14, 1, POT.dark);
  R(c, CX - 6, PH - 2, 12, 1, POT.under);
  // painted glaze band with white dots, like a hand-painted planter
  const band = 44;
  for (let y = band; y < band + 4; y++) {
    const t = (y - 40) / (PH - 44);
    const w = Math.round(22 - t * 6);
    const x = CX - (w >> 1);
    R(c, x + 1, y, w - 2, 1, y === band ? THEME.acc2 : THEME.acc);
  }
  for (let x = CX - 8; x <= CX + 7; x += 3) R(c, x, band + 2, 1, 1, '#F4F7FF');
  // rim with a lit top edge and a shadow line under it
  R(c, CX - 13, SOIL + 1, 26, 3, POT.rim);
  R(c, CX - 13, SOIL + 1, 26, 1, POT.rimTop);
  R(c, CX - 13, SOIL + 1, 1, 3, POT.mid);
  R(c, CX + 12, SOIL + 1, 1, 3, POT.dark);
  R(c, CX - 11, SOIL + 4, 22, 1, POT.under);
  // soil peeking over the rim
  R(c, CX - 11, SOIL, 22, 1, POT.soil);
  for (let x = CX - 10; x < CX + 10; x += 3) R(c, x, SOIL, 1, 1, POT.soilHi);
};

/** Shade a round crown: light from the top left, darker underneath. */
const drawClump = (c: Ctx, cl: Clump, r: () => number, bloom: number) => {
  for (let dy = -cl.r; dy <= cl.r; dy++)
    for (let dx = -cl.r; dx <= cl.r; dx++) {
      const d = Math.hypot(dx, dy * 1.15) / cl.r;
      if (d > 1 || (d > 0.82 && r() < 0.45)) continue; // ragged edge
      const light = clamp(
        0.55 - (dx + dy * 1.3) / (cl.r * 2.4) + (r() - 0.5) * 0.35,
        0,
        1,
      );
      const pinkHere = bloom && r() < 0.88;
      const col = pinkHere
        ? light > 0.78
          ? B_LIGHT
          : light > 0.48
            ? B_MID
            : light > 0.22
              ? B_DEEP
              : B_DARK
        : LEAF[clamp(Math.floor(light * 4), 0, 3)];
      R(c, cl.x + dx, cl.y + dy, 1, 1, col);
    }
};

const drawSprout = (c: Ctx) => {
  R(c, 22, 31, 1, 6, LEAF[1]);
  // left leaf
  R(c, 18, 30, 4, 2, LEAF[2]);
  R(c, 17, 29, 2, 1, LEAF[3]);
  R(c, 19, 32, 3, 1, LEAF[0]);
  // right leaf
  R(c, 23, 28, 4, 2, LEAF[2]);
  R(c, 26, 27, 2, 1, LEAF[3]);
  R(c, 23, 30, 3, 1, LEAF[0]);
};

const cache = new Map<number, HTMLCanvasElement>();

/** The plant at a stage from 1 to 5, outlined, cached. */
export function plantSprite(stage: number): HTMLCanvasElement {
  const hit = cache.get(stage);
  if (hit) return hit;
  const cv = mkCanvas(PW, PH);
  const c = ctx2d(cv, { willReadFrequently: true });
  const sh = SHAPES[clamp(stage, 1, 5) - 1];
  const r = seed(11 + stage);
  drawPot(c);
  if (stage === 1) drawSprout(c);
  else {
    for (const b of sh.branches) thickLine(c, b, 2, 1);
    thickLine(c, sh.trunk, stage > 2 ? 4 : 2, stage > 2 ? 2 : 1);
    for (const cl of sh.clumps) drawClump(c, cl, r, sh.bloom);
    // buds: pairs of pink pixels sitting on the leaves
    for (let i = 0; i < sh.buds; i++) {
      const cl = sh.clumps[i % sh.clumps.length];
      const a = r() * Math.PI * 2;
      const d = r() * (cl.r - 1);
      const x = Math.round(cl.x + Math.cos(a) * d);
      const y = Math.round(cl.y + Math.sin(a) * d);
      R(c, x, y, 1, 1, B_MID);
      R(c, x, y - 1, 1, 1, B_LIGHT);
    }
    // open flowers: a five-pixel cross with a warm centre
    if (sh.bloom)
      for (let i = 0; i < 16; i++) {
        const cl = sh.clumps[i % sh.clumps.length];
        const a = r() * Math.PI * 2;
        const d = r() * (cl.r - 2);
        const x = Math.round(cl.x + Math.cos(a) * d);
        const y = Math.round(cl.y + Math.sin(a) * d);
        R(c, x - 1, y, 3, 1, B_LIGHT);
        R(c, x, y - 1, 1, 3, B_LIGHT);
        R(c, x, y, 1, 1, '#FFE08A');
      }
  }
  outlinePass(c, PW, PH, INK);
  drawShadow(c);
  cache.set(stage, cv);
  return cv;
}

export type Drop = {
  x: number;
  y: number;
  v: number;
  kind: 'water' | 'petal';
  c: string;
  life: number;
};

/** Start a little splash of water over the crown. */
export const waterDrops = (): Drop[] =>
  Array.from({ length: 14 }, (_, i) => ({
    x: CX - 9 + ((i * 7) % 19),
    y: -2 - i * 2,
    v: 0.6 + (i % 3) * 0.15,
    kind: 'water' as const,
    c: i % 3 ? '#8DBBF2' : '#DCEBFF',
    life: 120,
  }));

/** A petal that drifts down from the bloom. */
export const petal = (): Drop => ({
  x: 10 + Math.random() * 24,
  y: 10 + Math.random() * 14,
  v: 0.08 + Math.random() * 0.06,
  kind: 'petal',
  c: Math.random() < 0.5 ? B_MID : B_LIGHT,
  life: 260,
});

/** Move and draw drops; returns the ones still alive. */
export function stepDrops(
  c: Ctx,
  drops: Drop[],
  k: number,
  now: number,
): Drop[] {
  const out: Drop[] = [];
  for (const d of drops) {
    d.life -= k;
    if (d.kind === 'water') {
      d.v += 0.04 * k;
      d.y += d.v * k;
      if (d.y > SOIL) continue;
      if (d.y >= 0) {
        R(c, d.x, d.y, 1, 2, d.c);
      }
    } else {
      d.y += d.v * k;
      d.x += Math.sin(now / 400 + d.life / 20) * 0.12 * k;
      if (d.y > PH - 3 || d.life <= 0) continue;
      R(c, d.x, d.y, 1, 1, d.c);
    }
    out.push(d);
  }
  return out;
}
