import { useEffect, useRef, useState } from 'react';

import { CONTACT } from '../../data/site.data';
import { createPostScene, type PostPhase } from '../../engine/postScene';
import { useLazyRef } from '../../hooks/useLazyRef';
import { usePixelCanvas } from '../../hooks/usePixelCanvas';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/** The night street with the post box; each `go` sends a scooter with a letter. */
export function Scooter({
  go,
  onArrive,
}: {
  go: number;
  onArrive: () => void;
}) {
  const reduced = useReducedMotion();
  const scene = useLazyRef(createPostScene);
  const [phase, setPhase] = useState<PostPhase>('idle');
  const arrive = useRef(onArrive);
  useEffect(() => {
    arrive.current = onArrive;
  });
  useEffect(() => {
    if (go) scene.current.send();
  }, [go, scene]);
  const { box, canvas } = usePixelCanvas({
    scale: 3,
    build: (w, h) => scene.current.build(w, h),
    frame: (c, now) => {
      if (scene.current.draw(c, now, reduced)) arrive.current();
      const p = scene.current.phase();
      setPhase((old) => (old === p ? old : p));
    },
  });
  const label =
    phase === 'idle'
      ? CONTACT.status.idle
      : phase === 'leave'
        ? CONTACT.status.done
        : CONTACT.status.riding;
  return (
    <div className="scootbox" ref={box}>
      <canvas ref={canvas} className="pix" aria-hidden="true" />
      <p className="scootlabel" data-phase={phase} aria-live="polite">
        <span className="dot" aria-hidden="true" />
        {label}
      </p>
    </div>
  );
}
