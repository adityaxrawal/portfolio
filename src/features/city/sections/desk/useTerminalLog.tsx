import { useRef, useState, type ReactNode } from 'react';

import { WHOAMI } from '../../data/site.data';
import { beep } from '../../lib/sound';

import { CMDS } from './terminalCommands';
import { M, Y } from './TermText';

type Line = { id: number; node: ReactNode };

/**
 * The terminal's log: it starts with whoami already run, and `run` echoes
 * a command, prints its output and keeps the log scrolled to the bottom.
 */
export function useTerminalLog() {
  const [lines, setLines] = useState<Line[]>([
    {
      id: 0,
      node: (
        <>
          <span className="p">aditya@blr ~ $</span> whoami
        </>
      ),
    },
    { id: 1, node: WHOAMI },
    {
      id: 2,
      node: (
        <>
          <M>Type</M> <Y>help</Y> <M>to see the other commands.</M>
        </>
      ),
    },
  ]);
  const term = useRef<HTMLDivElement>(null);
  const nextId = useRef(1);

  const push = (...nodes: ReactNode[]) => {
    setLines((ls) => [
      ...ls,
      ...nodes.map((node) => ({ id: nextId.current++, node })),
    ]);
    requestAnimationFrame(
      () =>
        term.current && (term.current.scrollTop = term.current.scrollHeight),
    );
  };
  const run = (raw: string) => {
    const c = raw.trim().toLowerCase();
    if (c === 'clear') {
      setLines([]);
      return;
    }
    const echo = (
      <>
        <span className="p">$</span> {raw}
      </>
    );
    if (!c) {
      push(echo);
      return;
    }
    const f: (() => ReactNode) | undefined =
      Object.prototype.hasOwnProperty.call(CMDS, c) ? CMDS[c] : undefined;
    push(
      echo,
      f ? (
        f()
      ) : (
        <>
          command not found: {c}. Try <Y>help</Y>.
        </>
      ),
    );
    beep(f ? 660 : 180, 0.07);
  };
  return { term, lines, run };
}
