import { drawFar, makeFar, type Far } from './cityLandmarks';
import { TRAIN_LEN, drawMetro } from './metro';
import {
  R,
  clamp,
  cloudColours,
  drawCloud,
  drawMoon,
  makeCloud,
  mix,
  seed,
  skyAt,
  skyLayer,
  type Cloud,
  text5,
  textW5,
  type Ctx,
  resetFill,
} from './pixel';
import { drawStars, drawViaduct, makeStars, type Star } from './streetParts';
import { THEME as T } from './theme';

const LEDMSG = 'DHANYAVAADAGALU * NAMMA BENGALURU * ';

export function createFooter() {
  let W = 0;
  let H = 0;
  let tx = -200;
  let last = 0;
  let flies: { x: number; y: number; t: number; ph: number }[] = [];
  let stars: Star[] = [];
  let skyline: Far[] = [];
  let clouds: { c: Cloud; x: number; y: number; v: number }[] = [];

  /** The header's late-night sky: same colours, star density, drifting
   * dark clouds and moon, so the page ends under the sky it began with. */
  const NIGHT = 23.5;
  const nightSky = (c: Ctx, now: number, k: number, reduced: boolean) => {
    const [top, bottom] = skyAt(NIGHT);
    c.drawImage(skyLayer(W, H, top, bottom), 0, 0);
    drawStars(c, stars, now, 1, !reduced);
    const cols = cloudColours(1);
    for (const cl of clouds) {
      if (!reduced) cl.x += cl.v * k;
      if (cl.x > W + 10) cl.x = -cl.c.W;
      drawCloud(c, cl.c, cl.x, cl.y, cols);
    }
    drawMoon(c, W * 0.66, 22 + Math.max(0, H - 110) * 0.35, 8, 0.55, 1);
  };

  const draw = (c: Ctx, now: number, reduced: boolean) => {
    if (W < 40 || H < 40) return; // not sized yet
    const k = last ? clamp((now - last) / 16.67, 0.2, 3) : 1;
    last = now;
    const gy = H - 8;
    const deck = H - 50;
    nightSky(c, now, k, reduced);
    // Late at night: more windows lit, and taller, so the skyline glows.
    drawFar(c, skyline, gy, now, 1, T.deep, W, 0, { lit: 0.36, h: 2 });
    drawViaduct(c, W, deck, gy, 1, 70);
    if (!reduced) {
      tx += 1.1 * k;
      if (tx > W + 40) tx = -TRAIN_LEN - 20;
    }
    drawMetro(c, tx, deck, 1);
    R(c, 0, gy, W, H - gy, mix(T.deep, '#000000', 0.45));
    for (let gx = 0; gx < W; gx += 6)
      R(c, gx, gy, 3, 1, mix(T.deep, '#FFFFFF', 0.08));
    const bx = 10;
    const bw = Math.min(150, (W * 0.42) | 0);
    const by = H - 38;
    R(c, bx + 8, by + 28, 2, gy - by - 28, '#3A3644');
    R(c, bx + bw - 10, by + 28, 2, gy - by - 28, '#3A3644');
    R(c, bx, by, bw, 28, '#F4F1F6');
    R(c, bx + 1, by + 1, bw - 2, 26, T.acc);
    R(c, bx + 1, by + 13, bw - 2, 1, mix(T.acc, '#FFFFFF', 0.4));
    text5(c, 'PURPLE LINE', bx + 5, by + 4, mix(T.acc2, '#FFFFFF', 0.5));
    text5(c, 'MG ROAD', bx + 5, by + 16, '#FFFFFF');
    const ax = bx + bw - 14;
    R(c, ax, by + 19, 7, 1, '#FFFFFF');
    R(c, ax + 4, by + 17, 1, 5, '#FFFFFF');
    R(c, ax + 5, by + 18, 1, 3, '#FFFFFF');
    R(c, ax + 6, by + 19, 1, 1, '#FFFFFF');
    const lw = Math.min(W - bw - 40, 220);
    const lx = W - lw - 12;
    const ly = H - 24;
    if (lw > 60) {
      R(c, lx + 10, ly + 11, 2, gy - ly - 11, '#3A3644');
      R(c, lx + lw - 12, ly + 11, 2, gy - ly - 11, '#3A3644');
      R(c, lx, ly, lw, 11, '#0B0710');
      R(c, lx, ly - 1, lw, 1, '#3A3248');
      c.save();
      c.beginPath();
      c.rect(lx + 2, ly + 2, lw - 4, 7);
      c.clip();
      const off = ((now / 45) | 0) % (textW5(LEDMSG) + 1);
      text5(c, LEDMSG + LEDMSG, lx + 2 - off, ly + 2, '#FFC53D');
      c.restore();
      resetFill(c);
    }
    if (flies.length < 14 && Math.random() < 0.05)
      flies.push({
        x: Math.random() * W,
        y: gy - 4 - Math.random() * 20,
        t: 0,
        ph: Math.random() * 6,
      });
    flies = flies.filter((f) => (f.t += k) < 300);
    for (const f of flies) {
      f.x += Math.sin(f.t / 30 + f.ph) * 0.3;
      f.y += Math.cos(f.t / 40 + f.ph) * 0.15;
      if (Math.sin(f.t / 12 + f.ph) > -0.2) R(c, f.x, f.y, 1, 1, '#E7FF9A');
    }
  };

  return {
    build: (w: number, h: number) => {
      W = w;
      H = h;
      // The same stars and skyline as every other scene, late at night.
      stars = makeStars(seed(3), w, Math.min(h * 0.55, h - 50), (w * h) / 900);
      const cr = seed(9);
      clouds = Array.from({ length: Math.max(3, (w / 200) | 0) }, () => ({
        c: makeCloud(cr, 20),
        x: cr() * w,
        y: 2 + cr() * 14,
        v: 0.03 + cr() * 0.03,
      }));
      skyline = makeFar(seed(8), w, Math.max(14, h - 60));
    },
    draw,
  };
}
