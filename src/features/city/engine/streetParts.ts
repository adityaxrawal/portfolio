/**
 * Pieces of street scenery shared by every scene: the starry sky, the
 * footpath and road, street lamps and the metro viaduct. Each scene places
 * them; the drawing lives here once.
 */
import { R, cone, mix, type Ctx } from './pixel';

const shade = (col: string, k: number) => mix(col, '#000000', k);

export type Star = { x: number; y: number; b: number; p: number };

/** `count` stars scattered over the sky above `maxY`. */
export const makeStars = (
  r: () => number,
  width: number,
  maxY: number,
  count: number,
): Star[] =>
  Array.from({ length: Math.round(count) }, () => ({
    x: r() * width,
    y: r() * maxY,
    b: r(),
    p: r() * 6,
  }));

/** Twinkling stars that fade in with `dark`; a few bright ones sparkle. */
export const drawStars = (
  c: Ctx,
  stars: Star[],
  now: number,
  dark: number,
  moving = true,
) => {
  if (dark < 0.05) return;
  for (const s of stars) {
    if (s.b * dark < 0.2) continue;
    const tw = moving ? Math.sin(now / 700 + s.p * 9) : 1;
    R(c, s.x, s.y, 1, 1, tw > 0.3 ? '#FFFFFF' : '#B9AED6');
    if (s.b > 0.93 && tw > 0.8) {
      R(c, s.x - 1, s.y, 3, 1, '#E9E2FF');
      R(c, s.x, s.y - 1, 1, 3, '#E9E2FF');
    }
  }
};

/**
 * A tiled footpath on `top`, then the road down to `bottom` with its lane
 * dashes. `shift` scrolls the tiles and dashes with a moving camera.
 */
export const drawRoad = (
  c: Ctx,
  width: number,
  top: number,
  bottom: number,
  dark: number,
  shift = 0,
) => {
  R(c, 0, top, width, 4, mix('#B5ACB8', '#3A3444', dark * 0.8));
  for (let x = -(shift % 8); x < width; x += 8)
    R(c, x, top, 1, 4, mix('#9A90A0', '#2E2838', dark * 0.8));
  R(
    c,
    0,
    top + 4,
    width,
    bottom - top - 4,
    mix('#3A3644', '#1E1B26', dark * 0.6),
  );
  R(c, 0, top + 4, width, 1, '#52495E');
  const dashY = Math.round(top + 4 + (bottom - top - 4) / 2);
  for (let x = -(shift % 14); x < width; x += 14)
    R(c, x, dashY, 7, 1, mix('#D8D0C0', '#7C7468', dark * 0.5));
};

/**
 * A street lamp standing on `base`. It lights up after dusk; `flicker`
 * dims the glow for a moment.
 */
export const drawLamp = (
  c: Ctx,
  x: number,
  base: number,
  dark: number,
  height = 24,
  flicker = 1,
) => {
  const on = dark > 0.45;
  if (on) {
    cone(
      c,
      x + 5,
      base - height + 1,
      height + 2,
      0.45,
      '#FFE6A0',
      0.3 * dark * flicker,
    );
    // a pool of light on the footpath
    R(c, x - 4, base, 18, 1, `rgba(255,230,160,${(0.3 * flicker).toFixed(2)})`);
  }
  R(c, x, base - height, 1, height, '#3C3846');
  R(c, x - 1, base - 1, 3, 1, '#3C3846');
  R(c, x, base - height, 6, 1, '#3C3846');
  R(c, x + 4, base - height + 1, 3, 1, on ? '#FFF0B0' : '#8E8A98');
};

/** The metro's elevated track on `deck`, with pillars down to `base`. */
export const drawViaduct = (
  c: Ctx,
  width: number,
  deck: number,
  base: number,
  dark: number,
  gap = 84,
) => {
  const con = mix('#C9C3CE', '#4A4458', dark * 0.8);
  const dk = shade(con, 0.25);
  for (let px = 40; px < width; px += gap) {
    R(c, px - 3, deck + 5, 7, base - deck - 5, con);
    R(c, px + 2, deck + 5, 2, base - deck - 5, dk);
    R(c, px - 7, deck + 4, 15, 3, con);
  }
  R(c, 0, deck, width, 5, con);
  R(c, 0, deck + 4, width, 1, dk);
  R(c, 0, deck - 2, width, 1, mix(con, '#FFFFFF', 0.2));
  for (let k = 0; k < width; k += 3) R(c, k, deck - 1, 1, 1, dk);
  return { con, dk };
};
