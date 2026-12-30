import { useEffect, useRef, type RefObject } from 'react';

import { ctx2d, fitPix, resetFill, type Ctx } from '../engine/pixel';

import { useBoxSize } from './useBoxSize';
import { useDevicePixelRatio } from './useDevicePixelRatio';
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
  /**
   * Canvas pixels across each art pixel, for scenes with sprites drawn
   * finer than the scene. Drawing still happens in art pixels.
   */
  detail?: number;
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
  detail = 1,
}: Options) {
  const box = useRef<T>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const size = useBoxSize(box);
  const dpr = useDevicePixelRatio();
  const px = useRef(scale);
  const latest = useRef({ build, frame });
  useEffect(() => {
    latest.current = { build, frame };
  });

  // Size the canvas and lay the scene out again whenever the box or the
  // screen's pixel ratio changes. Drawing happens only in the frame loop.
  useEffect(() => {
    const cv = canvas.current;
    if (!cv || !size.w || !size.h) return;
    const [w, h, s] = fitPix(cv, scale, size.w, size.h, detail);
    px.current = s;
    latest.current.build(w, h);
    const c = ctx2d(cv);
    if (c) resetFill(c);
  }, [scale, size.w, size.h, dpr, detail]);

  useFrameLoop(loopTarget ?? box, (now) => {
    const cv = canvas.current;
    // A canvas the browser won't give a context for is left blank.
    const c = cv?.width ? ctx2d(cv) : null;
    if (!c) return;
    // Resizing the canvas resets its state, so set the scale every frame.
    const d = Math.max(1, Math.round(detail));
    c.setTransform(d, 0, 0, d, 0, 0);
    c.imageSmoothingEnabled = false;
    latest.current.frame(c, now);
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
