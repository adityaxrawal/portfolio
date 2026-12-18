/**
 * @file useLiveTick.ts
 * @description Shared timer for card illustrations: ticks only while on screen and motion is on.
 */
import { useRef, useState } from 'react';

import {
  useInView,
  useInterval,
  useMotion,
} from '@/features/sky/shared/lib/motion';

/** Runs a timer only while the element is on screen and motion is on. */
export function useLiveTick<T extends Element>(ms: number, tick: () => void) {
  const { animate } = useMotion();
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(false);
  useInView(ref, setVisible, { threshold: 0.2 });
  useInterval(tick, ms, animate && visible);
  return ref;
}
