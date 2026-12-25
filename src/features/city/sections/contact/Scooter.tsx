import { useEffect, useRef, useState } from 'react';

import { CONTACT } from '../../data/site.data';
import {
  createPostScene,
  type DeliveryState,
  type PostPhase,
} from '../../engine/postScene';
import { useLazyRef } from '../../hooks/useLazyRef';
import { usePixelCanvas } from '../../hooks/usePixelCanvas';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export interface ScooterDelivery {
  id: number;
  status: DeliveryState;
  slow?: boolean;
  limited?: boolean;
}

/** The night street with the post box; syncs the scooter with the send request. */
export function Scooter({
  delivery,
  onArrive,
}: {
  delivery: ScooterDelivery;
  onArrive: () => void;
}) {
  const reduced = useReducedMotion();
  const scene = useLazyRef(createPostScene);
  const [phase, setPhase] = useState<PostPhase>('idle');
  const arrive = useRef(onArrive);
  const lastStartedId = useRef(0);

  useEffect(() => {
    arrive.current = onArrive;
  });

  useEffect(() => {
    if (
      delivery.status === 'sending' &&
      delivery.id !== lastStartedId.current
    ) {
      lastStartedId.current = delivery.id;
      scene.current.start();
    } else if (delivery.status === 'success') {
      scene.current.succeed();
    } else if (delivery.status === 'error') {
      scene.current.fail();
    } else if (delivery.status === 'idle') {
      scene.current.reset();
    }
  }, [delivery.id, delivery.status, scene]);

  const { box, canvas } = usePixelCanvas({
    scale: 3,
    build: (w, h) => scene.current.build(w, h),
    frame: (c, now) => {
      if (scene.current.draw(c, now, reduced)) arrive.current();
      const p = scene.current.phase();
      setPhase((old) => (old === p ? old : p));
    },
  });

  let dataPhase = 'idle';
  let label = CONTACT.status.idle;

  if (delivery.status === 'sending') {
    dataPhase = 'sending';
    label = delivery.slow
      ? CONTACT.status.slow
      : phase === 'wait'
        ? CONTACT.status.waiting
        : CONTACT.status.riding;
  } else if (delivery.status === 'success' || phase === 'leave') {
    dataPhase = 'leave';
    label = CONTACT.status.done;
  } else if (delivery.status === 'error') {
    dataPhase = 'error';
    label = CONTACT.status.error;
  } else if (delivery.limited) {
    dataPhase = 'limited';
    label = CONTACT.status.limited;
  }

  return (
    <div className="scootbox" ref={box}>
      <canvas ref={canvas} className="pix" aria-hidden="true" />
      <p className="scootlabel" data-phase={dataPhase} aria-live="polite">
        <span className="dot" aria-hidden="true" />
        {label}
      </p>
    </div>
  );
}
