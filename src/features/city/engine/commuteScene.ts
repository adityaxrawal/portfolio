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
  lineP,
  makeCloud,
  mix,
  mkCanvas,
  outlinePass,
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

const ME = {
  hair: '#15101C',
  hairHi: '#2E2740',
  hairSh: '#0B080F',
  skin: '#F3D2B4',
  skinD: '#DDB08C',
  skinL: '#FBE3CE',
  lip: '#C98E78',
  beard: '#4A332B',
  beardD: '#36241E',
  beardL: '#5E4236',
  frame: '#1E1E28',
  lens: '#A8DDFF',
  glint: '#EAF8FF',
  eye: '#0D0D12',
  polo: '#1F2A44',
  poloD: '#162036',
  poloL: '#2C3B5E',
  collar: '#2E3D62',
  button: '#C9D1DA',
  belt: '#2A2230',
  buckle: '#C9A85A',
  jeans: '#3A4A6B',
  jeansD: '#2C3854',
  jeansL: '#4A5C82',
  shoe: '#ECEFF4',
  shoeD: '#C3C9D4',
  sole: '#3A3F4C',
  bag: '#4C5A70',
  bagD: '#3A4658',
  bagL: '#5E6E88',
};
type MePose = 'walk' | 'idle' | 'wave' | 'sit';

/** Draw in facing space: v counts forward from the centre column x. */
const facing =
  (c: Ctx, x: number, f: number) =>
  (v: number, y: number, w: number, h: number, col: string) =>
    R(c, f > 0 ? x + v : x - v - w + 1, y, w, h, col);

/**
 * His head, seen from the side, with its top at `sh - 15`: short side-parted
 * hair, rectangular glasses, a trimmed beard and a blink every few seconds.
 */
const headMe = (c: Ctx, x: number, sh: number, f: number, now: number) => {
  const P = facing(c, x, f);
  const hy = sh - 10;
  // neck, then the face with the back of the head in shadow
  P(-1, hy + 8, 4, 2, ME.skinD);
  P(-3, hy, 8, 8, ME.skin);
  P(-3, hy + 1, 1, 6, ME.skinD);
  P(-2, hy + 7, 2, 1, ME.skinD);
  P(1, hy, 3, 1, ME.skinL); // lit forehead
  P(5, hy + 4, 1, 2, ME.skin); // nose
  P(5, hy + 5, 1, 1, ME.skinD);
  P(-1, hy + 2, 2, 3, ME.skinD); // ear
  P(-1, hy + 3, 1, 1, ME.lip);
  // hair: a short crop, swept forward, with a sheen and a darker nape
  P(-3, hy - 5, 6, 1, ME.hair);
  P(-4, hy - 4, 8, 1, ME.hair);
  P(-4, hy - 3, 9, 2, ME.hair);
  P(-4, hy - 1, 6, 1, ME.hair);
  P(-4, hy, 3, 2, ME.hair);
  P(-4, hy + 2, 2, 2, ME.hairSh);
  P(-1, hy - 4, 3, 1, ME.hairHi);
  P(0, hy - 3, 3, 1, ME.hairHi);
  P(4, hy - 1, 1, 1, ME.hair);
  // eyebrow over browline glasses, with the arm back to the ear
  P(2, hy + 1, 4, 1, ME.hair);
  P(2, hy + 2, 1, 2, ME.frame);
  P(5, hy + 2, 1, 2, ME.frame);
  P(2, hy + 4, 4, 1, ME.frame);
  P(0, hy + 2, 2, 1, ME.frame);
  const blink = now % 4000 < 130;
  P(3, hy + 2, 2, 2, ME.lens);
  P(3, hy + 2, 1, 1, ME.glint);
  P(4, hy + 3, 1, 1, blink ? ME.lens : ME.eye);
  if (!blink) P(4, hy + 2, 1, 1, ME.eye);
  // beard: sideburn, moustache, a lip line and a fuller chin
  P(-1, hy + 5, 1, 3, ME.beard);
  P(0, hy + 6, 6, 2, ME.beard);
  P(2, hy + 6, 4, 1, ME.beardL);
  P(4, hy + 7, 2, 1, ME.lip);
  P(0, hy + 8, 5, 1, ME.beard);
  P(0, hy + 9, 4, 1, ME.beardD);
  P(1, hy + 5, 1, 1, ME.beardD);
};

