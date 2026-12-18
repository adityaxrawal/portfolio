/**
 * @file notes.types.ts
 * @description Content types for field notes and their dialogs.
 */

/** A block of text inside a note's dialog. */
export type NoteBlock =
  | { kind: 'p'; text: string }
  | { kind: 'h'; text: string }
  /** `lead` is shown in bold before the text. */
  | { kind: 'list'; items: { lead?: string; text: string }[] }
  | {
      kind: 'table';
      head: string[];
      /** `span` merges the result and needed columns. */
      rows: { cells: string[]; passed: boolean; span?: boolean }[];
    }
  /** The cost chart drawn from `LEDGER_SIGNALS`. */
  | { kind: 'costChart'; caption: string };

export interface Note {
  id: string;
  type: 'case' | 'note';
  /** Small label on the card, e.g. `NOTE 01 · WALK-FORWARD`. */
  label: string;
  title: string;
  summary: string;
  /** Up to three numbers shown on a case-study card. */
  cardFacts?: { value: string; label: string }[];
  dialog: {
    label: string;
    title: string;
    facts?: { value: string; label: string }[];
    blocks: NoteBlock[];
    source?: string;
  };
}
