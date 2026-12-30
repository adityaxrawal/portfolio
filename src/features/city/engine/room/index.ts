import {
  FINE,
  createDesk,
  drawFrame,
  frameKey,
  type Frame,
} from '../character';
import { darkAt, mkCanvas, resetFill, skyAt, type Ctx } from '../pixel';

import { createRoomAnim } from './animate';
import {
  areaRug,
  beanbag,
  coffeeTable,
  drawFootball,
  floorLamp,
  leftWallProps,
  miniFridge,
  rightWallProps,
  yogaMat,
} from './bachelor';
import { chair, desk, deskTop, lampAt, sillProps } from './furniture';
import { NEAR, propHitBoxes, type Room, type RoomProp } from './layout';
import { lightMe, roomGlow } from './light';
import {
  curtains,
  daylight,
  floorboards,
  frame,
  lowerWall,
  wall,
} from './shell';

export { NEAR, deskEnd, makeRoom, windowBox } from './layout';
export type { RoomProp } from './layout';

export type RoomState = {
  deskLampOn: boolean;
  floorLampOn: boolean;
  fairyOn: boolean;
  musicOn: boolean;
};

/** The room's light changes in five-minute steps of the hour, so its layers are redrawn only that often. */
const STEPS_PER_HOUR = 12;

/** An offscreen layer the size of the room, `k` pixels to each room pixel, or null where the browser won't give a 2D context. */
const layer = (r: Room, willReadFrequently = false, k = 1) =>
  mkCanvas(r.w * k, r.h * k).getContext('2d', {
    willReadFrequently,
  }) as Ctx | null;

/** Ceiling for cached poses of Aditya at his desk. */
const MAX_POSES = 48;

/**
 * His room, drawn in front of Bengaluru at the exact pixel scale of the city:
 * ceiling molding, bookshelf, framed metro map, skateboard, huge panoramic
 * window with twinkling fairy lights, Aditya at his desk with a live
 * candlestick monitor, diamond rug, interactive football, sneakers, coffee
 * table with pizza box & steaming mug, corduroy beanbag, floor lamp,
 * mini-fridge with magnets & moka pot, interactive vinyl turntable, live wall
 * clock, framed #10 jersey, monstera plant, and laundry basket.
 */
