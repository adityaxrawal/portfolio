/** Where things stand in his room, in room pixels (each one `NEAR` art pixels). */
export type HitBox = {
  x: number;
  y: number;
  w: number;
  h: number;
};

export type RoomProp = 'ball' | 'deskLamp' | 'floorLamp' | 'fairy' | 'music';

export type RoomAnchors = {
  /** Whether there is enough wall width for the left bookshelf, metro map, skateboard. */
  leftWall: boolean;
  /** Whether there is enough wall width for the right clock, jersey, laundry basket. */
  rightWall: boolean;
  /** Whether there is enough interior room width for the right lounge zone (beanbag, coffee table, fridge). */
  lounge: boolean;
  /** Bookshelf center-left x and width. */
  shelfX: number;
  shelfW: number;
  /** Football resting center x and bottom y (on the floor). */
  ballX: number;
  ballY: number;
  /** Low coffee table left x and base y. */
  tableX: number;
  tableY: number;
  /** Beanbag left x and base y. */
  beanbagX: number;
  beanbagY: number;
  /** Floor lamp stem x and shade center y. */
  floorLampX: number;
  floorLampY: number;
  /** Mini-fridge left x and base y. */
  fridgeX: number;
  fridgeY: number;
  /** Wall clock center x, y (only drawn when rightWall). */
  clockX: number;
  clockY: number;
  /** Monitor screen rect (top-left x, y, w, h). */
  monitorX: number;
  monitorY: number;
  /** Steaming mug top-center x, y on coffee table. */
  mugX: number;
  mugY: number;
  /** Sill jar candle x, y. */
  candleX: number;
  candleY: number;
  /** Turntable center x, y (top of mini-fridge). */
  vinylX: number;
  vinylY: number;
  /** Area rug horizontal span. */
  rugX0: number;
  rugX1: number;
};

export type Room = {
  /** The room layer's size. */
  w: number;
  h: number;
  /** The floor line where the wall meets the floorboards. */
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
  /** The narrow layout: fewer panes, a shorter desk, compact floor props. */
  phone: boolean;
  /** Computed anchors for every piece of furniture and bachelor prop. */
  anchors: RoomAnchors;
};

/** How many art pixels each room pixel covers: exact match to FINE=2 for razor-sharp sprites. */
export const NEAR = 2;

/** Clear space between the footer's text and the curtain rod / molding, in room pixels. */
const ROD_GAP = 10;

/**
 * Lay the room out in a layer `w` × `h` room pixels, with the window and
 * furniture in its bottom `rows`. Everything scales cleanly from a narrow
 * phone (80–140 room px) up to an ultrawide monitor (600+ room px).
 */
