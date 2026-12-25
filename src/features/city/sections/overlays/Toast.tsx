import { useEffect, useState } from 'react';

import { on } from '../../lib/events';

export default function Toast() {
  const [text, setText] = useState('');
  const [show, setShow] = useState(false);
  useEffect(() => {
    let t = 0;
    const off = on((e) => {
      if (e.type !== 'toast') return;
      setText(e.text);
      setShow(true);
      window.clearTimeout(t);
      t = window.setTimeout(() => setShow(false), 2200);
    });
    return () => {
      off();
      window.clearTimeout(t);
    };
  }, []);
  return (
    <div className={`toast${show ? ' show' : ''}`} role="status">
      {text}
    </div>
  );
}
