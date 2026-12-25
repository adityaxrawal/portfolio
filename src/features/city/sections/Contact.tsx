import { useState } from 'react';

import { CONTACT, OWNER, SECTIONS } from '../data/site.data';
import { emit } from '../lib/events';

import { LetterForm } from './contact/LetterForm';
import { ReachCard } from './contact/ReachCard';
import { Scooter } from './contact/Scooter';

/** Contact: an airmail letter, the post-box street, and other ways to reach me. */
export default function Contact() {
  const [go, setGo] = useState(0);
  return (
    <section className="band deep" id="contact">
      <div className="wrap">
        <h2>{SECTIONS.contact.title}</h2>
        <p className="sub">
          {CONTACT.intro} {CONTACT.alsoWrite}{' '}
          <a href={`mailto:${OWNER.email}`}>{OWNER.email}</a>.
        </p>
        <div className="contact">
          <LetterForm onSent={() => setGo((n) => n + 1)} />
          <div className="contactside">
            <Scooter
              go={go}
              onArrive={() => emit({ type: 'toast', text: CONTACT.toast })}
            />
            <ReachCard />
          </div>
        </div>
      </div>
    </section>
  );
}
