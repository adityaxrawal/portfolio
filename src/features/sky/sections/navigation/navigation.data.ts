/**
 * @file navigation.data.ts
 * @description Section links in the floating nav. `id` must match a
 * section's element id.
 */
/** Section links in the floating nav. `keep` stays visible on small screens. */
export const NAV_LINKS: { id: string; label: string; keep?: boolean }[] = [
  { id: 'work', label: 'Work' },
  { id: 'quant', label: 'Quant', keep: true },
  { id: 'projects', label: 'Projects' },
  { id: 'notes', label: 'Notes' },
  { id: 'skills', label: 'Skills' },
  { id: 'flight', label: 'Flight plan' },
];
