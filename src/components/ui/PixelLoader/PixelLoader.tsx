import { useEffect, useRef, useState } from 'react';

import { TRAIN_LEN, drawMetro } from '@/features/city/engine/metro';
import { ctx2d } from '@/features/city/engine/pixel';

import './PixelLoader.css';

interface PixelLoaderProps {
  /** Hides the loader (with a fade) once the app is ready. */
  isAppReady?: boolean;
}

const TW = TRAIN_LEN + 2;
const TH = 22;

export default function PixelLoader({ isAppReady = false }: PixelLoaderProps) {
  const [gone, setGone] = useState(false);
  const cv = useRef<HTMLCanvasElement>(null);

  // The same metro as the city, drawn once with its windows lit.
  useEffect(() => {
    const canvas = cv.current;
    const c = canvas && ctx2d(canvas);
    if (!c) return;
    c.clearRect(0, 0, TW, TH);
    drawMetro(c, 0, TH - 2, 1);
  }, []);

  useEffect(() => {
    if (!isAppReady) return;
    const t = window.setTimeout(() => setGone(true), 600);
    return () => window.clearTimeout(t);
  }, [isAppReady]);
  if (gone) return null;
  return (
    <div
      className={`px-loader${isAppReady ? ' px-loader--out' : ''}`}
      role="status"
      aria-live="polite"
    >
      <canvas
        ref={cv}
        className="px-loader__train"
        width={TW}
        height={TH}
        aria-hidden="true"
      />
      <p className="px-loader__label">Doors opening…</p>
      <div className="px-loader__bar" aria-hidden="true">
        <span />
      </div>
    </div>
  );
}
