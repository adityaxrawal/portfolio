import { FINE, SEAT, createWalker, type Outing } from './character';
import { drawFar, makeFar } from './cityLandmarks';
import { drawTree, makeTree, type Tree } from './cityTrees';
import { drawOffice, type Office } from './offices';
import {
  R,
  clamp,
  cloudColours,
  ctx2d,
  darkAt,
  disc,
  drawCloud,
  drawMoon,
  drawSun,
  lerp,
  makeCloud,
  mix,
  mkCanvas,
  seed,
  skyAt,
  skyLayer,
  text5,
  textW5,
  type Cloud,
  type Ctx,
  resetFill,
} from './pixel';
import { drawLamp, drawRoad, drawStars, makeStars } from './streetParts';
import { THEME as T } from './theme';

export type { Office } from './offices';

/** His own canvas, in the street's pixels: room for him, his backpack and a raised cup. */
const ME_W = 48;
const ME_H = 56;
/** His seat on the bench, in the street's pixels above the ground. */
const SEAT_UP = SEAT / FINE;

/** The commute scene; `offices` come from the work history data. */
export function createCommute(offices: Office[]) {
  let W = 0;
  let H = 0;
  let last = 0;
  let wave = 0;
  const me = createWalker();
  let meCv: HTMLCanvasElement | null = null;
  let prevP = 0;
  let walkPh = 0;
  // Smoothed scroll speed and how far into a stride he is (0 standing, 1 walking).
  let spd = 0;
  let gait = 0;
  let face: 1 | -1 = 1;
  const cr = seed(21);
  const clouds: { c: Cloud; x: number; y: number; v: number; par: number }[] =
    [];
  for (let i = 0; i < 7; i++)
    clouds.push({
      c: makeCloud(cr, 22 + cr() * 18),
      x: cr() * 900,
      y: 10 + cr() * 60,
      v: 0.04 + cr() * 0.05,
      par: 0.08 + cr() * 0.1,
    });
  // The same distant skyline and blossom trees as the city header.
  const skyline = makeFar(seed(77), 3200, 60);
  let stars = makeStars(seed(5), 1, 1, 0);
  const treeAt = new Map<number, Tree>();
  const tree = (slot: number) => {
    let t = treeAt.get(slot);
    if (!t) {
      t = makeTree(seed(31 + slot * 17), 0);
      treeAt.set(slot, t);
    }
    return t;
  };

  const layout = () => {
    const ox = offices.map((_, i) => W * 0.78 + i * W * 1.12);
    const worldW = W * (0.78 + (offices.length - 1) * 1.12 + 1.61);
    return { ox, worldW, bench: worldW - W * 0.46 };
  };
  /** Two clean layers of rolling hills with a tree line on the near one. */
  const hills = (
    c: Ctx,
    camX: number,
    gy: number,
    dark: number,
    skyB: string,
  ) => {
    const far = mix(
      mix(skyB, '#5A5A86', 0.35),
      mix(T.deep, '#4A3E6A', 0.3),
      dark,
    );
    const near = mix(
      mix(skyB, '#3F5A4E', 0.55),
      mix(T.deep, '#05040A', 0.25),
      dark,
    );
    const nearH = (wx: number) =>
      Math.round(16 + Math.sin(wx / 71 + 2) * 6 + Math.sin(wx / 31) * 2.2);
    for (let x = 0; x < W; x++) {
      const wx = x + camX * 0.22;
      const hh = Math.round(
        30 + Math.sin(wx / 113) * 11 + Math.sin(wx / 47 + 1.3) * 4,
      );
      R(c, x, gy - hh, 1, hh, far);
    }
    for (let x = 0; x < W; x++) {
      const hh = nearH(x + camX * 0.45);
      R(c, x, gy - hh, 1, hh, near);
    }
    for (let tx = -((camX * 0.45) % 23); tx < W + 23; tx += 23) {
      const hh = nearH(tx + camX * 0.45);
      disc(c, tx, gy - hh, 3.2, 3, near);
      disc(c, tx + 5, gy - hh + 1, 2.6, 2.4, near);
    }
  };
  /** The sun by day and the moon by night, on arcs across the sky. */
  const sunAndMoon = (
    c: Ctx,
    now: number,
    hr: number,
    gy: number,
    dark: number,
  ) => {
    const compact = W < 240;
    if (hr < 18.9) {
      const t = (hr - 5.6) / 13.3;
      const y = gy - 22 - Math.sin(Math.PI * t) * (gy - 60);
      // Keep the sun left of the ending signpost on narrow phone viewports.
      const span = compact ? 0.58 : 0.8;
      drawSun(c, W * (0.1 + span * t), y, 8, now, 1 - dark * 0.5);
    }
    if (hr > 18.2) {
      const t = (hr - 18.2) / 12;
      const y = gy - 40 - Math.sin(Math.PI * t) * (gy - 70);
      drawMoon(c, W * (0.12 + 0.8 * t), y, 7, 0.55, dark);
    }
  };

  /** Clouds drift on their own and slide past slower than the street. */
  const driftClouds = (
    c: Ctx,
    k: number,
    camX: number,
    gy: number,
    dark: number,
    reduced: boolean,
  ) => {
    const cc = cloudColours(dark);
    for (const cl of clouds) {
      if (!reduced) cl.x += cl.v * k;
      const span = W + 120;
      const xx = ((((cl.x - camX * cl.par) % span) + span) % span) - 60;
      drawCloud(c, cl.c, xx, (cl.y * gy) / 200, cc);
    }
  };

  /** A tree every 150 px, skipping the stretches in front of the offices. */
  const streetTrees = (
    c: Ctx,
    now: number,
    camX: number,
    gy: number,
    dark: number,
    ox: number[],
  ) => {
    for (let tx = 40 - (camX % 150); tx < W + 40; tx += 150) {
      const wxx = Math.round(tx + camX);
      if (ox.some((o) => wxx > o - 40 && wxx < o + 140)) continue;
      const t = tree(Math.round(wxx / 150));
      t.x = Math.round(tx);
      // Trees here stand still; only the header city has wind.
      drawTree(c, gy, t, now, dark, 0, true);
    }
  };

  /**
   * The bus shelter at the end of the walk: proportioned realistically to
   * Aditya's height (`~48px`) with generous headroom, a 3-bay glass back with
   * mullions and a lit route poster, a wider wooden bench, a taller avenue
   * street lamp, and the "Where next?" sign standing beside it.
   */
  const busStop = (c: Ctx, bxs: number, gy: number, dark: number) => {
    const edge = mix('#2A2532', '#0B0910', dark);
    const metal = mix('#5E5A6C', '#26232F', dark);
    const metalHi = mix(metal, '#FFFFFF', 0.24);
    const wood = mix('#A06A3C', '#4A3426', dark * 0.7);
    const L = bxs - 44;
    const W_SH = 94;
    const roofY = gy - 64;

    // Avenue street lamp towering cleanly above the shelter roof
    drawLamp(c, bxs - 64, gy, dark, 76);

    // Raised concrete platform spanning wider than the shelter posts
    R(c, L - 6, gy - 2, W_SH + 14, 2, mix('#A39DAF', '#2E2A38', dark));
    R(c, L - 6, gy - 2, W_SH + 14, 1, mix('#C6C0D0', '#3E3948', dark));

    // Tall 3-bay glass back panel with steel frame & diagonal glints
    const glassTop = gy - 59;
    const glassH = 44;
    R(
      c,
      L + 2,
      glassTop,
      W_SH - 2,
      glassH,
      `rgba(165,205,240,${(0.22 - dark * 0.1).toFixed(2)})`,
    );
    R(c, L + 2, glassTop, W_SH - 2, 1, metal);
    R(c, L + 2, glassTop + glassH - 1, W_SH - 2, 1, metal);
    // Two slender vertical mullions dividing the shelter into 3 clean bays
    for (const mx of [L + 32, L + 62]) {
      R(c, mx, glassTop, 1, glassH, metal);
    }
    // Faint diagonal reflections in the glass panes
    const glint = `rgba(220,238,255,${(0.1 - dark * 0.05).toFixed(2)})`;
    for (const gx of [L + 8, L + 38]) {
      for (let k = 0; k < 10; k++) {
        R(c, gx + k, glassTop + 18 - k, 1, 1, glint);
      }
    }

    // Lit route/ad poster box inside the right glass bay (clear of his laptop)
    const px = bxs + 24;
    const py = gy - 51;
    R(c, px, py, 16, 26, edge);
    R(c, px + 1, py + 1, 14, 24, dark > 0.45 ? '#F7E7C4' : '#EEF2F8');
    R(c, px + 2, py + 3, 12, 7, T.acc);
    R(c, px + 3, py + 4, 10, 1, mix(T.acc, '#FFFFFF', 0.45));
    R(c, px + 2, py + 12, 12, 1, '#7A788B');
    R(c, px + 2, py + 14, 10, 1, '#9A96A8');
    R(c, px + 2, py + 16, 11, 1, '#9A96A8');
    // Tiny purple/blue metro-feeder route dot lines at bottom of poster
    R(c, px + 2, py + 20, 12, 1, '#7E3C9C');
    R(c, px + 3, py + 20, 2, 1, '#FFFFFF');
    R(c, px + 10, py + 20, 2, 1, '#FFFFFF');

    // Structural shelter posts (left, center-back hint, right) reaching full height
    for (const postX of [L + 1, L + W_SH - 1]) {
      R(c, postX - 1, roofY + 1, 4, gy - 2 - (roofY + 1), edge);
      R(c, postX, roofY + 1, 2, gy - 2 - (roofY + 1), metal);
      R(c, postX, roofY + 1, 1, gy - 2 - (roofY + 1), metalHi);
    }

    // Tall sleek cantilevered roof fascia with generous headroom above Aditya
    R(c, L - 4, roofY - 6, W_SH + 10, 7, edge);
    R(c, L - 3, roofY - 5, W_SH + 8, 5, T.acc);
    R(c, L - 3, roofY - 5, W_SH + 8, 1, mix(T.acc, '#FFFFFF', 0.36));
    R(c, L - 3, roofY - 1, W_SH + 8, 1, mix(T.acc, '#000000', 0.3));
    // Subtle dark soffit underside & soft overhead tube light after dusk
    R(c, L - 1, roofY + 1, W_SH + 4, 1, mix('#3A3F52', '#101420', dark));
    if (dark > 0.45) {
      R(c, bxs - 12, roofY + 1, 24, 1, '#FFF1BE');
      R(
        c,
        bxs - 20,
        roofY + 2,
        40,
        34,
        `rgba(255,238,184,${(0.065 * dark).toFixed(3)})`,
      );
    }

    // Wider wooden bench: backrest, seat and steel legs built to his seat height
    const sy = gy - SEAT_UP;
    const bx = bxs - 33;
    const bw = 53;
    R(c, bx, sy - 9, bw, 4, edge);
    R(c, bx + 1, sy - 8, bw - 2, 2, wood);
    R(c, bx + 1, sy - 8, bw - 2, 1, mix(wood, '#FFFFFF', 0.25));
    R(c, bx + 3, sy - 5, 1, 5, metal);
    R(c, bx + bw - 4, sy - 5, 1, 5, metal);
    R(c, bx, sy, bw, 4, edge);
    R(c, bx + 1, sy + 1, bw - 2, 2, wood);
    R(c, bx + 1, sy + 1, bw - 2, 1, mix(wood, '#FFFFFF', 0.25));
    R(c, bx + 3, sy + 4, 2, gy - 2 - (sy + 4), metal);
    R(c, bx + bw - 5, sy + 4, 2, gy - 2 - (sy + 4), metal);

    // "Where next?" signpost standing cleanly beside the wider shelter
    const signHalf = Math.ceil((textW5('WHERE NEXT?') + 12) / 2);
    const edgePad = W < 240 ? 10 : 4;
    const sgx = Math.min(bxs + 100, W - signHalf - edgePad);
    R(c, sgx - 1, gy - 72, 4, 70, edge);
    R(c, sgx, gy - 71, 2, 69, metal);
    R(c, sgx, gy - 71, 1, 69, metalHi);
    const board = (
      msg: string,
      y: number,
      h: number,
      bg: string,
      ink: string,
      rim?: string,
    ) => {
      const tw = textW5(msg) + 10;
      const x0 = (sgx + 1 - tw / 2) | 0;
      R(c, x0 - 1, y - 1, tw + 2, h + 2, edge);
      R(c, x0, y, tw, h, bg);
      if (rim) {
        R(c, x0 + 1, y + 1, tw - 2, 1, rim);
        R(c, x0 + 1, y + h - 2, tw - 2, 1, rim);
        R(c, x0 + 1, y + 1, 1, h - 2, rim);
        R(c, x0 + tw - 2, y + 1, 1, h - 2, rim);
      }
      text5(c, msg, x0 + 5, y + ((h - 7) >> 1), ink);
    };
    board(
      'WHERE NEXT?',
      gy - 82,
      13,
      T.acc,
      '#FFFFFF',
      mix(T.acc, '#FFFFFF', 0.55),
    );
    board("LET'S SEE", gy - 67, 11, '#0E0A14', '#FFC53D');
  };

  /**
   * Scrolling eases to a stop over many tiny steps, so a raw "did it move"
   * test flips between walking and standing every frame. Smooth the speed,
   * start and stop at different thresholds, and blend the stride in and out.
   */
  const pace = (p: number, k: number, reduced: boolean) => {
    const dp = p - prevP;
    prevP = p;
    spd += (Math.abs(dp) - spd) * Math.min(1, 0.25 * k);
    const moving = spd > (gait > 0.5 ? 0.00004 : 0.00012);
    if (Math.abs(dp) > 0.0003) face = dp > 0 ? 1 : -1;
    gait = clamp(gait + ((moving ? 1 : 0) - gait) * 0.12 * k, 0, 1);
    if (gait < 0.02) gait = moving ? gait : 0;
    if (!reduced && gait > 0) walkPh += 0.045 * k * Math.max(gait, 0.4);
    if (wave > 0) wave -= k;
  };

  const poseFor = (sitting: boolean): Outing['pose'] => {
    if (sitting) return 'sit';
    if (gait > 0) return 'walk';
    return wave > 0 ? 'wave' : 'idle';
  };

  /**
   * Draw him on his own little canvas at his finer pixel size, then place it
   * on the street. His outlines are part of his drawings, so he reads
   * cleanly against buildings and trees.
   */
  const walker = (
    c: Ctx,
    now: number,
    sx: number,
    gy: number,
    sitting: boolean,
    reduced: boolean,
  ) => {
    // he is drawn with pixels FINE times finer than the street, then laid
    // on it at the street's size
    meCv ??= mkCanvas(ME_W * FINE, ME_H * FINE);
    const mc = ctx2d(meCv);
    if (!mc) return;
    mc.clearRect(0, 0, meCv.width, meCv.height);
    resetFill(mc);
    me.draw(mc, (ME_W / 2) * FINE, (ME_H - 4) * FINE, sitting ? 1 : face, {
      pose: poseFor(sitting),
      // eight drawings to a stride of two steps
      phase: walkPh * 0.5,
      now,
      still: reduced,
    });
    c.drawImage(meCv, Math.round(sx) - ME_W / 2, gy - (ME_H - 4), ME_W, ME_H);
  };

  /** Which card to show: the nearest office, none before the first, or the ending. */
  const cardFor = (p: number, wx: number, ox: number[]) => {
    let idx = -1;
    let bd = 1e9;
    offices.forEach((o, i) => {
      const d = Math.abs(wx - (ox[i] + o.w / 2));
      if (d < bd) {
        bd = d;
        idx = i;
      }
    });
    if (wx < ox[0] - W * 0.5) idx = -1;
    if (p > 0.9) idx = offices.length;
    return idx;
  };

  /**
   * Draw a frame for scroll progress `p` (0–1). Returns which office card
   * to show: -1 none, 0..n-1 an office, n the "where I am now" ending.
   */
  const draw = (c: Ctx, now: number, p: number, reduced: boolean) => {
    if (W < 40 || H < 40) return -1; // not sized yet
    const k = last ? clamp((now - last) / 16.67, 0.2, 3) : 1;
    last = now;
    const { ox, worldW, bench } = layout();
    const gy = H - 26;
    const camX = clamp(p / 0.88, 0, 1) * (worldW - W);
    let sx = W * 0.26;
    if (p > 0.88)
      sx = lerp(W * 0.26, bench - camX - 2, clamp((p - 0.88) / 0.08, 0, 1));
    const sitting = p > 0.965;
    const wx = camX + sx;
    const hr = 6.2 + p * 16.4;
    const dark = darkAt(hr);
    const [skyT, skyB] = skyAt(hr);
    // Sky, far to near.
    c.drawImage(skyLayer(W, gy, skyT, skyB), 0, 0);
    drawStars(c, stars, now, dark, !reduced);
    sunAndMoon(c, now, hr, gy, dark);
    driftClouds(c, k, camX, gy, dark, reduced);
    drawFar(c, skyline, gy, now, dark, skyB, W, Math.round(camX * 0.15));
    hills(c, camX, gy, dark, skyB);
    // The street.
    streetTrees(c, now, camX, gy, dark, ox);
    offices.forEach((o, i) => {
      const bx = Math.round(ox[i] - camX);
      if (bx > W + 10 || bx + o.w < -10) return;
      const near = clamp(1 - Math.abs(wx - (ox[i] + o.w / 2)) / 40, 0, 1);
      drawOffice(c, o, bx, gy, dark, near, now);
    });
    const bxs = Math.round(bench - camX);
    if (bxs < W + 90) busStop(c, bxs, gy, dark);
    drawRoad(c, W, gy, H, dark, Math.round(camX));
    // The walker.
    pace(p, k, reduced);
    walker(c, now, sx, gy, sitting, reduced);
    return cardFor(p, wx, ox);
  };

  const stopProgress = (i: number) => {
    if (i >= offices.length) return 0.99;
    // Matches layout(): ox[i] = W * (0.78 + i * 1.12), worldW - W = W * (0.78 + (n - 1) * 1.12 + 0.61)
    const span = 0.78 + (offices.length - 1) * 1.12 + 0.61;
    const off = 0.78 + i * 1.12 - 0.26;
    return clamp((0.88 * off) / span, 0, 0.88);
  };

  return {
    build: (w: number, h: number) => {
      stars = makeStars(seed(5), w, (h - 26) * 0.6, 80);
      W = w;
      H = h;
    },
    draw,
    stopProgress,
    wave: () => {
      wave = 60;
    },
  };
}
