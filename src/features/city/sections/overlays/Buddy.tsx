import { useEffect, useRef, useState } from 'react';

import { BUDDY_TIPS } from '../../data/site.data';
import { MH, MW, createBuddy, type BuddyKind } from '../../engine/buddy';
import { clamp, ctx2d, pxScale, rnd } from '../../engine/pixel';
import { useFrameLoop } from '../../hooks/useFrameLoop';
import { useLazyRef } from '../../hooks/useLazyRef';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { emit, on, savedBuddy, store } from '../../lib/events';
import { beep } from '../../lib/sound';

const TIPS: Record<BuddyKind, string[]> = BUDDY_TIPS;
/**
 * The buddy keeps out of a circle around the cursor and stays within a
 * leash: inside KEEP_OUT it backs away, beyond LEASH it catches up, and in
 * between it stays where it is, on whichever side it already was.
 */
const KEEP_OUT = 90;
const LEASH = 170;
const IDLE_REST_MS = 3500;
function keepInRing(
  b: ReturnType<typeof createBuddy>,
  mx: number,
  my: number,
  scale: number,
  ring: { moving: boolean },
) {
  const hw = (MW * scale) / 2;
  const hh = (MH * scale) / 2;
  // aim from the buddy's centre, not its top-left corner
  let vx = b.x + hw - mx;
  let vy = b.y + hh - my;
  let d = Math.hypot(vx, vy);
  if (d < 1) {
    vx = -1;
    vy = 0.3;
    d = Math.hypot(vx, vy);
  }
  // Once it has to move, it keeps going until it is near the middle of the
  // ring, aiming 30 px past it because it stops a little short of a target.
  const mid = (KEEP_OUT + LEASH) / 2;
  if (d < KEEP_OUT || d > LEASH) ring.moving = true;
  else if (Math.abs(d - mid) < 12) ring.moving = false;
  const want = !ring.moving ? d : d < mid ? mid + 30 : mid - 30;
  const cx = clamp(mx + (vx / d) * want, hw, window.innerWidth - hw);
  const cy = clamp(my + (vy / d) * want, hh, window.innerHeight - hh);
  b.tx = cx - hw;
  b.ty = cy - hh;
}

type Bubble = { id: number; x: number; y: number; text: string; z?: boolean };

