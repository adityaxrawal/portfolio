/**
 * @file Sparkline.tsx
 * @description Tiny seeded sparkline used on the ticker tape.
 */
export default function Sparkline({ points }: { points: string }) {
  return (
    <svg viewBox="0 0 55 18" aria-hidden="true">
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}
