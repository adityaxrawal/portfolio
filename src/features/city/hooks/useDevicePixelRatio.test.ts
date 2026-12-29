import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { useDevicePixelRatio } from './useDevicePixelRatio';

const setRatio = (v: number) =>
  Object.defineProperty(window, 'devicePixelRatio', {
    value: v,
    configurable: true,
  });

afterEach(() => {
  setRatio(1);
  vi.unstubAllGlobals();
});

describe('the device pixel ratio', () => {
  test('follows a move to another screen, and stops listening when unmounted', () => {
    const queries: { listeners: Set<() => void> }[] = [];
    vi.stubGlobal('matchMedia', () => {
      const q = { listeners: new Set<() => void>() };
      queries.push(q);
      return {
        addEventListener: (_: string, fn: () => void) => q.listeners.add(fn),
        removeEventListener: (_: string, fn: () => void) =>
          q.listeners.delete(fn),
      };
    });
    setRatio(2);
    const { result, unmount } = renderHook(() => useDevicePixelRatio());
    expect(result.current).toBe(2);
    setRatio(1);
    act(() => queries[queries.length - 1]?.listeners.forEach((fn) => fn()));
    expect(result.current).toBe(1);
    unmount();
    expect(queries.every((q) => q.listeners.size === 0)).toBe(true);
  });

  test('follows page zoom, which arrives as a resize', () => {
    setRatio(1);
    const { result } = renderHook(() => useDevicePixelRatio());
    setRatio(1.25);
    act(() => {
      window.dispatchEvent(new Event('resize'));
    });
    expect(result.current).toBe(1.25);
  });
});
