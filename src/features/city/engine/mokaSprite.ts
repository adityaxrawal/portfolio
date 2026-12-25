import { R, clamp, ctx2d, mkCanvas, outlinePass, type Ctx } from './pixel';

export const KW = 48;
export const KH = 58;
const CX = 22;
const INK = '#0E0A14';
const AL = ['#454F5C', '#6B7684', '#9AA6B2', '#C9D1DA', '#F2F5F8'];
const BAKE = '#1B1B22';
const BAKE_HI = '#3C3C4C';

/** Shade one row of an octagonal chamber: dark edges, a bright facet left of centre. */
const facetRow = (c: Ctx, y: number, w: number) => {
  const x0 = CX - Math.floor(w / 2);
  for (let i = 0; i < w; i++) {
    const t = i / (w - 1);
    const shade =
      t < 0.1
        ? 0
        : t < 0.28
          ? 1
          : t < 0.42
            ? 3
            : t < 0.55
              ? 4
              : t < 0.72
                ? 2
                : t < 0.9
                  ? 1
                  : 0;
    R(c, x0 + i, y, 1, 1, AL[shade]);
  }
  return x0;
};

let cached: HTMLCanvasElement | null = null;

export function mokaSprite(): HTMLCanvasElement {
  if (cached) return cached;
  const cv = mkCanvas(KW, KH);
  const c = ctx2d(cv, { willReadFrequently: true });

  // handle: a black L on the right, drawn first so the pot overlaps its root
  R(c, CX + 9, 15, 9, 3, BAKE);
  R(c, CX + 15, 15, 3, 14, BAKE);
  R(c, CX + 9, 26, 9, 3, BAKE);
  R(c, CX + 15, 16, 1, 12, BAKE_HI);
  R(c, CX + 10, 15, 5, 1, BAKE_HI);

  // lid and knob
  R(c, CX - 2, 6, 4, 3, BAKE);
  R(c, CX - 1, 6, 1, 1, BAKE_HI);
  R(c, CX - 3, 9, 6, 1, AL[1]);
  facetRow(c, 10, 18);
  facetRow(c, 11, 20);

  // upper chamber: flares out toward the top, with a spout on the left
  for (let y = 12; y < 28; y++)
    facetRow(c, y, Math.round(22 - ((y - 12) / 15) * 6));
  // spout: a beak that juts out of the rim
  R(c, CX - 15, 12, 5, 2, AL[2]);
  R(c, CX - 13, 14, 3, 1, AL[1]);
  R(c, CX - 15, 12, 5, 1, AL[4]);
  R(c, CX - 11, 15, 1, 1, AL[1]);

  // the screw waist: a darker band with ridges
  R(c, CX - 8, 28, 16, 3, AL[1]);
  for (let x = CX - 7; x < CX + 8; x += 2) R(c, x, 29, 1, 1, AL[0]);
  R(c, CX - 8, 28, 16, 1, AL[3]);

  // lower chamber: flares out toward the bottom
  for (let y = 31; y < 49; y++)
    facetRow(c, y, Math.round(16 + ((y - 31) / 17) * 7));
  // safety valve
  R(c, CX - 6, 37, 2, 2, AL[4]);
  R(c, CX - 6, 38, 1, 1, AL[1]);
  // base
  R(c, CX - 11, 49, 23, 1, AL[0]);

  outlinePass(c, KW, KH, INK);
  cached = cv;
  return cv;
}

export type Puff = {
  x: number;
  y: number;
  life: number;
  kind: 'steam' | 'drop';
};

/** A gas burner under the pot; `heat` from 0 to 1. */
export function drawFlame(c: Ctx, heat: number, now: number) {
  // burner grate
  R(c, CX - 13, 53, 27, 2, '#2A2733');
  R(c, CX - 13, 53, 27, 1, '#4A4658');
  if (heat <= 0.02) return;
  for (let i = -9; i <= 9; i += 3) {
    const h = Math.round(
      clamp(heat * (2 + (Math.sin(now / 70 + i) + 1) * 1.2), 0, 4),
    );
    if (!h) continue;
    R(c, CX + i, 53 - h, 1, h, '#3D7BFF');
    R(c, CX + i, 53 - 1, 1, 1, '#9CC6FF');
    if (h > 2) R(c, CX + i, 53 - h, 1, 1, '#C9E0FF');
  }
}

/** Steam from the spout and coffee spitting at its tip while it brews. */
export function stepPuffs(
  c: Ctx,
  puffs: Puff[],
  k: number,
  now: number,
): Puff[] {
  const out: Puff[] = [];
  for (const p of puffs) {
    p.life -= k;
    if (p.life <= 0) continue;
    if (p.kind === 'steam') {
      p.y -= 0.32 * k;
      p.x += Math.sin(now / 300 + p.life / 6) * 0.25 * k - 0.05 * k;
      const a = clamp(p.life / 60, 0, 0.8);
      R(c, p.x, p.y, 1, 1, `rgba(240,244,250,${a.toFixed(2)})`);
      if (p.life > 30)
        R(c, p.x + 1, p.y, 1, 1, `rgba(240,244,250,${(a * 0.5).toFixed(2)})`);
    } else {
      p.y += 0.12 * k;
      R(c, p.x, p.y, 1, 1, p.life > 10 ? '#6B3E22' : '#9A6440');
    }
    out.push(p);
  }
  return out;
}

export const steam = (): Puff => ({
  x: CX - 14 + Math.random() * 4,
  y: 10,
  life: 50 + Math.random() * 20,
  kind: 'steam',
});
export const spit = (): Puff => ({
  x: CX - 15 + Math.random() * 3,
  y: 11,
  life: 14,
  kind: 'drop',
});
