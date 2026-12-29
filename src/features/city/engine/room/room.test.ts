import { afterEach, describe, expect, test, vi } from 'vitest';

import { createFooter } from '../footerScene';
import type { Ctx } from '../pixel';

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
  // Widths from a small phone to a wide screen, in room pixels.
  const widths = [80, 104, 130, 170, 250, 340, 420, 640];

  test.each(widths)(
    'at %i room pixels wide, everything stays inside the room',
    (w) => {
      const phone = w < 125;
      const rows = 72;
      const r = makeRoom(w, 130, rows, phone);
      expect(r.x0).toBeGreaterThanOrEqual(4);
      expect(r.x1).toBeLessThanOrEqual(w - 4);
      // his desk ends inside the window, so nothing hangs off its end
      expect(r.me + r.desk).toBeLessThan(r.x1);
      expect(r.me).toBeGreaterThan(r.x0);
      // the curtain rod, five pixels above the window, stays clear of the text above it
      expect(r.top - 5).toBeGreaterThan(130 - rows);
      // a window tall enough for the sky, the train and the city
      expect(r.sill - r.top).toBeGreaterThanOrEqual(30);
      expect(r.panes).toBe(phone ? 2 : 3);
    },
  );

  test('the view is placed in art pixels, behind the window', () => {
    const r = makeRoom(200, 130, 72, false);
    const box = windowBox(r);
    expect(box.x0).toBe(r.x0 * NEAR);
    expect(box.sill).toBe(r.sill * NEAR);
    expect(deskEnd(r)).toBe((r.me + r.desk) * NEAR);
  });
});

describe('the room layers', () => {
  test('the room is repainted only when the hour moves to a new five-minute step', () => {
    const calls = new Map<string, number>();
    stubCanvas(calls);
    const draw = createRoomLayers(makeRoom(200, 130, 72, false));
    const out = fakeContext(new Map());
    const repaints = () => calls.get('clearRect') ?? 0;
    draw(out, 0, 12);
    const first = repaints();
    expect(first).toBeGreaterThan(0);
    // the same step, and his typing frames: nothing is painted again
    for (let t = 0; t < 2000; t += 16) draw(out, t, 12 + 1 / 60);
    expect(repaints()).toBe(first);
    // ten minutes later the light has changed
    draw(out, 2000, 12 + 10 / 60);
    expect(repaints()).toBeGreaterThan(first);
  });

  test('without a 2D context the room draws nothing and does not fail', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    const draw = createRoomLayers(makeRoom(200, 130, 72, false));
    const calls = new Map<string, number>();
    expect(() => draw(fakeContext(calls), 0, 22)).not.toThrow();
    expect(calls.size).toBe(0);
  });
});

describe('the footer scene', () => {
  test.each([
    ['a phone', 260, 220, 200, true],
    ['a laptop', 1008, 360, 216, false],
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
