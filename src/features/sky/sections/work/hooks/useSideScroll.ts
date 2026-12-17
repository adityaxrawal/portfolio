/**
 * @file useSideScroll.ts
 * @description Makes a sideways scroller usable with every input: touch and
 * trackpads scroll it natively, a mouse can drag it, a mouse wheel glides it
 * sideways until the track reaches an end and then hands back to the page,
 * and `step` centres the next or previous ticket for the arrow buttons.
 * Snapping is switched off while the code moves the track and back on after,
 * so the browser settles the nearest ticket in the middle.
 */
import { useCallback, useEffect, type RefObject } from 'react';

/** Pixels the pointer must move before a press counts as a drag. */
const DRAG_START = 6;
/** Share of the remaining wheel distance covered each frame. */
const EASE = 0.2;

export function useSideScroll(
  ref: RefObject<HTMLElement | null>,
  enabled: boolean,
  smooth: boolean,
) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    const free = () => el.classList.add('dragging');
    const settle = () => el.classList.remove('dragging');

    // Mouse drag. Touch and pen already scroll natively, so only mice drag.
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
        free();
        el.setPointerCapture(e.pointerId);
      }
      el.scrollLeft = startLeft - dx;
    };
    const onUp = (e: PointerEvent) => {
      if (!down) return;
      down = false;
      if (!dragging) return;
      settle();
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

    // A vertical wheel glides the track sideways while it still has room,
    // then lets the page scroll on. Trackpad side swipes stay native.
    let goal = -1;
    let frame = 0;
    let idle = 0;
    const glide = () => {
      const gap = goal - el.scrollLeft;
      if (Math.abs(gap) < 1) {
        el.scrollLeft = goal;
        frame = 0;
        return;
      }
      el.scrollLeft += gap * EASE;
      frame = requestAnimationFrame(glide);
    };
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
      const max = el.scrollWidth - el.clientWidth;
      if (max <= 0) return;
      const dy = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY;
      const from = frame ? goal : el.scrollLeft;
      if ((dy < 0 && from <= 0) || (dy > 0 && from >= max - 1)) return;
      e.preventDefault();
      free();
      goal = Math.min(max, Math.max(0, from + dy));
      if (!smooth) el.scrollLeft = goal;
      else if (!frame) frame = requestAnimationFrame(glide);
      window.clearTimeout(idle);
      idle = window.setTimeout(settle, 220);
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    return () => {
      window.clearTimeout(idle);
      cancelAnimationFrame(frame);
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
      settle();
    };
  }, [ref, enabled, smooth]);

  /** Centre the next (1) or previous (-1) ticket. */
  const step = useCallback(
    (dir: 1 | -1) => {
      const el = ref.current;
      if (!el) return;
      const box = el.getBoundingClientRect();
      const mid = box.left + box.width / 2;
      const offsets = Array.from(
        el.querySelectorAll<HTMLElement>('.panel'),
      ).map((p) => {
        const r = p.getBoundingClientRect();
        return r.left + r.width / 2 - mid;
      });
      const by =
        dir > 0
          ? offsets.find((o) => o > 4)
          : [...offsets].reverse().find((o) => o < -4);
      if (by === undefined) return;
      el.scrollBy({ left: by, behavior: smooth ? 'smooth' : 'auto' });
    },
    [ref, smooth],
  );

  return { step };
}
