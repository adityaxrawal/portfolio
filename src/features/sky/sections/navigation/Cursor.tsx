/**
 * @file Cursor.tsx
 * @description A soft ring that trails the pointer on mouse and trackpad
 * devices and grows over links and buttons. Hidden for touch and when
 * motion is off.
 */
import { useEffect, useRef } from 'react';

import { useMotion } from '@/features/sky/shared/lib/motion';

export default function Cursor() {
  const { fine, animate } = useMotion();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !fine || !animate) return;
    let x = 0;
    let y = 0;
    let cx = 0;
    let cy = 0;
    let raf = 0;
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      el.classList.add('on');
    };
    const leave = () => el.classList.remove('on');
    const over = (e: PointerEvent) => {
      const t = e.target as Element | null;
      el.classList.toggle('big', !!t?.closest?.('a,button,input,textarea'));
    };
    const loop = () => {
      cx += (x - cx) * 0.2;
      cy += (y - cy) * 0.2;
      el.style.transform = `translate3d(${cx}px,${cy}px,0)`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', leave);
    document.addEventListener('pointerover', over);
    loop();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', leave);
      document.removeEventListener('pointerover', over);
    };
  }, [fine, animate]);

  if (!fine || !animate) return null;
  return <div className="cur" ref={ref} aria-hidden="true" />;
}