/** His polo from the front edge to the back, from shoulders `sh` to the belt. */
const torsoMe = (c: Ctx, x: number, sh: number, f: number) => {
  const P = facing(c, x, f);
  P(-4, sh, 9, 11, ME.polo);
  P(-4, sh + 1, 1, 10, ME.poloD); // back in shadow
  P(3, sh + 2, 1, 8, ME.poloL); // light along the chest
  P(-4, sh + 9, 9, 1, ME.poloD); // hem
  // collar, placket and two buttons
  P(-1, sh, 5, 1, ME.collar);
  P(-1, sh + 1, 1, 1, ME.collar);
  P(3, sh + 1, 1, 1, ME.collar);
  P(1, sh, 1, 1, ME.skinD);
  P(1, sh + 1, 1, 4, ME.poloD);
  P(1, sh + 2, 1, 1, ME.button);
  P(1, sh + 4, 1, 1, ME.button);
  // backpack strap over the shoulder
  P(-2, sh, 1, 3, ME.bagD);
  P(-1, sh + 3, 1, 4, ME.bagD);
  // belt with a buckle
  P(-4, sh + 10, 9, 1, ME.belt);
  P(2, sh + 10, 2, 1, ME.buckle);
};

/** His laptop backpack, seen side on, with a zip and a grab handle. */
const bagMe = (c: Ctx, x: number, top: number, f: number) => {
  const P = facing(c, x, f);
  P(-8, top, 4, 9, ME.bag);
  P(-8, top, 1, 9, ME.bagL);
  P(-8, top + 6, 4, 3, ME.bagD);
  P(-7, top + 3, 3, 1, ME.bagD); // zip
  P(-7, top - 1, 2, 1, ME.bagD); // handle
};

/** A white sneaker with a shaded heel and a dark sole, toes at `v`. */
const shoeMe = (c: Ctx, x: number, v: number, fy: number, f: number) => {
  const P = facing(c, x, f);
  P(v - 1, fy - 3, 4, 1, ME.shoe);
  P(v - 1, fy - 2, 5, 1, ME.shoe);
  P(v - 1, fy - 3, 1, 2, ME.shoeD);
  P(v + 1, fy - 3, 1, 1, ME.shoeD); // lace
  P(v - 1, fy - 1, 5, 1, ME.sole);
};

