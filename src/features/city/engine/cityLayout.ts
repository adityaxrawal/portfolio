import { pxScale } from './pixel';

/** Art pixels per screen pixel for the city strips (header and footer). */
export const CITY_SCALE = 1.5;
/** Height on a laptop-wide screen (a MacBook), in CSS px. */
const TALL = 200;
/** The width at which the strip reaches its full height; narrower screens scale down. */
const FULL_AT = 1440;
/** Fewest scene rows that still fit the station sign, metro, trees and both lanes. */
const MIN_ROWS = 100;
/** On tablets the top bar sits above the MG ROAD sign, so keep extra sky clearance. */
const TABLET_ROWS = 122;
const TABLET_W = 960;
/** On phones the header bar covers the top of the sky, so keep a little more of it. */
const PHONE_ROWS = 126;
const PHONE_W = 560;

/** 200 px on a laptop, proportionally shorter on narrower screens, never too short for the scene. */
export const cityHeight = (width: number) => {
  const want = width ? Math.min(TALL, (TALL * width) / FULL_AT) : TALL;
  const rows =
    width && width < PHONE_W
      ? PHONE_ROWS
      : width && width < TABLET_W
        ? TABLET_ROWS
        : MIN_ROWS;
  return Math.round(Math.max(want, rows * pxScale(CITY_SCALE)));
};
