import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import { useFrameLoop } from './useFrameLoop';

let frames: Map<number, FrameRequestCallback>;
let nextId: number;
let seen: ((entries: { isIntersecting: boolean }[]) => void) | null;
const observed = { disconnects: 0 };

/** Run every frame the loop has asked for. */
const flush = (now: number) => {
  const due = [...frames.values()];
  frames.clear();
  due.forEach((cb) => cb(now));
};

beforeEach(() => {
  frames = new Map();
  nextId = 1;
  seen = null;
  observed.disconnects = 0;
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
    frames.set(nextId, cb);
    return nextId++;
  });
  vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id));
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(cb: (e: { isIntersecting: boolean }[]) => void) {
        seen = cb;
      }
      observe() {}
      disconnect() {
        observed.disconnects++;
      }
    },
  );
});
afterEach(() => vi.unstubAllGlobals());

const target = { current: document.createElement('div') };

describe('the frame loop', () => {
  test('runs only while its element is on screen', () => {
    const frame = vi.fn();
    renderHook(() => useFrameLoop(target, frame));
    expect(frames.size).toBe(0);
    seen?.([{ isIntersecting: true }]);
    flush(16);
    flush(32);
    expect(frame).toHaveBeenCalledTimes(2);
    // scrolled away: no frame is even asked for
    seen?.([{ isIntersecting: false }]);
    expect(frames.size).toBe(0);
    seen?.([{ isIntersecting: true }]);
    expect(frames.size).toBe(1);
  });

  test('a second "on screen" does not start a second loop', () => {
    const frame = vi.fn();
    renderHook(() => useFrameLoop(target, frame));
    seen?.([{ isIntersecting: true }]);
    seen?.([{ isIntersecting: true }]);
    expect(frames.size).toBe(1);
  });

  test('unmounting cancels the next frame and stops watching', () => {
    const frame = vi.fn();
    const { unmount } = renderHook(() => useFrameLoop(target, frame));
    seen?.([{ isIntersecting: true }]);
    unmount();
    expect(frames.size).toBe(0);
    expect(observed.disconnects).toBe(1);
  });

  test('one failing frame does not stop the animation', () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    let n = 0;
    renderHook(() =>
      useFrameLoop(target, () => {
        n++;
        if (n === 1) throw new Error('bad frame');
      }),
    );
    seen?.([{ isIntersecting: true }]);
    flush(16);
    flush(32);
    expect(n).toBe(2);
    err.mockRestore();
  });

  test('uses the newest frame function without restarting', () => {
    const a = vi.fn();
    const b = vi.fn();
    const { rerender } = renderHook(({ f }) => useFrameLoop(target, f), {
      initialProps: { f: a },
    });
    seen?.([{ isIntersecting: true }]);
    rerender({ f: b });
    flush(16);
    expect(a).not.toHaveBeenCalled();
    expect(b).toHaveBeenCalledOnce();
    expect(observed.disconnects).toBe(0);
  });
});
