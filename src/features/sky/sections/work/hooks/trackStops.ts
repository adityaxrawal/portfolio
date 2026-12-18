/**
 * @file trackStops.ts
 * @description Pure helpers for the flight log's stepped travel. Each ticket
 * has a stop where its left edge meets the column's left edge (the last stop
 * leaves the final card flush right). Page scroll is split into equal
 * segments between stops; the track holds still at each stop and eases
 * across the middle of each segment, so a whole ticket is in view at rest.
 */

/** Share of each segment spent holding still, split across both ends. */
const HOLD = 0.4;

/** Left offsets of each panel inside the track, clamped to the travel. */
export function measureStops(track: HTMLElement, run: number): number[] {
  // The track's left padding lines the first ticket up with the column.
  const pad = parseFloat(getComputedStyle(track).paddingLeft) || 0;
  const left = track.getBoundingClientRect().left + pad;
  const raw = Array.from(track.querySelectorAll<HTMLElement>('.panel')).map(
    (p) => Math.min(run, Math.max(0, p.getBoundingClientRect().left - left)),
  );
  const stops: number[] = [];
  raw.forEach((s) => {
    if (!stops.length || s - stops[stops.length - 1] > 2) stops.push(s);
  });
  if (!stops.length || stops[0] > 0) stops.unshift(0);
  if (stops[stops.length - 1] < run - 2) stops.push(run);
  return stops;
}

const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

/** Track offset for page progress `p` (0..1). */
export function offsetAt(stops: number[], p: number): number {
  const n = stops.length - 1;
  if (n <= 0) return 0;
  const f = Math.min(n, Math.max(0, p * n));
  const i = Math.min(n - 1, Math.floor(f));
  const t = f - i;
  const h = HOLD / 2;
  const move = t <= h ? 0 : t >= 1 - h ? 1 : easeInOut((t - h) / (1 - HOLD));
  return stops[i] + (stops[i + 1] - stops[i]) * move;
}

/** Page progress (0..1) that rests on stop `i`. */
export const progressOfStop = (stops: number[], i: number) =>
  stops.length > 1 ? i / (stops.length - 1) : 0;