/** Pixel Aditya: glasses, beard, navy polo, laptop backpack. */
const drawMe = (
  c: Ctx,
  x: number,
  fy: number,
  ph: number,
  st: MePose,
  now: number,
  f: 1 | -1,
  amt = 1,
) => {
  const X = (v: number) => x + v * f;
  const line = (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    w: number,
    col: string,
  ) => lineP(c, X(x0), y0, X(x1), y1, w, col);
  const P = facing(c, x, f);
  if (st === 'sit') {
    const seat = fy - 12; // top of the bench seat
    const hip = seat - 1;
    const sh = hip - 11;
    const tap = ((now / 180) | 0) % 2;
    // backpack resting beside him on the bench
    P(-13, seat - 9, 6, 9, ME.bag);
    P(-13, seat - 9, 1, 9, ME.bagL);
    P(-13, seat - 4, 6, 3, ME.bagD);
    P(-11, seat - 10, 3, 1, ME.bagD);
    torsoMe(c, x, sh, f);
    // thigh along the seat, shin straight down, sneaker on the ground
    P(-3, hip - 3, 11, 4, ME.jeans);
    P(-3, hip - 3, 11, 1, ME.jeansL);
    P(-3, hip, 11, 1, ME.jeansD);
    P(6, hip + 1, 3, fy - 4 - hip, ME.jeans);
    P(8, hip + 1, 1, fy - 4 - hip, ME.jeansL);
    P(6, hip + 1, 1, fy - 4 - hip, ME.jeansD);
    shoeMe(c, x, 7, fy, f);
    // laptop on his lap, the screen tilted up towards him
    P(1, hip - 4, 10, 1, '#2B2F3A');
    P(2, hip - 5, 8, 1, '#4A5060');
    line(11, hip - 5, 12, hip - 13, 1, '#3A3F4C');
    line(10, hip - 6, 11, hip - 12, 1, '#A8E6FF');
    for (let i = 1; i < 7; i++)
      P(
        10 - i,
        hip - 12 + i,
        i,
        1,
        `rgba(168,230,255,${(0.3 - i * 0.04).toFixed(2)})`,
      );
    // arm: sleeve, forearm forward, fingers tapping the keys
    line(0, sh + 1, 1, sh + 4, 3, ME.poloD);
    line(1, sh + 5, 6, hip - 6 - tap, 2, ME.skin);
    P(6, hip - 7 - tap, 2, 2, ME.skin);
    P(6, hip - 6 - tap, 2, 1, ME.skinD);
    headMe(c, x, sh, f, now);
    return;
  }
  const a = Math.sin(ph * Math.PI * 2) * (st === 'walk' ? 0.55 * amt : 0);
  const lift = st === 'walk' ? Math.abs(Math.cos(ph * Math.PI * 2)) * amt : 0;
  const breathe = st === 'idle' && ((now / 900) | 0) % 2 ? 1 : 0;
  const hip = fy - 13 - Math.round(lift * 0.8);
  const leg = (ang: number, col: string, hi: string) => {
    const fx = Math.sin(ang) * 7;
    const kx = fx * 0.6 + 1;
    line(0, hip, kx, hip + 6, 3, col);
    line(kx, hip + 6, fx, fy - 4, 3, col);
    line(kx + 1, hip + 6, fx + 1, fy - 4, 1, hi);
    shoeMe(c, x, Math.round(fx), fy, f);
  };
  const sh = hip - 11 + breathe;
  const arm = (ang: number, sleeve: string, skin: string, up: boolean) => {
    if (up) {
      line(1, sh + 1, 2, sh - 1, 3, sleeve);
      line(2, sh - 1, 5, sh - 7, 2, ME.skin);
      P(4, sh - 9, 3, 3, ME.skin);
      P(4, sh - 9, 1, 1, ME.skinL);
      return;
    }
    const hx = Math.sin(ang) * 6;
    // short polo sleeve, then the forearm and hand
    line(0, sh + 1, hx * 0.3, sh + 4, 3, sleeve);
    line(hx * 0.3, sh + 5, hx, sh + 10, 2, skin);
    P(Math.round(hx), sh + 10, 2, 2, skin);
  };
  leg(-a, ME.jeansD, ME.jeans);
  arm(a, ME.poloD, ME.skinD, false);
  bagMe(c, x, sh + 1, f);
  torsoMe(c, x, sh, f);
  leg(a, ME.jeans, ME.jeansL);
  arm(-a, ME.polo, ME.skin, st === 'wave');
  headMe(c, x, sh, f, now);
};

const ME_W = 40;
const ME_H = 56;
let meCv: HTMLCanvasElement | null = null;

