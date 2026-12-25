import { drawFar, makeFar, type Far } from './cityLandmarks';
import { drawTree as drawCityTree, makeTree, type Tree } from './cityTrees';
import {
  R,
  clamp,
  mkSprite,
  seed,
  skyLayer,
  type Ctx,
  resetFill,
} from './pixel';
import {
  drawLamp,
  drawRoad,
  drawStars,
  makeStars,
  type Star,
} from './streetParts';
import { THEME } from './theme';

const SCOOT = [
  '......kk..........',
  '.....kss..........',
  '.....kss....yyyy..',
  '.....nnn....yyyy..',
  '....nnnnn...yyyy..',
  '...rrrrrrrrrrrr...',
  '..rrrrrrrrrrrrrr..',
  '..kk.........kk...',
  '.kkkk.......kkkk..',
  '..kk.........kk...',
];
const SCOOT_PAL = {
  k: '#0E0A14',
  s: '#E2B08A',
  n: '#1F2A44',
  y: '#FFF8E6',
  r: '#E8465A',
};

/** A post box, one string per row: r red, l light, d dark, k slot, w white plate, g grey plinth. */
const BOX = [
  '....dddd....',
  '..ddrrrrdd..',
  '.drllrrrrrd.',
  '.dddddddddd.',
  '.rlrrrrrrrd.',
  '.rlrkkkkrrd.',
  '.rlrrrrrrrd.',
  '.rlrwwwwrrd.',
  '.rlrwwwwrrd.',
  '.rlrrrrrrrd.',
  '.rlrrrrrrrd.',
  '.rlrrrrrrrd.',
  '.rlrrrrrrrd.',
  '.rlrrrrrrrd.',
  '.dddddddddd.',
  'gggggggggggg',
];
const BOX_PAL = {
  r: '#D2352B',
  l: '#F06A55',
  d: '#8E1F18',
  k: '#1A0E12',
  w: '#F4EFE6',
  g: '#6A6478',
};

export type PostPhase = 'idle' | 'ride' | 'wait' | 'drop' | 'leave' | 'return';
export type DeliveryState = 'idle' | 'sending' | 'success' | 'error';

