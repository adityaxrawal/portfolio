import { useEffect, useState } from 'react';

/** Whether a CSS media query matches, updated as the window changes. */
export function useMediaQuery(query: string) {
  const get = () =>
    typeof window !== 'undefined' && !!window.matchMedia?.(query).matches;
  const [matches, setMatches] = useState(get);
  useEffect(() => {
    const mq = window.matchMedia?.(query);
    if (!mq) return;
    const on = () => setMatches(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return matches;
}

/** Phone-width screens, where the layout goes to a single column. */
export const PHONE = '(max-width: 720px)';
/** Phones and touch screens: no mouse cursor for the cursor buddy to follow. */
export const NO_CURSOR = '(hover: none), (max-width: 720px)';
