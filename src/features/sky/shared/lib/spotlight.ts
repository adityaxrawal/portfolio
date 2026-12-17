/**
 * @file spotlight.ts
 * @description Moves a card's soft light (`--x`, `--y`) to follow the pointer.
 */
import type { PointerEvent } from 'react';

export function spotlight(
  e: PointerEvent<HTMLElement>,
  selector: string,
): void {
  const card = (e.target as HTMLElement).closest<HTMLElement>(selector);
  if (!card) return;
  const r = card.getBoundingClientRect();
  card.style.setProperty('--x', `${e.clientX - r.left}px`);
  card.style.setProperty('--y', `${e.clientY - r.top}px`);
}
