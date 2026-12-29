import { mix, type Ctx } from '../pixel';

/** A colour darkened towards the night, by `k` of the way at full dark. */
export const dim = (col: string, dark: number, k = 0.55) =>
  mix(col, '#0A1020', dark * k);

/** The lamp's warm light, as an rgb triple. */
const WARM = [255, 214, 140] as const;

const rgba = (c: readonly number[], a: number) =>
  `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`;

/**
 * Light Aditya's own layer for the hour. By day the window lights him. After
 * dusk the room darkens round him, the lamp at the far end of the desk warms
 * the side of him that faces it, and the laptop puts a cool light on the
 * skin of his face, above row `face`. `x` is where he sits. All of these
 * are in his layer's pixels, `k` of them to a room pixel.
 */
export function lightMe(
  me: Ctx,
  w: number,
  h: number,
  x: number,
  face: number,
  dark: number,
  k = 1,
) {
  if (dark < 0.05) return;
  const img = me.getImageData(0, 0, w, h);
  const d = img.data;
  for (let py = 0; py < h; py++)
    for (let px = 0; px < w; px++) {
      const i = (py * w + px) * 4;
      if (d[i + 3] < 40) continue;
      const [r, g, b] = [d[i], d[i + 1], d[i + 2]];
      // The room's shadow, then the lamp's warmth, strongest on the side
      // of him that faces the desk. Light multiplies, so outlines stay
      // dark and his clothes keep their colour.
      const side = Math.max(0, Math.min(1, (px - x + 10 * k) / (20 * k)));
      const kw = side * dark;
      // the laptop's cool light, on the skin of his face
      const skin = r > 190 && g > 140 && r > b + 40;
      const kc = skin && py < face ? dark : 0;
      // His face is lit by the screen in front of it, so it stays bright.
      const base = 1 - dark * (kc ? 0.04 : 0.28);
      d[i] = r * base * (1 + 0.3 * kw - 0.04 * kc);
      d[i + 1] = g * base * (1 + 0.12 * kw + 0.04 * kc);
      d[i + 2] = b * base * (1 - 0.1 * kw + 0.14 * kc);
    }
  me.putImageData(img, 0, 0);
}

/**
 * The lamp's light after dusk, to be laid over the finished room with a
 * screen blend so it brightens what it falls on. A warm pool, brightest
 * under the shade at `sx`,`sy`, lands only on what `onto` holds (the desk,
 * his books and cup), with a bright strip of desk top at `top` under the
 * shade; a faint cone shows in the air between.
 */
export function lampGlow(
  c: Ctx,
  onto: Ctx,
  sx: number,
  sy: number,
  top: number,
  dark: number,
) {
  c.clearRect(0, 0, c.canvas.width, c.canvas.height);
  if (dark < 0.25) return;
  for (let y = top - 16; y <= top + 3; y++) {
    const fall = y < top ? 1 - (top - y) / 17 : 1 - (y - top) / 4;
    for (let k = 0; k < 3; k++) {
      c.fillStyle = rgba(WARM, (0.22 + k * 0.16) * fall * dark);
      c.fillRect(sx - 36 + k * 10, y, 54 - k * 20, 1);
    }
  }
  c.fillStyle = rgba(WARM, 0.9 * dark);
  c.fillRect(sx - 8, top, 22, 1);
  // keep only the light that falls on something
  c.globalCompositeOperation = 'destination-in';
  c.drawImage(onto.canvas, 0, 0);
  c.globalCompositeOperation = 'source-over';
  const drop = top - sy - 4;
  for (let i = 1; i <= drop; i++) {
    c.fillStyle = rgba(WARM, (0.16 - (i / drop) * 0.1) * dark);
    c.fillRect(
      Math.round(sx + 2 - i * 0.9),
      sy + 3 + i,
      Math.round(3 + i * 1.8),
      1,
    );
  }
}
