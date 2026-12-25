import { useMediaQuery } from './useMediaQuery';

/** Whether the visitor asked their system for less motion. */
export const useReducedMotion = () =>
  useMediaQuery('(prefers-reduced-motion: reduce)');
