import { COACH, NC, drawMetro } from './metro';
import { R, clamp, mix, rnd, text5, textW5, type Ctx } from './pixel';
import { drawViaduct } from './streetParts';
import { THEME as T } from './theme';

/** A spark under the train, handed back to the scene's effects. */
type Spark = { kind: 'spark'; x: number; y: number; life: number };

const TRAIN_LEN = NC * (COACH + 2) + 6;
const shade = (col: string, k: number) => mix(col, '#000000', k);

/**
 * The Purple Line over the street: the viaduct, MG Road station with its
 * name board, and a train that brakes into the platform, opens its doors,
 * pulls out, and comes round again.
 */
export function createStation() {
  let W = 0;
  let base = 0;
  let trackY = 0;
  let stationX = 0;
  let train = {
    x: -200,
    v: 1.6,
    st: 'run' as 'run' | 'dwell' | 'go' | 'wait',
    t: 0,
    door: 0,
  };

  const build = (w: number, groundY: number, track: number, at: number) => {
    W = w;
    base = groundY;
    trackY = track;
    stationX = at;
    train = { x: -60, v: 1.4, st: 'run', t: 0, door: 0 };
  };

  /** The station's name board on two legs. */
  const nameBoard = (c: Ctx) => {
    const nm = 'MG ROAD';
    const tw = textW5(nm) + 8;
    const nx = (stationX - tw / 2) | 0;
    const ny = trackY - 42;
    R(c, nx + 4, ny + 11, 2, 3, '#3C3846');
    R(c, nx + tw - 6, ny + 11, 2, 3, '#3C3846');
    R(c, nx, ny, tw, 11, '#F4F1F6');
    R(c, nx + 1, ny + 1, tw - 2, 9, T.acc);
    text5(c, nm, nx + 4, ny + 2, '#FFFFFF');
  };

  /** The viaduct with the station built onto it: stairs, canopy and pillars. */
  const drawTrack = (c: Ctx, dark: number) => {
    const { con, dk } = drawViaduct(c, W, trackY, base, dark);
    const sx = stationX;
    R(c, sx - 52, trackY + 6, 104, 3, dk);
    R(c, sx - 30, trackY + 9, 60, base - trackY - 9, mix(con, T.acc, 0.12));
    for (let k = sx - 26; k < sx + 26; k += 6)
      R(c, k, trackY + 13, 3, 6, dark > 0.5 ? '#FFE0A0' : '#5E6A80');
    R(c, sx - 56, trackY - 28, 112, 3, T.acc);
    R(c, sx - 52, trackY - 29, 104, 1, mix(T.acc, '#FFFFFF', 0.35));
    R(c, sx - 56, trackY - 25, 112, 1, shade(T.acc, 0.3));
    for (const px of [sx - 50, sx - 18, sx + 16, sx + 48])
      R(c, px, trackY - 25, 2, 23, dk);
    R(c, sx - 54, trackY - 2, 108, 2, mix(con, '#FFFFFF', 0.15));
    nameBoard(c);
  };

  /** The train, and now and then after dusk a spark off the rail. */
  const drawTrain = (
    c: Ctx,
    dark: number,
    sparks: { push: (s: Spark) => unknown },
  ) => {
    drawMetro(c, train.x, trackY, dark, train.door);
    if (dark > 0.35 && Math.random() < 0.01)
      sparks.push({
        kind: 'spark',
        x: Math.round(train.x) + rnd(0, NC * (COACH + 2)),
        y: trackY - 1,
        life: 6,
      });
  };

  /** Running in: brake smoothly to stop with the train centred on the platform. */
  const runIn = (k: number) => {
    const stop = stationX + TRAIN_LEN / 2;
    const d = stop - (train.x + TRAIN_LEN);
    if (d > 0 && d < 120)
      train.v = Math.max(0.08, Math.min(train.v, Math.sqrt(2 * 0.011 * d)));
    else train.v = Math.min(1.6, train.v + 0.02 * k);
    train.x += train.v * k;
    if (d <= 0.5 && d > -20) {
      train.st = 'dwell';
      train.t = 0;
      train.x = stop - TRAIN_LEN;
    }
  };

  /** At the platform: doors open, stay, close. */
  const dwell = (k: number) => {
    train.t += k;
    const open = train.t < 140 ? (train.t - 20) / 25 : (200 - train.t) / 25;
    train.door = clamp(open, 0, 1);
    if (train.t > 220) {
      train.st = 'go';
      train.v = 0;
      train.door = 0;
    }
  };

  /** Pulling out and away. */
  const pullOut = (k: number) => {
    train.v = Math.min(1.6, train.v + 0.012 * k);
    train.x += train.v * k;
    if (train.x > W + 20) {
      train.st = 'wait';
      train.t = 0;
    }
  };

  /** Off screen until the next train comes in from the left. */
  const waitForNext = (k: number) => {
    train.t += k;
    if (train.t > 380) {
      train.st = 'run';
      train.x = -TRAIN_LEN - 10;
      train.v = 1.6;
    }
  };

  const STEP = { run: runIn, dwell, go: pullOut, wait: waitForNext };
  const update = (k: number) => STEP[train.st](k);

  /** Whether (x, y) is on the train. */
  const hit = (x: number, y: number) =>
    y > trackY - 18 &&
    y < trackY + 2 &&
    x > train.x &&
    x < train.x + NC * (COACH + 2);

  return { build, drawTrack, drawTrain, update, hit };
}
