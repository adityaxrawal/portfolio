import { useState, type RefObject } from 'react';

/**
 * Like useRef, but the starting value is built once, on the first render,
 * instead of being built and thrown away on every render. Used for the
 * pixel scenes, which are costly to create. A lazy useState initialiser
 * builds the box once; nothing is written during render.
 */
export function useLazyRef<T>(init: () => T): RefObject<T> {
  const [ref] = useState(() => ({ current: init() }));
  return ref;
}
