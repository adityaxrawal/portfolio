import type { AnchorHTMLAttributes, MouseEvent } from 'react';

import { isPlainLeftClick, isSpaHref, navigate } from '@/app/router';

export interface NotesLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  readonly href: string;
  readonly replace?: boolean;
}

/**
 * Anchor primitive that intercepts plain left-clicks for SPA routes (`/` and
 * `/notes/*`) while letting external links, `mailto:`, modified clicks, and
 * static docs (`/reports/*`, `/projects/*`) behave as standard browser links.
 */
export function NotesLink({
  href,
  replace,
  onClick,
  target,
  children,
  ...rest
}: NotesLinkProps) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (target === '_blank' || !isPlainLeftClick(event) || !isSpaHref(href)) {
      return;
    }
    event.preventDefault();
    navigate(href, { replace });
  };

  return (
    <a href={href} target={target} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
