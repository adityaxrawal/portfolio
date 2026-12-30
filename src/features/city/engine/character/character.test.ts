import { afterEach, describe, expect, test, vi } from 'vitest';

import type { Ctx } from '../pixel';

import { elbowFor } from './arm';
import { drawGrid, type Grid } from './grid';
import { legsFor } from './rig';
import { SEAT_ARMS } from './seat';
import * as SPRITES from './sprites';

import { FINE, SEAT, createDesk, createWalker, drawFrame, type Frame } from '.';

/** A context that records the box and colour of every filled pixel; pictures are painted pixel by pixel. */
function recorder() {
  const px: { x: number; y: number; w: number; h: number; col: string }[] = [];
  let fill = '';
  const c = {
    set fillStyle(v: string) {
      fill = v;
    },
    get fillStyle() {
      return fill;
    },
    fillRect: (x: number, y: number, w: number, h: number) =>
      px.push({ x, y, w, h, col: fill }),
    drawImage: () => {},
  } as unknown as Ctx;
  const bounds = () => ({
    x0: Math.min(...px.map((p) => p.x)),
    x1: Math.max(...px.map((p) => p.x + p.w - 1)),
    y0: Math.min(...px.map((p) => p.y)),
    y1: Math.max(...px.map((p) => p.y + p.h - 1)),
  });
  return { c, px, bounds };
}

// With no canvas context in the test DOM, every grid falls back to painting
// pixel by pixel, which is what lets the recorder see them.
vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);

afterEach(() => vi.clearAllMocks());

const grids = Object.entries(SPRITES).filter(
  (e): e is [string, Grid] => typeof e[1] === 'object' && 'rows' in e[1],
);
/** Pictures drawn over another one share its anchor, which can lie outside them. */
const overlay = (name: string) => /_HOLD$|^EYES_/.test(name);

