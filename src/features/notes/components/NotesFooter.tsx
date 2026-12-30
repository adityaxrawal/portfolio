import { NOTES_SITE } from '../data/notes.data';

import { NotesLink } from './NotesLink';

const ELSEWHERE = [
  ['GitHub', NOTES_SITE.github],
  ['LinkedIn', NOTES_SITE.linkedIn],
  ['X', NOTES_SITE.twitter],
  ['Résumé', NOTES_SITE.resume],
].filter(([, href]) => href);

export function NotesFooter() {
  return (
    <footer className="np-foot">
      <div className="np-wrap">
        <div className="np-foot-top">
          <div>
            <p className="np-foot-name">{NOTES_SITE.ownerName}</p>
            <p className="np-foot-line">{NOTES_SITE.tagline}</p>
          </div>
          <nav className="np-foot-cols" aria-label="Footer">
            <div>
              <p className="np-foot-head">Sections</p>
              <ul>
                {NOTES_SITE.footerSections.map(([label, href]) => (
                  <li key={label}>
                    <NotesLink href={href}>{label}</NotesLink>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="np-foot-head">Elsewhere</p>
              <ul>
                {ELSEWHERE.map(([label, href]) => (
                  <li key={label}>
                    <a href={href} target="_blank" rel="noopener noreferrer">
                      {label} <span aria-hidden="true">↗</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="np-foot-head">Say hi</p>
              <ul>
                <li>
                  <a href={`mailto:${NOTES_SITE.email}`}>{NOTES_SITE.email}</a>
                </li>
                <li>
                  <a href="#top">
                    Back to top <span aria-hidden="true">↑</span>
                  </a>
                </li>
              </ul>
            </div>
          </nav>
        </div>
        <div className="np-foot-bottom">
          <p>
            © {new Date().getFullYear()} {NOTES_SITE.ownerName}
          </p>
          <p className="np-foot-note">8-bit Bengaluru · Monsoon blue</p>
        </div>
      </div>
    </footer>
  );
}