/** The commute scene; `offices` come from the work history data. */
export function createCommute(offices: Office[]) {
  let W = 0;
  let H = 0;
  let last = 0;
  let wave = 0;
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
    if (hr < 18.9) {
      const t = (hr - 5.6) / 13.3;
      const y = gy - 22 - Math.sin(Math.PI * t) * (gy - 60);
      drawSun(c, W * (0.1 + 0.8 * t), y, 8, now, 1 - dark * 0.5);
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
   * The bus shelter at the end of the walk: a platform, a roof, a glass
   * back with a lit poster, a wooden bench, and the "Where next?" sign.
   */
  const busStop = (c: Ctx, bxs: number, gy: number, dark: number) => {
    const edge = mix('#2A2532', '#0B0910', dark);
    const metal = mix('#5E5A6C', '#26232F', dark);
    const metalHi = mix(metal, '#FFFFFF', 0.22);
    const wood = mix('#A06A3C', '#4A3426', dark * 0.7);
    const L = bxs - 32;
    drawLamp(c, bxs - 50, gy, dark, 46);
    // raised platform
    R(c, L - 5, gy - 2, 80, 2, mix('#A39DAF', '#2E2A38', dark));
    R(c, L - 5, gy - 2, 80, 1, mix('#C6C0D0', '#3E3948', dark));
    // glass back panel, framed, with a poster that lights up at night
    R(
      c,
      L + 2,
      gy - 38,
      66,
      22,
      `rgba(170,210,240,${(0.3 - dark * 0.12).toFixed(2)})`,
    );
    R(c, L + 2, gy - 38, 66, 1, metal);
    R(c, L + 2, gy - 17, 66, 1, metal);
    R(c, bxs + 21, gy - 36, 12, 18, edge);
    R(c, bxs + 22, gy - 35, 10, 16, dark > 0.45 ? '#FFEBC0' : '#EEF2F8');
    R(c, bxs + 23, gy - 33, 8, 5, T.acc);
    R(c, bxs + 23, gy - 26, 8, 1, '#8A8698');
    R(c, bxs + 23, gy - 24, 6, 1, '#8A8698');
    // posts
    for (const px of [L + 1, L + 67]) {
      R(c, px - 1, gy - 42, 4, 40, edge);
      R(c, px, gy - 41, 2, 39, metal);
      R(c, px, gy - 41, 1, 39, metalHi);
    }
    // roof slab
    R(c, L - 3, gy - 47, 76, 6, edge);
    R(c, L - 2, gy - 46, 74, 4, T.acc);
    R(c, L - 2, gy - 46, 74, 1, mix(T.acc, '#FFFFFF', 0.35));
    R(c, L - 2, gy - 43, 74, 1, mix(T.acc, '#000000', 0.3));
    if (dark > 0.45) {
      R(c, bxs - 8, gy - 41, 16, 1, '#FFF0B0');
      R(
        c,
        bxs - 14,
        gy - 40,
        28,
        24,
        `rgba(255,236,170,${(0.1 * dark).toFixed(2)})`,
      );
    }
    // wooden bench: backrest, seat and metal legs
    R(c, bxs - 25, gy - 22, 46, 4, edge);
    R(c, bxs - 24, gy - 21, 44, 2, wood);
    R(c, bxs - 24, gy - 21, 44, 1, mix(wood, '#FFFFFF', 0.25));
    R(c, bxs - 22, gy - 18, 1, 5, metal);
    R(c, bxs + 17, gy - 18, 1, 5, metal);
    R(c, bxs - 25, gy - 13, 46, 4, edge);
    R(c, bxs - 24, gy - 12, 44, 2, wood);
    R(c, bxs - 24, gy - 12, 44, 1, mix(wood, '#FFFFFF', 0.25));
    R(c, bxs - 23, gy - 9, 2, 7, metal);
    R(c, bxs + 17, gy - 9, 2, 7, metal);
    // The walk ends where the "Where I am now" card does: what comes next.
    // Keep the whole sign on screen, even on a narrow phone.
    const signHalf = Math.ceil((textW5('WHERE NEXT?') + 12) / 2);
    const sgx = Math.min(bxs + 48, W - signHalf - 3);
    R(c, sgx - 1, gy - 56, 4, 54, edge);
    R(c, sgx, gy - 55, 2, 53, metal);
    R(c, sgx, gy - 55, 1, 53, metalHi);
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
      gy - 72,
      13,
      T.acc,
      '#FFFFFF',
      mix(T.acc, '#FFFFFF', 0.55),
    );
    board("LET'S SEE", gy - 57, 11, '#0E0A14', '#FFC53D');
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

  const poseFor = (sitting: boolean): MePose => {
    if (sitting) return 'sit';
    if (gait > 0) return 'walk';
    return wave > 0 ? 'wave' : 'idle';
  };

  /**
   * Draw him on his own little canvas, outline it, then place it, so he
   * reads cleanly against buildings and trees.
   */
  const walker = (
    c: Ctx,
    now: number,
    sx: number,
    gy: number,
    sitting: boolean,
    reduced: boolean,
  ) => {
    meCv ??= mkCanvas(ME_W, ME_H);
    const mc = ctx2d(meCv, { willReadFrequently: true });
    mc.clearRect(0, 0, ME_W, ME_H);
    resetFill(mc);
    drawMe(
      mc,
      ME_W / 2,
      ME_H - 4,
      walkPh,
      poseFor(sitting),
      now,
      sitting ? 1 : face,
      reduced ? 0 : gait,
    );
    outlinePass(mc, ME_W, ME_H, '#120E18');
    c.drawImage(meCv, Math.round(sx) - ME_W / 2, gy - (ME_H - 4));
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
      sx = lerp(W * 0.26, bench - camX - 6, clamp((p - 0.88) / 0.08, 0, 1));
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
    if (bxs < W + 60) busStop(c, bxs, gy, dark);
    drawRoad(c, W, gy, H, dark, Math.round(camX));
    // The walker.
    pace(p, k, reduced);
    walker(c, now, sx, gy, sitting, reduced);
    return cardFor(p, wx, ox);
  };

  return {
    build: (w: number, h: number) => {
      stars = makeStars(seed(5), w, (h - 26) * 0.6, 80);
      W = w;
      H = h;
    },
    draw,
    wave: () => {
      wave = 60;
    },
  };
}
