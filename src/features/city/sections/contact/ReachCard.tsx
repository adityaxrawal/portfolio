import { useEffect, useRef, useState } from 'react';
import { siGithub, siX } from 'simple-icons';

import { CONTACT, OWNER } from '../../data/site.data';
import { emit } from '../../lib/events';

/** 24x24 icon paths: a plain envelope, GitHub's mark, a briefcase and a page. */
const ICON = {
  mail: 'M3 5h18v14H3zM3 6l9 7 9-7',
  github: siGithub.path,
  x: siX.path,
  work: 'M9 6V4h6v2M3 7h18v12H3zM3 12h18',
  doc: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7',
};

const Glyph = ({ d }: { d: string }) => {
  const filled = d === ICON.github || d === ICON.x;
  return (
    <svg className="glyph" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d={d}
        fill={filled ? 'currentColor' : 'none'}
        stroke={filled ? 'none' : 'currentColor'}
        strokeWidth={2}
        strokeLinejoin="miter"
      />
    </svg>
  );
};

const short = (url: string) =>
  url.replace(/^https?:\/\/(www\.)?/, '').replace(/^linkedin\.com\//, '');

const REACH = [
  {
    label: 'GitHub',
    href: OWNER.github,
    text: OWNER.github ? short(OWNER.github) : '',
    icon: ICON.github,
  },
  {
    label: 'LinkedIn',
    href: OWNER.linkedIn,
    text: OWNER.linkedIn ? short(OWNER.linkedIn) : '',
    icon: ICON.work,
  },
  {
    label: 'X',
    href: OWNER.twitter,
    text: '@adityaxrawal',
    icon: ICON.x,
  },
  { label: 'Résumé', href: OWNER.resume, text: CONTACT.resume, icon: ICON.doc },
];

/** "Other ways to reach me": email with a copy button, GitHub, LinkedIn and the résumé. */
export function ReachCard() {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  /** For visitors whose browser has no mail app set up. */
  const copyEmail = () => {
    void navigator.clipboard?.writeText(OWNER.email).then(
      () => {
        emit({ type: 'toast', text: CONTACT.copied });
        setCopied(true);
        if (timerRef.current) window.clearTimeout(timerRef.current);
        timerRef.current = window.setTimeout(() => setCopied(false), 2000);
      },
      () => emit({ type: 'toast', text: OWNER.email }),
    );
  };
  return (
    <div className="elsewhere">
      <h3>{CONTACT.elsewhere}</h3>
      <ul>
        <li>
          <a className="reach" href={`mailto:${OWNER.email}`}>
            <Glyph d={ICON.mail} />
            <span>
              <b>Email</b>
              <small>{OWNER.email}</small>
            </span>
          </a>
          <button className="copybtn" type="button" onClick={copyEmail}>
            {copied ? 'Copied ✓' : CONTACT.copy}
          </button>
        </li>
        {REACH.map((r) =>
          r.href ? (
            <li key={r.label}>
              <a
                className="reach"
                href={r.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Glyph d={r.icon} />
                <span>
                  <b>{r.label}</b>
                  <small>{r.text}</small>
                </span>
                <i aria-hidden="true">↗</i>
              </a>
            </li>
          ) : null,
        )}
      </ul>
    </div>
  );
}