export function createRoomLayers(r: Room) {
  const back = layer(r);
  const front = layer(r);
  const glow = layer(r);
  const poses = new Map<string, Ctx>();
  const deskMe = createDesk();
  const anim = createRoomAnim(r);

  const state: RoomState = {
    deskLampOn: true,
    floorLampOn: true,
    fairyOn: true,
    musicOn: true,
  };

  let step = Number.NaN;
  let stateSig = '';

  const paintRoom = (back: Ctx, front: Ctx, dark: number, skyB: string) => {
    back.clearRect(0, 0, r.w, r.h);
    wall(back, r, skyB, dark);
    lowerWall(back, r, skyB, dark);
    frame(back, r, dark);
    floorboards(back, r, dark);
    areaRug(back, r, dark);
    if (r.anchors.lounge && r.h - r.floor >= 14) {
      yogaMat(back, r.anchors.rugX0 + 8, r.floor + 2, dark);
    }
    daylight(back, r, skyB, dark);
    curtains(back, r, dark);
    leftWallProps(back, r, dark);
    rightWallProps(back, r, dark);
    sillProps(back, r, dark);
    beanbag(back, r, dark);
    floorLamp(back, r, dark, state.floorLampOn);
    miniFridge(back, r, dark);
    chair(back, r, dark);

    front.clearRect(0, 0, r.w, r.h);
    desk(front, r, dark, state.deskLampOn);
    coffeeTable(front, r, dark);
  };

  const paintGlow = (glow: Ctx, onto: Ctx, dark: number) => {
    const { sx, sy, top } = lampAt(r);
    roomGlow(glow, onto, {
      dark,
      deskLampOn: state.deskLampOn,
      floorLampOn: state.floorLampOn,
      sx,
      sy,
      deskTop: top,
      monitorX: r.anchors.monitorX,
      monitorY: r.anchors.monitorY,
      floorLampX: r.anchors.floorLampX,
      floorLampY: r.anchors.floorLampY,
      floor: r.floor,
      lounge: r.anchors.lounge,
    });
  };

  const paintMe = (fr: Frame, dark: number) => {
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
      state.deskLampOn,
    );
    return me;
  };

  /** Check which interactive prop sits at art coordinates `(ax, ay)`. */
  const hitTest = (ax: number, ay: number): RoomProp | null => {
    const rx = ax / NEAR;
    const ry = ay / NEAR;
    const boxes = propHitBoxes(r, anim.ball.x, anim.ball.y);
    const order: RoomProp[] = [
      'ball',
      'deskLamp',
      'floorLamp',
      'music',
      'fairy',
    ];
    for (const key of order) {
      const b = boxes[key];
      if (!b) continue;
      if (rx >= b.x && rx <= b.x + b.w && ry >= b.y && ry <= b.y + b.h) {
        return key;
      }
    }
    return null;
  };

  /** Trigger an interaction on a room prop; returns a short status label for screen readers. */
  const interact = (prop: RoomProp): string => {
    switch (prop) {
      case 'ball':
        anim.kickBall();
        return 'Kicked the football';
      case 'deskLamp':
        state.deskLampOn = !state.deskLampOn;
        return state.deskLampOn ? 'Desk lamp on' : 'Desk lamp off';
      case 'floorLamp':
        state.floorLampOn = !state.floorLampOn;
        return state.floorLampOn ? 'Floor lamp on' : 'Floor lamp off';
      case 'fairy':
        state.fairyOn = !state.fairyOn;
        return state.fairyOn ? 'Fairy lights on' : 'Fairy lights off';
      case 'music':
        state.musicOn = !state.musicOn;
        return state.musicOn ? 'Lo-fi turntable playing' : 'Turntable paused';
    }
  };

  /** Draw the room at hour `hr` onto `c`, scaled cleanly to the city's art pixels. */
  const draw = (c: Ctx, now: number, hr: number, still = false, mv = 1) => {
    if (!back || !front || !glow) return;
    const s = Math.round(hr * STEPS_PER_HOUR);
    const h = s / STEPS_PER_HOUR;
    const dark = darkAt(h);
    const sig = `${state.deskLampOn}|${state.floorLampOn}|${state.fairyOn}`;
    if (s !== step || sig !== stateSig) {
      step = s;
      stateSig = sig;
      paintRoom(back, front, dark, skyAt(h)[1]);
      paintGlow(glow, front, dark);
      poses.clear();
    }

    if (!still) anim.stepBall(mv);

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

    // Soft ambient details (window reflection, fairy lights, dust) underneath the glow pass
    c.save();
    c.scale(NEAR, NEAR);
    anim.drawAmbient(c, now, dark, state);
    c.restore();

    // Subtle warm lamp glow blended gently over the room
    if (dark >= 0.2) {
      c.globalCompositeOperation = 'screen';
      c.drawImage(glow.canvas, 0, 0, W, H);
      c.globalCompositeOperation = 'source-over';
    }

    // Razor-sharp elements rendered on top so lamps never haze or blur them
    c.save();
    c.scale(NEAR, NEAR);
    anim.drawCrisp(c, now, hr, dark, still ? 0 : mv, state.musicOn);
    drawFootball(
      c,
      r.anchors.ballX + anim.ball.x,
      r.anchors.ballY,
      anim.ball.y,
      anim.ball.spin,
      dark,
    );
    c.restore();
    resetFill(c);
  };

  return {
    draw,
    hitTest,
    interact,
    deskTop: deskTop(r),
  };
}
