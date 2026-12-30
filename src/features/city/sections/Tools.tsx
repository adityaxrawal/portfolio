import { useEffect, useState } from 'react';

import { emit } from '../lib/events';
import { isSoundOn, onSound, setSound } from '../lib/sound';

export function useSound() {
  const [on, setOn] = useState(isSoundOn);
  useEffect(() => onSound(setOn), []);
  return on;
}

/** The command menu and sound buttons, in the top right of the city. */
export default function Tools() {
  const sound = useSound();
  return (
    <div className="tools">
      <button
        className="tool"
        type="button"
        aria-label="⌘K, open the command menu"
        onClick={() => emit({ type: 'palette' })}
      >
        ⌘K
      </button>
      <button
        className="tool"
        type="button"
        aria-pressed={sound}
        onClick={() => setSound(!sound)}
      >
        {sound ? 'Sound on' : 'Sound off'}
      </button>
    </div>
  );
}
