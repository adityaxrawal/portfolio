import { mix, type Ctx } from '../pixel';

/** A colour darkened towards the night, by `k` of the way at full dark. */
export const dim = (col: string, dark: number, k = 0.55) =>
  mix(col, '#080D1B', dark * k);

/** Warm incandescent light RGB. */
const WARM = [255, 214, 146] as const;
/** Soft amber light RGB for the floor lamp. */
const AMBER = [255, 198, 122] as const;
/** Cool emerald-teal glow hugging the trading monitor. */
const TEAL = [88, 224, 198] as const;

const rgba = (c: readonly number[], a: number) =>
  `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`;

/**
 * Light Aditya's own layer for the hour. By day the window lights him. After
 * dusk the room darkens round him, the desk lamp warms the side facing the
 * desk (when switched on), and the laptop + monitor put a cool glow on his
 * face above row `face`.
 */
export function lightMe(
  me: Ctx,
  w: number,
  h: number,
  x: number,
  face: number,
  dark: number,
  k = 1,
  deskLampOn = true,
) {
  if (dark < 0.05) return;
  const img = me.getImageData(0, 0, w, h);
  const d = img.data;
  const lampFactor = deskLampOn ? 1 : 0.2;
  for (let py = 0; py < h; py++)
    for (let px = 0; px < w; px++) {
      const i = (py * w + px) * 4;
      if (d[i + 3] < 40) continue;
      const [r, g, b] = [d[i], d[i + 1], d[i + 2]];
      const side = Math.max(0, Math.min(1, (px - x + 10 * k) / (24 * k)));
      const kw = side * dark * lampFactor;
      const skin = r > 190 && g > 140 && r > b + 40;
      const kc = skin && py < face ? dark : 0;
      const base = 1 - dark * (kc ? 0.04 : deskLampOn ? 0.24 : 0.42);
      d[i] = r * base * (1 + 0.28 * kw - 0.04 * kc);
      d[i + 1] = g * base * (1 + 0.12 * kw + 0.04 * kc);
      d[i + 2] = b * base * (1 - 0.08 * kw + 0.15 * kc);
    }
  me.putImageData(img, 0, 0);
}

/**
 * Soft, translucent pixel halo helper with smooth quadratic falloff
 * so lamps read warmly with zero harsh target/bullseye rings.
 */
export function drawHalo(
  c: Ctx,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  col: readonly number[],
  alpha: number,
  rings = 6,
) {
  if (alpha <= 0.004) return;
  for (let i = rings; i >= 1; i--) {
    const t = i / rings;
    const a = alpha * (1 - t * 0.85) * (0.28 / Math.max(1, rings * 0.34));
    if (a < 0.004) continue;
    const wrx = Math.round(rx * t);
    const wry = Math.round(ry * t);
    c.fillStyle = rgba(col, a);
    for (let dy = -wry; dy <= wry; dy++) {
      const ny = dy / Math.max(1, wry);
      const hw = Math.round(wrx * Math.sqrt(Math.max(0, 1 - ny * ny)));
      if (hw > 0)
        c.fillRect(Math.round(cx - hw), Math.round(cy + dy), hw * 2, 1);
    }
  }
}

/**
 * Build a subtle, tasteful warm lighting layer that adds cozy night atmosphere
 * WITHOUT washing out or fogging the monitor, books, beanbag, or mini-fridge.
 */
