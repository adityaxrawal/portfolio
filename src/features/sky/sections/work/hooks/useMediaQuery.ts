/**
 * @file useMediaQuery.ts
 * @description True while a CSS media query matches, updated live as the
 * window is resized or rotated.
 */
import { useEffect, useState } from 'react';

const matches = (query: string) =>
  typeof window !== 'undefined' && window.matchMedia(query).matches;

export function useMediaQuery(query: string) {
  const [on, setOn] = useState(() => matches(query));
  useEffect(() => {
    const mql = window.matchMedia(query);
    const update = () => setOn(mql.matches);
    update();
    mql.addEventListener('change', update);
    return () => mql.removeEventListener('change', update);
  }, [query]);
  return on;
}
