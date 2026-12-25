import { useEffect, useRef, type RefObject } from 'react';

import { ctx2d, fitPix, resetFill, type Ctx } from '../engine/pixel';

import { useBoxSize } from './useBoxSize';
import { useFrameLoop } from './useFrameLoop';

type Options = {
  /** Screen pixels per art pixel (rounded to whole device pixels). */
  scale: number;
  /** Called with the scene's size in art pixels whenever the box resizes. */
  build: (w: number, h: number) => void;
  /** Draws one frame. */
  frame: (c: Ctx, now: number) => void;
  /** Element whose visibility runs the loop; defaults to the box itself. */
  loopTarget?: RefObject<Element | null>;
};

/**
 * Everything a pixel-art scene needs from React: a box that is measured, a
 * canvas sized to it in whole art pixels, a rebuild when it resizes, and a
 * frame loop that runs only while the scene is on screen. The header city,
 * the work walk, the post-box street and the footer all use it.
 */
export function usePixelCanvas<T extends HTMLElement = HTMLDivElement>({
  scale,
  build,
  frame,
  loopTarget,
}: Options) {
  const box = useRef<T>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const size = useBoxSize(box);
  const px = useRef(scale);
  const latest = useRef({ build, frame });
  useEffect(() => {
    latest.current = { build, frame };
  });

  useEffect(() => {
    const cv = canvas.current;
    if (!cv || !size.w) return;
    const [w, h, s] = fitPix(cv, scale, size.w, size.h);
    px.current = s;
    latest.current.build(w, h);
    resetFill(ctx2d(cv));
  }, [scale, size.w, size.h]);

  useFrameLoop(loopTarget ?? box, (now) => {
    const cv = canvas.current;
    if (cv?.width) latest.current.frame(ctx2d(cv), now);
  });

  /** Where a pointer event falls, in art pixels and as a 0–1 share of the width. */
  const pointer = (e: {
    clientX: number;
    clientY: number;
    currentTarget: Element;
  }) => {
    const r = e.currentTarget.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) / px.current,
      y: (e.clientY - r.top) / px.current,
      share: r.width ? (e.clientX - r.left) / r.width : 0.5,
    };
  };

  return { box, canvas, size, pointer };
}
