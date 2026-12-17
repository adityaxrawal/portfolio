/**
 * @file SkyLoader.tsx
 * @description Loading screen for the sky page: a morning sky with drifting
 * clouds and a paper plane, in place of the classic terminal-style loader.
 * It is used by the app shell and the route fallback, so it loads with the
 * main bundle and keeps its styles in its own small stylesheet.
 */
import { AnimatePresence, m } from 'framer-motion';

import './SkyLoader.css';

interface SkyLoaderProps {
  /** Hides the loader (with a fade) once the app is ready. */
  isAppReady?: boolean;
}

const CLOUDS = [
  { top: '18%', width: 220, duration: 26, delay: -4 },
  { top: '34%', width: 150, duration: 19, delay: -12 },
  { top: '62%', width: 260, duration: 31, delay: -20 },
  { top: '78%', width: 170, duration: 23, delay: -7 },
];

export default function SkyLoader({ isAppReady = false }: SkyLoaderProps) {
  return (
    <AnimatePresence>
      {!isAppReady && (
        <m.div
          key="sky-loader"
          className="sky-loader"
          role="status"
          aria-live="polite"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: 'easeInOut' }}
        >
          <div className="sky-loader__sun" aria-hidden="true" />
          {CLOUDS.map((c) => (
            <div
              key={c.top}
              className="sky-loader__cloud"
              aria-hidden="true"
              style={{
                top: c.top,
                width: c.width,
                animationDuration: `${c.duration}s`,
                animationDelay: `${c.delay}s`,
              }}
            />
          ))}
          <div className="sky-loader__centre">
            <svg
              className="sky-loader__plane"
              viewBox="0 0 64 64"
              aria-hidden="true"
            >
              <path fill="currentColor" d="M60 30 6 8l10 22-10 22 54-22Z" />
              <path
                d="M16 30h28"
                stroke="rgba(255,255,255,.6)"
                strokeWidth="2"
              />
            </svg>
            <p className="sky-loader__label">Boarding</p>
            <div className="sky-loader__bar" aria-hidden="true">
              <span />
            </div>
          </div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
