/**
 * useCardPressFlip — pointer interaction for the lanyard card.
 *
 * Distinguishes a tap (flip the card) from a drag (pull it around with the
 * physics rope), shows grab/grabbing cursors on hover, and exposes the drag
 * offset LanyardBand's frame loop uses to move the card kinematically.
 */
import type { ThreeEvent } from '@react-three/fiber';
import type { RapierRigidBody as RapierBody } from '@react-three/rapier';
import type { RefObject } from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';

import type { LanyardDragOffset } from './lanyardTypes';

/** Max pointer travel (px) for a press to still count as a tap. */
const CLICK_THRESHOLD = 8;

const getPointerElement = (event: ThreeEvent<PointerEvent>) =>
  event.nativeEvent.target as HTMLElement;

export function useCardPressFlip(card: RefObject<RapierBody | null>) {
  const pressState = useRef({
    active: false,
    pointerId: null as number | null,
    startX: 0,
    startY: 0,
    maxDistance: 0,
  });
  const scratch = useMemo(() => new THREE.Vector3(), []);

  const [dragged, drag] = useState<LanyardDragOffset>(false);
  const [hovered, hover] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    if (hovered) {
      document.body.style.cursor = dragged ? 'grabbing' : 'grab';
      return () => void (document.body.style.cursor = 'auto');
    }
  }, [hovered, dragged]);

  const clearPressState = useCallback(() => {
    pressState.current.active = false;
    pressState.current.pointerId = null;
    pressState.current.startX = 0;
    pressState.current.startY = 0;
    pressState.current.maxDistance = 0;
  }, []);

  const handlePointerDown = useCallback(
    (e: ThreeEvent<PointerEvent>) => {
      getPointerElement(e).setPointerCapture(e.pointerId);
      pressState.current.active = true;
      pressState.current.pointerId = e.pointerId;
      pressState.current.startX = e.clientX;
      pressState.current.startY = e.clientY;
      pressState.current.maxDistance = 0;
      // Offset between where the card was grabbed and its centre:
      // grabPoint − cardCentre. `subVectors` is plain vector subtraction.
      const cardCentre = card.current
        ? scratch.copy(card.current.translation())
        : scratch.set(0, 0, 0);
      drag(new THREE.Vector3().subVectors(e.point, cardCentre));
    },
    [card, scratch],
  );

  const handlePointerMove = useCallback((e: ThreeEvent<PointerEvent>) => {
    if (
      !pressState.current.active ||
      pressState.current.pointerId !== e.pointerId
    ) {
      return;
    }

    const distance = Math.hypot(
      e.clientX - pressState.current.startX,
      e.clientY - pressState.current.startY,
    );
    pressState.current.maxDistance = Math.max(
      pressState.current.maxDistance,
      distance,
    );
  }, []);

  const handlePointerUp = useCallback(
    (e: ThreeEvent<PointerEvent>) => {
      const wasClick =
        pressState.current.active &&
        pressState.current.pointerId === e.pointerId &&
        pressState.current.maxDistance <= CLICK_THRESHOLD;

      getPointerElement(e).releasePointerCapture?.(e.pointerId);
      drag(false);
      clearPressState();

      if (wasClick) {
        setIsFlipped((prev) => !prev);
      }
    },
    [clearPressState],
  );

  const handlePointerCancel = useCallback(
    (e: ThreeEvent<PointerEvent>) => {
      getPointerElement(e).releasePointerCapture?.(e.pointerId);
      drag(false);
      clearPressState();
    },
    [clearPressState],
  );

  const pointerHandlers = useMemo(
    () => ({
      onPointerOver: () => hover(true),
      onPointerOut: () => hover(false),
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: handlePointerUp,
      onPointerCancel: handlePointerCancel,
    }),
    [handlePointerCancel, handlePointerDown, handlePointerMove, handlePointerUp],
  );

  return { dragged, isFlipped, pointerHandlers };
}
