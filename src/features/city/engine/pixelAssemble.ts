/**
 * The hero portrait's two animations.
 *
 * Assembly: the first time the portrait is seen, every pixel of the
 * pixel-art image flies in on a gentle curve from around the frame, grows
 * from a speck as it travels, lands with a small snap, face first and sky
 * last, and a pixel shine sweeps across once it is whole.
 *
 * Dissolve: pointing at the portrait turns it into the photo cell by cell,
 * in a diagonal sparkle, and back again when the pointer leaves.
 */
type Ctx = CanvasRenderingContext2D;

type Dot = {
  tx: number;
  ty: number;
  sx: number;
  sy: number;
  /** Control point of the curved flight path. */
  qx: number;
  qy: number;
  delay: number;
};

export type Assembly = {
  /** Dots grouped by colour, so each colour is one fillStyle change. */
  groups: { color: string; dots: Dot[] }[];
  cell: number;
  cols: number;
  rows: number;
  /** When the last pixel lands, and when the shine has passed, in ms. */
  landed: number;
  length: number;
};

const FLY = 700;
const SPREAD = 820;
const JITTER = 160;
const SHINE = 520;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

/** Read the image's pixels and give each a start, a curve and a delay. */
export function makeAssembly(
  img: HTMLImageElement,
  W: number,
  H: number,
  rnd: () => number = Math.random,
): Assembly {
  const cols = img.naturalWidth;
  const rows = img.naturalHeight;
  const cell = W / cols;
  const off = document.createElement('canvas');
  off.width = cols;
  off.height = rows;
  const oc = off.getContext('2d', { willReadFrequently: true });
  const empty = {
    groups: [],
    cell,
    cols,
    rows,
    landed: 0,
    length: 0,
  };
  if (!oc) return empty;
  oc.drawImage(img, 0, 0);
  const data = oc.getImageData(0, 0, cols, rows).data;
  // The face sits a little above the middle of the frame.
  const fx = cols * 0.5;
  const fy = rows * 0.4;
  const far = Math.hypot(fx, rows - fy);
  const groups = new Map<string, Dot[]>();
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const i = (y * cols + x) * 4;
      const color = `rgb(${data[i]},${data[i + 1]},${data[i + 2]})`;
      const tx = x * cell;
      const ty = y * cell;
      // Start somewhere in and just around the frame.
      const sx = (rnd() * 1.3 - 0.15) * W;
      const sy = (rnd() * 1.3 - 0.15) * H;
      // Bend the path to one side of the straight line.
      const bend = (rnd() - 0.5) * 0.6;
      const qx = (sx + tx) / 2 - (ty - sy) * bend;
      const qy = (sy + ty) / 2 + (tx - sx) * bend;
      const dot: Dot = {
        tx,
        ty,
        sx,
        sy,
        qx,
        qy,
        delay: (Math.hypot(x - fx, y - fy) / far) * SPREAD + rnd() * JITTER,
      };
      const list = groups.get(color);
      if (list) list.push(dot);
      else groups.set(color, [dot]);
    }
  const landed = SPREAD + JITTER + FLY;
  return {
    groups: [...groups].map(([color, dots]) => ({ color, dots })),
    cell,
    cols,
    rows,
    landed,
    length: landed + SHINE,
  };
}

/** A pixel's size as it flies: a speck that grows, overshoots, then snaps. */
const sizeAt = (k: number, cell: number) =>
  k < 0.85
    ? cell * (0.2 + (k / 0.85) * 1.05)
    : cell * (1.25 - ((k - 0.85) / 0.15) * 0.25);

