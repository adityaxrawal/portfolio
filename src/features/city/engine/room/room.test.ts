import { afterEach, describe, expect, test, vi } from 'vitest';

import { createFooter } from '../footerScene';
import type { Ctx } from '../pixel';

import { createRoomAnim } from './animate';

import { NEAR, createRoomLayers, deskEnd, makeRoom, windowBox } from '.';

/** A 2D context that accepts every call and counts them by name. */
function fakeContext(calls: Map<string, number>) {
  const cv = { width: 0, height: 0 };
  const ctx: Record<string | symbol, unknown> = {};
  return new Proxy(ctx, {
    get(_, k) {
      if (k === 'canvas') return cv;
      if (k === 'getImageData')
        return (_x: number, _y: number, w: number, h: number) => ({
          data: new Uint8ClampedArray(w * h * 4),
        });
      if (k in ctx) return ctx[k];
      return (..._args: unknown[]) => {
        calls.set(String(k), (calls.get(String(k)) ?? 0) + 1);
      };
    },
    set(_, k, v) {
      ctx[k] = v;
      return true;
    },
  }) as unknown as Ctx;
}

const stubCanvas = (calls = new Map<string, number>()) =>
  vi
    .spyOn(HTMLCanvasElement.prototype, 'getContext')
    .mockImplementation(() => fakeContext(calls) as never);

afterEach(() => vi.restoreAllMocks());

describe('the room layout', () => {
  // Widths from a small phone to an ultrawide screen, in room pixels.
  const widths = [80, 104, 130, 170, 250, 340, 420, 480, 640];

  test.each(widths)(
    'at %i room pixels wide, everything stays inside the room',
    (w) => {
      const phone = w < 125;
      const rows = phone ? 110 : 146;
      const r = makeRoom(w, rows + 60, rows, phone);
      expect(r.x0).toBeGreaterThanOrEqual(4);
      expect(r.x1).toBeLessThanOrEqual(w - 4);
      // his desk ends inside the window, so nothing hangs off its end
      expect(r.me + r.desk).toBeLessThan(r.x1);
      expect(r.me).toBeGreaterThan(r.x0);
      // the curtain rod, five pixels above the window, stays clear of the text above it
      expect(r.top - 5).toBeGreaterThan(rows + 60 - rows);
      // a big window tall enough for the sky, moon, train, Vidhana Soudha and city
      expect(r.sill - r.top).toBeGreaterThanOrEqual(30);
      // the football sits cleanly inside the room horizontally
      expect(r.anchors.ballX).toBeGreaterThan(r.x0);
      expect(r.anchors.ballX).toBeLessThan(r.x1);
      expect(r.panes).toBe(phone ? 2 : w >= 310 ? 4 : 3);
    },
  );

  test('the view is placed in art pixels, behind the window', () => {
    const r = makeRoom(480, 240, 146, false);
    const box = windowBox(r);
    expect(box.x0).toBe(r.x0 * NEAR);
    expect(box.sill).toBe(r.sill * NEAR);
    expect(deskEnd(r)).toBe((r.me + r.desk) * NEAR);
    expect(r.anchors.leftWall).toBe(true);
    expect(r.anchors.rightWall).toBe(true);
    expect(r.anchors.lounge).toBe(true);
    // Bookshelf + skateboard stay cleanly clear of the left curtain edge.
    expect(r.anchors.shelfX + r.anchors.shelfW + 8).toBeLessThan(r.x0 - 2);
  });
});

describe('the room layers', () => {
  test('the room is repainted only when the hour moves to a new five-minute step', () => {
    const calls = new Map<string, number>();
    stubCanvas(calls);
    const room = createRoomLayers(makeRoom(480, 240, 146, false));
    const out = fakeContext(new Map());
    const repaints = () => calls.get('clearRect') ?? 0;
    room.draw(out, 0, 12);
    const first = repaints();
    expect(first).toBeGreaterThan(0);
    // the same step, and his typing frames: nothing is painted again
    for (let t = 0; t < 2000; t += 16) room.draw(out, t, 12 + 1 / 60);
    expect(repaints()).toBe(first);
    // ten minutes later the light has changed
    room.draw(out, 2000, 12 + 10 / 60);
    expect(repaints()).toBeGreaterThan(first);
  });

  test('clicking the football and lamps triggers interactive states', () => {
    stubCanvas();
    const r = makeRoom(480, 240, 146, false);
    const room = createRoomLayers(r);
    const ballProp = room.hitTest(
      r.anchors.ballX * NEAR,
      (r.anchors.ballY - 5) * NEAR,
    );
    expect(ballProp).toBe('ball');
    expect(room.interact('ball')).toBe('Kicked the football');
    expect(room.interact('deskLamp')).toBe('Desk lamp off');
    expect(room.interact('deskLamp')).toBe('Desk lamp on');
    expect(room.interact('fairy')).toBe('Fairy lights off');
    expect(room.interact('music')).toBe('Turntable paused');
    expect(room.hitTest((r.x0 + 20) * NEAR, (r.top + 6) * NEAR)).toBe('fairy');
    expect(
      room.hitTest(
        (r.anchors.fridgeX + 12) * NEAR,
        (r.anchors.fridgeY - 30) * NEAR,
      ),
    ).toBe('music');
    expect(room.hitTest((r.x0 + 20) * NEAR, (r.top + 6) * NEAR)).toBe('fairy');
    expect(
      room.hitTest(
        (r.anchors.fridgeX + 12) * NEAR,
        (r.anchors.fridgeY - 30) * NEAR,
      ),
    ).toBe('music');
  });

  test('the kicked football travels well beyond the desk across the wider footer', () => {
    const r = makeRoom(480, 240, 146, false);
    const anim = createRoomAnim(r);
    anim.kickBall();
    let maxSpan = 0;
    let maxLift = 0;
    for (let i = 0; i < 120; i++) {
      anim.stepBall(1);
      maxSpan = Math.max(maxSpan, Math.abs(anim.ball.x));
      maxLift = Math.max(maxLift, -anim.ball.y);
    }
    expect(maxSpan).toBeGreaterThan(60);
    expect(maxLift).toBeGreaterThan(80);
  });

  test('without a 2D context the room draws nothing and does not fail', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    const room = createRoomLayers(makeRoom(480, 240, 146, false));
    const calls = new Map<string, number>();
    expect(() => room.draw(fakeContext(calls), 0, 22)).not.toThrow();
    expect(calls.size).toBe(0);
  });
});

describe('the footer scene', () => {
  test.each([
    ['a phone', 260, 260, 214, true],
    ['a laptop', 960, 460, 294, false],
    ['an ultrawide', 1280, 480, 294, false],
  ] as const)(
    'on %s it draws every hour of the day',
    (_, w, h, rows, phone) => {
      stubCanvas();
      const f = createFooter();
      f.build(w, h, rows, phone);
      const c = fakeContext(new Map());
      for (let hr = 0; hr <= 24; hr += 0.25)
        expect(() => f.draw(c, hr * 1000, hr, false)).not.toThrow();
    },
  );

  test('a scene too small to draw is left blank', () => {
    stubCanvas();
    const f = createFooter();
    f.build(30, 20, 20, true);
    const calls = new Map<string, number>();
    f.draw(fakeContext(calls), 16, 12, false);
    expect(calls.size).toBe(0);
  });
});
