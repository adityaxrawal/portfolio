import { useEffect, useRef, useState } from 'react';

import { OWNER } from '../../data/site.data';
import { emit, goTo, on } from '../../lib/events';
import { isSoundOn, setSound } from '../../lib/sound';

type Cmd = [label: string, run: () => void, tag: string];
const CMDS: Cmd[] = [
  ['Go to about', () => goTo('about'), 'nav'],
  ['Go to work', () => goTo('work'), 'nav'],
  ['Go to projects', () => goTo('projects'), 'nav'],
  ['Go to research', () => goTo('research'), 'nav'],
  ['Go to skills', () => goTo('skills'), 'nav'],
  [
    'Play a day in the city',
    () => {
      goTo('top');
      emit({ type: 'lapse' });
    },
    'fun',
  ],
  [
    'Pull a book off the shelf',
    () => {
      goTo('about');
      window.setTimeout(() => emit({ type: 'pullBook' }), 500);
    },
    'fun',
  ],
  [
    'Brew a moka pot',
    () => {
      goTo('about');
      emit({ type: 'pour' });
    },
    'fun',
  ],
  ['Swap the cursor buddy', () => emit({ type: 'buddy', kind: 'next' }), 'fun'],
  ['Toggle sound', () => setSound(!isSoundOn()), 'app'],
  [
    'Copy email address',
    () => {
      navigator.clipboard.writeText(OWNER.email).then(
        () => emit({ type: 'toast', text: 'Email copied' }),
        () => emit({ type: 'toast', text: OWNER.email }),
      );
    },
    'app',
  ],
  ['Write to me', () => goTo('contact'), 'nav'],
];

export default function CommandMenu() {
  const dlg = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const shown = CMDS.filter((c) =>
    c[0].toLowerCase().includes(q.toLowerCase()),
  );

  useEffect(() => {
    const open = () => {
      setQ('');
      setSel(0);
      dlg.current?.showModal();
      input.current?.focus();
    };
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (dlg.current?.open) dlg.current.close();
        else open();
      }
    };
    window.addEventListener('keydown', key);
    const off = on((e) => e.type === 'palette' && open());
    return () => {
      window.removeEventListener('keydown', key);
      off();
    };
  }, []);

  const run = (i: number) => {
    const c = shown[i];
    if (!c) return;
    dlg.current?.close();
    c[1]();
  };

  return (
    <dialog ref={dlg} aria-label="Command menu">
      <input
        ref={input}
        placeholder="Type a command…"
        aria-label="Search commands"
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setSel(0);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            setSel((s) => Math.min(s + 1, shown.length - 1));
            e.preventDefault();
          }
          if (e.key === 'ArrowUp') {
            setSel((s) => Math.max(s - 1, 0));
            e.preventDefault();
          }
          if (e.key === 'Enter') run(sel);
        }}
      />
      <ul>
        {shown.map((c, i) => (
          <li key={c[0]}>
            <button
              type="button"
              className={i === sel ? 'sel' : ''}
              onClick={() => run(i)}
            >
              {c[0]}
              <kbd>{c[2]}</kbd>
            </button>
          </li>
        ))}
      </ul>
    </dialog>
  );
}
