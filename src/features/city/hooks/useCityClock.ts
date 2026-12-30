import { useEffect, useState } from 'react';

import { cityClock } from '../lib/cityClock';

const read = () => ({
  minute: cityClock.at(),
  live: cityClock.live,
  lapse: cityClock.lapse,
});

/**
 * The shared city clock as React state, for controls that show the time:
 * it updates when someone changes it, a few times a second while a day
 * plays, and every 15 seconds otherwise.
 */
export function useCityClock() {
  const [snap, setSnap] = useState(read);
  useEffect(() => {
    const update = () => setSnap(read());
    const off = cityClock.subscribe(update);
    const id = window.setInterval(update, snap.lapse ? 250 : 15000);
    return () => {
      off();
      window.clearInterval(id);
    };
  }, [snap.lapse]);
  return snap;
}
