/**
 * @file heroScene.ts
 * @description Fixed layout of the hero sky: cloud layers and lens-flare
 * ghosts. Pure decoration, no content.
 */
export interface CloudSpec {
  y: number;
  w: number;
  d: number;
  p: number;
  o?: number;
}

/** Back to front. `depth` is how far a layer moves with the pointer. */
export const CLOUD_LAYERS: {
  cls: string;
  depth: number;
  clouds: CloudSpec[];
}[] = [
  {
    cls: 'l3',
    depth: 6,
    clouds: [
      { y: 12, w: 260, d: 120, p: 0.1, o: 0.75 },
      { y: 22, w: 200, d: 140, p: 0.45, o: 0.7 },
      { y: 8, w: 300, d: 130, p: 0.75, o: 0.65 },
      { y: 30, w: 180, d: 150, p: 0.95, o: 0.6 },
    ],
  },
  {
    cls: 'l2',
    depth: 14,
    clouds: [
      { y: 34, w: 380, d: 80, p: 0.05 },
      { y: 18, w: 320, d: 90, p: 0.35 },
      { y: 44, w: 300, d: 85, p: 0.6 },
      { y: 26, w: 420, d: 95, p: 0.85 },
    ],
  },
  {
    cls: 'l1',
    depth: 26,
    clouds: [
      { y: 66, w: 560, d: 55, p: 0.15, o: 0.95 },
      { y: 74, w: 640, d: 62, p: 0.55, o: 0.95 },
      { y: 70, w: 480, d: 58, p: 0.88, o: 0.9 },
    ],
  },
];

/** Lens flare ghosts: position along the sun→centre line, radius, colour. */
export const FLARE: [number, number, string, boolean][] = [
  [0.32, 26, 'rgba(255,240,200,.22)', false],
  [0.52, 12, 'rgba(160,220,255,.35)', false],
  [0.74, 54, 'rgba(255,214,150,.10)', true],
  [0.98, 18, 'rgba(140,200,255,.28)', false],
  [1.22, 80, 'rgba(255,230,190,.08)', true],
  [1.42, 30, 'rgba(190,230,255,.18)', false],
];
