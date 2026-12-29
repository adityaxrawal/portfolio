import {
  FINE,
  createDesk,
  drawFrame,
  frameKey,
  type Frame,
} from '../character';
import { darkAt, mkCanvas, skyAt, type Ctx } from '../pixel';

import { chair, desk, lampAt, plant } from './furniture';
import { NEAR, type Room } from './layout';
import { lampGlow, lightMe } from './light';
import {
  curtains,
  daylight,
  floorboards,
  frame,
  lowerWall,
  wall,
} from './shell';

export { NEAR, deskEnd, makeRoom, windowBox } from './layout';

/** The room's light changes in five-minute steps of the hour, so its layers are redrawn only that often. */
const STEPS_PER_HOUR = 12;

/** An offscreen layer the size of the room, `k` pixels to each room pixel, or null where the browser won't give a 2D context. */
const layer = (r: Room, willReadFrequently = false, k = 1) =>
  mkCanvas(r.w * k, r.h * k).getContext('2d', {
    willReadFrequently,
  }) as Ctx | null;

/**
 * At most this many of his drawings are kept at a time. He has only a few
 * dozen (typing, blinking, each beat of a sip), so this holds them all; it
 * is only a ceiling.
 */
const MAX_POSES = 48;

/**
 * His room, drawn at its own pixel size in front of the city: the navy wall
 * the footer's text sits on, the big window the view shows through, and
 * Aditya at his desk with his laptop and his coffee. The wall and the
 * furniture are drawn once for each five-minute step of the hour, and
 * Aditya once for each of his drawings (typing, blinking, each beat of a
 * sip) at that light, so a frame only copies finished layers.
 */
export function createRoomLayers(r: Room) {
  const back = layer(r);
  const front = layer(r);
  const glow = layer(r);
  const poses = new Map<string, Ctx>();
  const deskMe = createDesk();
  let step = Number.NaN;

  const paintRoom = (back: Ctx, front: Ctx, dark: number, skyB: string) => {
    back.clearRect(0, 0, r.w, r.h);
    wall(back, r);
    lowerWall(back, r, skyB, dark);
    frame(back, r, dark);
    floorboards(back, r, dark);
    daylight(back, r, skyB, dark);
    curtains(back, r, dark);
    // one plant on the sill, where the window is wide enough not to lose the view behind it
    if (!r.phone) plant(back, r, dark);
    chair(back, r, dark);
    front.clearRect(0, 0, r.w, r.h);
    desk(front, r, dark);
  };

  const paintGlow = (glow: Ctx, onto: Ctx, dark: number) => {
    const { sx, sy, top } = lampAt(r);
    lampGlow(glow, onto, sx, sy, top, dark);
  };

  const paintMe = (fr: Frame, dark: number) => {
    // he is drawn with pixels FINE times smaller than the room's
    const me = layer(r, true, FINE);
    if (!me) return null;
    drawFrame(me, fr, r.me * FINE, r.floor * FINE, 1);
    lightMe(
      me,
      r.w * FINE,
      r.h * FINE,
      r.me * FINE,
      (r.floor - 35) * FINE,
      dark,
      FINE,
    );
    return me;
  };

  /** Draw the room at hour `hr` onto `c`, enlarged to the city's pixels. */
  return (c: Ctx, now: number, hr: number, still = false) => {
    if (!back || !front || !glow) return;
    const s = Math.round(hr * STEPS_PER_HOUR);
    const h = s / STEPS_PER_HOUR;
    const dark = darkAt(h);
    if (s !== step) {
      step = s;
      paintRoom(back, front, dark, skyAt(h)[1]);
      paintGlow(glow, front, dark);
      poses.clear();
    }
    const fr = deskMe(now, still);
    const key = frameKey(fr);
    let me = poses.get(key) ?? null;
    if (!me) {
      me = paintMe(fr, dark);
      if (poses.size >= MAX_POSES) poses.clear();
      if (me) poses.set(key, me);
    }
    c.imageSmoothingEnabled = false;
    const W = r.w * NEAR;
    const H = r.h * NEAR;
    c.drawImage(back.canvas, 0, 0, W, H);
    if (me) c.drawImage(me.canvas, 0, 0, W, H);
    c.drawImage(front.canvas, 0, 0, W, H);
    // the lamp's light brightens whatever it falls on
    if (dark >= 0.25) {
      c.globalCompositeOperation = 'screen';
      c.drawImage(glow.canvas, 0, 0, W, H);
      c.globalCompositeOperation = 'source-over';
    }
  };
}
