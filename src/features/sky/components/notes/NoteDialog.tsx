/**
 * @file NoteDialog.tsx
 * @description Opens a field note in a modal dialog. Any component can open a
 * note by id through `useOpenNote()`, e.g. the scorecard's "Read the note".
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { NOTES } from '../../data/notes';
import type { Note, NoteBlock } from '../../types';

import CostChart from './CostChart';

const OpenNoteContext = createContext<(id: string) => void>(() => {});

/** Returns a function that opens the note with the given id. */
export function useOpenNote(): (id: string) => void {
  return useContext(OpenNoteContext);
}

function Block({ block }: { block: NoteBlock }) {
  switch (block.kind) {
    case 'p':
      return <p>{block.text}</p>;
    case 'h':
      return <h3>{block.text}</h3>;
    case 'list':
      return (
        <ul>
          {block.items.map((it) => (
            <li key={it.text}>
              {it.lead && <b>{it.lead}</b>} {it.text}
            </li>
          ))}
        </ul>
      );
    case 'table':
      return (
        <table className="tb">
          <thead>
            <tr>
              {block.head.map((h, i) => (
                <th key={i} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((r) => (
              <tr key={r.cells[0]}>
                <td>{r.cells[0]}</td>
                {r.span ? (
                  <td colSpan={2}>{r.cells[1]}</td>
                ) : (
                  <>
                    <td>{r.cells[1]}</td>
                    <td>{r.cells[2]}</td>
                  </>
                )}
                <td className={r.passed ? 'p' : 'f'}>
                  {r.passed ? 'pass' : 'fail'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      );
    case 'costChart':
      return <CostChart caption={block.caption} />;
  }
}

function NoteBody({ note, onClose }: { note: Note; onClose: () => void }) {
  const { dialog } = note;
  return (
    <div className="dl-in">
      <button
        type="button"
        className="dl-x"
        aria-label="Close"
        onClick={onClose}
      >
        ×
      </button>
      <span className="kind">{dialog.label}</span>
      <h2 id="sky-dl-title">{dialog.title}</h2>
      {dialog.facts && (
        <div className="facts">
          {dialog.facts.map((f) => (
            <div key={f.label}>
              <b>{f.value}</b>
              {f.label}
            </div>
          ))}
        </div>
      )}
      {dialog.blocks.map((b, i) => (
        <Block key={i} block={b} />
      ))}
      {dialog.source && <p className="src">{dialog.source}</p>}
    </div>
  );
}

export function NoteDialogProvider({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const note = NOTES.find((n) => n.id === openId);

  const open = useCallback((id: string) => setOpenId(id), []);
  const close = useCallback(() => ref.current?.close(), []);

  useEffect(() => {
    const d = ref.current;
    if (!d || !note) return;
    if (!d.open) {
      if (typeof d.showModal === 'function') d.showModal();
      else d.setAttribute('open', '');
    }
  }, [note]);

  return (
    <OpenNoteContext.Provider value={open}>
      {children}
      {/* Clicking the backdrop (the dialog element itself) closes it. */}
      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions */}
      <dialog
        ref={ref}
        className="dl"
        aria-labelledby="sky-dl-title"
        onClose={() => setOpenId(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        {note && <NoteBody note={note} onClose={close} />}
      </dialog>
    </OpenNoteContext.Provider>
  );
}
