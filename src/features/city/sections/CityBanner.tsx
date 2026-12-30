import { useEffect, useRef } from 'react';

import { CITY_SCALE as SCALE, cityHeight } from '../engine/cityLayout';
import { createCity } from '../engine/cityScene';
import { clamp } from '../engine/pixel';
import { useCityClock } from '../hooks/useCityClock';
import { useLazyRef } from '../hooks/useLazyRef';
import { usePixelCanvas } from '../hooks/usePixelCanvas';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { cityClock } from '../lib/cityClock';
import { on } from '../lib/events';
import { beep } from '../lib/sound';

import TimeBar from './city/TimeBar';
import Tools from './Tools';

export default function CityBanner() {
  const reduced = useReducedMotion();
  const city = useLazyRef(createCity);
  const { minute, live, lapse } = useCityClock();
  const pointerX = useRef(0.5);

  useEffect(
    () =>
      on((e) => {
        if (e.type === 'lapse') cityClock.toggleLapse(true);
      }),
    [],
  );

  const { box, canvas, size, pointer } = usePixelCanvas<HTMLElement>({
    scale: SCALE,
    build: (w, h) => city.current.build(w, h),
    frame: (c, now) =>
      city.current.draw(
        c,
        now,
        cityClock.at(now) / 60,
        pointerX.current,
        reduced,
      ),
  });

  /** React to a tap on the scene at (x, y) in art pixels, with a sound. */
  const play = (x: number, y: number) => {
    const hit = city.current.click(x, y, cityClock.at() / 60);
    if (hit === 'honk') {
      beep(392, 0.12);
      window.setTimeout(() => beep(392, 0.12), 160);
    } else if (hit === 'train') beep(660, 0.3, 'sine', 0.04, -220);
    else if (hit === 'star') beep(1200, 0.25, 'sine', 0.03, -800);
    else beep(520, 0.15, 'triangle', 0.04, 200);
  };

  const onClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { x, y } = pointer(e);
    play(x, y);
  };

  /** From the keyboard, Enter or Space sends a kite or a shooting star across the sky. */
  const onKeyDown = (e: React.KeyboardEvent<HTMLCanvasElement>) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    const w = canvas.current?.width ?? 0;
    play(Math.random() * w, 4);
  };

  return (
    <header
      ref={box}
      id="top"
      className="city"
      style={{ height: cityHeight(size.w) }}
      aria-label="A pixel Bengaluru skyline at the real time in Bengaluru. Click a vehicle to honk, the metro to hear the next station, or the sky for a kite or a shooting star."
    >
      <canvas
        ref={canvas}
        className="pix"
        tabIndex={0}
        role="button"
        aria-label="Play with the city: send a kite or a shooting star across the sky"
        onClick={onClick}
        onKeyDown={onKeyDown}
        onPointerMove={(e) => {
          pointerX.current = clamp(pointer(e).share, 0, 1);
        }}
        onPointerLeave={() => (pointerX.current = 0.5)}
      />
      <div className="citybar">
        <div className="citybar-left">
          <a className="logo" href="#top">
            <b>AR</b> aditya
          </a>
          <TimeBar
            minute={minute}
            live={live}
            lapse={lapse}
            onScrub={(m) => cityClock.scrub(m)}
            onNow={() => cityClock.now()}
            onLapse={() => cityClock.toggleLapse()}
          />
        </div>
        <Tools />
      </div>
    </header>
  );
}
