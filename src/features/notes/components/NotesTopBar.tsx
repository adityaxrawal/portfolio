import { NOTES_SITE, TOPBAR_STATIONS } from '../data/notes.data';
import { withReturnPath } from '../lib/notes.utils';

import { NotesLink } from './NotesLink';

interface NotesTopBarProps {
  readonly activeStation?: 'home' | 'notes' | 'research' | 'dinero';
  readonly returnPath?: string;
}

export function NotesTopBar({
  activeStation = 'notes',
  returnPath = '/notes',
}: NotesTopBarProps) {
  return (
    <header className="np-topbar">
      <div className="np-wrap np-topbar-in">
        <NotesLink className="np-logo" href="/">
          <b>{NOTES_SITE.ownerShort}</b>
          <span className="np-logo-name">{NOTES_SITE.ownerName}</span>
        </NotesLink>
        <nav className="np-metro-nav" aria-label="Site">
          <ul className="np-metro-line">
            {TOPBAR_STATIONS.map((station) => (
              <li key={station.id}>
                <NotesLink
                  href={withReturnPath(station.href, returnPath)}
                  aria-current={
                    station.id === activeStation ? 'page' : undefined
                  }
                >
                  {station.label}
                </NotesLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