export default function Buddy() {
  const cv = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const buddyRef = useLazyRef(createBuddy);
  const [kind, setKind] = useState<BuddyKind>(savedBuddy);
  const kindRef = useRef(kind);
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [scale] = useState(() => pxScale(2));
  const st = useRef({
    hasMouse: false,
    last: 0,
    lastMove: 0,
    lastDraw: 0,
    lastX: -1,
    lastY: -1,
    lastFace: 1,
    lastState: '',
    zz: 0,
    id: 0,
    mx: 0,
    my: 0,
    ring: { moving: false },
  });

  const add = (b: Omit<Bubble, 'id'>, ms: number) => {
    const id = ++st.current.id;
    setBubbles((l) => [...l, { ...b, id }]);
    window.setTimeout(
      () => setBubbles((l) => l.filter((x) => x.id !== id)),
      ms,
    );
  };

  useEffect(() => {
    const b = buddyRef.current;
    b.x = 40;
    b.y = window.innerHeight - 90;
    b.tx = b.x;
    b.ty = b.y;
    b.say = (text) => {
      add({ x: b.x + 10, y: b.y - 38, text }, 1800);
      beep(b.kind === 'robot' ? 880 : 1100, 0.06, 'square', 0.03, 200);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      st.current.hasMouse = true;
      st.current.mx = e.clientX;
      st.current.my = e.clientY;
      st.current.lastMove = performance.now();
    };
    window.addEventListener('pointermove', move, { passive: true });
    const off = on((e) => {
      if (e.type === 'hop') b.hop(b.x + b.face * 30, b.y, true);
      if (e.type !== 'buddy') return;
      const cur = kindRef.current;
      const next =
        e.kind === 'next'
          ? cur === 'squirrel'
            ? 'robot'
            : 'squirrel'
          : e.kind;
      if (next === cur) return;
      kindRef.current = next;
      setKind(next);
      store.set('buddy', next);
      b.kind = next;
      b.say(TIPS[next][0]);
      // Tell the footer switch which buddy is showing now.
      if (e.kind === 'next') emit({ type: 'buddy', kind: next });
    });
    b.kind = kindRef.current;
    return () => {
      window.removeEventListener('pointermove', move);
      off();
    };
  }, [buddyRef]);

  useFrameLoop(
    cv,
    (now) => {
      const canvas = cv.current;
      if (!canvas) return;
      const b = buddyRef.current;
      const s = st.current;
      const k = s.last ? clamp((now - s.last) / 16.67, 0.2, 3) : 1;
      s.last = now;
      if (s.hasMouse) {
        const idle = now - s.lastMove > IDLE_REST_MS;
        if (idle) {
          // Bias resting spot toward the bottom corner away from active text & controls.
          const pad = 20;
          const bw = MW * scale;
          const bh = MH * scale;
          const cornerX =
            s.mx < window.innerWidth / 2 ? window.innerWidth - bw - pad : pad;
          b.tx = cornerX;
          b.ty = window.innerHeight - bh - pad;
        } else {
          keepInRing(b, s.mx, s.my, scale, s.ring);
        }
      } else {
        b.ty = window.innerHeight - 90;
        if (Math.abs(b.x - b.tx) < 6 && b.still > 240)
          b.tx = rnd(20, window.innerWidth - 120);
      }
      b.step(k, reduced);
      const rx = Math.round(b.x);
      const ry = Math.round(b.y);
      const asleep = b.st === 'sleep';
      const moved =
        rx !== s.lastX ||
        ry !== s.lastY ||
        b.face !== s.lastFace ||
        b.st !== s.lastState;
      // Lower redraw cadence while asleep and stationary to keep idle CPU near zero.
      if (moved || !asleep || now - s.lastDraw > 250) {
        b.draw(ctx2d(canvas, { willReadFrequently: true }), now, k);
        s.lastDraw = now;
      }
      if (moved) {
        canvas.style.transform = `translate(${rx}px,${ry}px) scaleX(${b.face})`;
        canvas.dataset.sleep = asleep ? 'true' : 'false';
        s.lastX = rx;
        s.lastY = ry;
        s.lastFace = b.face;
        s.lastState = b.st;
      }
      if (asleep && now - s.zz > 1100) {
        s.zz = now;
        add(
          { x: b.x + (b.face > 0 ? 70 : 10), y: b.y + 6, text: 'z', z: true },
          2300,
        );
      }
    },
    true,
  );

  /** A click or Enter makes the buddy hop and say a tip. */
  const poke = () => {
    const b = buddyRef.current;
    b.hop(b.x + b.face * 30, b.y, true);
    const t = TIPS[b.kind];
    b.say(t[(Math.random() * t.length) | 0]);
  };

  return (
    <>
      <canvas
        ref={cv}
        id="buddy"
        className="pix"
        width={MW}
        height={MH}
        style={{ width: MW * scale, height: MH * scale }}
        role="button"
        tabIndex={0}
        aria-label={
          kind === 'robot'
            ? 'A pixel robot that follows your cursor. Press for a tip.'
            : 'A pixel palm squirrel that follows your cursor. Press for a tip.'
        }
        onClick={poke}
        onKeyDown={(e) => {
          if (e.key !== 'Enter' && e.key !== ' ') return;
          e.preventDefault();
          poke();
        }}
      />
      {bubbles.map((b) => (
        <div
          key={b.id}
          className={b.z ? 'zz' : 'bubble'}
          style={{ left: b.x, top: b.y }}
        >
          {b.text}
        </div>
      ))}
    </>
  );
}
