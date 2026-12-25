import { useCallback, useState } from 'react';

import { CONTACT, OWNER, SECTIONS } from '../data/site.data';
import { emit } from '../lib/events';

import { LetterForm } from './contact/LetterForm';
import { ReachCard } from './contact/ReachCard';
import { Scooter, type ScooterDelivery } from './contact/Scooter';

const INITIAL_DELIVERY: ScooterDelivery = {
  id: 0,
  status: 'idle',
  slow: false,
  limited: false,
};

/** Contact: an airmail letter, the post-box street, and other ways to reach me. */
export default function Contact() {
  const [delivery, setDelivery] = useState<ScooterDelivery>(INITIAL_DELIVERY);

  const handleStart = useCallback(() => {
    setDelivery((prev) => ({
      id: prev.id + 1,
      status: 'sending',
      slow: false,
      limited: prev.limited,
    }));
  }, []);

  const handleSlow = useCallback(() => {
    setDelivery((prev) =>
      prev.status === 'sending' ? { ...prev, slow: true } : prev,
    );
  }, []);

  const handleSuccess = useCallback((limited: boolean) => {
    setDelivery((prev) => ({
      ...prev,
      status: 'success',
      slow: false,
      limited,
    }));
  }, []);

  const handleError = useCallback((limited?: boolean) => {
    setDelivery((prev) => ({
      ...prev,
      status: 'error',
      slow: false,
      limited: limited ?? prev.limited,
    }));
  }, []);

  const handleReset = useCallback((limited: boolean) => {
    setDelivery((prev) => ({
      ...prev,
      status: 'idle',
      slow: false,
      limited,
    }));
  }, []);

  const handleArrive = useCallback(() => {
    emit({ type: 'toast', text: CONTACT.toast });
  }, []);

  return (
    <section className="band deep" id="contact">
      <div className="wrap">
        <h2>{SECTIONS.contact.title}</h2>
        <p className="sub">
          {CONTACT.intro} {CONTACT.alsoWrite}{' '}
          <a href={`mailto:${OWNER.email}`}>{OWNER.email}</a>.
        </p>
        <div className="contact">
          <LetterForm
            onStart={handleStart}
            onSlow={handleSlow}
            onSuccess={handleSuccess}
            onError={handleError}
            onReset={handleReset}
          />
          <div className="contactside">
            <Scooter delivery={delivery} onArrive={handleArrive} />
            <ReachCard />
          </div>
        </div>
      </div>
    </section>
  );
}