/** Draw the assembly `t` ms in. */
export function drawAssembly(c: Ctx, a: Assembly, t: number, bg: string) {
  c.fillStyle = bg;
  c.fillRect(0, 0, c.canvas.width, c.canvas.height);
  for (const g of a.groups) {
    c.fillStyle = g.color;
    for (const d of g.dots) {
      const raw = (t - d.delay) / FLY;
      if (raw <= 0) continue;
      if (raw >= 1) {
        c.fillRect(d.tx, d.ty, a.cell, a.cell);
        continue;
      }
      const k = ease(raw);
      const u = 1 - k;
      const x = u * u * d.sx + 2 * u * k * d.qx + k * k * d.tx;
      const y = u * u * d.sy + 2 * u * k * d.qy + k * k * d.ty;
      const s = sizeAt(raw, a.cell);
      const o = (a.cell - s) / 2;
      c.fillRect(
        Math.round(x + o),
        Math.round(y + o),
        Math.ceil(s),
        Math.ceil(s),
      );
    }
  }
  if (t > a.landed) shine(c, a, (t - a.landed) / SHINE);
}

/** A pixel-stepped band of light sweeping diagonally across the portrait. */
function shine(c: Ctx, a: Assembly, p: number) {
  if (p >= 1) return;
  const band = 7;
  const centre = -band + p * (a.cols + a.rows + band * 2);
  c.fillStyle = 'rgba(255,255,255,0.32)';
  for (let y = 0; y < a.rows; y++) {
    const x0 = Math.max(0, Math.round(centre - y - band / 2));
    const x1 = Math.min(a.cols, Math.round(centre - y + band / 2));
    if (x1 > x0)
      c.fillRect(x0 * a.cell, y * a.cell, (x1 - x0) * a.cell, a.cell);
  }
}

export type Dissolve = {
  art: Uint32Array;
  photo: Uint32Array;
  /** For each cell, how far into the dissolve it turns into the photo. */
  rank: Float32Array;
  cols: number;
  rows: number;
  cell: number;
  out: ImageData;
};

const pixels = (
  src: CanvasImageSource,
  W: number,
  H: number,
  smooth: boolean,
) => {
  const off = document.createElement('canvas');
  off.width = W;
  off.height = H;
  const oc = off.getContext('2d', { willReadFrequently: true });
  if (!oc) return null;
  oc.imageSmoothingEnabled = smooth;
  oc.drawImage(src, 0, 0, W, H);
  return oc.getImageData(0, 0, W, H);
};

/** Prepare the cell-by-cell dissolve from the pixel art to the photo. */
export function makeDissolve(
  art: HTMLImageElement,
  photo: HTMLImageElement,
  W: number,
  H: number,
  rnd: () => number = Math.random,
): Dissolve | null {
  const a = pixels(art, W, H, false);
  const p = pixels(photo, W, H, true);
  if (!a || !p) return null;
  const cols = art.naturalWidth;
  const rows = art.naturalHeight;
  const rank = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++)
      rank[y * cols + x] = 0.55 * ((x / cols + y / rows) / 2) + 0.45 * rnd();
  return {
    art: new Uint32Array(a.data.buffer),
    photo: new Uint32Array(p.data.buffer),
    rank,
    cols,
    rows,
    cell: W / cols,
    out: new ImageData(W, H),
  };
}

/** Draw the dissolve at `p`, 0 for all pixel art and 1 for all photo. */
export function drawDissolve(c: Ctx, d: Dissolve, p: number) {
  const W = d.out.width;
  const out = new Uint32Array(d.out.data.buffer);
  const cell = d.cell;
  for (let cy = 0; cy < d.rows; cy++)
    for (let cx = 0; cx < d.cols; cx++) {
      const from = d.rank[cy * d.cols + cx] < p ? d.photo : d.art;
      const x0 = Math.round(cx * cell);
      const x1 = Math.round((cx + 1) * cell);
      for (
        let y = Math.round(cy * cell);
        y < Math.round((cy + 1) * cell);
        y++
      ) {
        const row = y * W;
        out.set(from.subarray(row + x0, row + x1), row + x0);
      }
    }
  c.putImageData(d.out, 0, 0);
}