export function makeRoom(
  w: number,
  h: number,
  rows: number,
  phone: boolean,
): Room {
  // Generous perspective floorboards on real tall canvases; compact in tiny test boxes.
  const tall = rows >= 95;
  const floorDepth = tall ? (phone ? 17 : 23) : 3;
  const floor = h - floorDepth;
  const sillGap = tall ? (phone ? 27 : 31) : 22;
  const sill = floor - sillGap;

  // Keep the window top clear of the text above it and give tall skies when space allows.
  const rodSpace = tall ? 13 : ROD_GAP;
  const minWin = phone ? 32 : 34;
  const top = Math.min(h - rows + rodSpace, sill - minWin);

  // Side walls widen smoothly on laptops/desktops to host the bookshelf, clock, and jersey.
  const leftWall = !phone && w >= 330;
  const rightWall = !phone && w >= 360;
  const x0 = phone
    ? 4
    : leftWall
      ? Math.round(Math.min(60, Math.max(46, w * 0.11)))
      : Math.max(4, Math.round(w * 0.06));
  const x1 = w - x0;
  const winW = x1 - x0;

  // Desk fits Aditya + laptop + cup + notebook + external monitor + books + lamp.
  const wantDesk = phone ? 66 : w >= 300 ? 90 : 74;
  const desk = Math.min(wantDesk, Math.max(44, winW - (phone ? 18 : 26)));

  // Position Aditya on the left third so the center panoramic window stays wide open.
  const wantMe = phone
    ? Math.max(x0 + 12, Math.round(w * 0.18))
    : w >= 320
      ? Math.max(x0 + 22, Math.round(w * 0.22))
      : Math.round(w * 0.24);
  const me = Math.max(x0 + 12, Math.min(wantMe, x1 - desk - 4));

  const panes = phone ? 2 : w >= 310 ? 4 : 3;
  const deskEndX = me + desk;
  const rightRoom = x1 - deskEndX;
  const lounge = !phone && rightRoom >= 112;

  const deskTopY = floor - 18;
  const monitorX = phone ? me + 25 : me + 34;
  const monitorY = deskTopY - (phone ? 15 : 17);

  // Anchor the bachelor lounge props gracefully in the open right side of the window.
  const fridgeX = lounge ? x1 - 24 : x1 - 22;
  const floorLampX = lounge ? fridgeX - 15 : x1 - 10;
  const beanbagX = lounge ? floorLampX - 36 : x1 - 36;
  const tableX = lounge
    ? Math.max(deskEndX + 26, beanbagX - 32)
    : deskEndX + 10;
  const tableY = floor + (tall ? 9 : 1);
  const beanbagY = floor + (tall ? 3 : 0);
  const fridgeY = floor + (tall ? 2 : 0);

  // Foreground rug and iconic interactive football sit front-center in full view.
  const rugX0 = Math.max(x0 + 6, phone ? Math.round(w * 0.12) : deskEndX - 6);
  const rugX1 = Math.min(
    x1 - 4,
    phone ? w - 8 : lounge ? beanbagX + 34 : x1 - 6,
  );
  const ballX = phone
    ? Math.min(w - 14, deskEndX + Math.max(10, Math.round(rightRoom * 0.5)))
    : lounge
      ? Math.round(deskEndX + (tableX - deskEndX) * 0.52 + 6)
      : Math.min(x1 - 12, deskEndX + 18);
  const ballY = floor + (tall ? (phone ? 12 : 16) : 1);

  const anchors: RoomAnchors = {
    leftWall,
    rightWall,
    lounge,
    shelfX: Math.max(3, Math.round((x0 - 34) * 0.2)),
    shelfW: 26,
    ballX,
    ballY,
    tableX,
    tableY,
    beanbagX,
    beanbagY,
    floorLampX,
    floorLampY: floor - 45,
    fridgeX,
    fridgeY,
    clockX: x1 + Math.round((w - x1) * 0.5),
    clockY: Math.max(top + 14, top + 18),
    monitorX,
    monitorY,
    mugX: tableX + 26,
    mugY: tableY - 12,
    candleX: x0 + 9,
    candleY: sill,
    vinylX: fridgeX + 11,
    vinylY: fridgeY - 26,
    rugX0,
    rugX1,
  };

  return {
    w,
    h,
    floor,
    x0,
    x1,
    top,
    sill,
    panes,
    me,
    desk,
    phone,
    anchors,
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

/** Interactive click targets inside the room, in room pixels. */
export function propHitBoxes(
  r: Room,
  ballOffsetX = 0,
  ballOffsetY = 0,
): Record<RoomProp, HitBox | null> {
  const a = r.anchors;
  const deskTopY = r.floor - 18;
  const lx = r.me + r.desk - 8;
  return {
    ball: {
      x: a.ballX + ballOffsetX - 9,
      y: a.ballY + ballOffsetY - 14,
      w: 19,
      h: 19,
    },
    deskLamp: {
      x: lx - 14,
      y: deskTopY - 22,
      w: 22,
      h: 24,
    },
    floorLamp: a.lounge
      ? {
          x: a.floorLampX - 10,
          y: a.floorLampY - 4,
          w: 22,
          h: 20,
        }
      : null,
    fairy: {
      x: r.x0 + 2,
      y: r.top - 1,
      w: Math.max(12, r.x1 - r.x0 - 4),
      h: 10,
    },
    music: a.lounge
      ? {
          x: a.fridgeX,
          y: a.fridgeY - 36,
          w: 22,
          h: 14,
        }
      : null,
  };
}