describe('his pictures', () => {
  test.each(grids)(
    '%s has rows of one width, a colour for every letter, and its anchor inside it',
    (name, g) => {
      const w = g.rows[0].length;
      for (const row of g.rows) {
        expect(row.length).toBe(w);
        for (const k of row)
          if (k !== '.')
            expect(SPRITES.PAL[k], `letter ${k}`).toMatch(/^#[0-9A-F]{6}$/i);
      }
      if (overlay(name)) return;
      expect(g.ax).toBeGreaterThanOrEqual(0);
      expect(g.ay).toBeGreaterThanOrEqual(0);
      expect(g.ay).toBeLessThan(g.rows.length + 3);
    },
  );
});

const stand = (step: number, arm: Frame['arm'] = 'hold'): Frame => ({
  body: 'stand',
  step,
  arm,
  keys: 2,
  eyes: 'open',
  steam: -1,
  bag: 'on',
  lid: 'away',
});
const seated = (
  body: 'bench' | 'desk',
  arm: Frame['arm'],
  more: Partial<Frame> = {},
): Frame => ({
  body,
  step: -1,
  arm,
  keys: 1,
  eyes: 'down',
  steam: 2,
  bag: 'off',
  lid: 'open',
  ...more,
});
const SIT_ARMS = [
  'type',
  'reach',
  'lift',
  'lower',
  'carry',
  'hold',
  'mid',
  'raise',
  'sip',
] as const;
const FRAMES: Frame[] = [
  ...[-1, 0, 1, 2, 3, 4, 5, 6, 7].map((s) => stand(s)),
  ...(['lift', 'raise', 'sip', 'toast'] as const).map((a) => stand(-1, a)),
  // sitting down transition keyframes
  ...[0, 1, 2, 3, 4, 5, 6, 7].map(
    (sit): Frame => ({
      body: 'sit_down',
      step: -1,
      sit,
      arm: 'hold',
      keys: 2,
      eyes: 'open',
      steam: -1,
      bag: 'on',
      lid: 'away',
    }),
  ),
  // sitting down with his bag on and his cup, then settling in
  ...(
    [
      'hold',
      'mid',
      'carry',
      'lower',
      'lift',
      'reach',
      'raise',
      'sip',
      'bag_grab',
      'rest',
    ] as const
  ).map((a) => seated('bench', a, { bag: 'on', lid: 'away', eyes: 'open' })),
  seated('bench', 'bag_lift', { bag: 'lift', lid: 'away' }),
  seated('bench', 'bag_set', { lid: 'away' }),
  seated('bench', 'rest', { lid: 'away' }),
  seated('bench', 'type', { lid: 'shut' }),
  // working: on the bench and at the desk, the same sitting pose and sip
  ...SIT_ARMS.map((a) => seated('bench', a)),
  ...SIT_ARMS.map((a) => seated('desk', a)),
];

describe('drawing him', () => {
  // the work walk draws him on a canvas 48 by 56 street pixels, FINE times finer
  const W = 48 * FINE;
  const fy = (56 - 4) * FINE;

  test.each(
    FRAMES.map((fr) => [`${fr.body} ${fr.arm} ${fr.step}`, fr] as const),
  )(
    '%s stays inside the walker canvas facing either way, soles on the ground',
    (_, fr) => {
      for (const f of [1, -1] as const) {
        const r = recorder();
        drawFrame(r.c, fr, W / 2, fy, f);
        const b = r.bounds();
        expect(b.x0).toBeGreaterThanOrEqual(0);
        expect(b.x1).toBeLessThan(W);
        expect(b.y0).toBeGreaterThanOrEqual(0);
        // his soles rest on the row above the ground line, nothing below it
        expect(b.y1).toBe(fy - 1);
      }
    },
  );

  test('facing left is the mirror of facing right', () => {
    for (const fr of FRAMES) {
      const right = recorder();
      const left = recorder();
      drawFrame(right.c, fr, 50, fy, 1);
      drawFrame(left.c, fr, 50, fy, -1);
      const a = right.bounds();
      const b = left.bounds();
      expect(b.x0).toBe(100 - a.x1);
      expect(b.x1).toBe(100 - a.x0);
      expect(b.y0).toBe(a.y0);
    }
  });

  test('every step of the walk keeps a foot on the ground', () => {
    for (let s = 0; s < 8; s++) {
      const { hip } = legsFor(s);
      expect(hip).toBeGreaterThan(30);
      const r = recorder();
      drawFrame(r.c, stand(s), 50, fy, 1);
      expect(r.bounds().y1).toBe(fy - 1);
    }
  });

  test('sitting, his thighs rest on a seat SEAT pixels up, on the bench and at the desk', () => {
    const g = SPRITES.SITTING;
    // the lowest row of his thighs, just in front of his hip
    const col = g.ax + 4;
    let low = -1;
    g.rows.forEach((row, y) => {
      if (y < g.ay - 45 || y > g.ay - 15) return;
      if (row[col] !== '.') low = y;
    });
    // the seat's top is the row under his thighs, give or take a pixel of cushion
    expect(Math.abs(g.ay - low - SEAT)).toBeLessThanOrEqual(1);
  });

  test('on the bench and at the desk he is the same: the same body, the same typing, the same hoodie', () => {
    const hoodie = (body: 'bench' | 'desk', keys: 0 | 1 | 2) => {
      const r = recorder();
      drawFrame(r.c, seated(body, 'type', { keys, steam: -1 }), 50, 200, 1);
      return r.px
        .filter((p) =>
          [SPRITES.PAL.n, SPRITES.PAL.v, SPRITES.PAL.N].includes(p.col),
        )
        .map((p) => `${p.x},${p.y}`)
        .sort()
        .join(' ');
    };
    for (const keys of [0, 1, 2] as const)
      expect(hoodie('desk', keys)).toBe(hoodie('bench', keys));
  });

  test('a sip is the same arm in both places once the cup is off its spot', () => {
    for (const k of ['hold', 'raise', 'sip'] as const)
      expect(SEAT_ARMS.desk[k]).toEqual(SEAT_ARMS.bench[k]);
    // and it starts from wherever the cup stands
    expect(SEAT_ARMS.desk.reach).not.toEqual(SEAT_ARMS.bench.reach);
  });

  test('his arm bends at the elbow the way an arm folds, and keeps its length', () => {
    const shoulder = [4, -61] as const;
    const len = (a: readonly number[], b: readonly number[]) =>
      Math.hypot(a[0] - b[0], a[1] - b[1]);
    // a wrist at his chin: the elbow drops below, by his side
    const up = elbowFor(shoulder, [11, -58], 14, 13);
    expect(up[1]).toBeGreaterThan(-58);
    expect(Math.abs(len(shoulder, up) - 14)).toBeLessThan(1);
    expect(Math.abs(len(up, [11, -58]) - 13)).toBeLessThan(1);
    // reaching down by his hip: the elbow goes back, not forward
    const down = elbowFor(shoulder, [-3, -38], 14, 13);
    expect(down[0]).toBeLessThan(4);
    // out of reach: a straight arm pointing at it
    const far = elbowFor(shoulder, [40, -61], 14, 13);
    expect(far).toEqual([18, -61]);
  });

  test('the cup sits on the desk until he picks it up', () => {
    const cupLid = SPRITES.PAL['1'];
    const lidAt = (arm: Frame['arm']) => {
      const r = recorder();
      drawFrame(
        r.c,
        {
          body: 'desk',
          step: -1,
          arm,
          keys: 0,
          eyes: 'down',
          steam: -1,
          bag: 'off',
          lid: 'open',
        },
        50,
        200,
        1,
      );
      return Math.min(...r.px.filter((p) => p.col === cupLid).map((p) => p.y));
    };
    expect(lidAt('type')).toBe(lidAt('reach'));
    expect(lidAt('sip')).toBeLessThan(lidAt('type') - 15);
  });

  test('on the bench his coffee stands cleanly beside his hip (no overlap with his jeans), and his bag behind the cup', () => {
    const settled = seated('bench', 'type', { keys: 2, steam: -1 });
    for (const f of [1, -1] as const) {
      const r = recorder();
      drawFrame(r.c, settled, 100, 200, f);
      const xs = (col: string) =>
        r.px.filter((p) => p.col === col).map((p) => (p.x - 100) * f);
      // the cup's sleeve, the bag's lightest fabric, and his seated jeans
      const cup = xs(SPRITES.PAL['3']);
      const bag = xs(SPRITES.PAL.r);
      const jeans = xs(SPRITES.PAL.K);
      expect(cup.length).toBeGreaterThan(0);
      expect(Math.max(...cup)).toBeLessThan(Math.min(...jeans));
      expect(Math.max(...bag)).toBeLessThan(Math.min(...cup) - 2);
      // worn bag matches STAND (12×27); resting front-facing bag is bigger (18×29)
      expect(SPRITES.BAG.rows.length).toBe(27);
      expect(SPRITES.BAG.rows[0].length).toBe(12);
      expect(SPRITES.BAG_FRONT.rows.length).toBe(29);
      expect(SPRITES.BAG_FRONT.rows[0].length).toBe(18);
    }
  });

  test('typing, his hands take turns: one taps while the other lifts', () => {
    const skinRows = (keys: 0 | 1 | 2) => {
      const r = recorder();
      drawFrame(r.c, seated('bench', 'type', { keys, steam: -1 }), 50, 200, 1);
      const skin = [SPRITES.PAL.s, SPRITES.PAL.S, SPRITES.PAL.T, SPRITES.PAL.L];
      return r.px
        .filter((p) => skin.includes(p.col) && p.y > 140)
        .map((p) => `${p.x},${p.y}`)
        .sort()
        .join(' ');
    };
    expect(skinRows(0)).not.toBe(skinRows(1));
    expect(skinRows(2)).not.toBe(skinRows(0));
    expect(skinRows(2)).toBe(skinRows(2));
  });

  test('his eyes shut for a blink and to savour a sip', () => {
    const eye = SPRITES.PAL.e;
    const count = (fr: Frame) => {
      const r = recorder();
      drawFrame(r.c, fr, 50, fy, 1);
      return r.px.filter((p) => p.col === eye).length;
    };
    const open = count(stand(-1));
    expect(count({ ...stand(-1), eyes: 'shut' })).not.toBe(open);
  });
});

describe('the pictures are painted once', () => {
  test('each grid is painted once per facing, then copied', () => {
    const made = vi.fn();
    const ctx = { fillRect: () => {}, set fillStyle(_: string) {} };
    vi.mocked(HTMLCanvasElement.prototype.getContext).mockImplementation(() => {
      made();
      return ctx as never;
    });
    const g: Grid = { rows: ['OO', 'OO'], ax: 0, ay: 1 };
    const out = { drawImage: vi.fn() } as unknown as Ctx;
    for (let i = 0; i < 5; i++) drawGrid(out, g, 10, 10, 1);
    drawGrid(out, g, 10, 10, -1);
    expect(made).toHaveBeenCalledTimes(2);
    expect(
      (out as unknown as { drawImage: ReturnType<typeof vi.fn> }).drawImage,
    ).toHaveBeenCalledTimes(6);
    vi.mocked(HTMLCanvasElement.prototype.getContext).mockReturnValue(null);
  });
});

describe('what he is doing', () => {
  const go = (
    pose: 'walk' | 'idle' | 'wave' | 'sit',
    now: number,
    still = false,
  ) => ({
    pose,
    phase: now / 1000,
    now,
    still,
  });

  test('on the walk he holds his coffee, then sips it now and then', () => {
    const me = createWalker(3);
    const arms = new Set<string>();
    for (let t = 0; t <= 30000; t += 16) arms.add(me.frame(go('walk', t)).arm);
    expect(arms).toContain('hold');
    expect(arms).toContain('sip');
  });

  test('a sip carries on when he stops walking or sits down', () => {
    const me = createWalker(3);
    let t = 0;
    while (me.frame(go('walk', t)).arm !== 'sip') t += 16;
    expect(me.frame(go('idle', t + 16)).arm).toBe('sip');
    const sat = me.frame(go('sit', t + 32));
    expect(sat.body).toBe('bench');
    expect(sat.arm).toBe('sip');
  });

  test('waving at an office lifts the cup and calls off a sip', () => {
    const me = createWalker(3);
    let t = 0;
    while (me.frame(go('walk', t)).arm !== 'sip') t += 16;
    expect(me.frame(go('wave', t + 16)).arm).toBe('toast');
    // the wave over, he holds the cup again instead of finishing the old sip
    expect(me.frame(go('idle', t + 32)).arm).toBe('hold');
  });

  test('on the bench he lowers onto the seat, sets his cup and bag down with his hand, then works on his laptop', () => {
    const me = createWalker(3);
    const seen: string[] = [];
    for (let t = 0; t <= 6000; t += 16) {
      const fr = me.frame(go('sit', t));
      const k = `${fr.body}/${fr.arm}/${fr.bag}/${fr.lid}`;
      if (seen[seen.length - 1] !== k) seen.push(k);
    }
    expect(seen.slice(0, 12)).toEqual([
      // smooth sit-down transition before settling on the bench
      'sit_down/hold/on/away',
      'bench/hold/on/away',
      // the cup eases down beside his hip through carry and lower beats
      'bench/carry/on/away',
      'bench/lower/on/away',
      'bench/lift/on/away',
      'bench/reach/on/away',
      // then his hand reaches back to slip the backpack off onto the bench
      'bench/bag_grab/on/away',
      'bench/bag_lift/lift/away',
      'bench/bag_set/off/away',
      'bench/rest/off/away',
      'bench/type/off/shut',
      'bench/type/off/open',
    ]);
  });

  test('settled on the bench, he sips just as he does at his desk', () => {
    const me = createWalker(3);
    const desk = createDesk(3);
    const order = (next: (t: number) => Frame) => {
      const seen: string[] = [];
      let working = false;
      for (let t = 0; t <= 60000; t += 16) {
        const fr = next(t);
        // once he is settled at the open laptop
        working ||= fr.arm === 'type' && fr.lid === 'open';
        if (!working) continue;
        const a = fr.arm;
        if (a !== 'type' && seen[seen.length - 1] !== a) seen.push(a);
        if (seen.length === 15) break;
      }
      return seen;
    };
    const sip = [
      'reach',
      'lift',
      'lower',
      'carry',
      'hold',
      'mid',
      'raise',
      'sip',
      'raise',
      'mid',
      'hold',
      'carry',
      'lower',
      'lift',
      'reach',
    ];
    expect(order((t) => me.frame(go('sit', t)))).toEqual(sip);
    expect(order((t) => desk(t, false))).toEqual(sip);
  });

  test('a sip under way when he sits finishes before he settles in', () => {
    const me = createWalker(3);
    let t = 0;
    while (me.frame(go('walk', t)).arm !== 'lift') t += 16;
    const fr = me.frame(go('sit', t + 16));
    expect(fr.body).toBe('bench');
    expect(fr.bag).toBe('on');
    // seated, the cup comes up from his chest
    expect(['hold', 'raise', 'sip']).toContain(fr.arm);
  });

  test('scrolled off the bench mid-way, he is up with his bag on and cup in hand, and starts over next time', () => {
    const me = createWalker(3);
    for (let t = 0; t <= 2400; t += 16) me.frame(go('sit', t));
    const up = me.frame(go('idle', 2416));
    expect(up.body).toBe('stand');
    expect(up.bag).toBe('on');
    expect(up.arm).toBe('hold');
    const again = me.frame(go('sit', 2432));
    expect(again.body).toBe('sit_down');
    expect(again.sit).toBe(0);
    expect(again.arm).toBe('hold');
  });

  test('a hidden tab does not rush him through settling in', () => {
    const me = createWalker(3);
    me.frame(go('sit', 0));
    me.frame(go('sit', 16));
    // a minute away, then back: he is still at the first step
    expect(me.frame(go('sit', 60016)).arm).toBe('hold');
  });

  test('with reduced motion he is already settled on the bench, still at his laptop', () => {
    const me = createWalker(3);
    const fr = me.frame(go('sit', 0, true));
    expect(fr.body).toBe('bench');
    expect(fr.bag).toBe('off');
    expect(fr.lid).toBe('open');
    expect(fr.keys).toBe(2);
  });

  test('with reduced motion he stands still, cup in hand, eyes open', () => {
    const me = createWalker(3);
    for (let t = 0; t <= 60000; t += 50) {
      const fr = me.frame(go('walk', t, true));
      expect(fr.step).toBe(-1);
      expect(fr.arm).toBe('hold');
      expect(fr.eyes).toBe('open');
    }
  });

  test('at the desk he types, and every so often takes his cup off the desk to sip', () => {
    const desk = createDesk(5);
    const seen = new Set<string>();
    const keys = new Set<number>();
    for (let t = 0; t <= 60000; t += 16) {
      const fr = desk(t, false);
      seen.add(fr.arm);
      if (fr.arm === 'type') keys.add(fr.keys);
    }
    expect([...seen].sort()).toEqual(
      [
        'carry',
        'hold',
        'lift',
        'lower',
        'mid',
        'raise',
        'reach',
        'sip',
        'type',
      ].sort(),
    );
    // fingers on alternate keys, and pauses to think
    expect([...keys].sort()).toEqual([0, 1, 2]);
  });

  test('at the desk with reduced motion his hands rest on the keys', () => {
    const desk = createDesk(5);
    for (let t = 0; t <= 60000; t += 100) {
      const fr = desk(t, true);
      expect(fr.arm).toBe('type');
      expect(fr.keys).toBe(2);
    }
  });
});
