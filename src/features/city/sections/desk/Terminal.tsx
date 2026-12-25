import { useRef, useState } from 'react';

import { thock } from '../../lib/sound';

import { Keyboard } from './Keyboard';
import { useTerminalLog } from './useTerminalLog';

/** The desk terminal: a command log, a prompt and the keyboard under it. */
export default function Terminal({ sound }: { sound: boolean }) {
  const { term, lines, run } = useTerminalLog();
  const [cmd, setCmd] = useState('');
  const [caps, setCaps] = useState(false);
  const [down, setDown] = useState<string | null>(null);
  const [glow, setGlow] = useState({ x: 50, on: false });
  const plate = useRef<HTMLDivElement>(null);

  const press = (k: string) => {
    setDown(k);
    window.setTimeout(() => setDown((d) => (d === k ? null : d)), 110);
    const el = [
      ...(plate.current?.querySelectorAll<HTMLElement>('.key') ?? []),
    ].find((b) => b.dataset.k === k);
    const pr = plate.current?.getBoundingClientRect();
    if (el && pr) {
      const r = el.getBoundingClientRect();
      setGlow({
        x: ((r.left + r.width / 2 - pr.left) / pr.width) * 100,
        on: true,
      });
      window.setTimeout(() => setGlow((g) => ({ ...g, on: false })), 160);
    }
    thock(k === ' ' || k === 'Enter' || k === 'Backspace');
  };
  const onKey = (k: string) => {
    press(k);
    if (k === 'Enter') {
      run(cmd);
      setCmd('');
    } else if (k === 'Backspace') setCmd((v) => v.slice(0, -1));
    else if (k === 'CapsLock') setCaps((v) => !v);
    else if (k === 'Escape') setCmd('');
    else if (k.length === 1) setCmd((v) => v + (caps ? k.toUpperCase() : k));
  };
  const physicalKey = (key: string) => {
    if (key.length === 1) return key.toLowerCase();
    return key;
  };

  return (
    <div>
      <div className="monitor">
        <div className="screenT">
          <div className="term" ref={term} role="log" aria-live="polite">
            {lines.map((l) => (
              <div key={l.id}>{l.node}</div>
            ))}
          </div>
          <form
            className="prompt"
            autoComplete="off"
            onSubmit={(e) => {
              e.preventDefault();
              run(cmd);
              setCmd('');
            }}
          >
            <label htmlFor="cmd">aditya@blr ~ $</label>
            <input
              id="cmd"
              name="cmd"
              spellCheck={false}
              aria-label="Terminal command"
              value={cmd}
              onChange={(e) => setCmd(e.target.value)}
              onKeyDown={(e) => press(physicalKey(e.key))}
            />
          </form>
        </div>
      </div>
      <div className="stand" aria-hidden="true" />
      <Keyboard
        plate={plate}
        caps={caps}
        sound={sound}
        down={down}
        glow={glow}
        onKey={onKey}
      />
    </div>
  );
}