export function createPostScene() {
  let W = 0;
  let H = 0;
  let stars: Star[] = [];
  let skyline: Far[] = [];
  let tree: Tree | null = null;
  let phase: PostPhase = 'idle';
  let deliveryState: DeliveryState = 'idle';
  let sx = -24;
  let t = 0;
  let last = 0;
  let glow = 0;
  // Sprites are made on first build, so creating the scene never needs a canvas.
  let scoot: HTMLCanvasElement;
  let box: HTMLCanvasElement;

  const boxX = () => Math.round(W * 0.8);
  const lampX = () => Math.round(W * 0.8) - 26;
  const ground = () => H - 10;

  const build = (w: number, h: number) => {
    scoot ??= mkSprite(SCOOT, SCOOT_PAL, '#0B0710');
    box ??= mkSprite(BOX, BOX_PAL, '#0B0710');
    W = w;
    H = h;
    const r = seed(42);
    stars = makeStars(r, w, h * 0.55, w / 9);
    // The same distant skyline and blossom tree as the city header.
    skyline = makeFar(r, w, Math.max(12, Math.round(h * 0.5)));
    tree = makeTree(seed(7), 0);
  };

  const drawEnvelope = (c: Ctx, x: number, y: number) => {
    R(c, x - 1, y - 1, 9, 7, '#0B0710');
    R(c, x, y, 7, 5, '#FFF8E6');
    R(c, x + 1, y + 1, 1, 1, '#C9BFAF');
    R(c, x + 2, y + 2, 1, 1, '#C9BFAF');
    R(c, x + 3, y + 3, 1, 1, '#C9BFAF');
    R(c, x + 4, y + 2, 1, 1, '#C9BFAF');
    R(c, x + 5, y + 1, 1, 1, '#C9BFAF');
    R(c, x + 3, y + 3, 1, 1, THEME.bloom[2]); // wax seal
  };

  const drawTree = (
    c: Ctx,
    x: number,
    now: number,
    mv: number,
    still = false,
  ) => {
    if (!tree) return;
    tree.x = x;
    drawCityTree(c, ground(), tree, now, 1, mv, still);
  };

  /** Night sky, skyline, road, the still tree and the flickering lamp. */
  const street = (c: Ctx, now: number, mv: number, g: number, bx: number) => {
    resetFill(c);
    c.drawImage(skyLayer(W, g, THEME.night, THEME.deep), 0, 0);
    drawStars(c, stars, now, 1, mv > 0);
    drawFar(c, skyline, g, now, 1, THEME.deep, W);
    drawRoad(c, W, g, H, 1);
    // The tree by the post box stands still.
    drawTree(c, bx - 52, now, 0, true);
    // street lamp whose glow flickers now and then
    const lx = lampX();
    const flick = mv && Math.sin(now / 97) > 0.985 ? 0.5 : 1;
    drawLamp(c, lx, g, 1, 24, flick);
    R(c, lx + 4, g - 21, 3, 1, flick < 1 ? '#C9A85A' : '#FFF6D0');
  };

  /** The post box, with sparkles when it has just received a letter. */
  const postBox = (c: Ctx, k: number, g: number, bx: number) => {
    glow = Math.max(0, glow - k * 0.015);
    c.drawImage(box, bx, g - box.height + 1);
    if (glow <= 0) return;
    const rr = (1 - glow) * 10;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
      R(
        c,
        bx + 7 + Math.cos(a) * rr,
        g - 12 + Math.sin(a) * rr * 0.7,
        1,
        1,
        i % 2 ? '#FFE08A' : '#FFFFFF',
      );
    }
  };

  /** Before any letter: an envelope bobbing over the slot. */
  const waitingLetter = (
    c: Ctx,
    now: number,
    mv: number,
    g: number,
    bx: number,
  ) => {
    const bob = mv ? Math.round(Math.sin(now / 420) * 1.5) : 0;
    drawEnvelope(c, bx + 3, g - box.height - 9 + bob);
    if (mv && Math.floor(now / 500) % 4 === 0)
      R(c, bx + 12, g - box.height - 11 + bob, 1, 1, '#FFFFFF');
  };

  /** The envelope's arc from the scooter's carrier into the slot; true once it lands. */
  const dropLetter = (
    c: Ctx,
    k: number,
    reduced: boolean,
    g: number,
    bx: number,
  ) => {
    t += reduced ? 30 : k;
    const p = clamp(t / 30, 0, 1);
    const ex = sx + 12 + (bx + 3 - (sx + 12)) * p;
    const ey =
      g - 12 - Math.sin(p * Math.PI) * 10 + (g - box.height + 2 - (g - 12)) * p;
    if (p < 1) {
      drawEnvelope(c, Math.round(ex), Math.round(ey));
      return false;
    }
    phase = 'leave';
    glow = 1;
    return true;
  };

  /**
   * The scooter rides in, waits for the API outcome, then either drops the
   * letter and rides off (success) or rides back without dropping (error).
   * Returns true on the exact frame the letter drops in the slot.
   */
  const delivery = (
    c: Ctx,
    now: number,
    k: number,
    reduced: boolean,
    g: number,
    bx: number,
  ) => {
    let dropped = false;
    const stop = bx - scoot.width - 4;
    if (phase === 'ride') {
      sx = reduced ? stop : Math.min(stop, sx + 1.6 * k);
      if (sx >= stop) {
        if (deliveryState === 'success') {
          phase = 'drop';
          t = 0;
        } else if (deliveryState === 'error') {
          phase = 'return';
          t = 0;
        } else {
          phase = 'wait';
          t = 0;
        }
      }
    } else if (phase === 'wait') {
      if (deliveryState === 'success') {
        phase = 'drop';
        t = 0;
      } else if (deliveryState === 'error') {
        phase = 'return';
        t = 0;
      }
    } else if (phase === 'drop') {
      dropped = dropLetter(c, k, reduced, g, bx);
    } else if (phase === 'return') {
      sx -= (reduced ? W : 2.1) * k;
      if (sx < -scoot.width - 6) {
        phase = 'idle';
        deliveryState = 'idle';
        sx = -24;
      }
    } else {
      sx += (reduced ? W : 1.9) * k;
      if (sx > W + 4) {
        phase = 'idle';
        deliveryState = 'idle';
        sx = -24;
      }
    }
    const mv = reduced ? 0 : 1;
    const riding = phase === 'ride' || phase === 'leave' || phase === 'return';
    const waitingIdle = phase === 'wait' && Math.floor(now / 260) % 2;
    const by =
      mv && ((riding && Math.floor(now / 90) % 2) || waitingIdle) ? 1 : 0;
    // the scooter rides in front of the box as it leaves
    c.drawImage(scoot, Math.round(sx), g - scoot.height + 2 - by);
    // Keep the envelope visible on the carrier while waiting or returning.
    if (phase === 'ride' || phase === 'wait' || phase === 'return') {
      drawEnvelope(c, Math.round(sx) + 10, g - scoot.height - 2 - by);
    }
    return dropped;
  };

  /** Draw a frame; returns true on the frame the letter drops in the slot. */
  const draw = (c: Ctx, now: number, reduced: boolean): boolean => {
    if (W < 40 || H < 24) return false; // not sized yet
    const k = last ? clamp((now - last) / 16.67, 0.2, 3) : 1;
    last = now;
    const mv = reduced ? 0 : 1;
    const g = ground();
    const bx = boxX();
    street(c, now, mv, g, bx);
    postBox(c, k, g, bx);
    if (phase === 'idle') {
      waitingLetter(c, now, mv, g, bx);
      return false;
    }
    return delivery(c, now, k, reduced, g, bx);
  };

  const start = () => {
    deliveryState = 'sending';
    phase = 'ride';
    sx = -24;
    t = 0;
  };

  const succeed = () => {
    deliveryState = 'success';
    if (phase === 'idle' || phase === 'wait') {
      phase = 'drop';
      t = 0;
    }
  };

  const fail = () => {
    deliveryState = 'error';
    if (phase === 'wait' || phase === 'ride') {
      phase = 'return';
      t = 0;
    } else if (phase !== 'idle') {
      phase = 'idle';
      deliveryState = 'idle';
      sx = -24;
    }
  };

  const reset = () => {
    deliveryState = 'idle';
    if (phase !== 'leave' && phase !== 'drop') {
      phase = 'idle';
      sx = -24;
      t = 0;
    }
  };

  return {
    build,
    draw,
    start,
    succeed,
    fail,
    reset,
    phase: () => phase,
    deliveryState: () => deliveryState,
  };
}
