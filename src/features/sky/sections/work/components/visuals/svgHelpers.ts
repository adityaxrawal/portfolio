/**
 * @file svgHelpers.ts
 * @description Helpers shared by the job diagrams: unique SVG ids and colour tints.
 */
import { useId } from 'react';

/** A DOM-safe prefix for SVG ids, so two diagrams never clash. */
export function useSvgId(): (name: string) => string {
  const base = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  return (name) => `sky-${base}-${name}`;
}

/** Mixes a hex colour with white; `k` is how much of the colour to keep. */
export function tint(hex: string, k: number): string {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) =>
    Math.round(c * k + 255 * (1 - k)),
  );
  return `rgb(${ch.join(',')})`;
}
