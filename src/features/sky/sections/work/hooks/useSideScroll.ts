/**
 * @file useSideScroll.ts
 * @description Makes a sideways scroller usable with every input: touch and
 * trackpads scroll it natively, a mouse can drag it, a mouse wheel turns into
 * sideways movement until the track reaches an end, and `step` moves it one
 * panel left or right for the arrow buttons.
 */
import { useCallback, useEffect, type RefObject } from 'react';

/** Pixels the pointer must move before a press counts as a drag. */
const DRAG_START = 6;

export function useSideScroll(
  ref: RefObject<HTMLElement | null>,
  enabled: boolean,
) {
  // Mouse drag. Touch and pen already scroll natively, so only mice drag.
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    let startX = 0;
    let startLeft = 0;
    let down = false;
    let dragging = false;

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true;
      dragging = false;
      startX = e.clientX;
      startLeft = el.scrollLeft;
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (!dragging && Math.abs(dx) < DRAG_START) return;
      if (!dragging) {
        dragging = true;
        el.classList.add('dragging');
        el.setPointerCapture(e.pointerId);
      }
      el.scrollLeft = startLeft - dx;
    };
    const onUp = (e: PointerEvent) => {
      if (!down) return;
      down = false;
      if (!dragging) return;
      el.classList.remove('dragging');
      if (el.hasPointerCapture(e.pointerId)) {
        el.releasePointerCapture(e.pointerId);
      }
      // Swallow the click that ends a drag so links inside don't open.
      const stop = (ev: MouseEvent) => {
        ev.preventDefault();
        ev.stopPropagation();
      };
      el.addEventListener('click', stop, { capture: true, once: true });
      setTimeout(() => el.removeEventListener('click', stop, true), 0);
    };

    // A vertical wheel moves the track sideways while it still has room,
    // then lets the page scroll on. Trackpad side swipes stay native.
    let idle = 0;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
      const max = el.scrollWidth - el.clientWidth;
      const dy = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY;
      if (max <= 0) return;
      if (
        (dy < 0 && el.scrollLeft <= 0) ||
        (dy > 0 && el.scrollLeft >= max - 1)
      )
        return;
      e.preventDefault();
      el.classList.add('dragging');
      el.scrollLeft += dy;
      window.clearTimeout(idle);
      idle = window.setTimeout(() => el.classList.remove('dragging'), 160);
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    return () => {
      window.clearTimeout(idle);
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
      el.classList.remove('dragging');
    };
  }, [ref, enabled]);

  /** Scroll one panel's width left (-1) or right (1). */
  const step = useCallback(
    (dir: 1 | -1) => {
      const el = ref.current;
      if (!el) return;
      const panel = el.querySelector<HTMLElement>('.panel:not(.intro)');
      const by = (panel?.offsetWidth ?? el.clientWidth * 0.8) + 26;
      el.scrollBy({ left: dir * by, behavior: 'smooth' });
    },
    [ref],
  );

  return { step };
}
