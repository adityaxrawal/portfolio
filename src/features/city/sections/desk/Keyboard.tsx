import type { CSSProperties, RefObject } from 'react';

type KeyDef = [
  key: string,
  label: string,
  units: number,
  kind?: 'mod' | 'hot' | 'gold',
];
const letters = (s: string): KeyDef[] => s.split('').map((k) => [k, k, 1]);
const ROWS: KeyDef[][] = [
  [
    ['Escape', 'esc', 1, 'hot'],
    ...letters('1234567890'),
    ['-', '-', 1],
    ['Backspace', '⌫ back', 2, 'mod'],
  ],
  [
    ['Tab', 'tab', 1.5, 'mod'],
    ...letters('qwertyuiop'),
    ['[', '[', 1],
    ['\\', '\\', 1.5],
  ],
  [
    ['CapsLock', 'caps', 1.75, 'mod'],
    ...letters('asdfghjkl'),
    [';', ';', 1],
    ['Enter', 'enter ↵', 2.25, 'hot'],
  ],
  [
    ['Shift', 'shift', 2.25, 'mod'],
    ...letters('zxcvbnm,.'),
    ['ShiftR', 'shift', 2.75, 'mod'],
  ],
  [
    ['Control', 'ctrl', 1.25, 'mod'],
    ['Alt', 'opt', 1.25, 'mod'],
    ['Meta', '⌘', 1.25, 'mod'],
    [' ', '', 6.25, 'gold'],
    ['MetaR', '⌘', 1.25, 'mod'],
    ['Fn', 'fn', 1.25, 'mod'],
    ['ControlR', 'ctrl', 1.5, 'mod'],
  ],
];

const KEY_ARIA: Record<string, string> = {
  ' ': 'Space',
  Escape: 'esc, Escape',
  Backspace: 'back, Backspace',
  CapsLock: 'caps, Caps Lock',
  Control: 'ctrl, Control',
  ControlR: 'ctrl, Control',
  Alt: 'opt, Alt',
  Meta: '⌘, Command',
  MetaR: '⌘, Command',
  Enter: 'Enter',
  ShiftR: 'shift',
};

/** The on-screen 60% mechanical keyboard, with its status lights and key glow. */
export function Keyboard({
  plate,
  caps,
  sound,
  down,
  glow,
  onKey,
}: {
  plate: RefObject<HTMLDivElement | null>;
  caps: boolean;
  sound: boolean;
  down: string | null;
  glow: { x: number; on: boolean };
  onKey: (k: string) => void;
}) {
  return (
    <div className="kbcase">
      <div className="kbtop">
        <span>AR-60 · BROWN SWITCHES</span>
        <div className="leds">
          <i className={`led-dot${caps ? ' on' : ''}`} title="Caps lock" />
          <i className={`led-dot${sound ? ' on' : ''}`} title="Sound" />
          <i className="led-dot on" title="Power" />
        </div>
      </div>
      <div
        className="plate"
        ref={plate}
        aria-label="On-screen mechanical keyboard"
        role="group"
        style={
          {
            '--gx': `${glow.x}%`,
            '--glow': glow.on ? 1 : 0.35,
          } as CSSProperties
        }
      >
        {ROWS.map((row) => (
          <div className="kr" key={row[0][0]}>
            {row.map(([k, label, w, kind]) => (
              <button
                key={k}
                type="button"
                className={`key ${kind ?? ''}${down === k ? ' on' : ''}`}
                style={{ '--w': w } as CSSProperties}
                data-k={k}
                aria-label={KEY_ARIA[k] ?? label}
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => onKey(k)}
              >
                {k === 'Enter' ? (
                  <span>
                    enter <span aria-hidden="true">↵</span>
                  </span>
                ) : k === 'Backspace' ? (
                  <span>
                    <span aria-hidden="true">⌫ </span>back
                  </span>
                ) : (
                  <span>{label}</span>
                )}
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
