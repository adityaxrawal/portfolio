/**
 * useLanyardMobileSequence — mobile behaviour of the hero ID card.
 *
 * On mobile (≤1024px) the card drops in once the app is ready, pauses, then
 * snaps back up behind a pull tab. Tapping the tab drops it and keeps it down
 * until "Snap up" is pressed. Desktop keeps the card permanently visible, and
 * reduced-motion users start with it retracted.
 *
 *   waiting ─(app ready +500ms)→ entering ─(auto: +2400ms)→ retracting ─(+500ms)→ retracted
 *                                    └─(user-triggered: +900ms)→ dropped ─(Snap up)→ retracting
 */
import { useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';

import { useLoading } from '@/app/providers/LoadingContext';

export type LanyardState =
  | 'waiting'
  | 'entering'
  | 'dropped'
  | 'retracting'
  | 'retracted';

const MOBILE_MAX_WIDTH = 1024;

const DROP_TRANSITION = {
  type: 'tween' as const,
  duration: 0.9,
  ease: [0.34, 1.56, 0.64, 1] as [number, number, number, number],
};

const RETRACT_TRANSITION = {
  type: 'tween' as const,
  duration: 0.5,
  ease: [0.4, 0, 0.2, 1] as [number, number, number, number],
};

export function useLanyardMobileSequence() {
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.innerWidth <= MOBILE_MAX_WIDTH,
  );

  const prefersReducedMotion = useReducedMotion();
  const [sequenceState, setSequenceState] = useState<LanyardState>('waiting');
  const [isUserTriggered, setIsUserTriggered] = useState(false);
  const { isAppReady } = useLoading();

  // Reduced-motion visitors skip the intro drop: until they interact, the card
  // simply reads as retracted (derived during render, no extra state update).
  const lanyardState: LanyardState =
    prefersReducedMotion && sequenceState === 'waiting'
      ? 'retracted'
      : sequenceState;

  useEffect(() => {
    const handleResize = () =>
      setIsMobile(window.innerWidth <= MOBILE_MAX_WIDTH);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (!isMobile) return;

    let timeout: ReturnType<typeof setTimeout>;

    if (sequenceState === 'waiting') {
      // The automatic intro drop is motion for its own sake: skip it.
      if (isAppReady && !prefersReducedMotion) {
        // Wait briefly after loader fades before dropping
        timeout = setTimeout(() => {
          setSequenceState('entering');
        }, 500);
      }
    } else if (sequenceState === 'entering') {
      if (!isUserTriggered) {
        timeout = setTimeout(() => {
          setSequenceState('retracting');
        }, 2400); // 900ms animation + 1500ms pause
      } else {
        timeout = setTimeout(() => {
          setSequenceState('dropped');
        }, 900);
      }
    } else if (sequenceState === 'retracting') {
      timeout = setTimeout(() => {
        setSequenceState('retracted');
      }, 500);
    }

    return () => clearTimeout(timeout);
  }, [sequenceState, isMobile, prefersReducedMotion, isUserTriggered, isAppReady]);

  const handlePullTabClick = useCallback(() => {
    setIsUserTriggered(true);
    setSequenceState('entering');
  }, []);

  const handleDismissClick = useCallback(() => {
    setSequenceState('retracting');
  }, []);

  const isLanyardDown =
    lanyardState === 'entering' || lanyardState === 'dropped';

  // The card is down because the visitor asked for it (not the intro preview).
  const isUserOpened =
    lanyardState === 'dropped' || (lanyardState === 'entering' && isUserTriggered);

  // Desktop and reduced-motion: no slide animation.
  const containerTransition =
    isMobile && !prefersReducedMotion
      ? isLanyardDown
        ? DROP_TRANSITION
        : RETRACT_TRANSITION
      : { duration: 0 };

  return {
    isMobile,
    lanyardState,
    isLanyardDown,
    isUserOpened,
    containerTransition,
    handlePullTabClick,
    handleDismissClick,
  };
}
