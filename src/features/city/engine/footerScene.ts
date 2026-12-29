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
  resetFill,
  seed,
  skyAt,
  skyLayer,
  type Ctx,
  type Drift,
} from './pixel';
import {
  NEAR,
  createRoomLayers,
  deskEnd,
  makeRoom,
  windowBox,
  type RoomProp,
} from './room';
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
    f.h = Math.round(16 + ((vs[i] - lo) / span) * 40 + r() * 6);
  });
};

/** The smallest scene worth drawing, in art pixels. */
const MIN_W = 40;
const MIN_H = 60;

type ShootingStar = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
};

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
  const far = makeFar(r, W, 72);
  climbing(far);
  let near = makeNearRow(r, W, box.sill + 6);
  // Keep Vidhana Soudha prominently centered in the open window vista, tall enough
  // that its colonnade, golden dome and flag rise cleanly above the passing metro.
  const vs = near.find((b) => b.type === 'vs');
  const clear = deskEnd(room) + 16;
  if (vs) {
    vs.h = 46;
    const winSpan = box.x1 - box.x0;
    const ideal = Math.max(clear, Math.round(box.x0 + winSpan * 0.54));
    vs.x = Math.min(box.x1 - vs.w - 14, ideal);
    near = near.filter(
      (b) => b === vs || b.x + b.w < vs.x - 2 || b.x > vs.x + vs.w + 2,
    );
  }
  const trees: Tree[] = [];
  for (let tx = 20; tx < W; tx += 52 + ((r() * 34) | 0))
    trees.push(makeTree(r, tx));
  const sky = box.sill - box.top;
  const stars = makeStars(r, W, Math.max(12, sky - 38), (W * sky) / 560).map(
    (s) => ({ ...s, y: s.y + box.top }),
  );
  const cr = seed(9);
  const clouds = Array.from({ length: Math.max(3, (W / 200) | 0) }, () => ({
    c: makeCloud(cr, 24),
    x: cr() * W,
    y: box.top + 18 + cr() * Math.max(10, sky - 96),
    v: 0.03 + cr() * 0.035,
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
 * The footer: Aditya's lived-in Bengaluru apartment overlooking the city,
 * Vidhana Soudha, moon, stars, occasional shooting star, and the Purple Line
 * metro at the exact hour shown at the top of the page.
 */
export function createFooter() {
  let L: Layout | null = null;
  let last = 0;
  let trainX = 0;
  let shooter: ShootingStar | null = null;
  let nextShoot = 260;

  /**
   * Lay the scene out for `w` × `h` art pixels, with the room's window in
   * the bottom `rows`; `phone` gives the narrow room. Too small a scene is
   * left blank until it is laid out again.
   */
  const build = (w: number, h: number, rows: number, phone: boolean) => {
    L = w >= MIN_W && h >= MIN_H ? layout(w, h, rows, phone) : null;
    trainX = w * 0.52;
    last = 0;
    shooter = null;
  };

  /** Draw one frame at hour `hr` (0–24). With `reduced`, nothing moves. */
  const draw = (c: Ctx, now: number, hr: number, reduced: boolean) => {
    if (!L) return;
    const { W, box } = L;
    const k = last ? clamp((now - last) / 16.67, 0, 3) : 1;
    last = now;
    const mv = reduced ? 0 : k;
    const t = reduced ? 0 : now;
    const dark = darkAt(hr);
    const [skyT, skyB] = skyAt(hr);

    c.clearRect(0, 0, W, L.H);

    // Clip exterior sky, stars, moon, shooting star, skyline & metro strictly inside the window pane
    c.save();
    c.beginPath();
    c.rect(
      box.x0,
      box.top,
      Math.max(0, box.x1 - box.x0),
      Math.max(0, box.sill - box.top),
    );
    c.clip();

    c.drawImage(skyLayer(W, box.sill - box.top, skyT, skyB), 0, box.top);
    drawStars(c, L.stars, t, dark, !reduced);

    // Occasional gentle shooting star across the night sky
    if (!reduced && dark > 0.65) {
      if (!shooter) {
        nextShoot -= mv;
        if (nextShoot <= 0) {
          const span = Math.max(60, box.x1 - box.x0);
          shooter = {
            x: box.x0 + span * (0.2 + Math.random() * 0.45),
            y: box.top + 16 + Math.random() * 24,
            vx: 2.8,
            vy: 1.05,
            life: 0,
            maxLife: 34,
          };
          nextShoot = 420 + Math.random() * 380;
        }
      } else {
        shooter.x += shooter.vx * mv;
        shooter.y += shooter.vy * mv;
        shooter.life += mv;
        const p = shooter.life / shooter.maxLife;
        const a = Math.sin(Math.min(1, p) * Math.PI) * dark;
        for (let i = 0; i < 12; i++) {
          c.fillStyle = `rgba(255, 248, 224, ${(a * (1 - i / 12)).toFixed(2)})`;
          c.fillRect(
            Math.round(shooter.x - i * 1.6),
            Math.round(shooter.y - i * 0.6),
            1,
            1,
          );
        }
        if (shooter.life >= shooter.maxLife) shooter = null;
      }
    }

    driftClouds(c, L.clouds, W, 0, mv, 0, cloudColours(dark));

    const span = box.x1 - box.x0;
    drawSunMoon(
      c,
      t,
      hr,
      dark,
      box.x0 + span * 0.42,
      span * 0.48,
      box.top + 44,
      18,
    );
    drawFar(c, L.far, box.sill - 4, t, dark, skyB, W);
    drawNearRow(c, L.near, box.sill + 6, t, dark, skyT, skyB);

    const deck = box.sill - 24;
    drawViaduct(c, W, deck, box.sill + 30, dark, 96);
    trainX += 0.95 * mv;
    if (trainX > W + 40) trainX = -TRAIN_LEN - 60;
    drawMetro(c, trainX, deck, dark);
    for (const tree of L.trees)
      drawTree(c, box.sill + 4, tree, t, dark, 0, true);
    c.restore();
    resetFill(c);

    // His richly furnished room in front, crisp pixel-aligned with the city
    L.room.draw(c, t, hr, reduced, mv);
  };

  /** Check which interactive prop sits under art coords `(ax, ay)`. */
  const hitTest = (ax: number, ay: number): RoomProp | null =>
    L ? L.room.hitTest(ax, ay) : null;

  /** Trigger an interactive prop click; returns a short accessible status message. */
  const interact = (ax: number, ay: number): string | null => {
    if (!L) return null;
    const prop = L.room.hitTest(ax, ay);
    return prop ? L.room.interact(prop) : null;
  };

  return { build, draw, hitTest, interact };
}
