import { useEffect, useRef, useState } from 'react';

import { CITY_SCALE as SCALE, cityHeight } from '../engine/cityLayout';
import { createCity } from '../engine/cityScene';
import { clamp } from '../engine/pixel';
import { useLazyRef } from '../hooks/useLazyRef';
import { usePixelCanvas } from '../hooks/usePixelCanvas';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { istMinutes, on } from '../lib/events';
import { beep } from '../lib/sound';

import TimeBar from './city/TimeBar';
import Tools from './Tools';

export default function CityBanner() {
  const reduced = useReducedMotion();
  const city = useLazyRef(createCity);
  const [minute, setMinute] = useState(istMinutes);
  const sim = useRef({
    minute,
    follow: true,
    lapse: false,
    mouseX: 0.5,
    last: 0,
  });
  const [lapse, setLapse] = useState(false);
  const [live, setLive] = useState(true);

  function toggleLapse(force?: boolean) {
    const next = force ?? !sim.current.lapse;
    sim.current.lapse = next;
    sim.current.follow = false;
    setLive(false);
    setLapse(next);
  }

  useEffect(() => {
    const id = window.setInterval(() => {
      if (sim.current.follow) sim.current.minute = istMinutes();
      setMinute(sim.current.minute);
    }, 15000);
    const off = on((e) => {
      if (e.type === 'lapse') toggleLapse(true);
    });
    return () => {
      window.clearInterval(id);
      off();
    };
  }, []);

  const { box, canvas, size, pointer } = usePixelCanvas<HTMLElement>({
    scale: SCALE,
    build: (w, h) => city.current.build(w, h),
    frame: (c, now) => {
      const s = sim.current;
      const k = s.last ? clamp((now - s.last) / 16.67, 0.2, 3) : 1;
      s.last = now;
      if (s.lapse) {
        // A whole day in 10 seconds (k keeps it steady at any frame rate).
        s.minute = (s.minute + 2.4 * k) % 1440;
        if (Math.floor(now / 250) !== Math.floor((now - 16.67 * k) / 250))
          setMinute(s.minute);
      }
      city.current.draw(c, now, s.minute / 60, s.mouseX, reduced);
    },
  });

  /** React to a tap on the scene at (x, y) in art pixels, with a sound. */
  const play = (x: number, y: number) => {
    const hit = city.current.click(x, y, sim.current.minute / 60);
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
          sim.current.mouseX = clamp(pointer(e).share, 0, 1);
        }}
        onPointerLeave={() => (sim.current.mouseX = 0.5)}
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
            onScrub={(m) => {
              sim.current.minute = m;
              sim.current.follow = false;
              sim.current.lapse = false;
              setLive(false);
              setLapse(false);
              setMinute(m);
            }}
            onNow={() => {
              sim.current = {
                ...sim.current,
                follow: true,
                lapse: false,
                minute: istMinutes(),
              };
              setLive(true);
              setLapse(false);
              setMinute(sim.current.minute);
            }}
            onLapse={() => toggleLapse()}
          />
        </div>
        <Tools />
      </div>
    </header>
  );
}