export function roomGlow(
  c: Ctx,
  onto: Ctx,
  opts: {
    dark: number;
    deskLampOn: boolean;
    floorLampOn: boolean;
    sx: number;
    sy: number;
    deskTop: number;
    monitorX: number;
    monitorY: number;
    floorLampX: number;
    floorLampY: number;
    floor: number;
    lounge: boolean;
  },
) {
  const {
    dark,
    deskLampOn,
    floorLampOn,
    sx,
    sy,
    deskTop,
    monitorX,
    monitorY,
    floorLampX,
    floorLampY,
    floor,
    lounge,
  } = opts;
  c.clearRect(0, 0, c.canvas.width, c.canvas.height);
  if (dark < 0.2) return;

  const strength = Math.min(1, (dark - 0.15) / 0.7);

  // Desk lamp: delicate warm highlight strip strictly on the wood desk edge + airy narrow cone
  if (deskLampOn) {
    c.fillStyle = rgba(WARM, 0.2 * strength);
    c.fillRect(sx - 18, deskTop, 34, 2);
    c.fillStyle = rgba(WARM, 0.34 * strength);
    c.fillRect(sx - 9, deskTop, 20, 1);
    c.globalCompositeOperation = 'destination-in';
    c.drawImage(onto.canvas, 0, 0);
    c.globalCompositeOperation = 'source-over';

    // Gentle airy cone below shade opening — zero fog over books or monitor
    const drop = Math.max(4, deskTop - sy - 3);
    for (let i = 1; i <= drop; i++) {
      const p = i / drop;
      const hw = Math.round(3 + p * 10);
      c.fillStyle = rgba(WARM, (0.085 - p * 0.065) * strength);
      c.fillRect(Math.round(sx + 4 - hw), sy + 3 + i, hw * 2, 1);
    }
    drawHalo(c, sx + 4, sy + 4, 8, 5, WARM, 0.22 * strength, 4);
  }

  // Faint emerald-teal aura strictly hugging the minimal monitor edges
  drawHalo(c, monitorX + 13, monitorY + 7, 14, 9, TEAL, 0.08 * strength, 4);

  // Floor lamp: soft, tight amber glow hugging the shade + gentle floor kiss
  if (lounge && floorLampOn) {
    const shadeY = floorLampY + 4;
    drawHalo(c, floorLampX, shadeY, 17, 12, AMBER, 0.22 * strength, 6);
    const drop = Math.max(10, floor - shadeY);
    for (let i = 1; i <= drop; i++) {
      const p = i / drop;
      const hw = Math.round(5 + p * 14);
      c.fillStyle = rgba(AMBER, (0.055 - p * 0.048) * strength);
      c.fillRect(Math.round(floorLampX - hw), shadeY + 4 + i, hw * 2, 1);
    }
    drawHalo(c, floorLampX, floor + 4, 15, 4, AMBER, 0.14 * strength, 3);
  }
}

/**
 * Draw delicate rounded twinkling fairy-light bulbs draped across the window frame.
 */
export function drawFairyLights(
  c: Ctx,
  x0: number,
  x1: number,
  top: number,
  panes: number,
  on: boolean,
  dark: number,
  t: number,
) {
  const span = (x1 - x0) / panes;
  for (let i = 0; i < panes; i++) {
    const px0 = Math.round(x0 + span * i);
    const px1 = Math.round(x0 + span * (i + 1));
    const pw = px1 - px0;
    for (let dx = 0; dx <= pw; dx++) {
      const u = dx / Math.max(1, pw);
      const sag = Math.round(Math.sin(u * Math.PI) * 5.2);
      c.fillStyle = 'rgba(20, 24, 34, 0.65)';
      c.fillRect(px0 + dx, top + 1 + sag, 1, 1);
    }
  }
  let idx = 0;
  for (let i = 0; i < panes; i++) {
    const px0 = Math.round(x0 + span * i);
    const px1 = Math.round(x0 + span * (i + 1));
    const pw = px1 - px0;
    const count = Math.max(3, Math.round(pw / 10));
    for (let b = 1; b < count; b++) {
      const u = b / count;
      const bx = Math.round(px0 + u * pw);
      const by = Math.round(top + 2 + Math.sin(u * Math.PI) * 5.2);
      const tw = 0.72 + 0.28 * Math.sin(t / 700 + idx * 1.9);
      const glow = on ? (dark > 0.25 ? dark * tw : 0.06 * tw) : 0;
      if (glow > 0.1) {
        // Soft rounded cross halo (never harsh boxy squares)
        c.fillStyle = `rgba(255, 212, 138, ${(0.16 * glow).toFixed(3)})`;
        c.fillRect(bx - 1, by - 2, 3, 1);
        c.fillRect(bx - 1, by + 2, 3, 1);
        c.fillRect(bx - 2, by - 1, 1, 3);
        c.fillRect(bx + 2, by - 1, 1, 3);
        c.fillStyle = `rgba(255, 232, 174, ${(0.32 * glow).toFixed(3)})`;
        c.fillRect(bx - 1, by, 3, 1);
        c.fillRect(bx, by - 1, 1, 3);
      }
      c.fillStyle = on
        ? dark > 0.25
          ? tw > 0.85
            ? '#FFF9E2'
            : '#FFD882'
          : '#EFE4C8'
        : '#4B4E5C';
      c.fillRect(bx, by, 1, 1);
      idx++;
    }
  }
}
