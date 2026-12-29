import { drawNearRow, makeNearRow, type Near } from './cityBuildings';
import { drawFar, makeFar, type Far } from './cityLandmarks';
import { drawTree, makeTree, type Tree } from './cityTrees';
import { TRAIN_LEN, drawMetro } from './metro';
import {
  clamp,
  cloudColours,
  darkAt,
  driftClouds,
  drawSunMoon,
  makeCloud,
  seed,
  skyAt,
  skyLayer,
  type Ctx,
  type Drift,
} from './pixel';
import { NEAR, createRoomLayers, deskEnd, makeRoom, windowBox } from './room';
import { drawStars, drawViaduct, makeStars, type Star } from './streetParts';

/**
 * Heights for the distant skyline that climb across the width with small
 * dips, like a chart: a quiet nod to the numbers he is learning to read.
 */
const climbing = (far: Far[]) => {
  const r = seed(77);
  let v = 0;
  const vs = far.map(() => (v += 0.7 + (r() - 0.45) * 3.2));
  const lo = Math.min(...vs);
  const span = Math.max(...vs) - lo || 1;
  far.forEach((f, i) => {
    f.h = Math.round(14 + ((vs[i] - lo) / span) * 32 + r() * 4);
  });
};

/** The smallest scene worth drawing, in art pixels. */
const MIN_W = 40;
const MIN_H = 60;

type Layout = {
  W: number;
  H: number;
  box: ReturnType<typeof windowBox>;
  far: Far[];
  near: Near[];
  trees: Tree[];
  stars: Star[];
  clouds: Drift[];
  room: ReturnType<typeof createRoomLayers>;
};

/** Lay the view and the room out for `W` × `H` art pixels, the window in the bottom `rows`. */
function layout(W: number, H: number, rows: number, phone: boolean): Layout {
  const room = makeRoom(
    Math.ceil(W / NEAR),
    Math.ceil(H / NEAR),
    Math.round(rows / NEAR),
    phone,
  );
  const box = windowBox(room);
  const r = seed(42);
  const far = makeFar(r, W, 60);
  climbing(far);
  let near = makeNearRow(r, W, box.sill + 6);
  // Keep Vidhana Soudha in view, clear of his desk, with nothing over it.
  const vs = near.find((b) => b.type === 'vs');
  const clear = deskEnd(room) + 8;
  if (vs && vs.x < clear) {
    vs.x = Math.min(W - vs.w - 4, clear);
    near = near.filter(
      (b) => b === vs || b.x + b.w < vs.x || b.x > vs.x + vs.w,
    );
  }
  const trees: Tree[] = [];
  for (let tx = 20; tx < W; tx += 52 + ((r() * 34) | 0))
    trees.push(makeTree(r, tx));
  const sky = box.sill - box.top;
  const stars = makeStars(r, W, Math.max(8, sky - 40), (W * sky) / 700).map(
    (s) => ({ ...s, y: s.y + box.top }),
  );
  const cr = seed(9);
  const clouds = Array.from({ length: Math.max(2, (W / 240) | 0) }, () => ({
    c: makeCloud(cr, 20),
    x: cr() * W,
    y: box.top + 22 + cr() * Math.max(4, sky - 90),
    v: 0.03 + cr() * 0.03,
  }));
  return {
    W,
    H,
    box,
    far,
    near,
    trees,
    stars,
    clouds,
    room: createRoomLayers(room),
  };
}

/**
 * The footer: Aditya at his desk in his room, by a big window with the city
 * and the Purple Line outside. The view shows the same hour as the header,
 * with the same sky, sun, moon, clouds, stars and window lights, and the
 * room's light follows it. The wall is the Contact section's navy, so the
 * page runs straight on into the room.
 */
export function createFooter() {
  let L: Layout | null = null;
  let last = 0;
  let trainX = 0;

  /**
   * Lay the scene out for `w` × `h` art pixels, with the room's window in
   * the bottom `rows`; `phone` gives the narrow room. Too small a scene is
   * left blank until it is laid out again.
   */
  const build = (w: number, h: number, rows: number, phone: boolean) => {
    L = w >= MIN_W && h >= MIN_H ? layout(w, h, rows, phone) : null;
    trainX = w * 0.5;
    last = 0;
  };

  /** Draw one frame at hour `hr` (0–24). With `reduced`, nothing moves. */
  const draw = (c: Ctx, now: number, hr: number, reduced: boolean) => {
    if (!L) return;
    const { W, box } = L;
    // How many 60 Hz frames passed, so speed holds on any screen and after a pause.
    const k = last ? clamp((now - last) / 16.67, 0, 3) : 1;
    last = now;
    const mv = reduced ? 0 : k;
    // With reduced motion every twinkle, blink and flicker holds still too.
    const t = reduced ? 0 : now;
    const dark = darkAt(hr);
    const [skyT, skyB] = skyAt(hr);
    c.clearRect(0, 0, W, L.H);
    // The view through the window: the header's sky and city at this hour.
    c.drawImage(skyLayer(W, box.sill - box.top, skyT, skyB), 0, box.top);
    drawStars(c, L.stars, t, dark, !reduced);
    driftClouds(c, L.clouds, W, 0, mv, 0, cloudColours(dark));
    const span = box.x1 - box.x0;
    drawSunMoon(
      c,
      t,
      hr,
      dark,
      box.x0 + span * 0.4,
      span * 0.5,
      box.top + 34,
      10,
    );
    drawFar(c, L.far, box.sill - 4, t, dark, skyB, W);
    drawNearRow(c, L.near, box.sill + 6, t, dark, skyT, skyB);
    const deck = box.sill - 30;
    drawViaduct(c, W, deck, box.sill + 30, dark, 96);
    trainX += 0.9 * mv;
    if (trainX > W + 40) trainX = -TRAIN_LEN - 60;
    drawMetro(c, trainX, deck, dark);
    for (const tree of L.trees)
      drawTree(c, box.sill + 4, tree, t, dark, 0, true);
    // His room in front, enlarged because it is near.
    L.room(c, t, hr, reduced);
  };

  return { build, draw };
}
