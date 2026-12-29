/** Where things stand in his room, in room pixels (each one `NEAR` art pixels). */
export type Room = {
  /** The room layer's size. */
  w: number;
  h: number;
  /** The floor. */
  floor: number;
  /** The window: its left and right edges, its top and the top of its sill. */
  x0: number;
  x1: number;
  top: number;
  sill: number;
  /** How many panes the window has. */
  panes: number;
  /** Where Aditya sits, and how long his desk is. */
  me: number;
  desk: number;
  /** The narrow layout: fewer panes, a shorter desk, no notebook or sill plant. */
  phone: boolean;
};

/** How many art pixels each room pixel covers: the room is nearer than the city. */
export const NEAR = 3;
/** Clear space between the footer's text and the curtain rod, in room pixels. */
const ROD_GAP = 10;

/**
 * Lay the room out in a layer `w` × `h` room pixels, with the window and
 * desk in its bottom `rows`. Everything is placed from the window and the
 * desk outwards, so it all stays inside the layer at any width.
 */
export function makeRoom(
  w: number,
  h: number,
  rows: number,
  phone: boolean,
): Room {
  const floor = h - 3;
  const x0 = phone ? 4 : Math.max(4, Math.round(w * 0.06));
  const x1 = w - x0;
  const desk = phone ? 46 : 74;
  // He sits a little in from the window's left edge; his desk ends inside it.
  const me = Math.min(phone ? 17 : Math.round(w * 0.28), x1 - desk - 4);
  return {
    w,
    h,
    floor,
    x0,
    x1,
    top: Math.min(h - rows + ROD_GAP, floor - 40),
    sill: floor - 22,
    panes: phone ? 2 : 3,
    me: Math.max(x0 + 12, me),
    desk,
    phone,
  };
}

/** The window in art pixels, for drawing the view behind it. */
export const windowBox = (r: Room) => ({
  x0: r.x0 * NEAR,
  x1: r.x1 * NEAR,
  top: r.top * NEAR,
  sill: r.sill * NEAR,
});

/** Where his desk ends, in art pixels: the city keeps its landmark clear of it. */
export const deskEnd = (r: Room) => (r.me + r.desk) * NEAR;
