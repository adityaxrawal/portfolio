import {
  R,
  ctx2d,
  disc,
  flipCanvas,
  mix,
  mkCanvas,
  mkSprite,
  outlineCanvas,
} from './pixel';

export type Vehicle = {
  img: HTMLCanvasElement;
  imgL: HTMLCanvasElement;
  w: number;
  h: number;
  wheels: number[];
  wy: number;
  r: number;
  v: number;
};

const AUTO_ROWS = [
  '....kkkkkkkkkkkkkk....',
  '...kkkkkkkkkkkkkkkkw..',
  '...kii.......dddk.ww..',
  '...kii......ddddk..ww.',
  '...kii......dddk....w.',
  '..yyyyyyyyyyyyyyyyyyy.',
  '..yyyyyyyyyyyyyyyyyyyL',
  '..ggggggggggggggggggg.',
  '..gggggggggggggggggggs',
  '...ggggggggggggggggg..',
];
const AUTO_PAL = {
  k: '#1C1A22',
  i: '#5B4636',
  d: '#2B2026',
  w: '#9FD3E8',
  y: '#F7C51E',
  g: '#2E8B45',
  L: '#FFF4B0',
  s: '#6E6A78',
};

const makeBus = () => {
  const cv = mkCanvas(60, 20);
  const c = ctx2d(cv);
  R(c, 1, 2, 57, 14, '#F2F0F4');
  R(c, 2, 1, 55, 1, '#F2F0F4');
  R(c, 1, 11, 57, 5, '#1F5FB0');
  R(c, 1, 10, 57, 1, '#F5B400');
  for (let x = 6; x < 50; x += 7) {
    R(c, x, 4, 6, 5, '#26303F');
    R(c, x + 2, 6, 2, 3, '#4A3B33');
    R(c, x + 2, 5, 2, 1, '#5C4A3E');
  }
  R(c, 51, 3, 6, 7, '#26303F');
  R(c, 52, 4, 2, 2, '#4C6A86');
  R(c, 50, 1, 7, 2, '#1B1B22');
  R(c, 40, 3, 5, 12, '#BFC4CC');
  R(c, 41, 4, 3, 5, '#26303F');
  R(c, 57, 13, 2, 2, '#FFF4B0');
  R(c, 0, 13, 1, 2, '#E03A3A');
  R(c, 3, 2, 30, 1, '#DAD7DF');
  return outlineCanvas(cv, '#17141D');
};
const makeCar = (col: string) => {
  const cv = mkCanvas(28, 13);
  const c = ctx2d(cv);
  const dk = mix(col, '#000000', 0.2);
  R(c, 1, 6, 26, 5, col);
  R(c, 6, 2, 13, 4, col);
  R(c, 7, 3, 5, 3, '#9FC7DE');
  R(c, 13, 3, 5, 3, '#9FC7DE');
  R(c, 19, 4, 2, 2, '#9FC7DE');
  R(c, 20, 3, 1, 1, col);
  R(c, 1, 9, 26, 1, mix(col, '#000000', 0.3));
  R(c, 26, 7, 1, 1, '#FFF4B0');
  R(c, 1, 7, 1, 1, '#E03A3A');
  R(c, 6, 6, 1, 3, dk);
  R(c, 13, 6, 1, 3, dk);
  return outlineCanvas(cv, '#17141D');
};
const makeScooter = () => {
  const cv = mkCanvas(18, 17);
  const c = ctx2d(cv);
  disc(c, 9.5, 2.5, 2.6, 2.6, '#E2402F');
  R(c, 10, 2, 2, 2, '#2B2F3A');
  R(c, 8, 5, 3, 5, '#3B6FB6');
  R(c, 7, 6, 2, 3, '#3B6FB6');
  R(c, 10, 6, 4, 1, '#C68A5E');
  R(c, 9, 10, 4, 2, '#2B2B33');
  R(c, 4, 10, 6, 3, '#E9E6EE');
  R(c, 13, 6, 2, 6, '#E9E6EE');
  R(c, 12, 5, 3, 1, '#2B2B33');
  R(c, 15, 8, 1, 1, '#FFF4B0');
  return outlineCanvas(cv, '#17141D');
};
const vehicle = (
  img: HTMLCanvasElement,
  wheels: number[],
  wy: number,
  r: number,
  v: number,
): Vehicle => ({
  img,
  imgL: flipCanvas(img),
  w: img.width,
  h: img.height,
  wheels,
  wy,
  r,
  v,
});

type VehicleSprites = {
  auto: Vehicle;
  bus: Vehicle;
  scooter: Vehicle;
  cars: Vehicle[];
};

let sp: VehicleSprites | null = null;

/** The road sprites, made once on first use. */
export const vehicleSprites = (): VehicleSprites => {
  if (!sp) {
    const carCols = [
      '#D94141',
      '#F0EEF2',
      '#3B6FB6',
      '#33313D',
      '#E0A13A',
      '#7A8C99',
    ];
    sp = {
      auto: vehicle(
        mkSprite(AUTO_ROWS, AUTO_PAL, '#17141D'),
        [5, 17],
        12,
        2,
        0.9,
      ),
      bus: vehicle(makeBus(), [11, 47], 17, 3, 0.7),
      scooter: vehicle(makeScooter(), [4, 14], 14, 2, 1.15),
      cars: carCols.map((col) => vehicle(makeCar(col), [6, 21], 11, 2, 1)),
    };
  }
  return sp;
};
