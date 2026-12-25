import { useEffect, type RefObject } from 'react';

/** Number keys 1 to 5 change channel while the section is on screen. */
export function useChannelKeys(
  section: RefObject<HTMLElement | null>,
  setChannel: (i: number) => void,
) {
  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      const el = document.activeElement as HTMLElement | null;
      if (
        !/^[1-5]$/.test(e.key) ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        /INPUT|TEXTAREA|SELECT/.test(el?.tagName ?? '') ||
        el?.isContentEditable
      )
        return;
      const r = section.current?.getBoundingClientRect();
      if (r && r.top < window.innerHeight && r.bottom > 0)
        setChannel(+e.key - 1);
    };
    window.addEventListener('keydown', fn);
    return () => window.removeEventListener('keydown', fn);
  }, [section, setChannel]);
}
