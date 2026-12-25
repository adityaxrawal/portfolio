import type { ReactNode } from 'react';

/** Highlighted and muted text in the terminal. */
export const Y = ({ children }: { children: ReactNode }) => (
  <span className="y">{children}</span>
);
export const M = ({ children }: { children: ReactNode }) => (
  <span className="m">{children}</span>
);
